'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { photos as defaultPhotos } from '@/data/photos'
import type { Photo } from '@/data/photos'
import SectionShell from '@/components/sections/SectionShell'
import InfiniteMasonryGallery from '@/components/reactbits/InfiniteMasonryGallery'

type AspectFilter = 'all' | 'portrait' | 'landscape'

export default function PhotoGallery() {
  const [photosList, setPhotosList] = useState<Photo[]>(defaultPhotos)
  const [filter, setFilter] = useState<AspectFilter>('all')
  const [pausedByUser, setPausedByUser] = useState(false)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const lastTriggerRef = useRef<HTMLButtonElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const swipeStartXRef = useRef(0)

  useEffect(() => {
    fetch('/api/photos')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPhotosList(data as Photo[])
        }
      })
      .catch(() => {
        // Keep bundled fallback photos if API fetch fails
      })
  }, [])

  const counts = useMemo(() => {
    let portrait = 0
    let landscape = 0
    for (const p of photosList) {
      if (p.aspect === 'portrait') portrait += 1
      else if (p.aspect === 'landscape') landscape += 1
    }
    return { all: photosList.length, portrait, landscape }
  }, [photosList])

  const filteredPhotos = useMemo(() => {
    if (filter === 'all') return photosList
    return photosList.filter((p) => p.aspect === filter)
  }, [photosList, filter])

  const activePhoto =
    activeIndex !== null && filteredPhotos[activeIndex]
      ? filteredPhotos[activeIndex]
      : null

  const closeLightbox = () => {
    setActiveIndex(null)
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus()
    })
  }

  const goStep = (delta: number) => {
    if (filteredPhotos.length === 0) return
    setActiveIndex((prev) => {
      if (prev === null) return 0
      return (prev + delta + filteredPhotos.length) % filteredPhotos.length
    })
  }

  // Keyboard navigation + focus trap inside lightbox
  useEffect(() => {
    if (activeIndex === null) return
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    closeBtnRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeLightbox()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        goStep(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goStep(-1)
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, a[href], [tabindex]:not([tabindex="-1"])'
        )
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevBodyOverflow
      document.documentElement.style.overflow = prevHtmlOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, filteredPhotos.length])

  const filterOptions: { id: AspectFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'portrait', label: 'Portrait', count: counts.portrait },
    { id: 'landscape', label: 'Landscape', count: counts.landscape },
  ]

  const whatsAppHref = activePhoto
    ? `https://wa.me/917517218149?text=${encodeURIComponent(
        `Hello AV Films, I saw Frame ${String((activeIndex ?? 0) + 1).padStart(2, '0')} in your photography gallery and would like to inquire about a similar shoot.`
      )}`
    : 'https://wa.me/917517218149'

  return (
    <SectionShell
      id="photo-gallery"
      label="Selected photography"
      watermark="02 · Stills"
    >
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-6 md:gap-8">
        {/* Header & Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs text-accent font-medium">
              Selected photography
            </span>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-3xl md:text-5xl font-normal tracking-[-0.02em] text-ink text-balance"
            >
              Still frames &amp; studio studies
            </h2>
            <p className="text-sm text-graphite max-w-lg text-pretty">
              Tap any print to inspect full frame, or pause the continuous
              contact-sheet drift to browse row by row.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter photographs by orientation"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-linen border border-ink/[0.08]"
            >
              {filterOptions.map((opt) => {
                const isActive = filter === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setFilter(opt.id)
                      setActiveIndex(null)
                    }}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-ink text-mount'
                        : 'text-graphite hover:text-ink'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        isActive ? 'text-mount/80' : 'text-muted'
                      }`}
                    >
                      {opt.count}
                    </span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              aria-pressed={pausedByUser}
              onClick={() => setPausedByUser((p) => !p)}
              className="min-h-[40px] px-3.5 rounded-xl bg-mount border border-ink/[0.08] text-xs font-medium text-ink hover:bg-linen active:scale-[0.97] transition-[transform,background-color] duration-150 cursor-pointer"
            >
              {pausedByUser ? 'Resume drift' : 'Pause drift'}
            </button>
          </div>
        </div>

        {/* Infinite 2-Col / 3-Col / 4-Col Masonry Wall */}
        <InfiniteMasonryGallery
          photos={filteredPhotos}
          pausedByUser={pausedByUser}
          onSelectPhoto={(_photo, idx, triggerEl) => {
            lastTriggerRef.current = triggerEl
            setActiveIndex(idx)
          }}
        />
      </div>

      {/* Accessible Fullscreen Lightbox */}
      {activePhoto && activeIndex !== null && typeof document !== 'undefined' &&
        createPortal(
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Viewing ${activePhoto.alt}`}
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-8 overscroll-contain"
        >
          <div
            onClick={closeLightbox}
            className="absolute inset-0 bg-ink/80 backdrop-blur-sm cursor-pointer"
          />

          <div
            onTouchStart={(e) => {
              swipeStartXRef.current = e.touches[0]?.clientX ?? 0
            }}
            onTouchEnd={(e) => {
              const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current
              const diff = swipeStartXRef.current - endX
              if (Math.abs(diff) > 48) {
                goStep(diff > 0 ? 1 : -1)
              }
            }}
            className="relative z-10 w-full max-w-4xl bg-mount rounded-2xl p-2 md:p-3 border border-ink/[0.08] shadow-2xl flex flex-col gap-3"
          >
            <div className="flex items-center justify-between px-2 pt-1">
              <span className="text-xs font-mono tabular-nums text-muted">
                Frame {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(filteredPhotos.length).padStart(2, '0')} ·{' '}
                <span className="capitalize">{activePhoto.aspect}</span>
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Close photo lightbox"
                className="min-h-[40px] min-w-[40px] rounded-[10px] bg-linen text-ink hover:bg-ink hover:text-mount inline-flex items-center justify-center active:scale-[0.97] transition-[transform,background-color,color] duration-150 cursor-pointer"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="relative w-full h-[60dvh] md:h-[68dvh] rounded-[10px] overflow-hidden bg-linen photo-outline">
              <Image
                src={activePhoto.src}
                alt={activePhoto.alt}
                fill
                sizes="(max-width: 768px) 95vw, 85vw"
                className="object-contain"
                priority
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goStep(-1)}
                  aria-label="Previous photo"
                  className="min-h-[44px] px-4 rounded-[10px] bg-linen text-ink text-xs font-medium hover:bg-ink/10 active:scale-[0.97] transition-[transform,background-color] duration-150 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => goStep(1)}
                  aria-label="Next photo"
                  className="min-h-[44px] px-4 rounded-[10px] bg-linen text-ink text-xs font-medium hover:bg-ink/10 active:scale-[0.97] transition-[transform,background-color] duration-150 cursor-pointer"
                >
                  Next
                </button>
              </div>

              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 rounded-[10px] bg-ink text-mount text-xs font-medium inline-flex items-center justify-center hover:bg-ink/90 active:scale-[0.97] transition-[transform,background-color] duration-150"
              >
                Book a similar product shoot
              </a>
            </div>
          </div>
        </div>,
        document.body
      )}
    </SectionShell>
  )
}
