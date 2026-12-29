import type { Metadata } from 'next';
import Link from 'next/link';
import SeoPageShell from '@/components/SeoPageShell';
import { buildBreadcrumbJsonLd, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Zine Making Blog & Practical Guides',
  description:
    'No-fluff guides on how to make a zine online free, fold an 8-page A4 or US Letter booklet, build 4:5 photo dump carousels, and compare browser zine makers.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'Zine Making Blog & Practical Guides | FANG XP',
    description:
      'Step-by-step zine making, folding, printing, photo dump recap, and browser tool comparison guides.',
    url: `${SITE_URL}/blog`,
  },
};

const POSTS = [
  {
    href: '/blog/how-to-make-a-zine',
    tag: 'PILLAR GUIDE',
    title: 'How to Make a Zine Online Free (Print & Digital, Step by Step)',
    summary:
      'Pick a format, choose 3 to 8 photos, handle 8-page imposition without upside-down mistakes, and export a printable PDF or Instagram carousel in under 60 seconds.',
  },
  {
    href: '/blog/2026-year-in-review-photo-dump',
    tag: 'SEASONAL GUIDE',
    title: '2026 Year-in-Review Photo Dump: Layout, Caption & Print Ideas',
    summary:
      'How many photos to pick, simple sequencing that holds attention on Instagram and TikTok Photo Mode, short caption prompts, and how to turn your recap into an 8-page booklet.',
  },
  {
    href: '/electric-zine-maker-alternative',
    tag: 'TOOL COMPARISON',
    title: 'Best Browser Alternative to Electric Zine Maker (No Download)',
    summary:
      'Honest comparison of Electric Zine Maker (desktop art toy) vs FANG XP (phone, Chromebook, and desktop browser zine maker with photo Shuffle, IG carousels & A4/Letter PDF).',
  },
  {
    href: '/foldy-zine-maker',
    tag: 'PRINT & FOLD',
    title: '8 Page Zine Template — Free A4 & US Letter Foldy Maker (PDF)',
    summary:
      'Download our blank printable SVG imposition map, learn why the top row prints upside down, fix zines that will not close flat, and export print-ready PDFs.',
  },
  {
    href: '/instagram-carousel-maker',
    tag: 'SOCIAL WORKFLOW',
    title: 'Free Instagram Carousel Maker — 4:5 Slides & 9:16 Stories',
    summary:
      'Turn a raw camera roll into numbered 4:5 PNG carousel slides (ZIP) with no watermark, no account, and no manual box dragging.',
  },
  {
    href: '/photo-dump-maker',
    tag: 'PHOTO DUMPS',
    title: 'Free Photo Dump Collage Maker for Instagram & TikTok',
    summary:
      'Skip generic square grids. Build editorial scrapbook photo dumps locally in your browser—then print the same roll on one sheet of paper.',
  },
  {
    href: '/compare',
    tag: 'BUYER GUIDE',
    title: 'Best Free Zine & Photo Dump Makers Compared (2026)',
    summary:
      'Side-by-side table of 13 tools including Fanzines.app, ShotEasy, Dirty Little Zine, Zineroo, Zeenster, Dump.cam, Electric Zine Maker, Figma, Canva, Heyzine, and Flipsnack.',
  },
  {
    href: '/what-is-a-zine',
    tag: 'HISTORY & PRIVACY',
    title: 'What Is a Zine? History, Digital Zines & Local-First Privacy',
    summary:
      'From 1930s sci-fi bulletins and punk fanzines to browser-based online zines where your photos stay inside IndexedDB on your device.',
  },
];

export default function BlogIndexPage() {
  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'FANG XP', path: '/' },
    { name: 'Blog & Guides', path: '/blog' },
  ]);

  return (
    <SeoPageShell currentPath="/blog" windowTitle="C:\FANG\Blog — Zine Making Guides">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />

      <h1 className="font-serif text-4xl leading-[1.02] sm:text-5xl">
        Practical guides for making zines &amp; photo dumps.
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#333]">
        No fluff, no paywalls, and no 20-minute tutorials. Every guide below solves one concrete
        step—whether you are folding your first 8-page A4 zine, posting a 4:5 carousel without
        watermarks, or comparing free online zine makers.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {POSTS.map((post) => (
          <article
            key={post.href}
            className="flex flex-col justify-between border-2 border-[#111111] bg-[#f9f7f2] p-5"
          >
            <div>
              <p className="font-mono text-[11px] font-bold text-[#ff4d00]">{post.tag}</p>
              <h2 className="mt-2 font-serif text-2xl leading-tight text-[#111111]">
                <Link href={post.href} className="hover:underline">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#333]">{post.summary}</p>
            </div>
            <div className="mt-4 border-t border-[#ccc6b8] pt-3">
              <Link
                href={post.href}
                className="font-mono text-xs font-bold underline underline-offset-4 hover:text-[#ff4d00]"
              >
                Read guide →
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-10 border-t-2 border-[#111111] pt-6">
        <Link
          href="/"
          className="inline-block border-2 border-[#111111] bg-[#111111] px-5 py-2.5 font-mono text-xs font-bold text-white hover:bg-[#ff4d00]"
        >
          Open FANG XP free →
        </Link>
      </div>
    </SeoPageShell>
  );
}
