export type PresetType = 'paper_archive' | 'cut_and_tape' | 'minimal_print';
export type TextureType = 'matte' | 'grain' | 'wrinkled';
export type ChaosLevel = 'grid' | 'scattered' | 'scrapbook';
export type StudioView = 'spread' | 'slides' | 'pages';
export type ExportFormat = 'carousel' | 'spreads' | 'story' | 'foldy';
export type AppScreen = 'desk' | 'drop' | 'studio';

export type TemplateId =
  | 'monster-crimson'
  | 'cobalt-riso'
  | 'first-gen'
  | 'pulse-mag'
  | 'color-block'
  | 'home-lookbook'
  | 'classic-collage';

export type EmulsionType = 'natural' | 'warm-film' | 'duotone-accent' | 'bw-xerox' | 'riso-blue';

export interface ZineBookContent {
  /** Cover */
  coverTitle: string;
  coverSubtitle: string;
  coverKicker: string;
  coverYear: string;
  coverBadge: string;
  /** Page 01 */
  p1Title: string;
  p1Meta: string;
  p1Body: string;
  p1CreditsLeft: string;
  p1CreditsRight: string;
  /** Page 02 */
  p2TitleTop: string;
  p2TitleBottom: string;
  p2Caption: string;
  /** Page 03 */
  p3Label: string;
  p3Coords: string;
  p3Body: string;
  p3Credits: string;
  /** Page 04 */
  p4BodyTop: string;
  p4BodyBottom: string;
  /** Page 05 */
  p5Quote: string;
  p5Headline: string;
  /** Page 06 */
  p6Headline: string;
  p6Subhead: string;
  p6Body: string;
  p6Footer: string;
  /** Back Cover */
  backQuote: string;
  backHighlight: string;
  backVertical: string;
  backColophon: string;
  /** Per-slot image overrides (slotKey -> dropId OR custom data URL) */
  slotImages: Record<string, string>;
  /** Optional custom palette override */
  primaryColor?: string;
  accentColor?: string;
  paperColor?: string;
}

export interface Drop {
  id: string;
  authorName: string; // Empty string in V1; multi-author in V2
  imageData: string; // Local WebP data URL / Blob URL in V1; Storage URL in V2
  caption?: string;
  tapeVariant?: TapeVariant;
  width?: number;
  height?: number;
}

export interface ZineIssue {
  id: string;
  issueNumber: number;
  title: string;
  dateLabel: string; // DD.MM.YY
  preset: PresetType;
  texture: TextureType;
  chaos: ChaosLevel;
  layoutSeed: number;
  createdAt: number;
  drops: Drop[];
  /** Optional V1.5 editorial booklet template state (backward compatible) */
  templateId?: TemplateId;
  emulsion?: EmulsionType;
  zineBook?: ZineBookContent;
}

export type TapeVariant =
  | 'beige-creased'
  | 'beige-torn'
  | 'kraft-angled'
  | 'film-black'
  | 'washi-grid-bw'
  | 'washi-grid-red';

export type AccentKind =
  | 'reg-crosshair'
  | 'sparkle'
  | 'barcode'
  | 'postmark'
  | 'arrow'
  | 'seal';

export interface TapePlacement {
  variant: TapeVariant;
  anchor: 'top-center' | 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left';
  offsetX: number; // px relative to slot corner
  offsetY: number;
  rotation: number; // degrees
  widthPct: number; // percentage of slot width
}

export interface ComputedDropPlacement {
  dropId: string;
  index: number;
  xPct: number; // center x as % of canvas width
  yPct: number; // center y as % of canvas height
  widthPct: number; // frame width as % of canvas width
  aspectRatio: number; // width / height
  rotation: number; // clamped strictly to [-4, 4]
  zIndex: number;
  scale: number;
  tapes: TapePlacement[];
  deckleSeed: number; // used to generate deterministic torn polygon
  frameStyle: 'polaroid' | 'print' | 'cutout' | 'film';
  accent?: {
    kind: AccentKind;
    position: 'top-right' | 'bottom-left' | 'top-left' | 'bottom-right';
    rotation: number;
    scale: number;
  };
}

export interface SpreadLayout {
  seed: number;
  chaos: ChaosLevel;
  placements: ComputedDropPlacement[];
  stampCorner: 'top-right' | 'bottom-right' | 'bottom-left';
  showBarcode: boolean;
  showArrow: boolean;
  arrowTransform: { xPct: number; yPct: number; rotation: number; flipX: boolean };
  barcodeTransform: { xPct: number; yPct: number; rotation: number };
  postmarkTransform: { xPct: number; yPct: number; rotation: number };
}
