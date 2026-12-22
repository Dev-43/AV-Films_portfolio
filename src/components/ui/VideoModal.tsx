'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import type { VideoCategory, VideoItem } from '@/data/videos'

interface VideoModalProps {
  category: VideoCategory
  initialVideoId?: string | null
  isOpen: boolean
  onClose: () => void
}

export default function VideoModal({
  category,
  initialVideoId = null,
  isOpen,
  onClose,
}: VideoModalProps) {
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(initialVideoId)
  const videoRef = useRef<HTMLVideoElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  const activeVideo: VideoItem | null =
    category && category.videos.length > 0
      ? category.videos.find((v) => v.id === (selectedVideoId ?? initialVideoId)) ??
        category.videos[0]
      : null

  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    closeBtnRef.current?.focus()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, a[href], iframe, video, [tabindex]:not([tabindex="-1"])'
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

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = prevBodyOverflow
      document.documentElement.style.overflow = prevHtmlOverflow
      previouslyFocused?.focus?.()
    }
  }, [isOpen, onClose])

  useEffect(() => {
    const video = videoRef.current
    if (
      video &&
      activeVideo &&
      (activeVideo.sourceType === 'local' ||
        activeVideo.sourceType === 'direct' ||
        activeVideo.sourceType === 'cloudinary')
    ) {
      video.load()
      video.play().catch(() => {
        // Ignore mobile autoplay restrictions until tap
      })
    }
  }, [activeVideo])

  if (!isOpen || typeof document === 'undefined') return null

  const isPortrait = activeVideo?.aspect !== '16:9'

  const whatsAppInquiryUrl = activeVideo
    ? `https://wa.me/917517218149?text=${encodeURIComponent(
        `Hello AV Films, I watched "${activeVideo.title}" (${category.title}) on your portfolio and would like to book a shoot in this style.`
      )}`
    : 'https://wa.me/917517218149'

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={activeVideo ? `Playing ${activeVideo.title}` : category.title}
      className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 overflow-hidden overscroll-contain"
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-ink/80 backdrop-blur-sm cursor-pointer"
      />

      <div className="relative z-10 w-full max-h-[94dvh] md:h-[84dvh] max-w-5xl bg-mount border border-ink/[0.08] rounded-t-2xl md:rounded-2xl overflow-hidden flex flex-col lg:flex-row shadow-2xl">
        {/* Close button positioned top-left on mobile so it never overlaps Drive's top-right pop-out button */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close video player"
          className="absolute top-3 left-3 lg:top-4 lg:left-auto lg:right-4 z-40 size-10 rounded-[10px] bg-stage/85 border border-white/15 flex items-center justify-center text-mount hover:bg-stage active:scale-[0.97] transition-[transform,background-color] duration-150 cursor-pointer"
        >
          <svg
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 24 24"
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

        {/* Left / Top Cinema Stage (#161513 reserved strictly for video playback) */}
        <div className="flex-1 bg-stage flex items-center justify-center p-3 md:p-6 min-h-[300px] overflow-hidden">
          <div
            className={`relative overflow-hidden rounded-xl bg-black ${
              isPortrait
                ? activeVideo?.sourceType === 'drive'
                  ? 'w-full aspect-[3/4] sm:w-auto sm:aspect-[9/16] md:h-full max-h-[56dvh] md:max-h-[68dvh]'
                  : 'aspect-[9/16] h-[52dvh] md:h-full max-h-[68dvh] w-auto'
                : 'aspect-video w-full max-h-[68dvh]'
            }`}
          >
            {/* Blurred thumbnail backdrop while Drive iframe buffers */}
            {activeVideo?.thumbnail &&
              activeVideo.thumbnail !== '/images/placeholder.svg' && (
                <Image
                  src={activeVideo.thumbnail}
                  alt=""
                  fill
                  referrerPolicy="no-referrer"
                  unoptimized
                  className="object-cover opacity-35 blur-sm scale-105 pointer-events-none"
                />
              )}

            {activeVideo &&
            (activeVideo.sourceType === 'youtube' ||
              activeVideo.sourceType === 'vimeo') ? (
              <iframe
                key={activeVideo.id}
                src={`${activeVideo.embedUrl}${
                  activeVideo.sourceType === 'youtube' ? '&' : '?'
                }autoplay=1`}
                className="relative z-10 w-full h-full"
                allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                allowFullScreen
                title={`Playing ${activeVideo.title}`}
              />
            ) : activeVideo && activeVideo.sourceType === 'drive' ? (
              <iframe
                key={activeVideo.id}
                src={activeVideo.embedUrl}
                className="relative z-10 w-full h-full"
                allow="autoplay; fullscreen"
                allowFullScreen
                title={`Playing ${activeVideo.title}`}
              />
            ) : activeVideo ? (
              <video
                ref={videoRef}
                src={activeVideo.src}
                poster={
                  activeVideo.thumbnail !== '/images/placeholder.svg'
                    ? activeVideo.thumbnail
                    : undefined
                }
                className="relative z-10 w-full h-full object-contain"
                controls
                autoPlay
                playsInline
                aria-label={`Playing ${activeVideo.title}`}
              />
            ) : (
              <div className="relative z-10 w-full h-full flex items-center justify-center text-mount/70 text-xs font-mono">
                No clip selected
              </div>
            )}
          </div>
        </div>

        {/* Right / Bottom Archival Details Panel */}
        <div className="w-full lg:w-[340px] border-t lg:border-t-0 lg:border-l border-ink/[0.08] p-5 md:p-6 flex flex-col justify-between gap-5 overflow-y-auto bg-mount">
          <div className="flex flex-col gap-4">
            <div className="pr-10 lg:pr-12">
              <span className="text-xs font-medium text-accent block mb-1">
                {category.title}
              </span>
              <h3 className="text-ink font-medium text-lg leading-snug text-balance">
                {activeVideo ? activeVideo.title : 'Select a clip'}
              </h3>
              <p className="text-graphite text-sm leading-relaxed mt-1.5 text-pretty">
                {activeVideo
                  ? activeVideo.description
                  : category.description}
              </p>
            </div>

            {/* Primary Action: Book Similar Shoot via WhatsApp */}
            <a
              href={whatsAppInquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[46px] flex items-center justify-center px-5 rounded-[10px] bg-ink text-mount text-sm font-medium hover:bg-ink/90 active:scale-[0.97] transition-[transform,background-color] duration-150"
            >
              Book a shoot in this style
            </a>

            {/* Clip Playlist inside same category */}
            {category.videos.length > 1 && (
              <div className="flex flex-col gap-2.5 pt-2 border-t border-ink/[0.08]">
                <span className="text-xs font-mono tabular-nums text-muted">
                  Clips in {category.title} ({category.videos.length})
                </span>
                <div className="flex flex-col gap-2 max-h-[180px] lg:max-h-[260px] overflow-y-auto">
                  {category.videos.map((video, idx) => {
                    const isActive = activeVideo?.id === video.id
                    return (
                      <button
                        key={video.id}
                        type="button"
                        onClick={() => setSelectedVideoId(video.id)}
                        className={`flex items-center gap-3 p-2 rounded-[10px] border text-left transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'border-accent/40 bg-linen'
                            : 'border-ink/[0.08] bg-mount hover:bg-linen/60'
                        }`}
                      >
                        <div className="relative w-12 h-14 bg-stage rounded-md overflow-hidden shrink-0">
                          {video.thumbnail !== '/images/placeholder.svg' && (
                            <Image
                              src={video.thumbnail}
                              alt={video.title}
                              fill
                              referrerPolicy="no-referrer"
                              unoptimized
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-medium text-ink block truncate">
                            {video.title}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums text-muted block mt-0.5">
                            Reel {String(idx + 1).padStart(2, '0')} · {video.aspect}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-ink/[0.08] flex items-center justify-between text-[11px] font-mono tabular-nums text-muted">
            <span>AV Films · Pune</span>
            <span>{activeVideo?.aspect ?? '9:16'}</span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
