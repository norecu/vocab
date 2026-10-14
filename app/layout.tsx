import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Noto_Sans, Noto_Sans_KR, Noto_Serif_KR } from 'next/font/google'
import { SiteHeader } from '@/components/vocab/site-header'
import { VocabProvider } from '@/lib/vocab-store'
import './globals.css'

const notoSansLatin = Noto_Sans({
  variable: '--font-noto-sans-latin',
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
})

const notoSans = Noto_Sans_KR({
  variable: '--font-noto-sans',
  weight: ['400', '500', '700'],
  preload: false,
  display: 'swap',
})

const notoSerif = Noto_Serif_KR({
  variable: '--font-noto-serif',
  weight: ['400', '600', '700'],
  preload: false,
  display: 'swap',
})

export const metadata: Metadata = {
  title: '단어장 — 나만의 영어 어휘 노트',
  description: '플래시카드와 단어 목록으로 영어 어휘를 차분하게 익히는 단어장',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f6f1e7',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className={`${notoSans.variable} ${notoSerif.variable} ${notoSansLatin.variable}`}>
      <body className="font-sans antialiased">
        <VocabProvider>
          <SiteHeader />
          <main>{children}</main>
        </VocabProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
