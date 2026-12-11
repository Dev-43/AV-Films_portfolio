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

interface BokehDisc {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  innerColor: string
  outerColor: string
}

interface ParticlesProps {
  variant?: 'global' | 'section'
}

const MOTE_COLORS = [
  'rgba(184, 112, 48, 0.30)',
  'rgba(123, 114, 102, 0.25)',
  'rgba(184, 74, 39, 0.24)',
]

const BOKEH_PALETTES = [
  {
    inner: 'rgba(232, 156, 66, 0.24)',
    outer: 'rgba(232, 156, 66, 0)',
  },
  {
    inner: 'rgba(184, 74, 39, 0.17)',
    outer: 'rgba(184, 74, 39, 0)',
  },
]

export default function Particles({ variant = 'global' }: ParticlesProps) {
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
    let bokehs: BokehDisc[] = []
    let rafId = 0
    let isVisible = true
    let lastTime = 0

    const seedScene = (w: number, h: number) => {
      const isMobile = w < 768
      const moteCount =
        variant === 'global' ? (isMobile ? 42 : 84) : isMobile ? 28 : 56
      const bokehCount =
        variant === 'global' ? (isMobile ? 10 : 18) : isMobile ? 6 : 10

      let seed = variant === 'global' ? 4219 : 7331
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0
        return seed / 0xffffffff
      }

      bokehs = Array.from({ length: bokehCount }, (_, idx) => {
        const pal = BOKEH_PALETTES[idx % BOKEH_PALETTES.length]
        return {
          x: rand() * Math.max(w, 1),
          y: rand() * Math.max(h, 1),
          r: 10 + rand() * 18,
          vx: (rand() - 0.5) * 6,
          vy: -2 - rand() * 5,
          innerColor: pal.inner,
          outerColor: pal.outer,
        }
      })

      motes = Array.from({ length: moteCount }, (_, idx) => ({
        x: rand() * Math.max(w, 1),
        y: rand() * Math.max(h, 1),
        r: 1.0 + rand() * 1.4,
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
      seedScene(width, height)
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      // Layer 1: Warm golden & terracotta out-of-focus lens bokeh discs
      for (const b of bokehs) {
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r)
        grad.addColorStop(0, b.innerColor)
        grad.addColorStop(0.65, b.innerColor)
        grad.addColorStop(1, b.outerColor)
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()
      }

      // Layer 2: Crisp sunlit studio dust motes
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

      for (const b of bokehs) {
        b.x += b.vx * dt
        b.y += b.vy * dt
        if (b.y < -b.r) b.y = height + b.r
        if (b.x < -b.r) b.x = width + b.r
        else if (b.x > width + b.r) b.x = -b.r
      }

      for (const m of motes) {
        m.x += m.vx * dt
        m.y += m.vy * dt
        if (m.y < -4) m.y = height + 4
        if (m.x < -4) m.x = width + 4
        else if (m.x > width + 4) m.x = -4
      }

      drawFrame()
      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (reducedMotionMq.matches) {
        drawFrame()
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
      if (reducedMotionMq.matches) drawFrame()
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
        drawFrame()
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
  }, [variant])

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
