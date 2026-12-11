import type { ReactNode } from 'react'

type SectionShellProps = {
  id: string
  label?: string
  bgClass?: string
  minHeightClass?: string
  children?: ReactNode
}

export default function SectionShell({
  id,
  label,
  bgClass = 'bg-transparent',
  minHeightClass = 'py-16 md:py-24',
  children,
}: SectionShellProps) {
  return (
    <section
      id={id}
      aria-label={label}
      className={`w-full max-w-full min-w-0 overflow-x-clip scroll-mt-24 md:scroll-mt-16 flex flex-col items-center justify-center px-4 md:px-6 lg:px-8 ${minHeightClass} ${bgClass}`}
    >
      {children}
    </section>
  )
}
