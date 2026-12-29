import type { Metadata } from 'next';
import Link from 'next/link';
import SeoPageShell from '@/components/SeoPageShell';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  CANONICAL_DEFINITION,
  ZINE_HISTORY_FAQS,
} from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'What Is a Zine? History, Digital Zines & Local-First Privacy',
  description:
    'Learn what a zine is—from 1930s sci-fi bulletins and punk fanzines to browser-based online zines—and how FANG XP keeps your photos 100% on your device.',
  path: '/what-is-a-zine',
  ogTitle: 'What Is a Zine? | FANG XP',
  ogDescription:
    'Self-published booklets made outside commercial rules—now built straight from your camera roll in under 60 seconds with no login.',
});

export default function WhatIsAZinePage() {
  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'FANG XP', path: '/' },
    { name: 'What Is a Zine?', path: '/what-is-a-zine' },
  ]);
  const faqSchema = buildFaqJsonLd(ZINE_HISTORY_FAQS);

  return (
    <SeoPageShell currentPath="/what-is-a-zine" windowTitle="README.txt — What Is a Zine?">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbs, faqSchema]) }}
      />

      <h1 className="font-serif text-4xl leading-[1.02] sm:text-5xl">What is a zine?</h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#222]">
        A zine is a self-published, small-circulation booklet made outside commercial rules —
        photocopied, stapled, taped, and handed straight to friends.
      </p>

      <div className="mt-6 space-y-4 font-mono text-[13px] leading-relaxed text-[#222]">
        <p>
          From 1930s sci-fi bulletins, to carbon-paper copies of <em>Vice Versa</em> passed by hand,
          to 1970s punk fanzines (<em>Sniffin&apos; Glue</em>), to 1990s riot grrrl Xeroxed
          booklets (<em>Slant</em>), zines turned everyday camera rolls, typewriters, and tape into
          something permanent.
        </p>

        <blockquote className="border-l-4 border-[#ff4d00] bg-[#f4f0e8] px-4 py-3 italic">
          &quot;Zine-making isn&apos;t about rules or knowledge; it&apos;s about freedom and (guess
          what?) POWER.&quot;
        </blockquote>

        <h2 className="pt-4 font-serif text-3xl text-[#111111]">How FANG XP works</h2>
        <p>{CANONICAL_DEFINITION}</p>

        <ul className="list-disc space-y-1.5 pl-6">
          <li>Drop 3 to 8 raw camera-roll photos (messy works best).</li>
          <li>Pick one of 7 editorial templates and hit Shuffle until the spread hits.</li>
          <li>Swap Style (Paper Archive, Cut &amp; Tape, Minimal Print).</li>
          <li>Swap Texture (Matte, Grain, Wrinkled) and Chaos (Neat, Scattered, Scrapbook).</li>
          <li>
            Export 4:5 Carousel ZIPs, Double Spreads ZIPs, 9:16 Story PNGs, or A4 &amp; US Letter
            foldy sheets (PDF &amp; PNG).
          </li>
        </ul>
        <p>
          Ready to build your first issue? Follow our step-by-step guide on{' '}
          <Link href="/blog/how-to-make-a-zine" className="underline hover:text-[#ff4d00]">
            how to make a zine online free
          </Link>
          .
        </p>

        <h2 className="pt-4 font-serif text-3xl text-[#111111]">Local-first privacy</h2>
        <p>
          No login. No cloud uploads. Image compression, layout math, IndexedDB saving (&quot;Your
          Shelf&quot;), and PNG/ZIP export rendering all run directly inside your browser. Nothing
          leaves your device.
        </p>
      </div>

      <section className="mt-10 border-t-2 border-[#111111] pt-8">
        <h2 className="font-serif text-3xl">FAQ</h2>
        <div className="mt-4 space-y-5">
          {ZINE_HISTORY_FAQS.map((item) => (
            <div key={item.q} className="border-l-4 border-[#ff4d00] pl-4">
              <h3 className="font-mono text-sm font-bold text-[#111111]">{item.q}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#333]">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3 border-t-2 border-[#111111] pt-6">
        <Link
          href="/"
          className="inline-block border-2 border-[#111111] bg-[#111111] px-5 py-2.5 font-mono text-xs font-bold text-white hover:bg-[#ff4d00]"
        >
          Start Issue #01 →
        </Link>
        <Link
          href="/foldy-zine-maker"
          className="inline-block border-2 border-[#111111] bg-white px-5 py-2.5 font-mono text-xs font-bold text-[#111111] hover:bg-[#f4f0e8]"
        >
          Read A4 folding guide
        </Link>
      </div>
    </SeoPageShell>
  );
}
