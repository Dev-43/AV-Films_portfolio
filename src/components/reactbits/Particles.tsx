'use client'

import { useEffect, useRef } from 'react'

interface DustMote {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  color: string
}

const MOTE_COLORS = [
  'rgba(123, 114, 102, 0.18)',
  'rgba(94, 85, 74, 0.14)',
  'rgba(184, 74, 39, 0.14)',
]

export default function Particles() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = container.clientWidth
    let height = container.clientHeight
    let motes: DustMote[] = []
    let rafId = 0
    let isVisible = true
    let lastTime = 0

    const seedMotes = (w: number, h: number) => {
      const count = w < 768 ? 48 : 96
      let seed = 4219
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0
        return seed / 0xffffffff
      }
      motes = Array.from({ length: count }, (_, idx) => ({
        x: rand() * Math.max(w, 1),
        y: rand() * Math.max(h, 1),
        r: 0.8 + rand() * 1.3,
        vx: (rand() - 0.5) * 10,
        vy: -4 - rand() * 10,
        color: MOTE_COLORS[idx % MOTE_COLORS.length],
      }))
    }

    const resize = () => {
      width = container.clientWidth
      height = container.clientHeight
      if (width <= 0 || height <= 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seedMotes(width, height)
    }

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height)
      for (const m of motes) {
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
        ctx.fillStyle = m.color
        ctx.fill()
      }
    }

    const tick = (now: number) => {
      if (!isVisible || document.hidden || reducedMotionMq.matches) {
        rafId = 0
        return
      }
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016
      lastTime = now

      ctx.clearRect(0, 0, width, height)
      for (const m of motes) {
        m.x += m.vx * dt
        m.y += m.vy * dt
        if (m.y < -4) m.y = height + 4
        if (m.x < -4) m.x = width + 4
        else if (m.x > width + 4) m.x = -4

        ctx.beginPath()
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
        ctx.fillStyle = m.color
        ctx.fill()
      }

      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (reducedMotionMq.matches) {
        drawStatic()
        return
      }
      if (!rafId && isVisible && !document.hidden) {
        lastTime = 0
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      if (reducedMotionMq.matches) drawStatic()
    })
    ro.observe(container)

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible) startLoop()
        else stopLoop()
      },
      { threshold: 0.01 }
    )
    io.observe(container)

    const onVisChange = () => {
      if (document.hidden) stopLoop()
      else startLoop()
    }
    const onMotionChange = () => {
      if (reducedMotionMq.matches) {
        stopLoop()
        drawStatic()
      } else {
        startLoop()
      }
    }

    document.addEventListener('visibilitychange', onVisChange)
    reducedMotionMq.addEventListener('change', onMotionChange)
    startLoop()

    return () => {
      stopLoop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisChange)
      reducedMotionMq.removeEventListener('change', onMotionChange)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  )
}
