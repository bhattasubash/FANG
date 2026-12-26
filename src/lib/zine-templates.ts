import type { EmulsionType, TemplateId, ZineBookContent, ZineIssue } from '@/types/zine';

export interface TemplatePalette {
  /** Dominant dark/colored ink surface (e.g. oxblood crimson, cobalt, charcoal, terracotta) */
  primary: string;
  /** High-energy accent (e.g. gold, neon lime, electric blue, signal orange) */
  accent: string;
  /** Uncoated paper surface */
  paper: string;
  /** Primary body ink on paper */
  ink: string;
  /** Secondary muted label ink */
  muted: string;
  /** Text rendered on top of `primary` surfaces */
  onPrimary: string;
  /** Secondary pastel/block color for multi-tone templates */
  secondary: string;
}

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  shortName: string;
  sourceNote: string;
  description: string;
  defaultEmulsion: EmulsionType;
  palette: TemplatePalette;
  /** Optional preset swatches user can click to remix colors */
  swatches: { label: string; primary: string; accent: string; paper: string }[];
  defaults: Omit<ZineBookContent, 'slotImages' | 'slotFraming'>;
}

export const EMULSION_OPTIONS: { id: EmulsionType; label: string; short: string }[] = [
  { id: 'natural', label: 'Original Print', short: 'Raw' },
  { id: 'warm-film', label: 'Warm 35mm', short: '35mm' },
  { id: 'duotone-accent', label: 'Ink Duotone', short: 'Duo' },
  { id: 'bw-xerox', label: 'Xerox B&W', short: 'B&W' },
  { id: 'riso-blue', label: 'Cobalt Riso', short: 'Riso' },
];

