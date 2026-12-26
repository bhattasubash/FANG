export type PresetType = 'paper_archive' | 'cut_and_tape' | 'minimal_print';
export type TextureType = 'matte' | 'grain' | 'wrinkled';
export type ChaosLevel = 'grid' | 'scattered' | 'scrapbook';
export type StudioView = 'spread' | 'slides' | 'pages';
export type ExportFormat = 'carousel' | 'spreads' | 'story' | 'foldy';
export type FoldyPaperSize = 'a4' | 'letter';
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

export type SlotMaskKind = 'rect' | 'circle' | 'torn' | 'polaroid';

export interface SlotFraming {
  /** Horizontal focal point percentage [0..100] */
  x: number;
  /** Vertical focal point percentage [0..100] */
  y: number;
  /** Zoom multiplier [1..3] */
  zoom: number;
  /** Optional photo frame mask */
  mask?: SlotMaskKind;
}

export type PrintEffectType =
  | 'none'
  | 'halftone'
  | 'dither'
  | 'photocopy'
  | 'duotone'
  | 'posterize';

export type PageShadowPreset = 'flat' | 'paper' | 'cardstock' | 'raised';

export type CanvasSurfaceMode = 'draft' | 'darkroom';

export type OverlayElementKind = 'asset' | 'shape' | 'stamp' | 'tape';

export interface ZineOverlayElement {
  id: string;
  /** Target section: 'cover' | 'spread-1' | 'spread-2' | 'spread-3' | 'back' | 'classic' */
  section: string;
  kind: OverlayElementKind;
  /** Item identifier in src/lib/element-library.ts */
  itemId: string;
  /** Center X / Y in percent [0..100] */
  xPct: number;
  yPct: number;
  /** Width in percent of sheet width [4..65] */
  widthPct: number;
  /** Rotation in degrees [-180..180] */
  rotation: number;
  /** Opacity [0.15..1] */
  opacity: number;
  /** Optional fill/ink color for shapes and stamps */
  color?: string;
  /** Optional stroke color for shapes */
  strokeColor?: string;
  /** Stacking order inside the overlay layer */
  zIndex: number;
}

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
  /** Optional per-slot pan/zoom/mask framing */
  slotFraming?: Record<string, SlotFraming>;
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
  /** Optional print-native sheet effect */
  printEffect?: PrintEffectType;
  /** Optional physical page elevation shadow preset */
  pageShadow?: PageShadowPreset;
  /** Optional darkroom vs drafting-grid canvas background */
  canvasMode?: CanvasSurfaceMode;
  /** Optional user-placed stickers, tapes, stamps & shapes per section */
  overlays?: ZineOverlayElement[];
  /** Optional freehand ink/marker drawing layer PNG data URL per section */
  drawings?: Record<string, string>;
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
