'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'

const NAV_LINKS = [
  { id: 'photo-gallery', label: 'Stills', href: '#photo-gallery' },
  { id: 'video-gallery', label: 'Reels', href: '#video-gallery' },
  { id: 'filmmakers', label: 'Studio', href: '#filmmakers' },
  { id: 'instagram', label: 'Instagram', href: '#instagram' },
] as const

const OBSERVED_IDS = [
  'hero',
  'photo-gallery',
  'video-gallery',
  'filmmakers',
  'instagram',
  'inquiry',
] as const

export default function Navbar() {
  const [activeId, setActiveId] = useState<string>('hero')

  useEffect(() => {
    const elements = OBSERVED_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    )
    if (elements.length === 0) return

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    )

    elements.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <header className="sticky top-0 z-40 w-full bg-mount/85 backdrop-blur-md border-b border-ink/[0.08] shadow-[0_2px_16px_rgba(31,27,22,0.04)]">
      {/* Primary Bar */}
      <div className="h-14 md:h-16 max-w-7xl w-full mx-auto px-4 md:px-8 flex items-center justify-between gap-3">
        <a
          href="#hero"
          className="inline-flex items-center gap-2.5 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink rounded-lg shrink-0"
        >
          <span className="size-7 bg-ink rounded-lg p-1 relative flex items-center justify-center shrink-0">
            <Image
              src="/images/logo.png"
              alt="AV Films mark"
              width={20}
              height={20}
              priority
              unoptimized
              className="object-contain"
            />
          </span>
          <span className="font-medium text-base text-ink tracking-tight">
            AV Films
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:inline-block w-px h-3.5 bg-ink/15"
          />
          <span className="hidden sm:inline text-xs text-muted">
            Pimpri, Pune
          </span>
        </a>

        {/* Desktop Centered Pill Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-linen/80 border border-ink/[0.06]"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className={`min-h-[34px] px-3.5 rounded-lg text-sm font-medium inline-flex items-center gap-1.5 transition-[background-color,color,box-shadow] duration-150 ${
                  isActive
                    ? 'bg-mount text-ink shadow-[0_1px_2px_rgba(31,27,22,0.08)]'
                    : 'text-graphite hover:text-ink'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="w-[5px] h-[5px] rounded-full bg-accent shrink-0"
                  />
                )}
                <span>{link.label}</span>
              </a>
            )
          })}
        </nav>

        <a
          href="#inquiry"
          aria-current={activeId === 'inquiry' ? 'location' : undefined}
          className={`min-h-[38px] md:min-h-[40px] px-4 rounded-lg text-xs md:text-sm font-medium inline-flex items-center justify-center active:scale-[0.97] transition-[transform,background-color] duration-150 shrink-0 ${
            activeId === 'inquiry'
              ? 'bg-accent text-mount'
              : 'bg-ink text-mount hover:bg-ink/90'
          }`}
        >
          Book a shoot
        </a>
      </div>

      {/* Mobile Sticky Section Pill Row */}
      <nav
        aria-label="Mobile section navigation"
        className="md:hidden border-t border-ink/[0.05] px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {NAV_LINKS.map((link) => {
          const isActive = activeId === link.id
          return (
            <a
              key={link.href}
              href={link.href}
              aria-current={isActive ? 'location' : undefined}
              className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium shrink-0 inline-flex items-center gap-1.5 transition-[background-color,color] duration-150 ${
                isActive
                  ? 'bg-ink text-mount'
                  : 'bg-linen/70 text-graphite hover:text-ink'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="w-1 h-1 rounded-full bg-accent shrink-0"
                />
              )}
              <span>{link.label}</span>
            </a>
          )
        })}
      </nav>
    </header>
  )
}
