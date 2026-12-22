'use client'

import Image from 'next/image'
import { instagramConfig } from '@/data/instagram'

const NAV_LINKS = [
  { label: 'Commercial reels', href: '#video-gallery' },
  { label: 'Stills gallery', href: '#photo-gallery' },
  { label: 'The studio', href: '#filmmakers' },
  { label: 'Instagram', href: '#instagram' },
  { label: 'Book a shoot', href: '#inquiry' },
] as const

export default function Footer() {
  return (
    <footer
      id="footer"
      className="w-full bg-mount/60 backdrop-blur-xs border-t border-ink/[0.08] pt-12 pb-12 px-4 md:px-8"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 items-start">
          {/* Brand & Studio Contact */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="size-7 bg-ink rounded-lg p-1 relative flex items-center justify-center shrink-0">
                <Image
                  src="/images/logo.png"
                  alt="AV Films mark"
                  width={20}
                  height={20}
                  unoptimized
                  className="object-contain"
                />
              </span>
              <span className="font-medium text-base text-ink">AV Films</span>
            </div>

            <p className="text-sm text-graphite max-w-xs leading-relaxed text-pretty">
              Commercial photography and film production studio in Pimpri, Pune,
              Maharashtra.
            </p>

            <div className="flex flex-col gap-1 text-sm font-mono tabular-nums text-ink">
              <a
                href="tel:+918767336032"
                className="min-h-[44px] inline-flex items-center hover:text-accent transition-colors duration-150 w-fit"
              >
                +91 87673 36032 · Ankush Mourya
              </a>
              <a
                href="tel:+917517218149"
                className="min-h-[44px] inline-flex items-center hover:text-accent transition-colors duration-150 w-fit"
              >
                +91 75172 18149 · Vedant Waghmare
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-4 flex flex-col gap-3">
            <span className="text-xs font-medium text-muted">Sections</span>
            <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-6 gap-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="min-h-[40px] inline-flex items-center text-sm text-graphite hover:text-ink transition-colors duration-150"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Direct Actions */}
          <div className="md:col-span-3 flex flex-col gap-3 md:items-end">
            <span className="text-xs font-medium text-muted">Direct desk</span>
            <a
              href="https://wa.me/917517218149"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 rounded-[10px] bg-ink text-mount text-xs md:text-sm font-medium inline-flex items-center justify-center hover:bg-ink/90 active:scale-[0.97] transition-[transform,background-color] duration-150 w-full md:w-auto"
            >
              Chat on WhatsApp
            </a>
            <a
              href={instagramConfig.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 rounded-[10px] bg-mount border border-ink/[0.08] text-xs md:text-sm font-medium text-ink inline-flex items-center justify-center hover:bg-linen active:scale-[0.97] transition-[transform,background-color] duration-150 w-full md:w-auto"
            >
              {instagramConfig.handle} on Instagram
            </a>
          </div>
        </div>

        {/* 35mm Archival Contact-Sheet Perforation Strip */}
        <div
          aria-hidden="true"
          className="w-full overflow-hidden flex items-center gap-2 opacity-25 pt-2"
        >
          {Array.from({ length: 48 }).map((_, i) => (
            <span
              key={i}
              className="w-4 h-2.5 rounded-[2px] border border-ink/50 shrink-0"
            />
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono tabular-nums text-muted">
          <span>© {new Date().getFullYear()} AV Films · Pimpri, Pune</span>
          <span>Photography &amp; Commercial Film</span>
        </div>
      </div>
    </footer>
  )
}
