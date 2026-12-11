'use client'

import Particles from '@/components/reactbits/Particles'

export default function StudioAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Layer 1: Sunlit Studio Fresnel & Golden-Hour Light Leaks */}
      <div
        className="absolute -top-[12%] -right-[10%] w-[78vw] h-[65vh] md:w-[55vw] md:h-[70vh] rounded-full studio-drift"
        style={{
          background:
            'radial-gradient(circle, rgba(235, 166, 78, 0.26) 0%, rgba(235, 166, 78, 0.09) 45%, transparent 72%)',
        }}
      />

      <div
        className="absolute top-[28%] -left-[15%] w-[70vw] h-[55vh] md:w-[46vw] md:h-[60vh] rounded-full studio-drift-reverse"
        style={{
          background:
            'radial-gradient(circle, rgba(184, 74, 39, 0.15) 0%, rgba(184, 74, 39, 0.05) 45%, transparent 72%)',
        }}
      />

      <div
        className="absolute -bottom-[12%] right-[5%] w-[75vw] h-[55vh] md:w-[50vw] md:h-[60vh] rounded-full studio-drift"
        style={{
          background:
            'radial-gradient(circle, rgba(218, 152, 74, 0.20) 0%, rgba(239, 233, 223, 0.40) 50%, transparent 74%)',
        }}
      />

      {/* Layer 2: Architectural Camera Ground-Glass Viewfinder Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(31, 27, 22, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(31, 27, 22, 0.04) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage:
            'radial-gradient(ellipse 85% 80% at 50% 45%, #000 35%, transparent 95%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 80% at 50% 45%, #000 35%, transparent 95%)',
        }}
      />

      {/* Optical Viewfinder Corner Brackets */}
      <div className="hidden sm:block absolute top-20 left-4 w-3 h-3 border-t border-l border-ink/15" />
      <div className="hidden sm:block absolute top-20 right-4 w-3 h-3 border-t border-r border-ink/15" />
      <div className="hidden sm:block absolute bottom-5 left-4 w-3 h-3 border-b border-l border-ink/15" />
      <div className="hidden sm:block absolute bottom-5 right-4 w-3 h-3 border-b border-r border-ink/15" />

      {/* Layer 3: Global Sunlit Lens Bokeh & Dust Motes */}
      <Particles variant="global" />
    </div>
  )
}
