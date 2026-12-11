'use client'

const DOCK_ITEMS = [
  { label: 'Stills', href: '#photo-gallery', primary: false },
  { label: 'Reels', href: '#video-gallery', primary: false },
  { label: 'Studio', href: '#filmmakers', primary: false },
  { label: 'Book', href: '#inquiry', primary: true },
] as const

export default function MobileDock() {
  return (
    <div
      className="md:hidden fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pointer-events-none"
      style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
    >
      <nav
        aria-label="Mobile quick navigation"
        className="pointer-events-auto flex items-center gap-1 rounded-2xl p-1.5 bg-mount/95 backdrop-blur-md border border-ink/[0.08] shadow-[0_8px_24px_rgba(31,27,22,0.08)]"
      >
        {DOCK_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={
              item.primary
                ? 'min-h-[44px] px-4 rounded-[10px] bg-ink text-mount text-xs font-medium inline-flex items-center justify-center active:scale-[0.97] transition-[transform,opacity] duration-150'
                : 'min-h-[44px] px-3.5 rounded-[10px] text-ink text-xs font-medium inline-flex items-center justify-center hover:bg-linen active:scale-[0.97] transition-[transform,background-color] duration-150'
            }
          >
            {item.label}
          </a>
        ))}
      </nav>
    </div>
  )
}
