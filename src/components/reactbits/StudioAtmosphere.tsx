'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Particles from '@/components/reactbits/Particles'

gsap.registerPlugin(ScrollTrigger)

const ThreeOpticalBackdrop = dynamic(
  () => import('@/components/reactbits/ThreeOpticalBackdrop'),
  { ssr: false }
)
const VantaDaylightBackdrop = dynamic(
  () => import('@/components/reactbits/VantaDaylightBackdrop'),
  { ssr: false }
)

type BgMode = '1' | '1plus2' | '3'

const MOSAIC_ROWS = [
  [
    '/gallery/1 (1).webp',
    '/gallery/1 (4).webp',
    '/gallery/1 (13).webp',
    '/gallery/1 (8).webp',
  ],
  [
    '/gallery/1 (22).webp',
    '/gallery/1 (2).webp',
    '/gallery/1 (20).webp',
    '/gallery/1 (6).webp',
  ],
  [
    '/gallery/1 (9).webp',
    '/gallery/1 (28).webp',
    '/gallery/1 (16).webp',
    '/gallery/1 (32).webp',
  ],
] as const

const SECTION_WASHES: { id: string; gradient: string }[] = [
  {
    id: 'hero',
    gradient:
      'radial-gradient(circle at 78% 26%, rgba(230, 142, 54, 0.30) 0%, rgba(235, 178, 102, 0.12) 42%, transparent 68%)',
  },
  {
    id: 'photo-gallery',
    gradient:
      'radial-gradient(circle at 20% 35%, rgba(198, 92, 58, 0.25) 0%, rgba(226, 152, 92, 0.10) 44%, transparent 68%)',
  },
  {
    id: 'video-gallery',
    gradient:
      'radial-gradient(circle at 80% 40%, rgba(212, 118, 42, 0.28) 0%, rgba(184, 74, 39, 0.10) 44%, transparent 68%)',
  },
  {
    id: 'filmmakers',
    gradient:
      'radial-gradient(circle at 24% 48%, rgba(176, 136, 66, 0.26) 0%, rgba(218, 174, 108, 0.10) 44%, transparent 68%)',
  },
  {
    id: 'instagram',
    gradient:
      'radial-gradient(circle at 76% 36%, rgba(184, 74, 39, 0.24) 0%, rgba(230, 146, 76, 0.10) 44%, transparent 68%)',
  },
  {
    id: 'inquiry',
    gradient:
      'radial-gradient(circle at 50% 32%, rgba(224, 148, 68, 0.28) 0%, rgba(184, 74, 39, 0.09) 46%, transparent 70%)',
  },
]

