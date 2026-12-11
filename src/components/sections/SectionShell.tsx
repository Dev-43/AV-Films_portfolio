import type { ReactNode } from 'react'

type SectionShellProps = {
  id: string
  label?: string
  watermark?: string
  bgClass?: string
  minHeightClass?: string
  children?: ReactNode
}

export default function SectionShell({
  id,
  label,
  watermark,
  bgClass = 'bg-transparent',
  minHeightClass = 'py-16 md:py-24',
  children,
}: SectionShellProps) {
  return (
    <section
      id={id}
      aria-label={label}
      className={`relative w-full max-w-full min-w-0 overflow-x-clip scroll-mt-24 md:scroll-mt-16 flex flex-col items-center justify-center px-4 md:px-6 lg:px-8 xl:px-14 ${minHeightClass} ${bgClass}`}
    >
      {watermark && (
        <div
          aria-hidden="true"
          style={{ fontFamily: 'var(--font-display)' }}
          className="pointer-events-none select-none absolute top-6 md:top-10 right-4 md:right-12 xl:right-16 text-[3.75rem] sm:text-[5.5rem] lg:text-[7.5rem] leading-none font-normal tracking-[-0.03em] text-ink/[0.065] whitespace-nowrap z-0"
        >
          {watermark}
        </div>
      )}
      <div className="relative z-10 w-full flex flex-col items-center">
        {children}
      </div>
    </section>
  )
}
