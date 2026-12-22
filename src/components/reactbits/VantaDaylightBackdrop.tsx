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

// Vanta.js Fog / Silk Daylight shader tuned to AV Films Warm Archival Daylight tokens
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

    float t = uTime * 0.16;
    vec2 q = vec2(
      fbm(uv * 2.3 + vec2(t, uScroll * 0.5)),
      fbm(uv * 2.3 + vec2(5.2 - t * 0.7, 1.3 + uScroll * 0.35))
    );
    float f = fbm(uv * 2.8 + q * 1.85 + vec2(0.0, t * 0.4));
    float ribbon = sin((uv.x * 4.5 + uv.y * 3.0 + f * 4.2 - t) * 3.14159);
    float ridge = smoothstep(0.35, 0.95, abs(ribbon));

    vec3 paper = vec3(0.969, 0.957, 0.933);      // #F7F4EE
    vec3 sand = vec3(0.922, 0.855, 0.757);       // Rich warm sand
    vec3 amber = vec3(0.898, 0.557, 0.235);      // Golden-hour amber
    vec3 terracotta = vec3(0.722, 0.290, 0.153); // #B84A27

    vec3 col = mix(paper, sand, smoothstep(0.22, 0.78, f));
    col = mix(col, amber, smoothstep(0.38, 0.85, q.x) * 0.52);
    col = mix(col, terracotta, (1.0 - ridge) * 0.24);

    gl_FragColor = vec4(col, 0.95);
  }
`

export default function VantaDaylightBackdrop() {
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
        antialias: false,
        powerPreference: 'low-power',
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.0 : 1.25))
    renderer.setSize(width, height)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
    }

    const geo = new THREE.PlaneGeometry(2, 2)
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
    })

    const quad = new THREE.Mesh(geo, mat)
    scene.add(quad)

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      uniforms.uScroll.value = window.scrollY / maxScroll
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      uniforms.uResolution.value.set(w, h)
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    const timer = new THREE.Timer()
    timer.connect(document)

    renderer.setAnimationLoop(() => {
      timer.update()
      uniforms.uTime.value = timer.getElapsed()
      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      timer.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      geo.dispose()
      mat.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={containerRef} className="absolute inset-0 pointer-events-none" />
}
