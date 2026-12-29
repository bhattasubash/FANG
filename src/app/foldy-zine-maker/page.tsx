import type { Metadata } from 'next';
import Link from 'next/link';
import SeoPageShell from '@/components/SeoPageShell';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
  FOLDY_FAQS,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: '8 Page Zine Template PDF — Free A4 & US Letter Foldy Maker',
  description:
    'Free 8 page zine template PDF & online maker for A4 and US Letter. Print zine online with auto-rotation, blank SVG cut-and-fold map, no login or uploads.',
  alternates: { canonical: '/foldy-zine-maker' },
  openGraph: {
    title: '8 Page Zine Template PDF — Free A4 & US Letter Foldy Maker | FANG XP',
    description:
      'Turn 3 to 8 photos into a print-ready 8 page zine PDF or PNG on A4 or US Letter paper with automatic page rotation, plus 4:5 IG carousels.',
    url: `${SITE_URL}/foldy-zine-maker`,
  },
};

const FOLD_STEPS = [
  {
    name: 'Build your issue in FANG XP',
    text: 'Drop 3 to 8 photos, pick a template and caption lines, and hit Shuffle until every spread feels right.',
  },
  {
    name: 'Export the 8-Page Foldy Sheet (A4 or US Letter)',
    text: 'Click Export, select "8-Page Foldy Sheet", choose A4 (210 × 297 mm) or US Letter (8.5 × 11 in), and download the pre-imposed print sheet PNG. Page rotations are handled automatically.',
  },
  {
    name: 'Print landscape at 100% scale',
    text: 'Print the sheet on a single piece of A4 (210 × 297 mm) or US Letter (8.5 × 11 in) paper in landscape orientation at 100% / actual size.',
  },
  {
    name: 'Fold into 8 equal panels',
    text: 'Fold the sheet in half lengthwise (hot-dog style), unfold, fold in half crosswise (hamburger style), then fold each outer edge inward to the center crease to form 8 panels.',
  },
  {
    name: 'Make one cut down the middle crease',
    text: 'Keep the paper folded in half crosswise and cut ONLY along the center spine between the two middle panels—never all the way to the outer edges.',
  },
  {
    name: 'Pop into a diamond and press flat',
    text: 'Unfold once, fold lengthwise so the slit pops open into a diamond shape, push the ends toward each other so all 8 pages meet, and crease firmly with the front cover facing out.',
  },
];

export default function FoldyZineMakerPage() {
  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'FANG XP', path: '/' },
    { name: 'Foldy Zine Maker', path: '/foldy-zine-maker' },
  ]);
  const howTo = buildHowToJsonLd({
    name: 'How to make and fold an 8-page A4 or US Letter zine from one sheet of paper',
    description:
      'Generate a printable 8-page folded mini-zine on A4 or US Letter paper in FANG XP and fold it using a single cut.',
    totalTime: 'PT5M',
    steps: FOLD_STEPS,
  });
  const faqSchema = buildFaqJsonLd(FOLDY_FAQS);

  return (
    <SeoPageShell
      currentPath="/foldy-zine-maker"
      windowTitle="C:\FANG\Guides\8-Page-Foldy-Zine"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbs, howTo, faqSchema]) }}
      />

      <h1 className="font-serif text-4xl leading-[1.02] sm:text-5xl">
        Free 8 page zine template &amp; A4 / US Letter foldy maker.
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#333]">
        No InDesign, no manual upside-down math, and no sign-up. Print your zine online by
        exporting a single-sheet <strong>PDF or PNG</strong> in <strong>A4</strong> (210 × 297 mm;
        each folded page is 74.25 × 105 mm / A7) or <strong>US Letter</strong> (8.5 × 11 in; each
        folded page is 2.75 × 4.25 in). Looking for the full walkthrough? Read{' '}
        <Link href="/blog/how-to-make-a-zine" className="underline hover:text-[#ff4d00]">
          how to make a zine online free
        </Link>
        .
      </p>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-3xl">Free blank A4 8-page cut &amp; fold map</h2>
            <p className="mt-1 text-sm text-[#333]">
              Print this blank numbering guide landscape at 100% scale to test your folds before
              printing your zine. Top row prints upside down (5, 4, 3, 2); bottom row upright
              (6, 7, Back 8, Front 1).
            </p>
          </div>
          <a
            href="/a4-8-page-foldy-template.svg"
            download="fang-a4-8-page-foldy-template.svg"
            className="inline-block border-2 border-[#111111] bg-[#ff4d00] px-4 py-2 font-mono text-xs font-bold text-white hover:bg-[#111111]"
          >
            Download blank SVG template ↓
          </a>
        </div>
        <figure className="mt-4 border-2 border-[#111111] bg-white p-3">
          <img
            src="/a4-8-page-foldy-template.svg"
            alt="Blank A4 8-page folded mini-zine imposition map showing top row pages 5, 4, 3, 2 upside down, bottom row pages 6, 7, 8 Back Cover, 1 Front Cover upright, and center horizontal cut line between columns 2 and 3"
            className="h-auto w-full"
          />
          <figcaption className="mt-2 font-mono text-[11px] text-[#5b5a52]">
            Free to print, share, and link in zine workshops, classrooms, and library guides.
          </figcaption>
        </figure>
      </section>

      <section className="mt-8 border-t-2 border-[#111111] pt-6">
        <h2 className="font-serif text-3xl">How to fold an 8 page mini zine booklet</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-2">
          {FOLD_STEPS.map((step, i) => (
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

      <section className="mt-10 border-t-2 border-[#111111] pt-8">
        <h2 className="font-serif text-3xl">FAQ</h2>
        <div className="mt-4 space-y-5">
          {FOLDY_FAQS.map((item) => (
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
          Print your A4 foldy zine →
        </Link>
        <Link
          href="/compare"
          className="inline-block border-2 border-[#111111] bg-white px-5 py-2.5 font-mono text-xs font-bold text-[#111111] hover:bg-[#f4f0e8]"
        >
          Compare vs Dirty Little Zine &amp; Zineroo
        </Link>
      </div>
    </SeoPageShell>
  );
}
