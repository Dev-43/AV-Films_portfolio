'use client'

import Image from 'next/image'
import { filmmakers } from '@/data/filmmakers'
import SectionShell from '@/components/sections/SectionShell'

export default function Filmmakers() {
  return (
    <SectionShell
      id="filmmakers"
      label="The studio"
      watermark="03 · Studio"
    >
      <div className="relative w-full max-w-6xl mx-auto">
        <div className="relative z-10 flex flex-col gap-8 md:gap-10">
          {/* Header */}
          <div className="flex flex-col gap-2 max-w-xl">
            <span className="text-xs text-accent font-medium">
              Studio dossier
            </span>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-3xl md:text-5xl font-normal tracking-[-0.02em] text-ink text-balance"
            >
              The people behind the lens
            </h2>
            <p className="text-sm text-graphite text-pretty">
              Small, hands-on production unit in Pimpri, Pune handling lighting,
              camera direction, and post-production under one roof.
            </p>
          </div>

          {/* Two Editorial Profile Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">
            {filmmakers.map((filmmaker, idx) => {
              const displayName = filmmaker.name || filmmaker.fallbackTitle
              const hasWhatsApp =
                filmmaker.contacts.whatsapp && filmmaker.contacts.whatsapp !== '#'
              const hasInstagram =
                filmmaker.contacts.instagram && filmmaker.contacts.instagram !== '#'

              return (
                <article
                  key={filmmaker.id}
                  className="bg-mount/88 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-ink/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_6px_24px_rgba(31,27,22,0.06)] flex flex-col gap-5"
                >
                  <div className="relative w-full aspect-[4/5] rounded-[10px] overflow-hidden bg-linen photo-outline">
                    <Image
                      src={filmmaker.image}
                      alt={`${displayName}, ${filmmaker.role} at AV Films`}
                      fill
                      sizes="(max-width: 768px) 92vw, 44vw"
                      loading="lazy"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-col gap-3 flex-1 justify-between">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-accent">
                          {filmmaker.world === 'photo'
                            ? 'Photography'
                            : 'Film & Editing'}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums text-muted">
                          Unit 0{idx + 1}
                        </span>
                      </div>

                      <h3
                        style={{ fontFamily: 'var(--font-display)' }}
                        className="text-2xl md:text-3xl font-normal text-ink leading-tight"
                      >
                        {displayName}
                      </h3>

                      <p className="text-xs font-medium text-graphite">
                        {filmmaker.role}
                      </p>

                      <p
                        style={{ fontFamily: 'var(--font-display)' }}
                        className="text-base md:text-lg text-graphite leading-relaxed pt-1"
                      >
                        &ldquo;{filmmaker.philosophy}&rdquo;
                      </p>

                      {(filmmaker.contacts.phone || filmmaker.contacts.email) && (
                        <div className="flex flex-col gap-0.5 pt-2 text-xs font-mono tabular-nums text-graphite">
                          {filmmaker.contacts.phone && (
                            <a
                              href={`tel:${filmmaker.contacts.phone.replace(/\s+/g, '')}`}
                              className="min-h-[36px] inline-flex items-center hover:text-ink transition-colors duration-150 w-fit"
                            >
                              {filmmaker.contacts.phone}
                            </a>
                          )}
                          {filmmaker.contacts.email && (
                            <a
                              href={`mailto:${filmmaker.contacts.email}`}
                              className="min-h-[36px] inline-flex items-center hover:text-ink transition-colors duration-150 w-fit break-all"
                            >
                              {filmmaker.contacts.email}
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {(hasWhatsApp || hasInstagram) && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-2">
                        {hasWhatsApp && (
                          <a
                            href={filmmaker.contacts.whatsapp}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] px-4 rounded-[10px] bg-ink text-mount text-xs font-medium inline-flex items-center justify-center hover:bg-ink/90 active:scale-[0.97] transition-[transform,background-color] duration-150"
                          >
                            Message on WhatsApp
                          </a>
                        )}
                        {hasInstagram && (
                          <a
                            href={filmmaker.contacts.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] px-4 rounded-[10px] bg-linen text-ink border border-ink/[0.08] text-xs font-medium inline-flex items-center justify-center hover:bg-linen/80 active:scale-[0.97] transition-[transform,background-color] duration-150"
                          >
                            Instagram
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </SectionShell>
  )
}
