'use client'

import Image from 'next/image'

interface MaskedBackdropProps {
  src: string
  opacityClass?: string
  position?: 'right' | 'center'
}

export default function MaskedBackdrop({
  src,
  opacityClass = 'opacity-[0.14] md:opacity-[0.18]',
  position = 'right',
}: MaskedBackdropProps) {
  const radialOrigin = position === 'right' ? '70% 38%' : '50% 42%'
  const maskValue = `radial-gradient(ellipse 85% 75% at ${radialOrigin}, rgba(0, 0, 0, 1) 15%, rgba(0, 0, 0, 0.45) 58%, transparent 92%)`

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div
        className={`relative w-full h-full transition-transform duration-700 ease-out ${opacityClass}`}
        style={{
          maskImage: maskValue,
          WebkitMaskImage: maskValue,
        }}
      >
        <Image
          src={src}
          alt=""
          fill
          sizes="100vw"
          unoptimized
          className="object-cover saturate-[0.85] contrast-[0.95]"
        />
      </div>
      {/* Soft paper fade at bottom edge so section seams blend cleanly */}
      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background: 'linear-gradient(to bottom, transparent, #F7F4EE)',
        }}
      />
    </div>
  )
}
