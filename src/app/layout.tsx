import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, DM_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const cormorant = Cormorant_Garamond({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const dmSans = DM_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '500'],
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F7F4EE',
}

export const metadata: Metadata = {
  title: 'AV Films — Commercial Photography & Film Studio in Pune',
  description:
    'Product photography, architectural & hospitality films, and vertical commercial reels shot in Pimpri, Pune.',
  openGraph: {
    title: 'AV Films — Commercial Photography & Film Studio in Pune',
    description:
      'Product photography, architectural & hospitality films, and vertical commercial reels shot in Pimpri, Pune.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'AV Films',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-paper text-ink antialiased">{children}</body>
    </html>
  )
}
