import type { ChaosLevel, PresetType, TapeVariant, TextureType } from '@/types/zine';

/** Exact UI strings from Fang Copywriting.md — zero SaaS fluff. */
export const COPY = {
  desk: {
    headline: 'Turn your camera roll into an issue.',
    subhead: 'Drop 3 to 8 photos. Hit shuffle until it feels right. No login. Nothing leaves your phone.',
    cta: (num: number) => `Start Issue #${String(num).padStart(2, '0')}`,
    footnote: 'Free · Runs in your browser · Under 60 seconds',
    shelfHeading: 'Your Shelf',
    shelfSubtext: 'Saved right here in this browser.',
    emptyState: 'Nothing printed yet. Your past dumps will line up here.',
    issueMeta: (num: number, dateStr: string, count: number) =>
      `ISSUE #${String(num).padStart(2, '0')} · ${dateStr} · ${count} PHOTOS`,
  },
  drop: {
    header: 'Drop your roll',
    subhead: 'Pick 3 to 8 photos. Messy works best.',
    idleLine1: 'Tap to pick photos (or drag them right here)',
    idleLine2: '3–8 photos · JPG, PNG, WebP',
    processing: 'Prepping your photos…',
    titleLabel: 'Issue name',
    titlePlaceholder: 'Sunday dump, Goa trip, late night tea…',
    dateLabel: 'Date',
    captionPlaceholder: 'Add a line, a lyric, or leave it blank',
    ctaDisabled: 'Add 3 photos to start',
    ctaActive: 'Compose Issue →',
    sampleTrigger: 'Load sample roll (6 photos)',
  },
  studio: {
    back: '← Photos',
    exportBtn: 'Export',
    viewSpread: 'Spread',
    viewSlides: 'Slides',
    firstRunHint: 'Hit shuffle. Stop when it hits.',
    shuffleLabel: 'Shuffle',
    shuffleHint: "Don't like it? Tap again.",
    styleLabel: 'Style',
    textureLabel: 'Texture',
    chaosLabel: 'Chaos',
    captionPlaceholder: 'Say something about this shot…',
    swapPhoto: 'Swap photo',
    removePhoto: 'Remove',
  },
  export: {
    header: 'Ready to print?',
    tabCarousel: '4:5 Carousel',
    tabCarouselSub: 'For IG posts',
    tabStory: '9:16 Story',
    tabStorySub: 'For IG & WhatsApp',
    ctaCarousel: 'Download slides (ZIP)',
    ctaStory: 'Download Story card',
    rendering: 'Printing your issue…',
    success: 'Saved to your phone. Go post it.',
    keepShuffling: 'Keep shuffling',
    newIssue: 'Start a new issue',
  },
  shelf: {
    open: 'Open in Studio',
    exportAgain: 'Export again',
    deleteItem: 'Delete from device',
  },
  deleteDialog: {
    title: 'Remove this issue from your browser?',
    body: "Can't undo this.",
    confirm: 'Delete',
    cancel: 'Keep it',
  },
  toasts: {
    minCount: 'Grab at least 3 photos so it looks like a real spread.',
    maxCount: '8 max per issue. Pick your favorites.',
    badType: 'Images only — JPG, PNG, or WebP.',
    exportFail: 'Print jammed. Give it one more tap.',
  },
} as const;

export const PRESET_OPTIONS: { id: PresetType; label: string }[] = [
  { id: 'paper_archive', label: 'Paper Archive' },
  { id: 'cut_and_tape', label: 'Cut & Tape' },
  { id: 'minimal_print', label: 'Minimal Print' },
];

export const TEXTURE_OPTIONS: { id: TextureType; label: string }[] = [
  { id: 'matte', label: 'Matte' },
  { id: 'grain', label: 'Grain' },
  { id: 'wrinkled', label: 'Wrinkled' },
];

export const CHAOS_OPTIONS: { id: ChaosLevel; label: string }[] = [
  { id: 'grid', label: 'Neat' },
  { id: 'scattered', label: 'Scattered' },
  { id: 'scrapbook', label: 'Scrapbook' },
];