export const ZINE_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'monster-crimson',
    name: 'Crimson Cinema',
    shortName: 'Crimson',
    sourceNote: 'Based on Monster (2023) zine reference',
    description: 'Deep oxblood & cream editorial booklet with cross-gutter hero and gold pull quote.',
    defaultEmulsion: 'duotone-accent',
    palette: {
      primary: '#8A2B2B',
      accent: '#E8C547',
      paper: '#F5F2EC',
      ink: '#1A1715',
      muted: '#7B736C',
      onPrimary: '#F7F3EA',
      secondary: '#B8473F',
    },
    swatches: [
      { label: 'Oxblood', primary: '#8A2B2B', accent: '#E8C547', paper: '#F5F2EC' },
      { label: 'Forest', primary: '#1F4A38', accent: '#E6B84C', paper: '#F4F1EA' },
      { label: 'Navy', primary: '#1B2D4F', accent: '#FF6B35', paper: '#F3F1EC' },
      { label: 'Espresso', primary: '#3A2820', accent: '#E9C46A', paper: '#F5EFE6' },
    ],
    defaults: {
      coverTitle: 'AFTER HOURS',
      coverSubtitle: 'A quiet roll of late afternoons, loud streets, and places we kept.',
      coverKicker: 'FANG ISSUE',
      coverYear: '2026',
      coverBadge: 'VOL. 01',
      p1Title: 'After Hours',
      p1Meta: '2026',
      p1Body:
        'An intimate visual log of ordinary days remembered through shifting light, grain, and unguarded moments.',
      p1CreditsLeft: 'Photographed by\nYour Name\n\nEdited & Sequenced\nFANG Press',
      p1CreditsRight: 'Location\nHome & Around\n\nFormat\n8-Page Mini Zine',
      p2TitleTop: 'The Quiet Corner',
      p2TitleBottom: 'Secret Haven',
      p2Caption:
        'A small room at the edge of the afternoon where noise slows down and the light stays warm.',
      p3Label: 'THEIR SAFE\nPLACE',
      p3Coords: '27°42′58″N 85°19′26″E',
      p3Body:
        'Between hurried errands and the last bus home, this corner became an unspoken pause in the week.',
      p3Credits: 'Featuring\nFriends & Family\nLate Coffee\nOpen Sky\nWarm Tiles',
      p4BodyTop:
        '"This issue is not about perfection — it is about how a single afternoon shifts color depending on who holds the camera."',
      p4BodyBottom:
        'Every photograph here keeps its original edge, grain, and honesty. Nothing staged. Printed straight from the camera roll.',
      p5Quote:
        'If only a few people get to feel this light, that is still enough to save a whole week inside one fold.',
      p5Headline: 'THROUGH THE\nAFTERNOON',
      p6Headline: 'STAY OPEN',
      p6Subhead: 'Keep the blurry ones too.',
      p6Body:
        'Looking back at these frames feels like reopening a window after rain. Every face, chair, and shadow holds its place cleanly in the memory.',
      p6Footer: 'THEY STEPPED OUT, LAUGHING, INTO THE LAST BRIGHT HOUR OF THE DAY.',
      backQuote:
        '“I could not explain why this ordinary day mattered so much — so I printed it before the feeling faded.”',
      backHighlight: 'printed it',
      backVertical: 'KEEP IT REAL',
      backColophon: 'Printed with FANG Press',
    },
  },
  {
    id: 'cobalt-riso',
    name: 'Listen to the Light',
    shortName: 'Blue Riso',
    sourceNote: 'English edition of Listen to the Light zine',
    description: 'Two-ink electric cobalt & charcoal Risograph poster zine with bold stacked type.',
    defaultEmulsion: 'riso-blue',
    palette: {
      primary: '#1732E8',
      accent: '#141414',
      paper: '#F6F4EF',
      ink: '#141414',
      muted: '#5E6278',
      onPrimary: '#F6F4EF',
      secondary: '#DCE2FF',
    },
    swatches: [
      { label: 'Cobalt', primary: '#1732E8', accent: '#141414', paper: '#F6F4EF' },
      { label: 'Riso Red', primary: '#D92B2B', accent: '#141414', paper: '#F6F3EC' },
      { label: 'Fluoro Green', primary: '#0C8A4B', accent: '#141414', paper: '#F5F4EE' },
      { label: 'Ink Black', primary: '#1A1A1A', accent: '#FF4D00', paper: '#F3EFE6' },
    ],
    defaults: {
      coverTitle: 'LISTEN TO\nTHE LIGHT',
      coverSubtitle: 'Soon the noise will fade.',
      coverKicker: 'RISO POSTER ZINE',
      coverYear: '2026',
      coverBadge: 'NO. 01',
      p1Title: 'SOON\nTHE DARK\nRECEDES',
      p1Meta: '01',
      p1Body:
        'Even when the day feels heavy and loud,\nlight still cuts a thin line\nunderneath the door.',
      p1CreditsLeft: 'English Edition\nTwo-Ink Risograph',
      p1CreditsRight: 'Cobalt #1732E8\nCarbon #141414',
      p2TitleTop: 'FOR THE\nONE DOOR',
      p2TitleBottom: 'THAT OPENS',
      p2Caption:
        'This season is worth passing a hundred closed doors just to stand behind the one that feels like home.',
      p3Label: 'WALL OF\nSOUND',
      p3Coords: 'SIDE A · 04:12',
      p3Body:
        'My anchor is the people who carry light quietly — steady hands, familiar laughs, music turned up loud.',
      p3Credits: 'Track 01 · Morning\nTrack 02 · Bus Ride\nTrack 03 · Rooftop',
      p4BodyTop:
        'WHO THEN\nWILL SCATTER\nTHE DARK?',
      p4BodyBottom:
        'If I do not burn bright,\nif you do not burn bright,\nif we never try together —\nwho lights the street?',
      p5Quote: 'Let the music in. Trust what stays warm when everything else rushes past.',
      p5Headline: 'I WILL\nSURVIVE',
      p6Headline: 'LET THE\nMUSIC IN',
      p6Subhead: 'KEEP ONLY WHAT RINGS TRUE.',
      p6Body:
        'I will outlast the noise, and the quiet after it. Every small joy pressed onto paper counts twice.',
      p6Footer: 'ONE DAY THE LONG NIGHT ENDS.',
      backQuote:
        '“When it finally clears, we will recognize each other by the light we kept on.”',
      backHighlight: 'light we kept',
      backVertical: 'LISTEN TO THE LIGHT',
      backColophon: 'Cobalt & Carbon · FANG Press',
    },
  },
  {
    id: 'first-gen',
    name: 'First Gen Collage',
    shortName: 'Collage',
    sourceNote: 'Based on First Gen Zine by Lulu Wang',
    description: 'Archival white spread with bold tight-kerned display title, essay column & cutout photo clusters.',
    defaultEmulsion: 'natural',
    palette: {
      primary: '#1E1D1B',
      accent: '#FF4D00',
      paper: '#F6F5F0',
      ink: '#1E1D1B',
      muted: '#6E6B64',
      onPrimary: '#F6F5F0',
      secondary: '#ECE6D8',
    },
    swatches: [
      { label: 'Archival', primary: '#1E1D1B', accent: '#FF4D00', paper: '#F6F5F0' },
      { label: 'Newsprint', primary: '#22211F', accent: '#C83E2B', paper: '#EDE8DC' },
      { label: 'Warm Kraft', primary: '#2F261E', accent: '#D97706', paper: '#F3EBDD' },
      { label: 'Slate', primary: '#1C2430', accent: '#E63946', paper: '#F3F5F7' },
    ],
    defaults: {
      coverTitle: 'Sunday\nTable',
      coverSubtitle: 'Stories, snacks, and unposed photos from the people who raised our taste.',
      coverKicker: 'MEMORY ISSUE',
      coverYear: '2026',
      coverBadge: 'EDITION 01',
      p1Title: 'Sunday\nTable',
      p1Meta: 'ESSAY',
      p1Body:
        'Every family keeps its own tiny archive — plastic chairs on the veranda, a kettle always half warm, marigold garlands hung by the door, and the stories retold before dinner. Looking through old snapshots reminds you that culture lives in the smallest habits: what sits on the table, how everyone crowds into one frame, and who forgets to blink.',
      p1CreditsLeft: 'Collected from\nCamera Roll Archive',
      p1CreditsRight: 'Issue Notes\nRaw & Unedited',
      p2TitleTop: 'Keep These',
      p2TitleBottom: 'Snapshots',
      p2Caption: 'Weekend visits always turn into a three-hour story circle before anyone takes a photo.',
      p3Label: 'FIELD\nNOTES',
      p3Coords: 'ROLL 01 · FRAME 03',
      p3Body: 'The best pictures happen right after someone says "wait, let me fix my collar" — never when everyone tries to look serious.',
      p3Credits: 'Notes\nAfternoon sun\nPlastic chairs\nBicycle by gate',
      p4BodyTop: 'Every room has one wall color you remember forever.',
      p4BodyBottom: 'Paste your photos side by side without overthinking borders — let the colors talk across the fold.',
      p5Quote: 'Tucked in between errands and laughter, the small details stay longest.',
      p5Headline: 'LITTLE\nRITUALS',
      p6Headline: 'EVERYDAY\nICONS',
      p6Subhead: 'NOTHING FANCY. ALL REAL.',
      p6Body: 'A collage zine works best when objects and portraits breathe right next to each other across the gutter, annotated with tiny honest captions.',
      p6Footer: 'ARCHIVED STRAIGHT FROM THE PHONE.',
      backQuote:
        '“Ordinary afternoons are the real classics. Put them in print before the camera roll buries them.”',
      backHighlight: 'real classics',
      backVertical: 'ARCHIVE ISSUE',
      backColophon: 'Cut, taped & printed with FANG Press',
    },
  },
  {
    id: 'pulse-mag',
    name: 'PULSE Editorial',
    shortName: 'PULSE',
    sourceNote: 'Inspired by Flipsnack PULSE Lifestyle Magazine',
    description: 'Full-width masthead cover, dark neon-lime INDEX page & sharp modern editorial rhythm.',
    defaultEmulsion: 'warm-film',
    palette: {
      primary: '#141517',
      accent: '#C8F526',
      paper: '#F7F7F4',
      ink: '#141517',
      muted: '#6B6D70',
      onPrimary: '#F7F7F4',
      secondary: '#ECECE6',
    },
    swatches: [
      { label: 'Lime Press', primary: '#141517', accent: '#C8F526', paper: '#F7F7F4' },
      { label: 'Signal Orange', primary: '#141414', accent: '#FF4D00', paper: '#F5F2EA' },
      { label: 'Electric Blue', primary: '#101422', accent: '#5CE1E6', paper: '#F4F6F9' },
      { label: 'Blush Noir', primary: '#1A1617', accent: '#FF8FAB', paper: '#F7F3F4' },
    ],
    defaults: {
      coverTitle: 'PULSE',
      coverSubtitle: 'EXPLORING THE MOMENTS THAT SHAPE OUR WEEK',
      coverKicker: 'Issue 01 · First Printing',
      coverYear: '2026',
      coverBadge: 'JANUARY EDITION',
      p1Title: "Editor's\nNote",
      p1Meta: 'INDEX',
      p1Body:
        'A visual magazine built from real life in under a minute. Skip the perfectionism — lead with honesty, punchy typography, and clean pacing.',
      p1CreditsLeft: '01  Editor Note\n02  The Lead Story',
      p1CreditsRight: '03  Field Report\n04  Final Frame',
      p2TitleTop: 'INDEX',
      p2TitleBottom: '01—06',
      p2Caption: 'A curated sequence of color, mood, and candid street notes.',
      p3Label: 'FEATURE\nSTORY',
      p3Coords: 'SEC 02 · CULTURE',
      p3Body:
        'Modern zines borrow the crisp grid of print magazines while keeping the urgency of a phone snapshot.',
      p3Credits: 'Inside\n01 Cover Story\n02 Photo Essay\n03 Notes & Credits',
      p4BodyTop: 'GOOD DESIGN IS SIMPLE PACING.',
      p4BodyBottom: 'Alternate bold dark pages against crisp white breathing room so every swipe hits harder.',
      p5Quote: 'Big headlines. Sharp cuts. Zero fluff.',
      p5Headline: 'DISCOVERING\nLOCAL GEMS',
      p6Headline: 'ARTS &\nCULTURE',
      p6Subhead: 'ISSUE 01 · PHOTO ESSAY',
      p6Body:
        'Pair a full-bleed hero image with narrow editorial captions so your photos feel like a real magazine spread.',
      p6Footer: 'Pulse · Printed at home with FANG Press',
      backQuote: '“Good taste is knowing what to leave on the cutting room floor.”',
      backHighlight: 'cutting room floor',
      backVertical: 'ISSUE 01 · 2026',
      backColophon: 'Pulse Edition · FANG Press',
    },
  },
  {
    id: 'color-block',
    name: 'Color-Block Essay',
    shortName: 'Color Block',
    sourceNote: 'Inspired by Flipsnack Minimalist Photography Magazine',
    description: 'Bold powder-blue, crimson, blush pink, yellow & cobalt full-bleed color-block spreads.',
    defaultEmulsion: 'natural',
    palette: {
      primary: '#2347A8',
      accent: '#E94F4F',
      paper: '#F7F5F0',
      ink: '#181818',
      muted: '#6D6B66',
      onPrimary: '#F7F5F0',
      secondary: '#BFD9E0',
    },
    swatches: [
      { label: 'Bauhaus', primary: '#2347A8', accent: '#E94F4F', paper: '#F7F5F0' },
      { label: 'Terracotta', primary: '#B85A3A', accent: '#264653', paper: '#F6F1E9' },
      { label: 'Matcha', primary: '#3A6B4C', accent: '#E9C46A', paper: '#F5F4EE' },
      { label: 'Berry', primary: '#9B2242', accent: '#F4A261', paper: '#F8F3F4' },
    ],
    defaults: {
      coverTitle: 'minimalism',
      coverSubtitle: 'colored photography issue',
      coverKicker: 'VISUAL ESSAY',
      coverYear: '2026',
      coverBadge: 'NO. 01',
      p1Title: 'about\nthis roll',
      p1Meta: 'PART I',
      p1Body:
        'Color tells the story before a single sentence is read. Splitting one frame cleanly across two pages forces the eye to slow down.',
      p1CreditsLeft: 'Series\nColor Study 01',
      p1CreditsRight: 'Palette\nBlue · Red · Cream',
      p2TitleTop: 'first',
      p2TitleBottom: 'impression',
      p2Caption: 'Keep the background loud and the copy quiet.',
      p3Label: 'PINK\nINK',
      p3Coords: '03 / STUDY',
      p3Body: 'Three clean frames lined vertically beside short honest notes.',
      p3Credits: 'Row 01 · Light\nRow 02 · Shadow\nRow 03 · Texture',
      p4BodyTop: 'FUNDAMENTAL\nSTEPS',
      p4BodyBottom: 'Pick one dominant hue from your photos and let the surrounding paper echo it back.',
      p5Quote: 'Balance bold color blocks with crisp white air.',
      p5Headline: 'blue\nadieu',
      p6Headline: 'golden\nhour',
      p6Subhead: 'two-column visual notes',
      p6Body:
        'Every photograph carries a palette waiting to be echoed in its margin. Use color blocks like chapter breaks.',
      p6Footer: 'END OF COLOR STUDY · ISSUE 01',
      backQuote: '“Less noise, stronger color, better rhythm.”',
      backHighlight: 'stronger color',
      backVertical: 'COLORED PHOTOGRAPHY',
      backColophon: 'Short Essay · FANG Press',
    },
  },
  {
    id: 'home-lookbook',
    name: 'Quiet Lookbook',
    shortName: 'Lookbook',
    sourceNote: 'Inspired by Flipsnack Home & Lifestyle Lookbook',
    description: 'Architectural serif masthead, material-swatch strip bridging the gutter & inverted dark back cover.',
    defaultEmulsion: 'warm-film',
    palette: {
      primary: '#1E1C1A',
      accent: '#C4B39D',
      paper: '#F4F2EE',
      ink: '#1E1C1A',
      muted: '#7A746C',
      onPrimary: '#F4F2EE',
      secondary: '#DDD6CA',
    },
    swatches: [
      { label: 'Stone', primary: '#1E1C1A', accent: '#C4B39D', paper: '#F4F2EE' },
      { label: 'Clay', primary: '#2E231D', accent: '#C98A63', paper: '#F4EFE8' },
      { label: 'Olive', primary: '#262B22', accent: '#A8B093', paper: '#F3F2EC' },
      { label: 'Ink Slate', primary: '#1B2026', accent: '#9AB0C4', paper: '#F2F4F6' },
    ],
    defaults: {
      coverTitle: 'HOME',
      coverSubtitle: 'LIFESTYLE',
      coverKicker: 'INSPIRATION FOR EVERYDAY LIVING · ISSUE 01',
      coverYear: '2026',
      coverBadge: 'No. 01 · Lookbook',
      p1Title: 'HOME\nIS A\nFEELING',
      p1Meta: '01',
      p1Body:
        'A quiet visual selection of textures, light, and small corners worth remembering. Every piece tells its own unhurried story.',
      p1CreditsLeft: 'Material\nPaper · Wood · Light',
      p1CreditsRight: 'Edition\nNo. 01 · 2026',
      p2TitleTop: 'RENDER',
      p2TitleBottom: '02',
      p2Caption: 'Full-height architectural frame anchored to the bottom edge.',
      p3Label: 'STYLE:\nSIGNATURE',
      p3Coords: 'No. 01 · Lookbook',
      p3Body: 'Four calm details arranged against wide uncoated white space with generous margins.',
      p3Credits: 'Index\n01 Morning\n02 Veranda\n03 Portrait\n04 Still Life',
      p4BodyTop: 'THIS\nSEASON’S\nICONS',
      p4BodyBottom: 'Layer overlapping square detail tiles across the center fold to connect left and right pages.',
      p5Quote: 'Designed for slow flipping — calm, tactile, timeless.',
      p5Headline: 'DESIGNED\nFOR LIVING',
      p6Headline: 'EVERYDAY\nARCHIVE',
      p6Subhead: 'CURATED PHOTO SELECTION',
      p6Body:
        'Clean hairline dividers, light serif watermarks, and dark inverted footer bands tie the whole issue into one cohesive book.',
      p6Footer: 'No. 01 · Lookbook · FANG Press',
      backQuote: 'HOME IS A FEELING',
      backHighlight: 'FEELING',
      backVertical: 'LOOKBOOK 01',
      backColophon: 'No. 01 · FANG Press',
    },
  },
  {
    id: 'classic-collage',
    name: 'Classic FANG Collage',
    shortName: 'Classic',
    sourceNote: 'Original deterministic Shuffle Polaroid & Tape spread',
    description: 'Single-sheet taped Polaroids, deckle torn edges & deterministic Shuffle chaos.',
    defaultEmulsion: 'warm-film',
    palette: {
      primary: '#1A1A1A',
      accent: '#FF4D00',
      paper: '#F4F0E8',
      ink: '#1A1A1A',
      muted: '#8C877D',
      onPrimary: '#F4F0E8',
      secondary: '#E8E1D3',
    },
    swatches: [
      { label: 'FANG Press', primary: '#1A1A1A', accent: '#FF4D00', paper: '#F4F0E8' },
      { label: 'Crimson Ink', primary: '#1A1A1A', accent: '#D93829', paper: '#EFE9DC' },
      { label: 'Cobalt Tape', primary: '#141414', accent: '#1732E8', paper: '#F6F4EF' },
    ],
    defaults: {
      coverTitle: 'Issue #01',
      coverSubtitle: 'Taped down straight from the camera roll.',
      coverKicker: 'FANG ARCHIVE',
      coverYear: '2026',
      coverBadge: 'SINGLE SHEET',
      p1Title: 'Issue #01',
      p1Meta: 'SPREAD',
      p1Body: 'Tap Shuffle until the layout hits.',
      p1CreditsLeft: '',
      p1CreditsRight: '',
      p2TitleTop: '',
      p2TitleBottom: '',
      p2Caption: '',
      p3Label: '',
      p3Coords: '',
      p3Body: '',
      p3Credits: '',
      p4BodyTop: '',
      p4BodyBottom: '',
      p5Quote: '',
      p5Headline: '',
      p6Headline: '',
      p6Subhead: '',
      p6Body: '',
      p6Footer: '',
      backQuote: 'Saved straight from your browser.',
      backHighlight: 'browser',
      backVertical: 'FANG',
      backColophon: 'Printed with FANG XP',
    },
  },
];

