import type { Metadata } from 'next';
import Link from 'next/link';
import SeoPageShell from '@/components/SeoPageShell';
import { ZINE_TEMPLATES } from '@/lib/zine-templates';
import { buildBreadcrumbJsonLd, buildFaqJsonLd, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Free Zine Templates & Photo Dump Layouts (7 Styles)',
  description:
    '7 free zine templates & photo dump templates for 3–8 photos. Build film, travel, collage, or essay zines and export 4:5 IG carousels or A4/Letter PDFs.',
  alternates: { canonical: '/templates' },
  openGraph: {
    title: 'Free Zine Templates & Photo Dump Layouts | FANG XP',
    description:
      'Auto-composed zine templates and photo dump templates for 3 to 8 camera-roll photos. Export 4:5 IG carousels, 9:16 stories, or A4 & US Letter PDFs.',
    url: `${SITE_URL}/templates`,
  },
};

const TEMPLATE_USE_CASES: Record<string, string> = {
  'monster-crimson': 'Film photography zine · Night flash · Cinema recap',
  'cobalt-riso': 'Music / concert zine · Street photography · Risograph poster',
  'first-gen': 'Personal zine (perzine) · Essay & collage · Family/heritage dump',
  'pulse-mag': 'Culture magazine · Monthly recap · Sharp editorial photo dump',
  'color-block': 'Travel photo dump · Loud weekend issue · Default template',
  'home-lookbook': 'Minimal lookbook · Architecture / coffee diary · Design portfolio',
  'classic-collage': 'Polaroid scrapbook zine · Cut & tape · Messy camera-roll dump',
};

const TEMPLATE_FAQS = [
  {
    q: 'Are all 7 zine templates free to export?',
    a: 'Yes. Every template inside FANG XP is free to use and export without an account, watermark paywall, or subscription.',
  },
  {
    q: 'Can I switch templates after adding my photos?',
    a: 'Yes. Once your 3 to 8 photos are loaded in the Studio, you can swap templates, change ink palettes and paper textures, and hit Shuffle without re-uploading.',
  },
  {
    q: 'What paper and surface styles can I pair with templates?',
    a: 'You can pair layouts with three style presets (Paper Archive, Cut & Tape, Minimal Print), three surface textures (Matte, Grain, Wrinkled), and three chaos settings (Neat, Scattered, Scrapbook).',
  },
];

export default function TemplatesPage() {
  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'FANG XP', path: '/' },
    { name: 'Templates', path: '/templates' },
  ]);
  const faqSchema = buildFaqJsonLd(TEMPLATE_FAQS);

  return (
    <SeoPageShell currentPath="/templates" windowTitle="C:\FANG\Templates — 7 Editorial Layouts">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbs, faqSchema]) }}
      />

      <h1 className="font-serif text-4xl leading-[1.02] sm:text-5xl">
        Free zine templates for photo dumps &amp; mini-books.
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#333]">
        Every template in FANG XP takes 3 to 8 raw camera-roll photos and lays them out
        automatically inside your browser. Swap styles, change paper grain, tap Shuffle until the
        spread hits, and export for Instagram or A4 print with no login.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {ZINE_TEMPLATES.map((tpl, index) => (
          <article
            key={tpl.id}
            className="flex flex-col justify-between border-2 border-[#111111] bg-[#f9f7f2] p-5"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#ccc6b8] pb-2 font-mono text-xs text-[#555]">
                <span>TEMPLATE #{String(index + 1).padStart(2, '0')}</span>
                <span>{tpl.id}</span>
              </div>
              <h2 className="mt-3 font-serif text-2xl leading-tight text-[#111111]">{tpl.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#333]">{tpl.description}</p>
              {TEMPLATE_USE_CASES[tpl.id] && (
                <p className="mt-2.5 font-mono text-[11px] text-[#5b5a52]">
                  Best for: {TEMPLATE_USE_CASES[tpl.id]}
                </p>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#ccc6b8] pt-3">
              <div className="flex items-center gap-1.5" aria-label={`${tpl.name} palette`}>
                <span
                  className="inline-block h-4 w-4 border border-[#111111]"
                  style={{ backgroundColor: tpl.palette.paper }}
                  title={`Paper ${tpl.palette.paper}`}
                />
                <span
                  className="inline-block h-4 w-4 border border-[#111111]"
                  style={{ backgroundColor: tpl.palette.primary }}
                  title={`Primary ${tpl.palette.primary}`}
                />
                <span
                  className="inline-block h-4 w-4 border border-[#111111]"
                  style={{ backgroundColor: tpl.palette.accent }}
                  title={`Accent ${tpl.palette.accent}`}
                />
                <span
                  className="inline-block h-4 w-4 border border-[#111111]"
                  style={{ backgroundColor: tpl.palette.ink }}
                  title={`Ink ${tpl.palette.ink}`}
                />
              </div>
              <Link
                href="/"
                className="font-mono text-xs font-bold underline underline-offset-4 hover:text-[#ff4d00]"
              >
                Use in Studio →
              </Link>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-10 border-t-2 border-[#111111] pt-8">
        <h2 className="font-serif text-3xl">FAQ</h2>
        <div className="mt-4 space-y-5">
          {TEMPLATE_FAQS.map((item) => (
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
          Start an issue with your photos →
        </Link>
      </div>
    </SeoPageShell>
  );
}
