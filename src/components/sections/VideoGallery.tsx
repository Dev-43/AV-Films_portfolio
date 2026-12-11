'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import type { VideoCategory, VideoItem } from '@/data/videos'
import SectionShell from '@/components/sections/SectionShell'
import VideoModal from '@/components/ui/VideoModal'

interface FlattenedVideo {
  category: VideoCategory
  video: VideoItem
  index: number
}

function ReelCard({
  entry,
  onOpen,
}: {
  entry: FlattenedVideo
  onOpen: (category: VideoCategory, videoId: string) => void
}) {
  const { category, video, index } = entry
  const videoRef = useRef<HTMLVideoElement>(null)
  const hasInlinePreview = Boolean(video.previewUrl)
  const isWidescreen = video.aspect === '16:9'

  useEffect(() => {
    const el = videoRef.current
    if (!el || !hasInlinePreview || !video.previewUrl) return

    const io = new IntersectionObserver(
      ([item]) => {
        if (item.isIntersecting) {
          if (!el.src && video.previewUrl) {
            el.src = video.previewUrl
            el.load()
          }
          el.play().catch(() => {
            // Ignore autoplay restriction
          })
        } else {
          el.pause()
        }
      },
      { threshold: 0.2 }
    )

    io.observe(el)
    return () => io.disconnect()
  }, [hasInlinePreview, video.previewUrl])

  return (
    <button
      type="button"
      onClick={() => onOpen(category, video.id)}
      className={`group text-left bg-mount rounded-2xl p-1.5 border border-ink/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-ink/20 active:scale-[0.98] transition-[transform,border-color] duration-150 cursor-pointer flex flex-col ${
        isWidescreen ? 'col-span-2' : 'col-span-1'
      }`}
    >
      <div
        className={`relative w-full overflow-hidden rounded-[10px] bg-stage photo-outline ${
          isWidescreen ? 'aspect-video' : 'aspect-[9/16]'
        }`}
      >
        {video.thumbnail && video.thumbnail !== '/images/placeholder.svg' && (
          <Image
            src={video.thumbnail}
            alt={`${video.title} — ${category.title}`}
            fill
            sizes={
              isWidescreen
                ? '(max-width: 768px) 94vw, 48vw'
                : '(max-width: 768px) 46vw, 24vw'
            }
            referrerPolicy="no-referrer"
            unoptimized
            loading="lazy"
            className="object-cover"
          />
        )}

        {hasInlinePreview && (
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover z-10 pointer-events-none"
          />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 z-20 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(22, 21, 19, 0.78) 0%, rgba(22, 21, 19, 0.12) 45%, transparent 100%)',
          }}
        />

        {/* Optically centered Play icon */}
        <span
          aria-hidden="true"
          className="absolute top-2.5 right-2.5 z-30 size-8 rounded-full bg-mount/90 text-ink flex items-center justify-center shadow-sm group-hover:bg-mount transition-colors duration-150"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="translate-x-[1px]"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>

        <div className="absolute inset-x-0 bottom-0 z-30 p-2.5 md:p-3 flex flex-col gap-0.5 pointer-events-none">
          <span className="text-[11px] font-mono tabular-nums text-mount/80">
            Reel {String(index + 1).padStart(2, '0')} · {category.title}
          </span>
          <span className="text-xs md:text-sm font-medium text-mount line-clamp-1">
            {video.title}
          </span>
        </div>
      </div>
    </button>
  )
}

export default function VideoGallery() {
  const [categories, setCategories] = useState<VideoCategory[]>([])
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all')
  const [modalCategory, setModalCategory] = useState<VideoCategory | null>(null)
  const [modalVideoId, setModalVideoId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/videos')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCategories(data as VideoCategory[])
        }
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }, [])

  const populatedCategories = useMemo(
    () => categories.filter((c) => c.count > 0),
    [categories]
  )

  const allVideos = useMemo<FlattenedVideo[]>(() => {
    const list: FlattenedVideo[] = []
    let counter = 0
    for (const category of populatedCategories) {
      for (const video of category.videos) {
        list.push({ category, video, index: counter })
        counter += 1
      }
    }
    return list
  }, [populatedCategories])

  const visibleVideos = useMemo(() => {
    if (activeCategoryId === 'all') return allVideos
    return allVideos.filter((item) => item.category.id === activeCategoryId)
  }, [allVideos, activeCategoryId])

  return (
    <SectionShell
      id="video-gallery"
      label="Commercial reels"
      watermark="02 · Motion"
    >
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-6 md:gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-xs text-accent font-medium">
            Commercial reels &amp; films
          </span>
          <h2
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl md:text-5xl font-normal tracking-[-0.02em] text-ink text-balance"
          >
            Vertical stories &amp; architectural films
          </h2>
          <p className="text-sm text-graphite max-w-lg text-pretty">
            Shot natively in 9:16 for mobile feeds and 16:9 for hospitality
            screens. Filter by category or tap any reel to watch.
          </p>
        </div>

        {/* Horizontal Touch-Scrollable Category Filter Rail */}
        {!loading && populatedCategories.length > 0 && (
          <div
            role="group"
            aria-label="Filter video reels by category"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            <button
              type="button"
              aria-pressed={activeCategoryId === 'all'}
              onClick={() => setActiveCategoryId('all')}
              className={`min-h-[40px] px-3.5 rounded-[10px] text-xs font-medium shrink-0 inline-flex items-center gap-1.5 border transition-colors duration-150 cursor-pointer ${
                activeCategoryId === 'all'
                  ? 'bg-ink text-mount border-ink'
                  : 'bg-mount text-graphite border-ink/[0.08] hover:text-ink'
              }`}
            >
              <span>All reels</span>
              <span className="font-mono tabular-nums text-[11px] opacity-75">
                {allVideos.length}
              </span>
            </button>

            {populatedCategories.map((cat) => {
              const isActive = activeCategoryId === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategoryId(cat.id)}
                  className={`min-h-[40px] px-3.5 rounded-[10px] text-xs font-medium shrink-0 inline-flex items-center gap-1.5 border transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-ink text-mount border-ink'
                      : 'bg-mount text-graphite border-ink/[0.08] hover:text-ink'
                  }`}
                >
                  <span>{cat.title}</span>
                  <span className="font-mono tabular-nums text-[11px] opacity-75">
                    {cat.count}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[9/16] rounded-2xl bg-linen border border-ink/[0.08]"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5 items-start">
            {visibleVideos.map((entry) => (
              <ReelCard
                key={entry.video.id}
                entry={entry}
                onOpen={(category, videoId) => {
                  setModalCategory(category)
                  setModalVideoId(videoId)
                }}
              />
            ))}
          </div>
        )}
      </div>

      {modalCategory && (
        <VideoModal
          category={modalCategory}
          initialVideoId={modalVideoId}
          isOpen={Boolean(modalCategory)}
          onClose={() => {
            setModalCategory(null)
            setModalVideoId(null)
          }}
        />
      )}
    </SectionShell>
  )
}
