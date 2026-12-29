import type { Metadata } from 'next';
import Link from 'next/link';
import SeoPageShell from '@/components/SeoPageShell';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
  CAROUSEL_FAQS,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Free Instagram Carousel Maker Online (No Watermark)',
  description:
    'Free online Instagram carousel maker with no watermark and no app install. Drop 3–8 photos, hit Shuffle, export 4:5 carousel ZIPs or 9:16 story collages.',
  alternates: { canonical: '/instagram-carousel-maker' },
  openGraph: {
    title: 'Free Instagram Carousel Maker Online (No Watermark) | FANG XP',
    description:
      'Skip manual dragging in Canva. Drop 3–8 photos, hit Shuffle, and export crisp 4:5 carousel slides or a 9:16 story card locally in your browser.',
    url: `${SITE_URL}/instagram-carousel-maker`,
  },
};

const STEPS = [
  {
    name: 'Drop 3 to 8 photos',
    text: 'Open FANG XP and pick 3 to 8 JPG, PNG, or WebP shots from your phone or desktop. Add an issue title, date stamp, or short 1-line captions.',
  },
  {
    name: 'Pick a template and hit Shuffle',
    text: 'Choose from 7 editorial templates (including Crimson Cinema, PULSE Editorial, and Classic FANG Collage) and tap Shuffle until the spread feels right.',
  },
  {
    name: 'Dial in print texture and chaos',
    text: 'Toggle Paper Archive, Cut & Tape, or Minimal Print, then adjust surface grain (Matte, Grain, Wrinkled) and layout chaos (Neat, Scattered, Scrapbook).',
  },
  {
    name: 'Export 4:5 Carousel ZIP or 9:16 Story PNG',
    text: 'Open Export and download either your full 4:5 Instagram Carousel (cover, numbered pages, and back cover) as a ZIP, paired Double Spreads, or a single 9:16 vertical Story PNG.',
  },
];

export default function InstagramCarouselMakerPage() {
  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'FANG XP', path: '/' },
    { name: 'Instagram Carousel Maker', path: '/instagram-carousel-maker' },
  ]);
  const howTo = buildHowToJsonLd({
    name: 'How to make a 4:5 Instagram photo dump carousel in under 60 seconds',
    description:
      'Turn 3 to 8 raw camera-roll photos into an editorial Instagram carousel ZIP or 9:16 story card with FANG XP.',
    totalTime: 'PT1M',
    steps: STEPS,
  });
  const faqSchema = buildFaqJsonLd(CAROUSEL_FAQS);

  return (
    <SeoPageShell
      currentPath="/instagram-carousel-maker"
      windowTitle="C:\FANG\Guides\Instagram-Carousel-Maker"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbs, howTo, faqSchema]) }}
      />

      <h1 className="font-serif text-4xl leading-[1.02] sm:text-5xl">
        Turn a photo dump into a 4:5 Instagram carousel in under 60 seconds.
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#333]">
        Dragging photos around Canva or Figma takes twenty minutes. FANG XP is a{' '}
        <strong>free online Instagram carousel maker without watermarks</strong>, app installs, or
        login walls. Drop 3 to 8 photos in your mobile or desktop browser, hit Shuffle, and export
        numbered 4:5 PNG slides (also ready for TikTok Photo Mode) or a 9:16 Instagram story
        collage—plus share directly with native Web Share on mobile.
      </p>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">How to make a carousel post on Instagram</h2>
        <ol className="mt-4 space-y-4">
          {STEPS.map((step, i) => (
            <li key={step.name} className="border-2 border-[#111111] bg-[#f9f7f2] p-4">
              <div className="font-mono text-xs font-bold text-[#ff4d00]">
                STEP {String(i + 1).padStart(2, '0')}
              </div>
              <h3 className="mt-1 font-serif text-2xl">{step.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#333]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">Export formats included</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse border-2 border-[#111111] text-left text-sm">
            <thead>
              <tr className="bg-[#111111] text-white font-mono text-xs">
                <th className="border border-[#111111] p-3">Format</th>
                <th className="border border-[#111111] p-3">File Type</th>
                <th className="border border-[#111111] p-3">Best For</th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-white">
                <td className="border border-[#111111] p-3 font-bold">4:5 Carousel</td>
                <td className="border border-[#111111] p-3 font-mono text-xs">ZIP of PNGs</td>
                <td className="border border-[#111111] p-3">
                  Instagram feed photo dumps (Cover + 01–06 + Back)
                </td>
              </tr>
              <tr className="bg-[#f9f7f2]">
                <td className="border border-[#111111] p-3 font-bold">9:16 Story Card</td>
                <td className="border border-[#111111] p-3 font-mono text-xs">Single PNG</td>
                <td className="border border-[#111111] p-3">
                  Instagram Stories, WhatsApp Status, Discord recaps
                </td>
              </tr>
              <tr className="bg-white">
                <td className="border border-[#111111] p-3 font-bold">Double Spreads</td>
                <td className="border border-[#111111] p-3 font-mono text-xs">ZIP of PNGs</td>
                <td className="border border-[#111111] p-3">
                  Paired spreads for digital flipbooks (e.g., Flipsnack)
                </td>
              </tr>
              <tr className="bg-[#f9f7f2]">
                <td className="border border-[#111111] p-3 font-bold">8-Page Foldy Sheet</td>
                <td className="border border-[#111111] p-3 font-mono text-xs">A4 PNG</td>
                <td className="border border-[#111111] p-3">
                  Printing at home on one sheet of A4 paper
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 border-t-2 border-[#111111] pt-8">
        <h2 className="font-serif text-3xl">FAQ</h2>
        <div className="mt-4 space-y-5">
          {CAROUSEL_FAQS.map((item) => (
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
          Make a 4:5 carousel now →
        </Link>
        <Link
          href="/templates"
          className="inline-block border-2 border-[#111111] bg-white px-5 py-2.5 font-mono text-xs font-bold text-[#111111] hover:bg-[#f4f0e8]"
        >
          Browse all 7 templates
        </Link>
      </div>
    </SeoPageShell>
  );
}
