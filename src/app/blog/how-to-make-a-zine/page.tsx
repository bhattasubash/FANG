import type { Metadata } from 'next';
import Link from 'next/link';
import SeoPageShell from '@/components/SeoPageShell';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
  HOW_TO_MAKE_ZINE_FAQS,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: 'How to Make a Zine Online Free (Print & Digital Guide)',
  description:
    'Learn how to make a zine online free from 3–8 phone photos—no login, no Canva box-dragging. Export an 8-page A4 or US Letter PDF booklet or 4:5 IG carousel.',
  alternates: { canonical: '/blog/how-to-make-a-zine' },
  openGraph: {
    type: 'article',
    title: 'How to Make a Zine Online Free (Print & Digital Guide) | FANG XP',
    description:
      'Step-by-step guide to making a mini zine booklet on paper or as an online zine—covering photos, layout, page order, PDF printing, and IG carousels.',
    url: `${SITE_URL}/blog/how-to-make-a-zine`,
  },
};

const STEPS = [
  {
    name: 'Pick one small theme (and 3 to 8 photos)',
    text: 'A good mini zine is small on purpose: one weekend, one coffee walk, one roll of film, or one trip. Grab 3 to 8 JPG, PNG, or WebP shots straight from your camera roll.',
  },
  {
    name: 'Open a free online zine maker (no login)',
    text: 'Open FANG XP in any mobile or desktop browser. Your photos compress locally and stay on your device—nothing uploads to a server and no account is required.',
  },
  {
    name: 'Choose a template and hit Shuffle',
    text: 'Start with one of 7 editorial zine templates (such as Color-Block Essay, Crimson Cinema, or Classic FANG Collage). Tap Shuffle until the pacing, tilt, and negative space feel right.',
  },
  {
    name: 'Add an issue name, date stamp, and short lines',
    text: 'Give your booklet a blunt title ("Sunday dump", "Goa roll", "Late tea"), keep the date stamp, and add 1-line captions or lyrics where they help.',
  },
  {
    name: 'Export as an 8-page PDF booklet or digital carousel',
    text: 'Download your printable A4 or US Letter 8-page foldy sheet as a PDF (or PNG) for paper copies, plus a 4:5 Instagram Carousel ZIP, 9:16 Story card, or Double Spreads ZIP for digital sharing.',
  },
  {
    name: 'Print single-sided, cut once, and fold',
    text: 'Print landscape at 100% scale on 80–100 gsm copy paper. Fold into 8 panels, cut only the center horizontal crease between the middle two columns, open the slit into a diamond, and flatten into an 8-page booklet.',
  },
];