export function getTemplate(id?: TemplateId): TemplateDefinition {
  return ZINE_TEMPLATES.find((t) => t.id === id) ?? ZINE_TEMPLATES[0];
}

export function getEffectiveBook(issue: ZineIssue): ZineBookContent {
  const tpl = getTemplate(issue.templateId ?? 'monster-crimson');
  const titleOverride = issue.title?.trim();
  const base: ZineBookContent = {
    ...tpl.defaults,
    coverTitle: titleOverride && titleOverride !== `Issue #${String(issue.issueNumber).padStart(2, '0')}`
      ? titleOverride
      : tpl.defaults.coverTitle,
    coverBadge: `ISSUE #${String(issue.issueNumber).padStart(2, '0')}`,
    slotImages: {},
  };
  if (!issue.zineBook) return base;
  return {
    ...base,
    ...issue.zineBook,
    slotImages: issue.zineBook.slotImages ?? {},
  };
}

export function getTemplatePalette(issue: ZineIssue): TemplatePalette {
  const tpl = getTemplate(issue.templateId ?? 'monster-crimson');
  const book = issue.zineBook;
  return {
    ...tpl.palette,
    primary: book?.primaryColor || tpl.palette.primary,
    accent: book?.accentColor || tpl.palette.accent,
    paper: book?.paperColor || tpl.palette.paper,
  };
}

