'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function ThreeOpticalBackdrop() {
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5))
    renderer.setSize(width, height)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0xf7f4ee, 0.045)

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 60)
    camera.position.set(0, 0, 12)

    const palette = [0xb84a27, 0xd97706, 0x92400e, 0xe68e36]
    const ringCount = isMobile ? 12 : 20
    const group = new THREE.Group()
    scene.add(group)

    interface OpticalNode {
      mesh: THREE.Mesh
      baseX: number
      baseY: number
      baseZ: number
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
        opacity: kind === 0 ? 0.16 : kind === 1 ? 0.34 : 0.26,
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
      const scale = (kind === 0 ? 1.5 : 1.05) + (i % 4) * 0.5

      mesh.position.set(baseX, baseY, baseZ)
      mesh.scale.setScalar(scale)
      mesh.rotation.set((i % 3) * 0.35, (i % 4) * 0.3, i * 0.4)
      group.add(mesh)

      nodes.push({
        mesh,
        baseX,
        baseY,
        baseZ,
        speed: 0.25 + (i % 5) * 0.08,
        phase: i * 0.9,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.1 + (i % 3) * 0.05),
      })
    }

    let scrollRatio = 0
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollRatio = window.scrollY / maxScroll
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    const timer = new THREE.Timer()
    timer.connect(document)

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    renderer.setAnimationLoop(() => {
      timer.update()
      const elapsed = timer.getElapsed()

      group.position.y = THREE.MathUtils.lerp(group.position.y, scrollRatio * 2.4 - 1.0, 0.05)
      group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, scrollRatio * 0.14 - 0.07, 0.05)

      for (const n of nodes) {
        n.mesh.position.x = n.baseX + Math.sin(elapsed * n.speed + n.phase) * 0.45
        n.mesh.position.y = n.baseY + Math.cos(elapsed * n.speed * 0.8 + n.phase) * 0.35
        n.mesh.rotation.z += n.rotSpeed * 0.008
      }

      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      timer.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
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
