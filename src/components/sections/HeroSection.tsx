'use client'

import Image from 'next/image'
import MaskedBackdrop from '@/components/reactbits/MaskedBackdrop'
import Particles from '@/components/reactbits/Particles'

const NAV_LINKS = [
  { label: 'Stills', href: '#photo-gallery' },
  { label: 'Reels', href: '#video-gallery' },
  { label: 'Studio', href: '#filmmakers' },
  { label: 'Instagram', href: '#instagram' },
] as const

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-dvh w-full bg-paper overflow-hidden flex flex-col justify-between"
    >
      <MaskedBackdrop src="/gallery/1 (4).webp" />
      <Particles />

      {/* Quiet Top Bar */}
      <header className="h-14 md:h-16 max-w-7xl w-full mx-auto px-4 md:px-8 flex items-center justify-between border-b border-ink/[0.08] relative z-10">
        <a
          href="#hero"
          className="inline-flex items-center gap-2.5 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink rounded-lg"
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

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm text-graphite"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-ink transition-colors duration-150"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="#inquiry"
          className="min-h-[40px] px-4 rounded-lg bg-ink text-mount text-xs md:text-sm font-medium inline-flex items-center justify-center hover:bg-ink/90 active:scale-[0.97] transition-[transform,background-color] duration-150"
        >
          Book a shoot
        </a>
      </header>

      {/* Main Hero Grid */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-8 pt-6 pb-20 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10 flex-1">
        {/* Copy Column */}
        <div className="lg:col-span-6 flex flex-col items-start text-left gap-5">
          <div className="inline-flex items-center gap-2 text-xs text-graphite">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
            />
            <span>Commercial photography &amp; film studio · Pune</span>
          </div>

          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-[2.35rem] sm:text-5xl lg:text-[3.75rem] leading-[1.05] tracking-[-0.02em] font-normal text-ink text-balance"
          >
            Product stills and commercial films shot with real light
          </h1>

          <p className="text-sm md:text-base text-graphite leading-relaxed max-w-md text-pretty">
            From studio product campaigns to hotel walkthroughs and vertical
            brand reels — planned, lit, and edited in Pune.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 w-full sm:w-auto">
            <a
              href="#inquiry"
              className="min-h-[48px] px-6 rounded-[10px] bg-ink text-mount text-sm font-medium inline-flex items-center justify-center flex-1 sm:flex-initial hover:bg-ink/90 active:scale-[0.97] transition-[transform,background-color] duration-150"
            >
              Book a shoot
            </a>
            <a
              href="#video-gallery"
              className="min-h-[48px] px-5 rounded-[10px] bg-linen text-ink border border-ink/[0.08] text-sm font-medium inline-flex items-center justify-center flex-1 sm:flex-initial hover:bg-linen/80 active:scale-[0.97] transition-[transform,background-color] duration-150"
            >
              Watch commercial reels
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-muted font-mono tabular-nums">
            <span>34 studio frames</span>
            <span aria-hidden="true">·</span>
            <span>13 commercial reels</span>
            <span aria-hidden="true">·</span>
            <span>Direct WhatsApp booking</span>
          </div>
        </div>

        {/* Archival Contact Sheet Trio */}
        <div className="lg:col-span-6 w-full">
          <div className="grid grid-cols-12 gap-2.5 md:gap-3 items-end">
            {/* Portrait Contact Print */}
            <a
              href="#photo-gallery"
              className="col-span-5 bg-mount rounded-2xl p-1.5 border border-ink/[0.08] shadow-[0_4px_16px_rgba(31,27,22,0.05)] block group active:scale-[0.98] transition-transform duration-150"
            >
              <div className="aspect-[3/4] rounded-[10px] overflow-hidden relative photo-outline bg-linen">
                <Image
                  src="/gallery/1 (13).webp"
                  alt="AV Films portrait product photography frame"
                  fill
                  priority
                  sizes="(max-width: 1024px) 40vw, 22vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between px-1 pt-1.5 text-[11px] text-muted font-mono tabular-nums">
                <span>Frame 13</span>
                <span>Portrait</span>
              </div>
            </a>

            {/* Landscape Stacked Prints */}
            <div className="col-span-7 bg-mount rounded-2xl p-1.5 border border-ink/[0.08] shadow-[0_8px_24px_rgba(31,27,22,0.07)]">
              <div className="aspect-[16/10] rounded-[10px] overflow-hidden relative photo-outline bg-linen">
                <Image
                  src="/gallery/1 (4).webp"
                  alt="AV Films ceramic studio lighting frame"
                  fill
                  priority
                  sizes="(max-width: 1024px) 55vw, 30vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between px-1 py-1 text-[11px] text-muted font-mono tabular-nums">
                <span>Frame 04</span>
                <span>Studio light</span>
              </div>

              <div className="aspect-[16/10] rounded-[10px] overflow-hidden relative photo-outline bg-linen mt-0.5">
                <Image
                  src="/gallery/1 (22).webp"
                  alt="AV Films studio object photography showcase"
                  fill
                  sizes="(max-width: 1024px) 55vw, 30vw"
                  className="object-cover"
                />
                <a
                  href="#photo-gallery"
                  className="absolute bottom-2 right-2 min-h-[32px] px-2.5 rounded-md bg-ink/85 text-mount text-[11px] font-mono tabular-nums inline-flex items-center hover:bg-ink active:scale-[0.97] transition-[transform,background-color] duration-150"
                >
                  View all 34 frames →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
