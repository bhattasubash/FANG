import type { Metadata } from 'next';
import Link from 'next/link';
import SeoPageShell from '@/components/SeoPageShell';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
  SITE_URL,
  YEAR_IN_REVIEW_FAQS,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: '2026 Year-in-Review Photo Dump: Layouts, Captions & Print',
  description:
    'Turn 3–8 shots into a 2026 year-in-review photo dump carousel for Instagram, TikTok Photo Mode, or a printable A4/Letter 8-page zine—free with no login.',
  alternates: { canonical: '/blog/2026-year-in-review-photo-dump' },
  openGraph: {
    type: 'article',
    title: '2026 Year-in-Review Photo Dump: Layouts, Captions & Print | FANG XP',
    description:
      'Skip generic recap templates. Pick 3–8 favorite moments, add short captions, tap Shuffle, and export for IG, TikTok, or print.',
    url: `${SITE_URL}/blog/2026-year-in-review-photo-dump`,
  },
};

const STEPS = [
  {
    name: 'Pick 3 to 8 moments that actually mean something',
    text: 'Do not dump 20 screenshots. Choose one opening shot, two to five ordinary favorite memories (coffee, travel, blurry night flash), and one quiet closing frame.',
  },
  {
    name: 'Drop them into FANG XP (zero login, private)',
    text: 'Everything compresses and saves directly in your browser using IndexedDB, so personal year-end photos never upload to a remote server.',
  },
  {
    name: 'Name the issue "2026 Recap" and shuffle templates',
    text: 'Try Color-Block Essay for loud high-energy memories, Crimson Cinema for late-night film vibes, or Quiet Lookbook for calm architectural shots.',
  },
  {
    name: 'Export for feeds, stories, and real paper',
    text: 'Download a 4:5 Carousel ZIP (works cleanly on Instagram and TikTok Photo Mode with no watermark), a 9:16 Story PNG, or an A4/US Letter 8-page PDF booklet to hand to friends.',
  },
];

const CAPTION_IDEAS = [
  'proof i actually left the house in 2026',
  'eight frames, zero regrets',
  'best coffee, worst sleep, good people',
  'issue #12 — closing the roll',
  'kept the blurry ones on purpose',
  'small wins + loud nights',
  'same city, different light',
  'see you in issue #01',
];

export default function YearInReviewPhotoDumpPage() {
  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'FANG XP', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: '2026 Year-in-Review Photo Dump', path: '/blog/2026-year-in-review-photo-dump' },
  ]);
  const article = buildArticleJsonLd({
    headline: '2026 Year-in-Review Photo Dump: Layouts, Captions & Print',
    description:
      'A practical blueprint for building a tight 2026 recap carousel for Instagram, TikTok Photo Mode, or a printable 8-page mini zine.',
    path: '/blog/2026-year-in-review-photo-dump',
  });
  const howTo = buildHowToJsonLd({
    name: 'How to make a 2026 year-in-review photo dump in under 60 seconds',
    description:
      'Turn 3 to 8 favorite photos from 2026 into an editorial carousel ZIP, story card, or printable 8-page PDF keepsake.',
    totalTime: 'PT1M',
    steps: STEPS,
  });
  const faqSchema = buildFaqJsonLd(YEAR_IN_REVIEW_FAQS);

  return (
    <SeoPageShell
      currentPath="/blog"
      windowTitle="C:\FANG\Blog\2026-Year-in-Review-Photo-Dump"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbs, article, howTo, faqSchema]),
        }}
      />

      <p className="font-mono text-xs font-bold text-[#ff4d00]">SEASONAL GUIDE · DEC 2026 / JAN 2027</p>
      <h1 className="mt-2 font-serif text-4xl leading-[1.02] sm:text-5xl">
        2026 year-in-review photo dump: layouts, captions &amp; print keepsakes.
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#333]">
        Everyone posts the same glossy AI recap video at the end of December. A tight 3-to-8 photo
        editorial dump—styled like a real printed zine—stops thumbs faster, stays private inside
        your browser, and can be printed on a single sheet of A4 or US Letter paper.
      </p>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">Build your 2026 recap in 4 steps</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-2">
          {STEPS.map((step, i) => (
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
        <h2 className="font-serif text-3xl">Short photo dump captions that do not sound cheesy</h2>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {CAPTION_IDEAS.map((line) => (
            <li
              key={line}
              className="border-2 border-[#111111] bg-white px-3.5 py-2.5 font-mono text-xs text-[#222]"
            >
              &ldquo;{line}&rdquo;
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">Best templates for trip, monthly &amp; year-end dumps</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#333]">
          Pick{' '}
          <Link href="/templates" className="underline hover:text-[#ff4d00]">
            Color-Block Essay
          </Link>{' '}
          for high-energy travel dumps, <strong>Crimson Cinema</strong> for night flash and film
          scans, <strong>Listen to the Light</strong> for concert/street nights, or{' '}
          <strong>Classic FANG Collage</strong> for messy taped Polaroid recaps.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#333]">
          Want to hand friends a physical recap? Export the{' '}
          <Link href="/foldy-zine-maker" className="underline hover:text-[#ff4d00]">
            8-page A4 or US Letter foldy PDF
          </Link>{' '}
          instead of leaving your favorite memories buried in your camera roll.
        </p>
      </section>

      <section className="mt-10 border-t-2 border-[#111111] pt-8">
        <h2 className="font-serif text-3xl">FAQ</h2>
        <div className="mt-4 space-y-5">
          {YEAR_IN_REVIEW_FAQS.map((item) => (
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
          Start your 2026 recap issue →
        </Link>
        <Link
          href="/photo-dump-maker"
          className="inline-block border-2 border-[#111111] bg-white px-5 py-2.5 font-mono text-xs font-bold text-[#111111] hover:bg-[#f4f0e8]"
        >
          Photo dump maker guide
        </Link>
      </div>
    </SeoPageShell>
  );
}
