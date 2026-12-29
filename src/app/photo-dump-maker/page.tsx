import type { Metadata } from 'next';
import Link from 'next/link';
import SeoPageShell from '@/components/SeoPageShell';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
  PHOTO_DUMP_FAQS,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Free Photo Dump Collage Maker (IG, TikTok & Print)',
  description:
    'Free online photo dump collage maker with no login or watermarks. Turn 3–8 camera-roll shots into 4:5 IG carousels, TikTok slides, or A4/Letter PDF zines.',
  alternates: { canonical: '/photo-dump-maker' },
  openGraph: {
    title: 'Free Photo Dump Collage Maker (IG, TikTok & Print) | FANG XP',
    description:
      'Skip generic grid apps. Drop 3–8 photos, tap Shuffle, and export crisp 4:5 Instagram dumps, TikTok carousels, 9:16 stories, or printable 8-page PDF zines.',
    url: `${SITE_URL}/photo-dump-maker`,
  },
};

const DUMP_STEPS = [
  {
    name: 'Select 3 to 8 camera-roll shots',
    text: 'Drop your weekend photos, trip highlights, film scans, or blurry night snaps (JPG, PNG, or WebP). Everything compresses locally inside your browser.',
  },
  {
    name: 'Add a date stamp and optional 1-line notes',
    text: 'Name your issue (e.g., "Sunday dump", "December recap"), keep the auto date stamp, and add short captions or lyrics per shot—or leave them blank.',
  },
  {
    name: 'Pick a template and hit Shuffle',
    text: 'Swap between 7 editorial templates (Color-Block Essay, Crimson Cinema, Listen to the Light, First Gen Collage, PULSE Editorial, Quiet Lookbook, Classic FANG Collage) and tap Shuffle until the composition clicks.',
  },
  {
    name: 'Export for feeds or print',
    text: 'Save a 4:5 Instagram Carousel ZIP, a 9:16 Story PNG for WhatsApp and IG, paired Double Spreads ZIP, or a printable A4 / US Letter 8-page foldy zine.',
  },
];

export default function PhotoDumpMakerPage() {
  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'FANG XP', path: '/' },
    { name: 'Photo Dump Maker', path: '/photo-dump-maker' },
  ]);
  const howTo = buildHowToJsonLd({
    name: 'How to turn a camera roll into an editorial photo dump',
    description:
      'Create a magazine-style photo dump carousel or printable mini-zine from 3 to 8 photos directly in your browser with no login.',
    totalTime: 'PT1M',
    steps: DUMP_STEPS,
  });
  const faqSchema = buildFaqJsonLd(PHOTO_DUMP_FAQS);

  return (
    <SeoPageShell
      currentPath="/photo-dump-maker"
      windowTitle="C:\FANG\Guides\Photo-Dump-Maker"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbs, howTo, faqSchema]) }}
      />

      <h1 className="font-serif text-4xl leading-[1.02] sm:text-5xl">
        Turn your messy camera roll into a photo dump worth keeping.
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#333]">
        Most photo dump tools stop at a plain Instagram grid. FANG XP turns 3 to 8 raw photos into
        an editorial mini-zine inside your browser—with 7 magazine templates, paper grain and tape
        textures, one-tap Shuffle, zero login, and exports for <strong>both</strong> social feeds
        and A4 / US Letter print.
      </p>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">4 steps from camera roll to posted</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-2">
          {DUMP_STEPS.map((step, i) => (
            <li key={step.name} className="border-2 border-[#111111] bg-[#f9f7f2] p-4">
              <div className="font-mono text-xs font-bold text-[#ff4d00]">
                STEP {String(i + 1).padStart(2, '0')}
              </div>
              <h3 className="mt-1 font-serif text-xl">{step.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#333]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">Why FANG XP stands out for photo dumps</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="border-2 border-[#111111] bg-white p-4">
            <h3 className="font-mono text-xs font-bold text-[#ff4d00]">ZERO DRAGGING</h3>
            <p className="mt-1.5 text-sm text-[#333]">
              Deterministic Shuffle PRNG recomposes spreads in one tap instead of 20 minutes of
              dragging boxes in Canva or Figma.
            </p>
          </div>
          <div className="border-2 border-[#111111] bg-white p-4">
            <h3 className="font-mono text-xs font-bold text-[#ff4d00]">LOCAL-FIRST PRIVACY</h3>
            <p className="mt-1.5 text-sm text-[#333]">
              No sign-up, no watermarks, and no cloud buckets. Photos compress, compose, and save to
              IndexedDB right on your device.
            </p>
          </div>
          <div className="border-2 border-[#111111] bg-white p-4">
            <h3 className="font-mono text-xs font-bold text-[#ff4d00]">FEED + PRINT</h3>
            <p className="mt-1.5 text-sm text-[#333]">
              Post the 4:5 carousel ZIP or 9:16 story card online—then print the exact same issue
              on one A4 or US Letter sheet.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10 border-t-2 border-[#111111] pt-8">
        <h2 className="font-serif text-3xl">FAQ</h2>
        <div className="mt-4 space-y-5">
          {PHOTO_DUMP_FAQS.map((item) => (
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
          Drop your roll now →
        </Link>
        <Link
          href="/blog/2026-year-in-review-photo-dump"
          className="inline-block border-2 border-[#111111] bg-white px-5 py-2.5 font-mono text-xs font-bold text-[#111111] hover:bg-[#f4f0e8]"
        >
          2026 recap dump guide
        </Link>
        <Link
          href="/templates"
          className="inline-block border-2 border-[#111111] bg-white px-5 py-2.5 font-mono text-xs font-bold text-[#111111] hover:bg-[#f4f0e8]"
        >
          Photo dump templates
        </Link>
        <Link
          href="/compare"
          className="inline-block border-2 border-[#111111] bg-white px-5 py-2.5 font-mono text-xs font-bold text-[#111111] hover:bg-[#f4f0e8]"
        >
          Compare photo dump &amp; zine tools
        </Link>
      </div>
    </SeoPageShell>
  );
}