export const ASSETS = {
  logos: {
    snake: '/assets/logos/fang-snake-mark.png',
    ticket: '/assets/logos/fang-ticket-lockup.png',
    seal: '/assets/logos/fang-circular-seal.png',
  },
  textures: {
    matte: '/assets/textures/matte.webp',
    grain: '/assets/textures/grain.webp',
    wrinkled: '/assets/textures/wrinkled.webp',
  },
  tape: {
    'beige-creased': '/assets/tape/tape-beige-2.png',
    'beige-torn': '/assets/tape/tape-beige-1.png',
    'kraft-angled': '/assets/tape/tape-kraft-angled.png',
    'film-black': '/assets/tape/tape-black-film.png',
    'washi-grid-bw': '/assets/tape/tape-grid-black-washi.png',
    'washi-grid-red': '/assets/tape/tape-grid-red-washi.png',
  } satisfies Record<TapeVariant, string>,
  edges: {
    divider: '/assets/edges/edge-torn-divider-1.jpg',
    stripH: '/assets/edges/edge-torn-strip-horizontal.jpg',
    stripV: '/assets/edges/edge-torn-strip-vertical.jpg',
  },
  accents: {
    regCrosshair: '/assets/accents/print-reg-crosshair-1.jpg',
    sparkle: '/assets/accents/accent-sparkle-stars.jpg',
    barcode: '/assets/accents/stamp-barcode-1.jpg',
    postmarks: '/assets/accents/stamp-date-postmarks.jpg',
    arrow: '/assets/accents/doodle-marker-arrow-1.jpg',
    approved: '/assets/accents/stamp-approved-red.jpg',
    filmStrip3: '/assets/accents/frame-35mm-strip-3frame.jpg',
    fujiSlide: '/assets/accents/frame-fuji-slide-single.jpg',
    kodakMailer: '/assets/accents/frame-kodak-mailer.jpg',
    cmykTarget: '/assets/accents/print-cmyk-target.jpg',
  },
  samples: [
    {
      url: '/assets/samples/sample-coffee-counter-landscape.jpg',
      caption: 'morning counter before the rush',
    },
    {
      url: '/assets/samples/sample-night-neon-portrait.jpg',
      caption: 'neon outside at 11pm',
    },
    {
      url: '/assets/samples/sample-coffee-film-portrait.jpg',
      caption: 'last roll of 400 + espresso',
    },
    {
      url: '/assets/samples/sample-night-flash-portrait.jpg',
      caption: 'outside blues bar, flash on',
    },
    {
      url: '/assets/samples/sample-street-cafe-landscape.jpg',
      caption: 'corner table, light rain',
    },
    {
      url: '/assets/samples/sample-night-storefront-4x5.jpg',
      caption: 'pizza stop after the show',
    },
    {
      url: '/assets/samples/sample-street-deli-landscape.jpg',
      caption: 'kitchen window glow',
    },
    {
      url: '/assets/samples/sample-digicam-flash-indoor.jpg',
      caption: 'blurry indoor flash test',
    },
  ],
} as const;

export const TAPE_VARIANTS: TapeVariant[] = [
  'beige-creased',
  'washi-grid-bw',
  'kraft-angled',
  'washi-grid-red',
  'film-black',
  'beige-torn',
];

export const MIN_PHOTOS = 3;
export const MAX_PHOTOS = 8;
export const MAX_CAPTION_LEN = 120;

export function formatIssueDate(date: Date = new Date()): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = String(date.getFullYear()).slice(-2);
  return `${dd}.${mm}.${yy}`;
}

export function formatShelfDate(dateLabel: string): string {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const parts = dateLabel.split('.');
  if (parts.length !== 3) return dateLabel.toUpperCase();
  const day = parseInt(parts[0], 10);
  const mIdx = parseInt(parts[1], 10) - 1;
  if (!Number.isFinite(day) || mIdx < 0 || mIdx > 11) return dateLabel.toUpperCase();
  return `${months[mIdx]} ${day}`;
}

export function formatIssueStamp(issueNumber: number, dateLabel: string): string {
  return `ISSUE #${String(issueNumber).padStart(2, '0')} · ${dateLabel}`;
}