export default function StudioAtmosphere() {
  const [activeSection, setActiveSection] = useState<string>('hero')
  const [bgMode, setBgMode] = useState<BgMode>('1plus2')
  const mosaicWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('bg')
    if (param === '1' || param === '1plus2' || param === '3') {
      setBgMode(param)
    }
  }, [])

  // Proposal 1 & 1+2: Lenis smooth scroll + GSAP ScrollTrigger scroll-linked mosaic depth
  useEffect(() => {
    if (bgMode !== '1' && bgMode !== '1plus2') return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      anchors: true,
    })

    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      if (mosaicWrapRef.current) {
        gsap.to(mosaicWrapRef.current, {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.1,
          },
        })
      }
    })

    return () => {
      ctx.revert()
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [bgMode])

  useEffect(() => {
    const els = SECTION_WASHES.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    )
    if (els.length === 0) return

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      {
        rootMargin: '-20% 0px -45% 0px',
        threshold: [0.05, 0.2, 0.45],
      }
    )

    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Proposal 3: Vanta.js Daylight Fog / Silk Shader */}
      {bgMode === '3' && <VantaDaylightBackdrop />}

      {/* Layer 1 (Proposal 1 & 1+2): Soft-Focus Moving Photo Mosaic with GSAP ScrollTrigger depth */}
      {(bgMode === '1' || bgMode === '1plus2') && (
        <div
          ref={mosaicWrapRef}
          className="absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div
            className={`w-[140vw] -rotate-6 scale-110 flex flex-col gap-4 md:gap-6 saturate-[1.32] ${
              bgMode === '1'
                ? 'opacity-[0.52] md:opacity-[0.58] blur-[5px] md:blur-[7px]'
                : 'opacity-[0.22] md:opacity-[0.26] blur-[12px] md:blur-[14px]'
            }`}
          >
            {MOSAIC_ROWS.map((row, rowIdx) => {
              const doubled = [...row, ...row]
              const rowAnimClass =
                rowIdx % 2 === 0 ? 'mosaic-row-left' : 'mosaic-row-right'
              return (
                <div
                  key={rowIdx}
                  className={`flex w-max gap-4 md:gap-6 ${rowAnimClass}`}
                >
                  {doubled.map((src, idx) => (
                    <div
                      key={`${rowIdx}-${idx}-${src}`}
                      className="relative w-52 h-36 sm:w-64 sm:h-44 md:w-80 md:h-52 rounded-2xl overflow-hidden shrink-0 bg-linen"
                    >
                      <Image
                        src={src}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 38vw, 24vw"
                        quality={60}
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Warm Archival Daylight Veil so foreground ink stays crisp while studio colors glow through */}
      <div
        className="absolute inset-0"
        style={{
          background:
            bgMode === '3'
              ? 'linear-gradient(180deg, rgba(247, 244, 238, 0.14) 0%, rgba(247, 244, 238, 0.08) 50%, rgba(247, 244, 238, 0.18) 100%)'
              : bgMode === '1plus2'
              ? 'linear-gradient(180deg, rgba(247, 244, 238, 0.36) 0%, rgba(247, 244, 238, 0.24) 50%, rgba(247, 244, 238, 0.38) 100%)'
              : 'linear-gradient(180deg, rgba(247, 244, 238, 0.48) 0%, rgba(247, 244, 238, 0.38) 50%, rgba(247, 244, 238, 0.50) 100%)',
        }}
      />

      {/* Proposal 2: Three.js Optical Lens Rings & Caustic Bokeh (above veil so 3D aperture rings read clearly) */}
      {bgMode === '1plus2' && <ThreeOpticalBackdrop />}

      {/* Layer 2: Option 3 — Section-Adaptive Ambient Color-Bleed Cross-Fade */}
      {SECTION_WASHES.map((wash) => (
        <div
          key={wash.id}
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
            activeSection === wash.id ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ background: wash.gradient }}
        />
      ))}

      {/* Layer 3: Architectural Camera Ground-Glass Viewfinder Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(31, 27, 22, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(31, 27, 22, 0.045) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage:
            'radial-gradient(ellipse 88% 82% at 50% 46%, #000 38%, transparent 96%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 88% 82% at 50% 46%, #000 38%, transparent 96%)',
        }}
      />

      {/* Layer 4: 35mm Archival Film-Edge Sprocket & Frame-Code Margin Rails (Desktop xl+) */}
      <div className="hidden xl:flex fixed inset-y-0 left-0 w-9 border-r border-ink/[0.08] bg-mount/40 backdrop-blur-[2px] flex-col items-center justify-between py-20">
        <div className="flex flex-col gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={`l-top-${i}`}
              className="w-2.5 h-1.5 rounded-[1.5px] border border-ink/25 bg-paper/50"
            />
          ))}
        </div>
        <span
          className="text-[9px] font-mono text-ink/40 tracking-[0.22em] whitespace-nowrap"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          AV FILMS · 35MM ARCHIVAL · PUNE 18.62°N
        </span>
        <div className="flex flex-col gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={`l-bot-${i}`}
              className="w-2.5 h-1.5 rounded-[1.5px] border border-ink/25 bg-paper/50"
            />
          ))}
        </div>
      </div>

      <div className="hidden xl:flex fixed inset-y-0 right-0 w-9 border-l border-ink/[0.08] bg-mount/40 backdrop-blur-[2px] flex-col items-center justify-between py-20">
        <div className="flex flex-col gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={`r-top-${i}`}
              className="w-2.5 h-1.5 rounded-[1.5px] border border-ink/25 bg-paper/50"
            />
          ))}
        </div>
        <span
          className="text-[9px] font-mono text-ink/40 tracking-[0.22em] whitespace-nowrap"
          style={{ writingMode: 'vertical-rl' }}
        >
          CONTACT SHEET · PORTRA 400 · EXP 01–34
        </span>
        <div className="flex flex-col gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={`r-bot-${i}`}
              className="w-2.5 h-1.5 rounded-[1.5px] border border-ink/25 bg-paper/50"
            />
          ))}
        </div>
      </div>

      {/* Optical Viewfinder Corner Brackets (Tablet & Mobile-safe framing) */}
      <div className="hidden sm:block xl:hidden absolute top-24 left-4 w-3.5 h-3.5 border-t border-l border-ink/20" />
      <div className="hidden sm:block xl:hidden absolute top-24 right-4 w-3.5 h-3.5 border-t border-r border-ink/20" />
      <div className="hidden sm:block xl:hidden absolute bottom-5 left-4 w-3.5 h-3.5 border-b border-l border-ink/20" />
      <div className="hidden sm:block xl:hidden absolute bottom-5 right-4 w-3.5 h-3.5 border-b border-r border-ink/20" />

      {/* Layer 5: Global Sunlit Lens Bokeh & Dust Motes */}
      <Particles variant="global" />
    </div>
  )
}