export default function HowToMakeAZineBlogPage() {
  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'FANG XP', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: 'How to Make a Zine', path: '/blog/how-to-make-a-zine' },
  ]);
  const article = buildArticleJsonLd({
    headline: 'How to Make a Zine Online Free (Print & Digital Guide)',
    description:
      'Step-by-step guide covering how to make a zine booklet, avoid upside-down layout mistakes, and publish online or on A4/US Letter paper without login.',
    path: '/blog/how-to-make-a-zine',
  });
  const howTo = buildHowToJsonLd({
    name: 'How to make a zine online free in under 60 seconds',
    description:
      'Turn 3 to 8 phone photos into a printable 8-page PDF zine booklet or shareable digital zine directly in your browser.',
    totalTime: 'PT1M',
    steps: STEPS,
  });
  const faqSchema = buildFaqJsonLd(HOW_TO_MAKE_ZINE_FAQS);

  return (
    <SeoPageShell
      currentPath="/blog"
      windowTitle="C:\FANG\Blog\How-to-Make-a-Zine"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbs, article, howTo, faqSchema]),
        }}
      />

      <p className="font-mono text-xs font-bold text-[#ff4d00]">UPDATED DEC 29, 2026 · 5 MIN READ</p>
      <h1 className="mt-2 font-serif text-4xl leading-[1.02] sm:text-5xl">
        How to make a zine online free (for print and digital feeds).
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#333]">
        Most beginners stall on the same two hurdles: staring at a blank Canva canvas for twenty
        minutes, or printing an 8-page zine where half the pages come out upside down. Here is the
        fastest way to make a zine booklet that looks deliberate—whether you want to hand a real
        folded copy to friends or post an online zine on Instagram.
      </p>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">First: pick print, digital, or both</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#333]">
          A classic zine lives on a single sheet of paper folded into eight pocket-sized pages. A
          modern online zine adapts that exact rhythm for screens—swipeable 4:5 slides, 9:16 story
          collages, or paired double spreads. You no longer have to choose one before you start.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse border-2 border-[#111111] text-left text-sm">
            <thead>
              <tr className="bg-[#111111] font-mono text-xs text-white">
                <th className="border border-[#111111] p-3">Output Format</th>
                <th className="border border-[#111111] p-3">Page / Slide Size</th>
                <th className="border border-[#111111] p-3">Best For</th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-white">
                <td className="border border-[#111111] p-3 font-bold">8-Page Foldy Sheet (PDF/PNG)</td>
                <td className="border border-[#111111] p-3 font-mono text-xs">
                  A4 (74.25 × 105 mm / panel) or US Letter (2.75 × 4.25 in / panel)
                </td>
                <td className="border border-[#111111] p-3">
                  Handing out physical mini-zines, workshops, classrooms, mail swaps
                </td>
              </tr>
              <tr className="bg-[#f9f7f2]">
                <td className="border border-[#111111] p-3 font-bold">4:5 Carousel (ZIP)</td>
                <td className="border border-[#111111] p-3 font-mono text-xs">4:5 portrait PNGs</td>
                <td className="border border-[#111111] p-3">
                  Instagram photo dumps and TikTok Photo Mode (no watermark)
                </td>
              </tr>
              <tr className="bg-white">
                <td className="border border-[#111111] p-3 font-bold">9:16 Story Card (PNG)</td>
                <td className="border border-[#111111] p-3 font-mono text-xs">9:16 vertical PNG</td>
                <td className="border border-[#111111] p-3">
                  Instagram Stories, WhatsApp Status, Discord recaps
                </td>
              </tr>
              <tr className="bg-[#f9f7f2]">
                <td className="border border-[#111111] p-3 font-bold">Double Spreads (ZIP)</td>
                <td className="border border-[#111111] p-3 font-mono text-xs">Paired landscape PNGs</td>
                <td className="border border-[#111111] p-3">
                  Digital flipbooks (Heyzine, Flipsnack) or portfolio archives
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">How to make a zine booklet step by step</h2>
        <ol className="mt-4 space-y-4">
          {STEPS.map((step, i) => (
            <li key={step.name} className="border-2 border-[#111111] bg-[#f9f7f2] p-4">
              <div className="font-mono text-xs font-bold text-[#ff4d00]">
                STEP {String(i + 1).padStart(2, '0')}
              </div>
              <h3 className="mt-1 font-serif text-2xl">{step.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#333]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">3 rules that make a photo zine actually feel printed</h2>
        <h3 className="mt-4 font-mono text-sm font-bold text-[#111111]">
          1. Sequence for contrast, not chronology
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-[#333]">
          Avoid placing four nearly identical wide shots back to back. Alternate a close-up texture
          with a wide street frame, then leave room for one quiet shot with a short note.
        </p>

        <h3 className="mt-4 font-mono text-sm font-bold text-[#111111]">
          2. Let paper grain and ink do the talking
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-[#333]">
          Phone photos often look sterile on pure white screens. Switching texture to{' '}
          <strong>Grain</strong> or <strong>Wrinkled</strong> and choosing a tight two-ink palette
          (like oxblood crimson or cobalt Risograph) immediately unifies messy mixed lighting.
        </p>

        <h3 className="mt-4 font-mono text-sm font-bold text-[#111111]">
          3. Skip the upside-down math on print day
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-[#333]">
          In a flat 8-page layout, pages 5, 4, 3, and 2 sit upside down on the top row while 6, 7,
          Back Cover (8), and Front Cover (1) sit upright below. Use our{' '}
          <Link href="/foldy-zine-maker" className="underline hover:text-[#ff4d00]">
            free 8-page zine template &amp; blank SVG map
          </Link>{' '}
          so rotation and cut guides happen automatically.
        </p>
      </section>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">Continue exploring</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#333]">
          <li>
            Browse all 7 starter layouts on{' '}
            <Link href="/templates" className="underline hover:text-[#ff4d00]">
              Free Zine Templates
            </Link>
            .
          </li>
          <li>
            Print a single-sheet test with our{' '}
            <Link href="/foldy-zine-maker" className="underline hover:text-[#ff4d00]">
              8-Page A4 &amp; US Letter Foldy Guide (PDF + SVG)
            </Link>
            .
          </li>
          <li>
            Export social slides with our{' '}
            <Link href="/instagram-carousel-maker" className="underline hover:text-[#ff4d00]">
              Free Instagram Carousel Maker
            </Link>
            .
          </li>
          <li>
            Compare browser and desktop options in{' '}
            <Link href="/compare" className="underline hover:text-[#ff4d00]">
              Best Free Zine Makers Compared
            </Link>{' '}
            or read{' '}
            <Link href="/electric-zine-maker-alternative" className="underline hover:text-[#ff4d00]">
              FANG XP vs Electric Zine Maker
            </Link>
            .
          </li>
        </ul>
      </section>

      <section className="mt-10 border-t-2 border-[#111111] pt-8">
        <h2 className="font-serif text-3xl">Frequently asked questions</h2>
        <div className="mt-4 space-y-5">
          {HOW_TO_MAKE_ZINE_FAQS.map((item) => (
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
          Make a zine online free →
        </Link>
        <Link
          href="/templates"
          className="inline-block border-2 border-[#111111] bg-white px-5 py-2.5 font-mono text-xs font-bold text-[#111111] hover:bg-[#f4f0e8]"
        >
          Pick a template
        </Link>
      </div>
    </SeoPageShell>
  );
}
