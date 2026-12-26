import { ZINE_TEMPLATES } from '@/lib/zine-templates';

const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://zinefang.vercel.app';

export const SITE_URL = rawUrl.replace(/\/+$/, '');
export const SITE_NAME = 'FANG XP';
export const SITE_TITLE = 'FANG XP — Free Online & Digital Zine Maker (No Login)';
export const SITE_DESCRIPTION =
  'Free online zine maker in your browser. Drop 3 to 8 photos, pick a zine template, hit shuffle, and export 4:5 IG carousels, 9:16 stories, or 8-page A4 & US Letter foldy zines.';
export const CANONICAL_DEFINITION =
  'FANG XP is a free, browser-based digital zine maker that turns 3 to 8 camera-roll photos into styled editorial layouts and exports Instagram 4:5 carousels, 9:16 stories, double spreads, and printable A4 or US Letter 8-page foldy zines with no login or cloud uploads.';

export const SEO_FEATURE_LIST = [
  'Drop 3 to 8 photos (JPG, PNG, or WebP) directly from your camera roll',
  '7 built-in editorial templates including Crimson Cinema, Listen to the Light, First Gen Collage, PULSE Editorial, Color-Block Essay, Quiet Lookbook, and Classic FANG Collage',
  'One-tap deterministic Shuffle layout engine with Style, Texture, and Chaos controls',
  '4:5 Instagram Carousel export (cover, numbered pages, back cover as PNG ZIP)',
  'Double Spreads ZIP export for flipbook readers such as Flipsnack',
  '9:16 vertical Story card PNG export for Instagram Stories and WhatsApp',
  'Printable A4 and US Letter 8-page foldy mini-zine sheet export (one-sheet print, cut, and fold)',
  '100% local-first in the browser using IndexedDB — no account, no watermark paywall, and no cloud uploads',
];

export const CORE_FAQS = [
  {
    q: 'Is FANG XP really free with no login?',
    a: 'Yes. FANG XP is completely free and runs 100% in your browser with no account, no sign-up, and no paid tier required to export carousels, stories, double spreads, or A4 foldy zines.',
  },
  {
    q: 'Do my photos get uploaded to a server?',
    a: 'No. Your photos stay on your device. Compression, layout composition, IndexedDB saving ("Your Shelf"), and PNG/ZIP exports all execute locally inside your browser.',
  },
  {
    q: 'What formats can I export from FANG XP?',
    a: 'You can export four formats: a 4:5 Carousel ZIP for Instagram posts, paired Double Spreads ZIP (ready for flipbook tools like Flipsnack), a 9:16 Story card PNG for Instagram and WhatsApp, and a printable A4 or US Letter 8-page foldy sheet you can cut and fold by hand.',
  },
  {
    q: 'How many photos do I need to make a zine?',
    a: 'Each issue uses 3 to 8 photos in JPG, PNG, or WebP format. You can also load the built-in 6-photo sample roll to try the layout engine before using your own camera roll.',
  },
  {
    q: 'How is FANG XP different from Dirty Little Zine or Zineroo?',
    a: 'Dirty Little Zine and Zineroo focus primarily on single-sheet printable folded zines. FANG XP exports A4 and US Letter 8-page foldy sheets too, and adds Instagram-native 4:5 carousels, 9:16 stories, double spreads, 7 opinionated editorial templates, and a one-tap Shuffle engine for camera-roll photo dumps.',
  },
  {
    q: 'How is FANG XP different from Electric Zine Maker?',
    a: 'Electric Zine Maker (by alienmelon) is a free downloadable desktop art toy focused on lo-fi drawing and glitch effects. FANG XP runs straight in any mobile or desktop browser with no download—designed to turn 3 to 8 camera-roll photos into editorial layouts, 4:5 Instagram carousels, and A4 or US Letter 8-page foldy print sheets.',
  },
  {
    q: 'Why use FANG XP instead of making a zine on Canva?',
    a: 'Making a zine on Canva requires an account and manual box dragging plus upside-down page rotation math if you want to print an 8-page foldy sheet. FANG XP needs no login, keeps photos locally on your device, auto-composes 7 zine templates with one-tap Shuffle, and handles 8-page foldy imposition automatically.',
  },
];

export const FOLDY_FAQS = [
  {
    q: 'What paper sizes does the FANG XP foldy zine sheet use?',
    a: 'FANG XP exports print-ready 8-page foldy layouts for both standard A4 paper (210 × 297 mm) and US Letter paper (8.5 × 11 in) in landscape orientation.',
  },
  {
    q: 'How do I fold an 8-page one-sheet zine?',
    a: 'Print the exported sheet landscape at 100% scale, fold in half lengthwise and crosswise into eight panels, make one single slit along the center crease between the two middle panels, fold lengthwise so the slit opens into a diamond, and push the ends together into an 8-page booklet.',
  },
  {
    q: 'Do I need to manually rotate upside-down pages?',
    a: 'No. FANG XP handles page imposition and rotation automatically when generating the 8-page foldy print sheet, so every page lands upright once folded.',
  },
  {
    q: 'Can I make both a printable zine and an Instagram carousel from the same issue?',
    a: 'Yes. Because your issue lives in your browser on Your Shelf, you can export the same photo roll as an A4 or US Letter 8-page foldy print sheet and also download it as a 4:5 Instagram Carousel ZIP or 9:16 Story PNG.',
  },
];

