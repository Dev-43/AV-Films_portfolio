'use client'

import { useState } from 'react'
import SectionShell from '@/components/sections/SectionShell'
import MaskedBackdrop from '@/components/reactbits/MaskedBackdrop'

type ServiceType = 'photography' | 'videography' | 'both'

interface FormState {
  services: ServiceType
  name: string
  phone: string
  email: string
  date: string
  location: string
  message: string
}

interface FormErrors {
  name?: string
  phone?: string
  email?: string
}

const SERVICE_OPTIONS: { id: ServiceType; label: string }[] = [
  { id: 'photography', label: 'Photography' },
  { id: 'videography', label: 'Videography' },
  { id: 'both', label: 'Both' },
]

const CITY_CHIPS = ['Pimpri / Pune', 'Mumbai', 'Outstation'] as const

function validateForm(form: FormState): FormErrors {
  const errs: FormErrors = {}
  if (!form.name || form.name.trim().length < 2) {
    errs.name = 'Enter your name (at least 2 characters)'
  }
  if (!form.phone || form.phone.replace(/\D/g, '').length < 10) {
    errs.phone = 'Enter a 10-digit phone or WhatsApp number'
  }
  if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errs.email = 'Enter a valid email address'
  }
  return errs
}

export default function InquirySection() {
  const [form, setForm] = useState<FormState>({
    services: 'both',
    name: '',
    phone: '',
    email: '',
    date: '',
    location: 'Pimpri / Pune',
    message: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validateForm(form)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setSubmitting(true)
    try {
      fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      }).catch(() => {
        // Silent email backup
      })

      const serviceLabel =
        form.services === 'photography'
          ? 'Photography'
          : form.services === 'videography'
          ? 'Videography'
          : 'Photography & Videography'

      const whatsAppText = [
        'Hello AV Films,',
        'I would like to inquire about booking a shoot.',
        '',
        `- Name: ${form.name.trim()}`,
        `- Phone: ${form.phone.trim()}`,
        `- Email: ${form.email.trim()}`,
        `- Service: ${serviceLabel}`,
        `- Preferred Date: ${form.date || 'Flexible'}`,
        `- Location: ${form.location.trim() || 'Pune'}`,
        `- Project Notes: ${form.message.trim() || 'None'}`,
      ].join('\n')

      window.open(
        `https://wa.me/917517218149?text=${encodeURIComponent(whatsAppText)}`,
        '_blank',
        'noopener,noreferrer'
      )
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SectionShell id="inquiry" label="Book a shoot">
      <div className="relative w-full max-w-3xl mx-auto">
        <MaskedBackdrop
          src="/gallery/1 (22).webp"
          opacityClass="opacity-[0.08]"
          position="center"
        />

        <div className="relative z-10 flex flex-col gap-6 md:gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-xs text-accent font-medium">
              Direct booking
            </span>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-3xl md:text-5xl font-normal tracking-[-0.02em] text-ink text-balance"
            >
              Book a shoot in under a minute
            </h2>
            <p className="text-sm text-graphite text-pretty">
              Select your shoot type and send your brief directly to our
              WhatsApp desk.
            </p>
          </div>

          <div className="bg-mount rounded-2xl p-5 md:p-8 border border-ink/[0.08] shadow-[0_4px_20px_rgba(31,27,22,0.04)]">
            {submitted ? (
              <div className="py-6 flex flex-col items-start gap-4">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-accent">
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-accent"
                  />
                  <span>Inquiry ready on WhatsApp</span>
                </div>
                <h3
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-2xl md:text-3xl text-ink font-normal"
                >
                  Thank you, {form.name.trim()}.
                </h3>
                <p className="text-sm text-graphite max-w-md text-pretty">
                  Your shoot brief has been prepared for WhatsApp (+91 75172
                  18149). If WhatsApp did not open automatically, use the button
                  below.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="https://wa.me/917517218149"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-5 rounded-[10px] bg-ink text-mount text-xs md:text-sm font-medium inline-flex items-center justify-center hover:bg-ink/90 active:scale-[0.97] transition-[transform,background-color] duration-150"
                  >
                    Open WhatsApp chat
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="min-h-[44px] px-4 rounded-[10px] bg-linen text-ink border border-ink/[0.08] text-xs md:text-sm font-medium hover:bg-linen/80 active:scale-[0.97] transition-[transform,background-color] duration-150 cursor-pointer"
                  >
                    Send another brief
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                {/* 1-Tap Service Segmented Picker */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-ink">
                    Service type
                  </span>
                  <div
                    role="group"
                    aria-label="Service type"
                    className="grid grid-cols-3 gap-2"
                  >
                    {SERVICE_OPTIONS.map((opt) => {
                      const active = form.services === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateField('services', opt.id)}
                          className={`min-h-[44px] px-3 rounded-[10px] text-xs md:text-sm font-medium border transition-colors duration-150 cursor-pointer active:scale-[0.98] ${
                            active
                              ? 'bg-ink text-mount border-ink'
                              : 'bg-linen text-graphite border-ink/[0.08] hover:text-ink'
                          }`}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Contact Fields (16px text-base prevents iOS Safari zoom) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="inquiry-name"
                      className="text-xs font-medium text-ink"
                    >
                      Name *
                    </label>
                    <input
                      id="inquiry-name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'inquiry-name-err' : undefined}
                      className={`w-full min-h-[44px] rounded-[10px] bg-linen/70 border px-3.5 py-2.5 text-base md:text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink/40 transition-colors duration-150 ${
                        errors.name ? 'border-accent' : 'border-ink/[0.08]'
                      }`}
                    />
                    {errors.name && (
                      <span
                        id="inquiry-name-err"
                        className="text-xs text-accent"
                      >
                        {errors.name}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="inquiry-phone"
                      className="text-xs font-medium text-ink"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="inquiry-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="+91 98000 00000"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'inquiry-phone-err' : undefined}
                      className={`w-full min-h-[44px] rounded-[10px] bg-linen/70 border px-3.5 py-2.5 text-base md:text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink/40 transition-colors duration-150 ${
                        errors.phone ? 'border-accent' : 'border-ink/[0.08]'
                      }`}
                    />
                    {errors.phone && (
                      <span
                        id="inquiry-phone-err"
                        className="text-xs text-accent"
                      >
                        {errors.phone}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="inquiry-email"
                      className="text-xs font-medium text-ink"
                    >
                      Email *
                    </label>
                    <input
                      id="inquiry-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@brand.com"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'inquiry-email-err' : undefined}
                      className={`w-full min-h-[44px] rounded-[10px] bg-linen/70 border px-3.5 py-2.5 text-base md:text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink/40 transition-colors duration-150 ${
                        errors.email ? 'border-accent' : 'border-ink/[0.08]'
                      }`}
                    />
                    {errors.email && (
                      <span
                        id="inquiry-email-err"
                        className="text-xs text-accent"
                      >
                        {errors.email}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="inquiry-date"
                      className="text-xs font-medium text-ink"
                    >
                      Preferred date (optional)
                    </label>
                    <input
                      id="inquiry-date"
                      type="date"
                      value={form.date}
                      onChange={(e) => updateField('date', e.target.value)}
                      className="w-full min-h-[44px] rounded-[10px] bg-linen/70 border border-ink/[0.08] px-3.5 py-2.5 text-base md:text-sm text-ink focus:outline-none focus:border-ink/40 transition-colors duration-150"
                    />
                  </div>
                </div>

                {/* Location with Quick Chips */}
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="inquiry-location"
                      className="text-xs font-medium text-ink"
                    >
                      Shoot city or venue
                    </label>
                    <div className="flex items-center gap-1.5">
                      {CITY_CHIPS.map((city) => (
                        <button
                          key={city}
                          type="button"
                          onClick={() => updateField('location', city)}
                          className={`min-h-[30px] px-2.5 rounded-md text-[11px] font-medium border transition-colors duration-150 cursor-pointer ${
                            form.location === city
                              ? 'bg-ink text-mount border-ink'
                              : 'bg-paper text-graphite border-ink/[0.08] hover:text-ink'
                          }`}
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="inquiry-location"
                    type="text"
                    placeholder="City or venue"
                    value={form.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    className="w-full min-h-[44px] rounded-[10px] bg-linen/70 border border-ink/[0.08] px-3.5 py-2.5 text-base md:text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink/40 transition-colors duration-150"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="inquiry-message"
                    className="text-xs font-medium text-ink"
                  >
                    Project details (optional)
                  </label>
                  <textarea
                    id="inquiry-message"
                    rows={3}
                    placeholder="Product count, reel deliverables, or reference link"
                    value={form.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    className="w-full rounded-[10px] bg-linen/70 border border-ink/[0.08] px-3.5 py-2.5 text-base md:text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink/40 transition-colors duration-150 resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-muted">
                    Replies directly from +91 75172 18149
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[48px] px-6 rounded-[10px] bg-ink text-mount text-sm font-medium inline-flex items-center justify-center hover:bg-ink/90 active:scale-[0.97] transition-[transform,background-color] duration-150 cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? 'Preparing brief' : 'Send brief via WhatsApp'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </SectionShell>
  )
}
