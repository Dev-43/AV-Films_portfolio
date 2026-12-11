'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import type { Photo } from '@/data/photos'

interface IndexedPhoto {
  photo: Photo
  globalIndex: number
}

interface InfiniteMasonryGalleryProps {
  photos: Photo[]
  onSelectPhoto: (photo: Photo, index: number, triggerEl: HTMLButtonElement) => void
  pausedByUser: boolean
}

function getColumnCount(): number {
  if (typeof window === 'undefined') return 2
  if (window.matchMedia('(min-width: 1024px)').matches) return 4
  if (window.matchMedia('(min-width: 768px)').matches) return 3
  return 2
}

export default function InfiniteMasonryGallery({
  photos,
  onSelectPhoto,
  pausedByUser,
}: InfiniteMasonryGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const trackRefs = useRef<(HTMLDivElement | null)[]>([])
  const primarySetRefs = useRef<(HTMLDivElement | null)[]>([])
  const [columnCount, setColumnCount] = useState(2)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  const pointerPausedRef = useRef(false)
  const touchStartYRef = useRef(0)
  const offsetsRef = useRef<number[]>([0, 0, 0, 0])
  const heightsRef = useRef<number[]>([0, 0, 0, 0])

  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 1024px)')
    const mqTablet = window.matchMedia('(min-width: 768px)')
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const syncCols = () => setColumnCount(getColumnCount())
    const syncMotion = () => setPrefersReducedMotion(mqMotion.matches)

    syncCols()
    syncMotion()

    mqDesktop.addEventListener('change', syncCols)
    mqTablet.addEventListener('change', syncCols)
    mqMotion.addEventListener('change', syncMotion)
    return () => {
      mqDesktop.removeEventListener('change', syncCols)
      mqTablet.removeEventListener('change', syncCols)
      mqMotion.removeEventListener('change', syncMotion)
    }
  }, [])

  const columns = useMemo<IndexedPhoto[][]>(() => {
    const cols: IndexedPhoto[][] = Array.from({ length: columnCount }, () => [])
    photos.forEach((photo, idx) => {
      cols[idx % columnCount].push({ photo, globalIndex: idx })
    })
    return cols
  }, [photos, columnCount])

  const isStaticMode = pausedByUser || prefersReducedMotion

  useEffect(() => {
    if (isStaticMode) return
    const container = containerRef.current
    if (!container) return

    let rafId = 0
    let isVisible = true
    let lastTime = 0

    const measureHeights = () => {
      for (let i = 0; i < columnCount; i++) {
        const el = primarySetRefs.current[i]
        heightsRef.current[i] = el ? el.offsetHeight : 0
        if (i % 2 === 1 && heightsRef.current[i] > 0 && offsetsRef.current[i] === 0) {
          offsetsRef.current[i] = heightsRef.current[i] * 0.5
        }
      }
    }

    measureHeights()
    const ro = new ResizeObserver(measureHeights)
    for (let i = 0; i < columnCount; i++) {
      const el = primarySetRefs.current[i]
      if (el) ro.observe(el)
    }

    const applyTransforms = () => {
      for (let i = 0; i < columnCount; i++) {
        const track = trackRefs.current[i]
        const h = heightsRef.current[i]
        if (!track || h <= 0) continue
        const wrapped = ((offsetsRef.current[i] % h) + h) % h
        offsetsRef.current[i] = wrapped
        track.style.transform = `translate3d(0, ${-wrapped}px, 0)`
      }
    }

    const tick = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0
        return
      }
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016
      lastTime = now

      if (!pointerPausedRef.current) {
        for (let i = 0; i < columnCount; i++) {
          const speed = i % 2 === 0 ? 16 : -16
          offsetsRef.current[i] += speed * dt
        }
        applyTransforms()
      }

      rafId = window.requestAnimationFrame(tick)
    }

    const start = () => {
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

    document.addEventListener('visibilitychange', onVisChange)
    start()

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisChange)
    }
  }, [columnCount, columns, isStaticMode])

  const nudgeTracks = (deltaY: number) => {
    for (let i = 0; i < columnCount; i++) {
      const h = heightsRef.current[i]
      const track = trackRefs.current[i]
      if (!track || h <= 0) continue
      const dir = i % 2 === 0 ? 1 : -1
      const next = (((offsetsRef.current[i] + deltaY * dir) % h) + h) % h
      offsetsRef.current[i] = next
      track.style.transform = `translate3d(0, ${-next}px, 0)`
    }
  }

  const renderCard = (item: IndexedPhoto, keyPrefix: string, tabbable: boolean) => {
    const { photo, globalIndex } = item
    return (
      <button
        key={`${keyPrefix}-${photo.id}-${globalIndex}`}
        type="button"
        tabIndex={tabbable ? 0 : -1}
        onClick={(e) => onSelectPhoto(photo, globalIndex, e.currentTarget)}
        className="w-full text-left bg-mount rounded-xl p-1.5 border border-ink/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-ink/20 active:scale-[0.98] transition-[transform,border-color] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <div className="rounded-[6px] overflow-hidden photo-outline bg-linen">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width || 800}
            height={photo.height || 600}
            sizes="(max-width: 768px) 46vw, (max-width: 1024px) 31vw, 23vw"
            className="w-full h-auto block object-cover"
            loading="lazy"
          />
        </div>
        <div className="flex items-center justify-between px-1 pt-1.5 text-[11px] font-mono tabular-nums text-muted">
          <span>Frame {String(globalIndex + 1).padStart(2, '0')}</span>
          <span className="capitalize">{photo.aspect}</span>
        </div>
      </button>
    )
  }

  if (photos.length === 0) {
    return (
      <div className="w-full rounded-2xl bg-mount border border-ink/[0.08] p-8 text-center text-sm text-graphite">
        No photographs match this filter yet.
      </div>
    )
  }

  if (isStaticMode) {
    return (
      <div className="relative w-full h-[74dvh] min-h-[500px] max-h-[820px] rounded-2xl bg-linen/45 border border-ink/[0.08] p-2.5 md:p-4 overflow-y-auto">
        <div
          className="grid gap-2.5 md:gap-3.5 items-start"
          style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
        >
          {columns.map((col, colIdx) => (
            <div key={colIdx} className="flex flex-col gap-2.5 md:gap-3.5">
              {col.map((item) => renderCard(item, `static-${colIdx}`, true))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        pointerPausedRef.current = true
      }}
      onMouseLeave={() => {
        pointerPausedRef.current = false
      }}
      onTouchStart={(e) => {
        pointerPausedRef.current = true
        touchStartYRef.current = e.touches[0]?.clientY ?? 0
      }}
      onTouchMove={(e) => {
        const y = e.touches[0]?.clientY ?? touchStartYRef.current
        const delta = touchStartYRef.current - y
        touchStartYRef.current = y
        nudgeTracks(delta)
      }}
      onTouchEnd={() => {
        pointerPausedRef.current = false
      }}
      className="relative w-full overflow-hidden h-[74dvh] min-h-[500px] max-h-[820px] rounded-2xl bg-linen/45 border border-ink/[0.08] p-2.5 md:p-4"
    >
      <div
        className="grid gap-2.5 md:gap-3.5 items-start h-full"
        style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
      >
        {columns.map((col, colIdx) => (
          <div key={colIdx} className="relative h-full overflow-hidden">
            <div
              ref={(el) => {
                trackRefs.current[colIdx] = el
              }}
              className="flex flex-col will-change-transform"
            >
              <div
                ref={(el) => {
                  primarySetRefs.current[colIdx] = el
                }}
                className="flex flex-col gap-2.5 md:gap-3.5 pb-2.5 md:pb-3.5"
              >
                {col.map((item) => renderCard(item, `a-${colIdx}`, true))}
              </div>
              <div
                aria-hidden="true"
                className="flex flex-col gap-2.5 md:gap-3.5 pb-2.5 md:pb-3.5"
              >
                {col.map((item) => renderCard(item, `b-${colIdx}`, false))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Soft top and bottom paper fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-10"
        style={{ background: 'linear-gradient(to bottom, #F7F4EE, transparent)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
        style={{ background: 'linear-gradient(to top, #F7F4EE, transparent)' }}
      />
    </div>
  )
}
