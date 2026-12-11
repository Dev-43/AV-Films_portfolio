'use client'

import Image from 'next/image'

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-[calc(100dvh-6rem)] md:min-h-[calc(100dvh-4rem)] w-full bg-transparent overflow-hidden flex flex-col justify-center xl:px-10"
    >
      {/* Editorial Watermark */}
      <div
        aria-hidden="true"
        style={{ fontFamily: 'var(--font-display)' }}
        className="pointer-events-none select-none absolute top-4 md:top-8 left-4 md:left-10 xl:left-16 text-[3.5rem] sm:text-[5.5rem] lg:text-[7.5rem] leading-none font-normal tracking-[-0.03em] text-ink/[0.055] whitespace-nowrap z-0"
      >
        Pune · Studio
      </div>

      {/* Main Hero Grid */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-8 pt-6 pb-12 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center relative z-10">
        {/* Frosted Archival Copy Card — razor-sharp over the soft-focus moving photo mosaic */}
        <div className="lg:col-span-6 flex flex-col items-start text-left gap-5 bg-mount/78 backdrop-blur-md rounded-3xl p-5 sm:p-7 md:p-8 border border-ink/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_12px_36px_rgba(31,27,22,0.07)]">
          <div className="inline-flex items-center gap-2 text-xs text-graphite font-medium">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
            />
            <span>Commercial photography &amp; film studio · Pune</span>
          </div>

          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-[2.25rem] sm:text-5xl lg:text-[3.5rem] leading-[1.05] tracking-[-0.02em] font-normal text-ink text-balance"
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
              className="min-h-[48px] px-5 rounded-[10px] bg-linen/90 text-ink border border-ink/[0.08] text-sm font-medium inline-flex items-center justify-center flex-1 sm:flex-initial whitespace-nowrap hover:bg-linen active:scale-[0.97] transition-[transform,background-color] duration-150"
            >
              Watch reels
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-muted font-mono tabular-nums">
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
              className="col-span-5 bg-mount/92 backdrop-blur-md rounded-2xl p-1.5 border border-ink/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_24px_rgba(31,27,22,0.08)] block group active:scale-[0.98] transition-transform duration-150"
            >
              <div className="aspect-[3/4] rounded-[10px] overflow-hidden relative photo-outline bg-linen">
                <Image
                  src="/gallery/1 (13).webp"
                  alt="AV Films portrait product photography frame"
                  fill
                  priority
                  unoptimized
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
            <div className="col-span-7 bg-mount/92 backdrop-blur-md rounded-2xl p-1.5 border border-ink/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_12px_30px_rgba(31,27,22,0.09)]">
              <div className="aspect-[16/10] rounded-[10px] overflow-hidden relative photo-outline bg-linen">
                <Image
                  src="/gallery/1 (4).webp"
                  alt="AV Films ceramic studio lighting frame"
                  fill
                  priority
                  unoptimized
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
                  priority
                  unoptimized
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
