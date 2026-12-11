import { NextResponse } from 'next/server'
import { Resend } from 'resend'

const ALLOWED_SERVICES = new Set(['photography', 'videography', 'both'])

function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const services = typeof body.services === 'string' ? body.services.trim() : ''
    const date = typeof body.date === 'string' ? body.date.trim() : ''
    const location = typeof body.location === 'string' ? body.location.trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''

    if (
      !name ||
      name.length > 120 ||
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !phone ||
      phone.length > 30 ||
      !ALLOWED_SERVICES.has(services)
    ) {
      return NextResponse.json(
        { error: 'Invalid or missing required field(s)' },
        { status: 400 }
      )
    }

    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      // Do not log PII payloads to stdout per secure logging rules
      console.warn('RESEND_API_KEY is not defined. Skipping backup email delivery.')
      return NextResponse.json({
        success: true,
        message: 'Inquiry recorded (email backup skipped - API key not configured)',
      })
    }

    const resend = new Resend(apiKey)

    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safePhone = escapeHtml(phone)
    const safeServices = escapeHtml(services)
    const safeDate = escapeHtml(date || 'Not specified')
    const safeLocation = escapeHtml(location || 'Not specified')
    const safeMessage = escapeHtml(message.slice(0, 2000) || 'None')

    const emailContent = `
      <h2>New Inquiry from AV Films Portfolio</h2>
      <p><strong>Name:</strong> ${safeName}</p>
      <p><strong>Email:</strong> ${safeEmail}</p>
      <p><strong>Phone:</strong> ${safePhone}</p>
      <p><strong>Services:</strong> ${safeServices}</p>
      <p><strong>Preferred Date:</strong> ${safeDate}</p>
      <p><strong>Location/Venue:</strong> ${safeLocation}</p>
      <p><strong>Message / Vision:</strong></p>
      <p>${safeMessage}</p>
    `

    const data = await resend.emails.send({
      from: 'AV Films Portfolio <onboarding@resend.dev>',
      to: 'avfilmsinquiry@gmail.com',
      subject: `New Portfolio Inquiry from ${safeName}`,
      html: emailContent,
    })

    return NextResponse.json({ success: true, data })
  } catch (error: unknown) {
    console.error('Error in inquiry submission:', error instanceof Error ? error.name : 'UnknownError')
    return NextResponse.json(
      { error: 'Failed to submit inquiry' },
      { status: 500 }
    )
  }
}