/** Resolve which image URL to display inside a named template slot (Cover, P1..P6, Back). */
export function resolveSlotImage(issue: ZineIssue, slotKey: string, fallbackIndex: number): string {
  const override = issue.zineBook?.slotImages?.[slotKey];
  if (override) {
    if (override.startsWith('data:') || override.startsWith('/') || override.startsWith('http')) {
      return override;
    }
    const found = issue.drops.find((d) => d.id === override);
    if (found) return found.imageData;
  }
  if (issue.drops.length === 0) return '/assets/samples/sample-coffee-counter-landscape.jpg';
  return issue.drops[Math.abs(fallbackIndex) % issue.drops.length].imageData;
}

/** CSS filter string for live Studio preview parity with canvas exporter. */
export function getEmulsionFilter(emulsion: EmulsionType): string {
  switch (emulsion) {
    case 'warm-film':
      return 'contrast(1.06) saturate(0.92) sepia(0.14) brightness(0.99)';
    case 'duotone-accent':
      return 'grayscale(1) contrast(1.18) brightness(1.02)';
    case 'bw-xerox':
      return 'grayscale(1) contrast(1.42) brightness(1.04)';
    case 'riso-blue':
      return 'grayscale(1) contrast(1.38) brightness(1.02)';
    case 'natural':
    default:
      return 'contrast(1.03) saturate(0.97) sepia(0.03)';
  }
}

