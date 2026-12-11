'use client'

import Image from 'next/image'

interface MaskedBackdropProps {
  src: string
  opacityClass?: string
  position?: 'right' | 'center'
}

export default function MaskedBackdrop({
  src,
  opacityClass = 'opacity-[0.16] md:opacity-[0.22]',
  position = 'right',
}: MaskedBackdropProps) {
  const radialOrigin = position === 'right' ? '70% 38%' : '50% 42%'
  const maskValue = `radial-gradient(ellipse 85% 75% at ${radialOrigin}, rgba(0, 0, 0, 1) 15%, rgba(0, 0, 0, 0.45) 58%, transparent 92%), linear-gradient(to bottom, rgba(0, 0, 0, 1) 70%, transparent 100%)`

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
          maskComposite: 'intersect',
          WebkitMaskComposite: 'source-in',
        }}
      >
        <Image
          src={src}
          alt=""
          fill
          sizes="100vw"
          unoptimized
          className="object-cover saturate-[0.9] contrast-[0.96]"
        />
      </div>
    </div>
  )
}