export const CAROUSEL_FAQS = [
  {
    q: 'What dimensions are the Instagram carousel slides?',
    a: 'Slides export in the 4:5 portrait aspect ratio used by Instagram feed posts, packaged together in a ZIP containing your cover, numbered interior spreads/pages, and back cover.',
  },
  {
    q: 'Do I have to arrange photos manually like in Canva or Figma?',
    a: 'No. Drop 3 to 8 photos, pick one of 7 editorial templates, and tap Shuffle until the spread feels right. No manual X/Y dragging is required.',
  },
  {
    q: 'Can I save a single vertical image for Instagram Stories or WhatsApp?',
    a: 'Yes. Switch to the 9:16 Story Card tab inside the Export modal to download a single vertical PNG formatted for Instagram Stories, WhatsApp Status, and Discord.',
  },
  {
    q: 'Are captions supported on my photo dump slides?',
    a: 'Yes. You can add a short 1-line caption, lyric, or note to each photo in the Drop Zone or inside the Studio before exporting.',
  },
];

export const ZINE_HISTORY_FAQS = [
  {
    q: 'What is a zine?',
    a: 'A zine (short for magazine or fanzine) is a self-published, small-circulation booklet created outside commercial publishing rules—traditionally photocopied, stapled, or folded from a single sheet and shared straight with friends or communities.',
  },
  {
    q: 'What is a digital zine or e-zine?',
    a: 'A digital zine adapts the raw, personal feel of print zines for screens and social feeds—such as multi-slide Instagram carousels, vertical story collages, or paired double spreads—while still letting you print an analog copy.',
  },
  {
    q: 'How does FANG XP save past issues without an account?',
    a: 'FANG XP uses your browser’s built-in IndexedDB storage ("Your Shelf") so past zine issues persist locally without login credentials or cloud databases. Clearing site data removes them.',
  },
];

export const PHOTO_DUMP_FAQS = [
  {
    q: 'What makes a photo dump zine maker different from a grid collage app?',
    a: 'Grid apps drop photos into identical squares. FANG XP applies editorial magazine layouts, deterministic Shuffle chaos, film/paper grain textures, and optional captions—turning 3 to 8 shots into an issue you can post as a 4:5 carousel or print as an 8-page foldy zine.',
  },
  {
    q: 'How is FANG XP different from ShotEasy Photo Dump Maker or Dump.cam?',
    a: 'ShotEasy and Dump.cam focus strictly on digital social photo-dump layouts. FANG XP keeps the same login-free, local-first browser privacy and adds 7 magazine-inspired templates plus one-sheet A4 and US Letter 8-page foldy print export from the same issue.',
  },
  {
    q: 'Can I make a photo dump on my phone without signing up?',
    a: 'Yes. FANG XP runs directly in mobile and desktop browsers with no account, no app install, and no cloud uploads.',
  },
  {
    q: 'What file types and photo counts are supported?',
    a: 'You can drop 3 to 8 JPG, PNG, or WebP photos per issue, or test the Shuffle engine immediately with the built-in 6-photo sample roll.',
  },
];

