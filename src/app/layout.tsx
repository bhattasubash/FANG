import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { Anton, DM_Sans, Instrument_Serif, JetBrains_Mono } from 'next/font/google';
import {
  buildHomeJsonLd,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from '@/lib/seo';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-sans-print',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'free digital zine maker',
    'online zine maker',
    'zine maker no login',
    'photo dump carousel maker',
    '4:5 Instagram carousel generator',
    '8-page foldy zine maker',
    'A4 printable mini zine',
    'US Letter printable mini zine',
    'scrapbook dump maker',
    'browser zine editor',
    'editorial photo collage',
  ],
  authors: [{ name: 'Subash Bhatta' }],
  creator: 'FANG XP',
  publisher: 'FANG XP',
  alternates: {
    canonical: '/',
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
      'LIkkuSKUCJgnR2kpZhZYUcdgCLtj1kYo3ITz0VUYk2s',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        type: 'image/jpeg',
        alt: 'FANG XP — Free digital zine maker for 4:5 Instagram carousels, 9:16 stories, and A4 or US Letter 8-page foldy zines.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/og-image.jpg'],
  },
  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#245edc',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildHomeJsonLd();

  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${anton.variable} ${jetbrainsMono.variable} ${dmSans.variable}`}
      data-tod="day"
    >
      <body className="antialiased selection:bg-[#316ac5] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
