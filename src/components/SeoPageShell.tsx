import Link from 'next/link';
import type { ReactNode } from 'react';
import { ASSETS } from '@/lib/constants';
import SupportActions from './SupportActions';

interface SeoPageShellProps {
  currentPath: string;
  windowTitle: string;
  children: ReactNode;
}

const NAV_LINKS = [
  { href: '/', label: 'Open App' },
  { href: '/templates', label: 'Templates' },
  { href: '/photo-dump-maker', label: 'Photo Dump' },
  { href: '/instagram-carousel-maker', label: 'IG Carousel' },
  { href: '/foldy-zine-maker', label: 'Foldy PDF' },
  { href: '/compare', label: 'Compare' },
  { href: '/blog', label: 'Blog' },
];

export default function SeoPageShell({
  currentPath,
  windowTitle,
  children,
}: SeoPageShellProps) {
  return (
    <div className="seo-page-root min-h-dvh bg-[#f4f0e8] text-[#111111]">
      <header className="sticky top-0 z-30 border-b-2 border-[#111111] bg-[#f4f0e8]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-3">
          <Link href="/" className="flex items-center gap-2.5 text-[#111111] no-underline">
            <img
              src={ASSETS.logos.snake}
              alt="FANG XP digital zine maker emblem"
              className="fang-ink-mark h-8 w-auto object-contain"
            />
            <span className="font-display text-xl tracking-wide">FANG XP</span>
          </Link>

          <nav aria-label="Guide navigation" className="flex flex-wrap items-center gap-4">
            {NAV_LINKS.map((item) => {
              const active = item.href === currentPath;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`font-mono text-xs transition-colors ${
                    active
                      ? 'border-b-2 border-[#ff4d00] pb-0.5 font-bold text-[#111111]'
                      : 'text-[#444] hover:text-[#111111]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
        <div className="border-2 border-[#111111] bg-white shadow-[6px_6px_0px_#111111]">
          <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#245edc] px-4 py-2 text-white">
            <span className="font-mono text-xs font-bold">{windowTitle}</span>
            <Link
              href="/"
              className="border border-white/80 bg-[#dc5428] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white hover:bg-[#b83f1a]"
            >
              Launch Studio →
            </Link>
          </div>
          <div className="p-6 sm:p-10">{children}</div>
        </div>
      </main>

      <footer className="border-t-2 border-[#111111] bg-[#ebe5d8] py-8">
        <div className="mx-auto flex max-w-4xl flex-col justify-between gap-6 px-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-display text-lg">FANG XP — DIY DIGITAL ZINE PRESS</p>
            <p className="mt-1 max-w-md font-mono text-xs text-[#444]">
              Free · Runs in your browser · No login · Nothing leaves your device.
            </p>
            <div className="mt-3">
              <SupportActions />
            </div>
            <div className="mt-4">
              <a
                href="https://www.nxgntools.com/tools/fang-xp?utm_source=fang-xp"
                target="_blank"
                rel="noopener"
                style={{ display: 'inline-block', width: 'auto' }}
              >
                <img
                  src="https://www.nxgntools.com/api/embed/fang-xp?type=LAUNCHING_SOON_ON"
                  alt="Launching soon on NxGn Tools"
                  style={{ height: '48px', width: 'auto' }}
                />
              </a>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
            <Link href="/" className="underline underline-offset-4 hover:text-[#ff4d00]">
              Zine Maker
            </Link>
            <Link href="/templates" className="underline underline-offset-4 hover:text-[#ff4d00]">
              Templates
            </Link>
            <Link
              href="/photo-dump-maker"
              className="underline underline-offset-4 hover:text-[#ff4d00]"
            >
              Photo Dump
            </Link>
            <Link
              href="/instagram-carousel-maker"
              className="underline underline-offset-4 hover:text-[#ff4d00]"
            >
              4:5 IG Carousel
            </Link>
            <Link
              href="/foldy-zine-maker"
              className="underline underline-offset-4 hover:text-[#ff4d00]"
            >
              A4 Foldy Sheet
            </Link>
            <Link href="/compare" className="underline underline-offset-4 hover:text-[#ff4d00]">
              Compare Tools
            </Link>
            <Link
              href="/electric-zine-maker-alternative"
              className="underline underline-offset-4 hover:text-[#ff4d00]"
            >
              Electric Zine Alt
            </Link>
            <Link href="/blog" className="underline underline-offset-4 hover:text-[#ff4d00]">
              Blog &amp; Guides
            </Link>
            <Link
              href="/what-is-a-zine"
              className="underline underline-offset-4 hover:text-[#ff4d00]"
            >
              What Is a Zine?
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