export const COMPETITOR_ROWS = [
  {
    name: 'FANG XP',
    focus: 'Photo-roll digital zine & social dump press',
    pricing: 'Free (no login)',
    socialExport: '4:5 Carousel ZIP & 9:16 Story PNG',
    printExport: 'A4 & US Letter 8-page foldy sheet',
    autoLayout: 'Yes (7 templates + Shuffle)',
    privacy: '100% local-first (IndexedDB)',
    bestFor: 'Turning 3–8 camera-roll photos into IG dumps & printable zines in <60s',
  },
  {
    name: 'Fanzines.app',
    focus: 'Single-sheet folded zine + social carousel ZIP',
    pricing: 'Free (no account)',
    socialExport: 'Digital PDF & image ZIP for carousels',
    printExport: 'A4 & US Letter 8-page fold-and-cut PDF',
    autoLayout: 'Manual panel layouts',
    privacy: 'Browser-based',
    bestFor: 'Clean 8-page print-and-cut PDFs with cut/fold guides and social ZIPs',
  },
  {
    name: 'ShotEasy Photo Dump Maker',
    focus: 'Scrapbook / polaroid social photo dump tool',
    pricing: 'Free (no sign-up)',
    socialExport: 'PNG / ZIP carousels (up to 12 photos)',
    printExport: 'None (social-only)',
    autoLayout: 'Preset scrapbook & film-strip layouts',
    privacy: '100% local-first in browser',
    bestFor: 'Social-only polaroid scatter and film-strip photo dumps (up to 12 shots)',
  },
  {
    name: 'Dirty Little Zine',
    focus: 'One-sheet 8-page printable zine maker',
    pricing: 'Free (no sign-up)',
    socialExport: 'Print-focused (JPG/PDF)',
    printExport: 'US Letter & A4 (300 DPI)',
    autoLayout: 'Manual panel drop + captions',
    privacy: '100% client-side',
    bestFor: 'Simple, pure 8-page folded print zines on Letter or A4',
  },
  {
    name: 'Zineroo',
    focus: 'Printable zines, booklets & print-shop tools',
    pricing: 'Free tier + $4/$8 paid plans',
    socialExport: 'PDF / PNG',
    printExport: 'Foldy, booklets, trifolds, CMYK/bleed (paid)',
    autoLayout: 'Manual editor + layers',
    privacy: 'Browser + optional encrypted cloud',
    bestFor: 'Creators needing booklets, trifolds, or print-shop CMYK specs',
  },
  {
    name: 'Zeenster',
    focus: 'Multi-format printable zine templates',
    pricing: 'Free & open-source',
    socialExport: 'PNG / PDF',
    printExport: 'Quarter-fold, half-fold, accordion, booklet',
    autoLayout: 'Template-guided manual placement',
    privacy: 'Browser-based',
    bestFor: 'Experimenting with accordion and 20-page saddle-stitched formats',
  },
  {
    name: 'Dump.cam',
    focus: 'Template-driven social photo dump maker',
    pricing: 'Free tier',
    socialExport: 'Swipeable social sequences',
    printExport: 'None (social-only)',
    autoLayout: 'Preset dump templates ("Month in Files")',
    privacy: 'Web-based',
    bestFor: 'Quick diary-style social photo dump sequences without print output',
  },
  {
    name: 'The ZineArranger',
    focus: 'PDF imposition utility (itch.io)',
    pricing: 'Free',
    socialExport: 'None (PDF input)',
    printExport: 'Half-size to micro-minis (A4/Letter/custom)',
    autoLayout: 'Imposes existing PDF pages',
    privacy: 'Browser-based',
    bestFor: 'Re-arranging an already-designed multi-page PDF for home printing',
  },
  {
    name: 'Electric Zine Maker',
    focus: 'Downloadable lo-fi art & printshop toy (alienmelon)',
    pricing: 'Free (desktop download)',
    socialExport: 'PNG / print exports',
    printExport: '8-page & multi-fold printable sheets',
    autoLayout: 'Freeform drawing, stamps & glitch tools',
    privacy: 'Offline desktop app',
    bestFor: 'Artists wanting experimental drawing, distortion, and pixel-style desktop zines',
  },
  {
    name: 'Figma Zine Maker Plugin',
    focus: 'Spread imposition inside Figma',
    pricing: 'Free plugin (Figma account required)',
    socialExport: 'Via Figma manual export',
    printExport: 'Double-sided cut-and-fold printer sheets',
    autoLayout: 'Manual Figma frames + imposition',
    privacy: 'Cloud-hosted (Figma)',
    bestFor: 'Designers already building custom zine spreads inside Figma',
  },
  {
    name: 'Canva',
    focus: 'General drag-and-drop design suite',
    pricing: 'Free tier + Pro subscription',
    socialExport: 'PNG / JPG / PDF (account required)',
    printExport: 'Custom A4/Letter grids (manual fold math)',
    autoLayout: 'Manual drag-and-drop templates',
    privacy: 'Cloud-hosted',
    bestFor: 'Full custom graphic design with large stock & sticker libraries',
  },
  {
    name: 'Heyzine',
    focus: 'PDF-to-flipbook publishing tool',
    pricing: 'Free (up to 5 flipbooks, no ads) + paid',
    socialExport: 'Shareable web flipbook link',
    printExport: 'Takes existing PDF input',
    autoLayout: 'None (viewer only)',
    privacy: 'Cloud-hosted',
    bestFor: 'Turning an exported PDF zine into a clean, ad-free flipbook link',
  },
  {
    name: 'Flipsnack',
    focus: 'Business PDF-to-flipbook platform',
    pricing: 'Free limited tier + paid plans',
    socialExport: 'Embeds, links, QR codes',
    printExport: 'PDF-centric workflow',
    autoLayout: 'Business templates',
    privacy: 'Cloud-hosted',
    bestFor: 'Teams needing gated sharing, embeds, and reader analytics',
  },
];

export const TEMPLATE_COUNT = ZINE_TEMPLATES.length;

export function buildHomeJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/icon-512.png`,
          width: 512,
          height: 512,
        },
        description: CANONICAL_DEFINITION,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: 'en',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/#app`,
        name: SITE_NAME,
        alternateName: 'FANG Zine Maker',
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        image: `${SITE_URL}/og-image.png`,
        applicationCategory: 'DesignApplication',
        applicationSubCategory: 'Zine Maker',
        operatingSystem: 'Any (Web Browser)',
        browserRequirements: 'Requires JavaScript and HTML5 Canvas.',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: SEO_FEATURE_LIST,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
    ],
  };
}

export function buildFaqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function buildHowToJsonLd(opts: {
  name: string;
  description: string;
  totalTime?: string;
  steps: { name: string; text: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: opts.name,
    description: opts.description,
    ...(opts.totalTime ? { totalTime: opts.totalTime } : {}),
    step: opts.steps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
