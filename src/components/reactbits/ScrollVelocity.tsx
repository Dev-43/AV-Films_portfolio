'use client'

import { useEffect, useRef } from 'react'

const STRIP_ITEMS = [
  'Product photography',
  'Commercial reels',
  'Hospitality & hotel tours',
  'Architectural walkthroughs',
  'Food & delivery visuals',
  'Pimpri · Pune',
]

export default function ScrollVelocity() {
  const containerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const setRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const track = trackRef.current
    const setEl = setRef.current
    if (!container || !track || !setEl) return

    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    let setWidth = setEl.offsetWidth
    let offset = 0
    let rafId = 0
    let isVisible = true
    let lastTime = 0

    const ro = new ResizeObserver(() => {
      setWidth = setEl.offsetWidth
    })
    ro.observe(setEl)

    const tick = (now: number) => {
      if (!isVisible || document.hidden || reducedMotionMq.matches) {
        rafId = 0
        return
      }
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016
      lastTime = now

      if (setWidth > 0) {
        offset = (offset + 28 * dt) % setWidth
        track.style.transform = `translate3d(${-offset}px, 0, 0)`
      }
      rafId = window.requestAnimationFrame(tick)
    }

    const start = () => {
      if (reducedMotionMq.matches) {
        track.style.transform = 'translate3d(0, 0, 0)'
        return
      }
      if (!rafId && isVisible && !document.hidden) {
        lastTime = 0
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible) start()
        else stop()
      },
      { threshold: 0.01 }
    )
    io.observe(container)

    const onVisChange = () => {
      if (document.hidden) stop()
      else start()
    }
    const onMotionChange = () => {
      if (reducedMotionMq.matches) {
        stop()
        track.style.transform = 'translate3d(0, 0, 0)'
      } else {
        start()
      }
    }

    document.addEventListener('visibilitychange', onVisChange)
    reducedMotionMq.addEventListener('change', onMotionChange)
    start()

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisChange)
      reducedMotionMq.removeEventListener('change', onMotionChange)
    }
  }, [])

  const renderGroup = (keyPrefix: string, isMeasureTarget: boolean) => (
    <div
      ref={isMeasureTarget ? setRef : undefined}
      className="flex shrink-0 items-center gap-6 pr-6"
    >
      {STRIP_ITEMS.map((item) => (
        <span key={`${keyPrefix}-${item}`} className="inline-flex items-center gap-6">
          <span className="text-xs md:text-sm text-graphite font-normal whitespace-nowrap">
            {item}
          </span>
          <span
            aria-hidden="true"
            className="w-1 h-1 rounded-full bg-accent shrink-0"
          />
        </span>
      ))}
    </div>
  )

  return (
    <div
      ref={containerRef}
      aria-label="Studio services strip"
      className="w-full max-w-full overflow-hidden border-y border-ink/[0.08] bg-linen/55 py-3 select-none"
    >
      <div ref={trackRef} className="flex w-max">
        {renderGroup('a', true)}
        <div aria-hidden="true" className="flex shrink-0">
          {renderGroup('b', false)}
        </div>
      </div>
    </div>
  )
}