export type BookSectionId = 'cover' | 'spread-1' | 'spread-2' | 'spread-3' | 'back';

export interface EditableFieldSpec {
  key: keyof Omit<ZineBookContent, 'slotImages' | 'slotFraming' | 'primaryColor' | 'accentColor' | 'paperColor'>;
  label: string;
  multiline?: boolean;
}

export const SECTION_TABS: { id: BookSectionId; label: string; pages: string }[] = [
  { id: 'cover', label: 'Cover', pages: 'Front' },
  { id: 'spread-1', label: 'Pages 01–02', pages: 'Spread 1' },
  { id: 'spread-2', label: 'Pages 03–04', pages: 'Spread 2' },
  { id: 'spread-3', label: 'Pages 05–06', pages: 'Spread 3' },
  { id: 'back', label: 'Back', pages: 'Back Cover' },
];

export const SECTION_FIELDS: Record<BookSectionId, EditableFieldSpec[]> = {
  cover: [
    { key: 'coverKicker', label: 'Kicker / Series' },
    { key: 'coverTitle', label: 'Cover Title', multiline: true },
    { key: 'coverSubtitle', label: 'Cover Subtitle', multiline: true },
    { key: 'coverYear', label: 'Year' },
    { key: 'coverBadge', label: 'Issue Badge' },
  ],
  'spread-1': [
    { key: 'p1Title', label: 'Page 01 Title', multiline: true },
    { key: 'p1Meta', label: 'Page 01 Year / Tag' },
    { key: 'p1Body', label: 'Page 01 Intro Copy', multiline: true },
    { key: 'p1CreditsLeft', label: 'Page 01 Credits (Left)', multiline: true },
    { key: 'p1CreditsRight', label: 'Page 01 Credits (Right)', multiline: true },
    { key: 'p2TitleTop', label: 'Page 02 Headline Top' },
    { key: 'p2TitleBottom', label: 'Page 02 Headline Bottom' },
    { key: 'p2Caption', label: 'Page 02 Caption', multiline: true },
  ],
  'spread-2': [
    { key: 'p3Label', label: 'Page 03 Side Label', multiline: true },
    { key: 'p3Coords', label: 'Page 03 Coords / Tag' },
    { key: 'p3Body', label: 'Page 03 Body Copy', multiline: true },
    { key: 'p3Credits', label: 'Page 03 Credits / Notes', multiline: true },
    { key: 'p4BodyTop', label: 'Page 04 Top Copy', multiline: true },
    { key: 'p4BodyBottom', label: 'Page 04 Bottom Copy', multiline: true },
  ],
  'spread-3': [
    { key: 'p5Quote', label: 'Page 05 Micro Quote', multiline: true },
    { key: 'p5Headline', label: 'Page 05 Headline', multiline: true },
    { key: 'p6Headline', label: 'Page 06 Headline', multiline: true },
    { key: 'p6Subhead', label: 'Page 06 Subhead' },
    { key: 'p6Body', label: 'Page 06 Body Copy', multiline: true },
    { key: 'p6Footer', label: 'Page 06 Footer Line', multiline: true },
  ],
  back: [
    { key: 'backQuote', label: 'Back Cover Quote', multiline: true },
    { key: 'backHighlight', label: 'Highlighted Phrase' },
    { key: 'backVertical', label: 'Side Stamp / Tag' },
    { key: 'backColophon', label: 'Colophon Credit' },
  ],
};

