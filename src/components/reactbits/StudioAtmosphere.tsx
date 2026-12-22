'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Particles from '@/components/reactbits/Particles'

gsap.registerPlugin(ScrollTrigger)

const UnifiedStudioCanvas = dynamic(
  () => import('@/components/reactbits/UnifiedStudioCanvas'),
  { ssr: false }
)

const SECTION_WASHES: { id: string; gradient: string }[] = [
  {
    id: 'hero',
    gradient:
      'radial-gradient(circle at 78% 26%, rgba(230, 142, 54, 0.24) 0%, rgba(235, 178, 102, 0.10) 42%, transparent 68%)',
  },
  {
    id: 'video-gallery',
    gradient:
      'radial-gradient(circle at 80% 40%, rgba(212, 118, 42, 0.24) 0%, rgba(184, 74, 39, 0.09) 44%, transparent 68%)',
  },
  {
    id: 'photo-gallery',
    gradient:
      'radial-gradient(circle at 20% 35%, rgba(198, 92, 58, 0.22) 0%, rgba(226, 152, 92, 0.09) 44%, transparent 68%)',
  },
  {
    id: 'filmmakers',
    gradient:
      'radial-gradient(circle at 24% 48%, rgba(176, 136, 66, 0.22) 0%, rgba(218, 174, 108, 0.09) 44%, transparent 68%)',
  },
  {
    id: 'instagram',
    gradient:
      'radial-gradient(circle at 76% 36%, rgba(184, 74, 39, 0.20) 0%, rgba(230, 146, 76, 0.09) 44%, transparent 68%)',
  },
  {
    id: 'inquiry',
    gradient:
      'radial-gradient(circle at 50% 32%, rgba(224, 148, 68, 0.24) 0%, rgba(184, 74, 39, 0.08) 46%, transparent 70%)',
  },
]

export default function StudioAtmosphere() {
  const [activeSection, setActiveSection] = useState<string>('hero')

  // Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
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

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])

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
      {/* Unified Single-WebGL Canvas: Vanta-style silk waves + 3D Optical Lens Rings */}
      <UnifiedStudioCanvas />

      {/* Subtle Warm Daylight Veil for foreground ink readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(247, 244, 238, 0.16) 0%, rgba(247, 244, 238, 0.10) 50%, rgba(247, 244, 238, 0.18) 100%)',
        }}
      />

      {/* Section-Adaptive Ambient Color-Bleed Cross-Fade */}
      {SECTION_WASHES.map((wash) => (
        <div
          key={wash.id}
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
            activeSection === wash.id ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ background: wash.gradient }}
        />
      ))}

      {/* Architectural Camera Ground-Glass Viewfinder Grid */}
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

      {/* 35mm Archival Film-Edge Sprocket & Frame-Code Margin Rails (Desktop xl+) */}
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

      {/* Global Sunlit Lens Bokeh & Dust Motes */}
      <Particles variant="global" />
    </div>
  )
}
