'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { instagramConfig, type InstagramLivePost } from '@/data/instagram'
import SectionShell from '@/components/sections/SectionShell'

interface InstagramResponse {
  configured: boolean
  handle: string
  profileUrl: string
  posts: InstagramLivePost[]
}

function InstagramLineIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

export default function InstagramFeed() {
  const [feed, setFeed] = useState<InstagramResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/instagram')
      .then((res) => res.json())
      .then((data: InstagramResponse) => {
        setFeed(data)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }, [])

  const posts = feed?.posts ?? []
  const isConfigured = Boolean(feed?.configured && posts.length > 0)

  return (
    <SectionShell
      id="instagram"
      label="Instagram feed"
      watermark="04 · Journal"
    >
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-6 md:gap-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs text-accent font-medium">
              Live social journal
            </span>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-3xl md:text-5xl font-normal tracking-[-0.02em] text-ink text-balance"
            >
              Recent reels on {instagramConfig.handle}
            </h2>
          </div>

          <a
            href={instagramConfig.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 rounded-[10px] bg-mount border border-ink/[0.08] text-xs md:text-sm font-medium text-ink inline-flex items-center gap-2 self-start sm:self-auto hover:bg-linen active:scale-[0.97] transition-[transform,background-color] duration-150"
          >
            <InstagramLineIcon />
            <span>Open {instagramConfig.handle}</span>
          </a>
        </div>

        {/* Feed State */}
        {loading ? (
          <div className="flex gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="w-[46vw] sm:w-[30vw] md:w-auto shrink-0 aspect-[9/16] rounded-2xl bg-linen border border-ink/[0.08]"
              />
            ))}
          </div>
        ) : isConfigured ? (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 md:grid md:grid-cols-3 lg:grid-cols-6 md:overflow-visible">
            {posts.slice(0, 6).map((post) => (
              <a
                key={post.id}
                href={post.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="snap-start w-[52vw] sm:w-[34vw] md:w-auto shrink-0 bg-mount rounded-2xl p-1.5 border border-ink/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-ink/20 active:scale-[0.98] transition-[transform,border-color] duration-150 flex flex-col gap-1.5"
              >
                <div className="relative w-full aspect-[9/16] rounded-[10px] overflow-hidden bg-stage photo-outline">
                  <Image
                    src={post.thumbnailUrl}
                    alt={post.caption || 'AV Films Instagram post'}
                    fill
                    sizes="(max-width: 768px) 52vw, 18vw"
                    className="object-cover"
                  />
                  {post.videoUrl && (
                    <video
                      src={post.videoUrl}
                      muted
                      loop
                      playsInline
                      preload="none"
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
                </div>
                <p className="px-1 pb-0.5 text-xs text-graphite line-clamp-2 leading-snug">
                  {post.caption}
                </p>
              </a>
            ))}
          </div>
        ) : (
          /* Honest zero-slop profile card when live IG feed env vars are not yet connected */
          <div className="bg-mount rounded-2xl p-6 md:p-8 border border-ink/[0.08] shadow-[0_2px_12px_rgba(31,27,22,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex flex-col gap-1.5 max-w-lg">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-ink">
                <InstagramLineIcon />
                <span>{instagramConfig.displayName}</span>
                <span className="font-mono text-muted">{instagramConfig.handle}</span>
              </div>
              <p className="text-sm text-graphite text-pretty">
                {instagramConfig.bio}. Follow our Instagram profile for recent
                vertical reels, lighting breakdowns, and behind-the-scenes clips.
              </p>
            </div>

            <a
              href={instagramConfig.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-5 rounded-[10px] bg-ink text-mount text-xs md:text-sm font-medium inline-flex items-center justify-center gap-2 shrink-0 hover:bg-ink/90 active:scale-[0.97] transition-[transform,background-color] duration-150"
            >
              <InstagramLineIcon />
              <span>Follow {instagramConfig.handle} on Instagram</span>
            </a>
          </div>
        )}
      </div>
    </SectionShell>
  )
}