export const SECTION_IMAGE_SLOTS: Record<BookSectionId, { key: string; label: string; fallback: number }[]> = {
  cover: [
    { key: 'cover-hero', label: 'Cover Hero Photo', fallback: 0 },
  ],
  'spread-1': [
    { key: 'p1-top', label: 'Page 01 Top Photo', fallback: 0 },
    { key: 'p1-bottom', label: 'Page 01 Main Photo', fallback: 1 },
    { key: 'p2-hero', label: 'Page 02 Full Photo', fallback: 2 },
  ],
  'spread-2': [
    { key: 'p3-top', label: 'Page 03 Top Photo', fallback: 3 },
    { key: 'p3-mid', label: 'Page 03 Inset Photo', fallback: 0 },
    { key: 'p3-bot-a', label: 'Page 03 Small A', fallback: 1 },
    { key: 'p3-bot-b', label: 'Page 03 Small B', fallback: 2 },
    { key: 'p4-strip', label: 'Page 04 Side Strip', fallback: 3 },
  ],
  'spread-3': [
    { key: 'p5-hero', label: 'Cross-Gutter Hero', fallback: 0 },
    { key: 'p6-inset', label: 'Page 06 Inset Photo', fallback: 1 },
  ],
  back: [
    { key: 'back-strip', label: 'Back Cover Photo', fallback: 2 },
  ],
};
