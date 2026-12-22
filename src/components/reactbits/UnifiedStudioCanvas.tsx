'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Vanta-inspired warm silk/topographic wave shader tuned to Warm Archival Daylight
const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 uv = (vUv - 0.5) * aspect + 0.5;

    float t = uTime * 0.14;
    vec2 q = vec2(
      fbm(uv * 2.2 + vec2(t, uScroll * 0.55)),
      fbm(uv * 2.2 + vec2(5.2 - t * 0.65, 1.3 + uScroll * 0.35))
    );
    float f = fbm(uv * 2.6 + q * 1.7 + vec2(0.0, t * 0.35));
    float ribbon = sin((uv.x * 4.2 + uv.y * 2.8 + f * 3.8 - t) * 3.14159);
    float ridge = smoothstep(0.38, 0.95, abs(ribbon));

    vec3 paper = vec3(0.969, 0.957, 0.933);      // #F7F4EE
    vec3 sand = vec3(0.922, 0.855, 0.757);       // Warm archival sand
    vec3 amber = vec3(0.898, 0.557, 0.235);      // Golden-hour amber
    vec3 terracotta = vec3(0.722, 0.290, 0.153); // #B84A27

    vec3 col = mix(paper, sand, smoothstep(0.24, 0.78, f));
    col = mix(col, amber, smoothstep(0.42, 0.88, q.x) * 0.44);
    col = mix(col, terracotta, (1.0 - ridge) * 0.20);

    gl_FragColor = vec4(col, 0.92);
  }
`

export default function UnifiedStudioCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    const isMobile = window.matchMedia('(max-width: 767px)').matches
    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'low-power',
      })
    } catch {
      return
    }

    renderer.autoClear = false
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.15 : 1.35))
    renderer.setSize(width, height)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // Pass 1: Vanta-style silk-wave shader quad
    const bgScene = new THREE.Scene()
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
    }
    const quadGeo = new THREE.PlaneGeometry(2, 2)
    const quadMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    })
    bgScene.add(new THREE.Mesh(quadGeo, quadMat))

    // Pass 2: 3D Optical camera lens rings & aperture discs
    const fgScene = new THREE.Scene()
    fgScene.fog = new THREE.FogExp2(0xf7f4ee, 0.03)
    const fgCamera = new THREE.PerspectiveCamera(48, width / height, 0.1, 60)
    fgCamera.position.set(0, 0, 12)

    const palette = [0xb84a27, 0xd97706, 0x92400e, 0xe68e36]
    const ringCount = isMobile ? 12 : 20
    const group = new THREE.Group()
    fgScene.add(group)

    interface OpticalNode {
      mesh: THREE.Mesh
      baseX: number
      baseY: number
      speed: number
      phase: number
      rotSpeed: number
    }

    const nodes: OpticalNode[] = []
    const sharedRingGeo = new THREE.RingGeometry(0.72, 0.86, isMobile ? 32 : 48)
    const sharedInnerRingGeo = new THREE.RingGeometry(0.36, 0.42, isMobile ? 28 : 40)
    const sharedDiscGeo = new THREE.CircleGeometry(1.05, isMobile ? 24 : 32)
    const materials: THREE.Material[] = []

    for (let i = 0; i < ringCount; i++) {
      const kind = i % 3
      const color = palette[i % palette.length]
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: kind === 0 ? 0.13 : kind === 1 ? 0.30 : 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      materials.push(mat)

      const geo = kind === 0 ? sharedDiscGeo : kind === 1 ? sharedRingGeo : sharedInnerRingGeo
      const mesh = new THREE.Mesh(geo, mat)
      const spreadX = isMobile ? 4.8 : 12
      const spreadY = isMobile ? 8.5 : 8
      const baseX = (((i * 0.618) % 1) - 0.5) * spreadX * 2
      const baseY = (((i * 0.382) % 1) - 0.5) * spreadY * 2
      const baseZ = -1.5 - (i % 4) * 1.4
      const scale = (kind === 0 ? 1.45 : 1.0) + (i % 4) * 0.45

      mesh.position.set(baseX, baseY, baseZ)
      mesh.scale.setScalar(scale)
      mesh.rotation.set((i % 3) * 0.35, (i % 4) * 0.3, i * 0.4)
      group.add(mesh)

      nodes.push({
        mesh,
        baseX,
        baseY,
        speed: 0.24 + (i % 5) * 0.08,
        phase: i * 0.9,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.09 + (i % 3) * 0.04),
      })
    }

    let scrollRatio = 0
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollRatio = window.scrollY / maxScroll
      uniforms.uScroll.value = scrollRatio
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      uniforms.uResolution.value.set(w, h)
      fgCamera.aspect = w / h
      fgCamera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    const timer = new THREE.Timer()
    timer.connect(document)

    renderer.setAnimationLoop(() => {
      timer.update()
      const elapsed = timer.getElapsed()
      uniforms.uTime.value = elapsed

      group.position.y = THREE.MathUtils.lerp(group.position.y, scrollRatio * 2.6 - 1.1, 0.05)
      group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, scrollRatio * 0.16 - 0.08, 0.05)

      for (const n of nodes) {
        n.mesh.position.x = n.baseX + Math.sin(elapsed * n.speed + n.phase) * 0.45
        n.mesh.position.y = n.baseY + Math.cos(elapsed * n.speed * 0.8 + n.phase) * 0.35
        n.mesh.rotation.z += n.rotSpeed * 0.008
      }

      renderer.clear()
      renderer.render(bgScene, bgCamera)
      renderer.clearDepth()
      renderer.render(fgScene, fgCamera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      timer.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      quadGeo.dispose()
      quadMat.dispose()
      sharedRingGeo.dispose()
      sharedInnerRingGeo.dispose()
      sharedDiscGeo.dispose()
      for (const m of materials) m.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={containerRef} className="absolute inset-0 pointer-events-none" />
}
