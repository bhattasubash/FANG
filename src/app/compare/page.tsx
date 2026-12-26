import type { Metadata } from 'next';
import Link from 'next/link';
import SeoPageShell from '@/components/SeoPageShell';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  COMPETITOR_ROWS,
  CORE_FAQS,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Best Free Zine & Photo Dump Makers Compared (2026)',
  description:
    'Compare FANG XP vs Electric Zine Maker, Canva, Figma, Fanzines.app, ShotEasy, Dirty Little Zine, Zineroo, Zeenster, Dump.cam, The ZineArranger, Heyzine & Flipsnack.',
  alternates: { canonical: '/compare' },
  openGraph: {
    title: 'Best Free Zine & Photo Dump Makers Compared (2026) | FANG XP',
    description:
      'Compare 12 browser zine and photo dump makers across A4/US Letter printing, 4:5 Instagram carousels, auto-layout templates, pricing, and privacy.',
    url: `${SITE_URL}/compare`,
  },
};

export default function ComparePage() {
  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'FANG XP', path: '/' },
    { name: 'Compare Zine Makers', path: '/compare' },
  ]);
  const faqSchema = buildFaqJsonLd(CORE_FAQS);

  return (
    <SeoPageShell
      currentPath="/compare"
      windowTitle="C:\FANG\Compare — Free Zine Makers Side by Side"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbs, faqSchema]) }}
      />

      <h1 className="font-serif text-4xl leading-[1.02] sm:text-5xl">
        Best free zine makers compared.
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#333]">
        The best free zine maker depends on whether you want a fast photo-roll layout for Instagram
        plus A4 print, a pure one-sheet foldy PDF, an imposition tool for an existing PDF, or a
        hosted business flipbook.
      </p>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse border-2 border-[#111111] text-left text-xs sm:text-sm">
          <thead>
            <tr className="bg-[#111111] font-mono text-[11px] text-white">
              <th className="border border-[#111111] p-3">Tool</th>
              <th className="border border-[#111111] p-3">Pricing</th>
              <th className="border border-[#111111] p-3">Social Exports</th>
              <th className="border border-[#111111] p-3">Print Formats</th>
              <th className="border border-[#111111] p-3">Auto-Layout</th>
              <th className="border border-[#111111] p-3">Privacy</th>
            </tr>
          </thead>
          <tbody>
            {COMPETITOR_ROWS.map((row, idx) => (
              <tr
                key={row.name}
                className={
                  row.name === 'FANG XP'
                    ? 'bg-[#fff2e8] font-medium'
                    : idx % 2 === 0
                      ? 'bg-white'
                      : 'bg-[#f9f7f2]'
                }
              >
                <td className="border border-[#111111] p-3">
                  <div className="font-bold text-[#111111]">{row.name}</div>
                  <div className="mt-0.5 text-[11px] text-[#555]">{row.focus}</div>
                </td>
                <td className="border border-[#111111] p-3">{row.pricing}</td>
                <td className="border border-[#111111] p-3">{row.socialExport}</td>
                <td className="border border-[#111111] p-3">{row.printExport}</td>
                <td className="border border-[#111111] p-3">{row.autoLayout}</td>
                <td className="border border-[#111111] p-3">{row.privacy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="border-2 border-[#111111] bg-[#f9f7f2] p-5">
          <h2 className="font-serif text-2xl">Pick FANG XP when…</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#333]">
            <li>You are starting from 3 to 8 phone photos or a weekend photo dump.</li>
            <li>You want 4:5 Instagram carousels, 9:16 stories, and A4 or US Letter foldy sheets.</li>
            <li>You prefer 7 editorial templates and one-tap Shuffle over manual box dragging.</li>
            <li>You want zero login and 100% browser-only privacy.</li>
          </ul>
        </div>
        <div className="border-2 border-[#111111] bg-white p-5">
          <h2 className="font-serif text-2xl">Pick another tool when…</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#333]">
            <li>You need print-shop CMYK, bleeds, or saddle-stitched/trifold specs: Zineroo.</li>
            <li>You want manual 8-page cut/fold PDFs with guides: Fanzines.app or Dirty Little Zine.</li>
            <li>You only want social polaroid scatter for up to 12 shots: ShotEasy or Dump.cam.</li>
            <li>You already built a PDF and need custom imposition: The ZineArranger.</li>
            <li>You design manually in pro tools or stock suites: Figma Zine Maker plugin or Canva.</li>
            <li>You want offline lo-fi drawing &amp; glitch art on desktop: Electric Zine Maker.</li>
            <li>You need hosted flipbooks or team analytics: Heyzine (ad-free free tier) or Flipsnack.</li>
          </ul>
        </div>
      </section>

      <section className="mt-10 border-t-2 border-[#111111] pt-8">
        <h2 className="font-serif text-3xl">FAQ</h2>
        <div className="mt-4 space-y-5">
          {CORE_FAQS.map((item) => (
            <div key={item.q} className="border-l-4 border-[#ff4d00] pl-4">
              <h3 className="font-mono text-sm font-bold text-[#111111]">{item.q}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#333]">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 border-t-2 border-[#111111] pt-6">
        <Link
          href="/"
          className="inline-block border-2 border-[#111111] bg-[#111111] px-5 py-2.5 font-mono text-xs font-bold text-white hover:bg-[#ff4d00]"
        >
          Try FANG XP free →
        </Link>
      </div>
    </SeoPageShell>
  );
}
