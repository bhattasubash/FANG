import type { Metadata } from 'next';
import Link from 'next/link';
import SeoPageShell from '@/components/SeoPageShell';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  ELECTRIC_ALT_FAQS,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Electric Zine Maker Alternative — Free Online (No Download)',
  description:
    'Looking for an online Electric Zine Maker alternative? FANG XP runs in any phone, Chromebook, or desktop browser—no download, 7 templates, IG carousels & PDF.',
  alternates: { canonical: '/electric-zine-maker-alternative' },
  openGraph: {
    type: 'article',
    title: 'Electric Zine Maker Alternative — Free Online | FANG XP',
    description:
      'Compare Electric Zine Maker (downloadable desktop art toy) vs FANG XP (browser-based photo zine maker with A4/Letter PDF & 4:5 Instagram carousels).',
    url: `${SITE_URL}/electric-zine-maker-alternative`,
  },
};

export default function ElectricZineMakerAlternativePage() {
  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'FANG XP', path: '/' },
    { name: 'Electric Zine Maker Alternative', path: '/electric-zine-maker-alternative' },
  ]);
  const article = buildArticleJsonLd({
    headline: 'Electric Zine Maker Alternative: Free Browser-Based Comparison',
    description:
      'Honest comparison of Electric Zine Maker vs FANG XP for mobile users, Chromebooks, classrooms, and photo-roll zines.',
    path: '/electric-zine-maker-alternative',
  });
  const faqSchema = buildFaqJsonLd(ELECTRIC_ALT_FAQS);

  return (
    <SeoPageShell
      currentPath="/compare"
      windowTitle="C:\FANG\Electric-Zine-Maker-Alternative"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbs, article, faqSchema]),
        }}
      />

      <h1 className="font-serif text-4xl leading-[1.02] sm:text-5xl">
        A free browser alternative to Electric Zine Maker (no download).
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#333]">
        <strong>Electric Zine Maker</strong> (by alienmelon / Nathalie Lawhead) is a beloved, free
        desktop art toy—and if you want playful brushes, glitch distortions, and hand-drawn weirdness
        on Mac or Windows, you should still download it. If you are on a <strong>phone</strong>,{' '}
        <strong>Chromebook</strong>, or <strong>school computer</strong> and want to turn 3 to 8
        photos into an editorial zine right inside your browser, <strong>FANG XP</strong> fills that
        exact gap.
      </p>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">Electric Zine Maker vs FANG XP</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse border-2 border-[#111111] text-left text-sm">
            <thead>
              <tr className="bg-[#111111] font-mono text-xs text-white">
                <th className="border border-[#111111] p-3">Feature</th>
                <th className="border border-[#111111] p-3">FANG XP</th>
                <th className="border border-[#111111] p-3">Electric Zine Maker</th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-white">
                <td className="border border-[#111111] p-3 font-bold">Install / Platform</td>
                <td className="border border-[#111111] p-3">
                  100% browser (iPhone, Android, Chromebook, Mac, Windows)
                </td>
                <td className="border border-[#111111] p-3">Downloadable desktop app (itch.io)</td>
              </tr>
              <tr className="bg-[#f9f7f2]">
                <td className="border border-[#111111] p-3 font-bold">Price &amp; Account</td>
                <td className="border border-[#111111] p-3">Free · No login · No watermark</td>
                <td className="border border-[#111111] p-3">Free (pay-what-you-want)</td>
              </tr>
              <tr className="bg-white">
                <td className="border border-[#111111] p-3 font-bold">Best Starting Point</td>
                <td className="border border-[#111111] p-3">
                  3–8 camera-roll photos + 1-line captions
                </td>
                <td className="border border-[#111111] p-3">
                  Blank art canvas, drawing, stamps &amp; glitch tools
                </td>
              </tr>
              <tr className="bg-[#f9f7f2]">
                <td className="border border-[#111111] p-3 font-bold">Layout Speed</td>
                <td className="border border-[#111111] p-3">
                  7 editorial templates + one-tap Shuffle (&lt;60s)
                </td>
                <td className="border border-[#111111] p-3">Manual playful art-toy crafting</td>
              </tr>
              <tr className="bg-white">
                <td className="border border-[#111111] p-3 font-bold">Print Exports</td>
                <td className="border border-[#111111] p-3">
                  Auto-rotated A4 &amp; US Letter 8-page PDF/PNG
                </td>
                <td className="border border-[#111111] p-3">
                  Multiple folded print layouts (8-page, accordion, etc.)
                </td>
              </tr>
              <tr className="bg-[#f9f7f2]">
                <td className="border border-[#111111] p-3 font-bold">Social Exports</td>
                <td className="border border-[#111111] p-3">
                  4:5 IG Carousel ZIP, 9:16 Story PNG, Double Spreads ZIP
                </td>
                <td className="border border-[#111111] p-3">Standard PNG / printable sheets</td>
              </tr>
              <tr className="bg-white">
                <td className="border border-[#111111] p-3 font-bold">Privacy &amp; Saving</td>
                <td className="border border-[#111111] p-3">
                  Local-first (IndexedDB) + editable .fang backups
                </td>
                <td className="border border-[#111111] p-3">Offline local desktop files</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">When to pick FANG XP</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#333]">
          <li>You are on a phone, iPad, or locked-down school Chromebook where installs are blocked.</li>
          <li>You already have 3 to 8 photos and want an editorial spread in under a minute.</li>
          <li>You want both a printable A4/US Letter 8-page PDF and a 4:5 Instagram carousel ZIP.</li>
          <li>You want local-first privacy with zero cloud uploads and zero sign-up.</li>
        </ul>
        <p className="mt-4 text-sm text-[#333]">
          Want to see how both stack up against Dirty Little Zine, Zineroo, Fanzines.app, Canva, and
          Figma? Check our full{' '}
          <Link href="/compare" className="underline hover:text-[#ff4d00]">
            13-tool free zine maker comparison
          </Link>
          .
        </p>
      </section>

      <section className="mt-10 border-t-2 border-[#111111] pt-8">
        <h2 className="font-serif text-3xl">FAQ</h2>
        <div className="mt-4 space-y-5">
          {ELECTRIC_ALT_FAQS.map((item) => (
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
          Launch FANG XP in browser →
        </Link>
        <Link
          href="/foldy-zine-maker"
          className="inline-block border-2 border-[#111111] bg-white px-5 py-2.5 font-mono text-xs font-bold text-[#111111] hover:bg-[#f4f0e8]"
        >
          8-page foldy PDF guide
        </Link>
      </div>
    </SeoPageShell>
  );
}
