import type { OverlayElementKind } from '@/types/zine';

export type ElementCategory = 'tape' | 'stamps' | 'stickers' | 'shapes';

export interface LibraryItem {
  id: string;
  label: string;
  kind: OverlayElementKind;
  category: ElementCategory;
  /** Optional true-alpha PNG image URL inside /public/assets */
  src?: string;
  /** CSS blend mode for raster images */
  blendMode?: 'normal' | 'multiply' | 'darken';
  /** Default placed width as % of zine sheet */
  defaultWidthPct: number;
  /** Default rotation in degrees */
  defaultRotation: number;
  /** Default color (for vector stamps, doodles & shapes) */
  defaultColor?: string;
  /** Short badge text for rubber stamp presets */
  stampText?: string;
  /** Stamp sub-label */
  stampSub?: string;
  /** True-alpha vector primitive identifier */
  shape?:
    | 'rect'
    | 'circle'
    | 'triangle'
    | 'diamond'
    | 'pentagon'
    | 'hexagon'
    | 'star'
    | 'heart'
    | 'burst'
    | 'arrow'
    | 'asterisk'
    | 'corners'
    | 'barcode'
    | 'postmark'
    | 'crosshair'
    | 'cmyk'
    | 'sparkle'
    | 'loop-arrow'
    | 'scribble-circle'
    | 'zigzag'
    | 'bolt'
    | 'smile'
    | 'scissors';
  /** Aspect ratio hint (width / height) for clean bounding boxes & canvas export */
  aspectRatio: number;
}

/** All 6 tape strips are real transparent-alpha PNG scans. */
export const TAPE_LIBRARY: LibraryItem[] = [
  {
    id: 'tape-beige-torn',
    label: 'Beige Torn',
    kind: 'tape',
    category: 'tape',
    src: '/assets/tape/tape-beige-1.png',
    blendMode: 'normal',
    defaultWidthPct: 22,
    defaultRotation: -6,
    aspectRatio: 3.1,
  },
  {
    id: 'tape-beige-creased',
    label: 'Masking Tape',
    kind: 'tape',
    category: 'tape',
    src: '/assets/tape/tape-beige-2.png',
    blendMode: 'normal',
    defaultWidthPct: 24,
    defaultRotation: 5,
    aspectRatio: 3.2,
  },
  {
    id: 'tape-kraft-angled',
    label: 'Kraft Strip',
    kind: 'tape',
    category: 'tape',
    src: '/assets/tape/tape-kraft-angled.png',
    blendMode: 'normal',
    defaultWidthPct: 22,
    defaultRotation: -12,
    aspectRatio: 3.0,
  },
  {
    id: 'tape-film-black',
    label: 'Black Film',
    kind: 'tape',
    category: 'tape',
    src: '/assets/tape/tape-black-film.png',
    blendMode: 'normal',
    defaultWidthPct: 22,
    defaultRotation: 3,
    aspectRatio: 3.1,
  },
  {
    id: 'tape-washi-bw',
    label: 'Grid Washi',
    kind: 'tape',
    category: 'tape',
    src: '/assets/tape/tape-grid-black-washi.png',
    blendMode: 'normal',
    defaultWidthPct: 22,
    defaultRotation: -4,
    aspectRatio: 3.1,
  },
  {
    id: 'tape-washi-red',
    label: 'Red Grid',
    kind: 'tape',
    category: 'tape',
    src: '/assets/tape/tape-grid-red-washi.png',
    blendMode: 'normal',
    defaultWidthPct: 22,
    defaultRotation: 8,
    aspectRatio: 3.1,
  },
];

/** 100% transparent-alpha vector rubber stamps & print marks (pop on dark & light paper!). */
export const STAMP_LIBRARY: LibraryItem[] = [
  {
    id: 'stamp-approved',
    label: 'Approved',
    kind: 'stamp',
    category: 'stamps',
    stampText: 'APPROVED',
    stampSub: 'PRINT OK',
    defaultWidthPct: 24,
    defaultRotation: -8,
    defaultColor: '#D93829',
    aspectRatio: 2.35,
  },
  {
    id: 'stamp-barcode',
    label: 'Barcode',
    kind: 'shape',
    category: 'stamps',
    shape: 'barcode',
    defaultWidthPct: 24,
    defaultRotation: 0,
    defaultColor: '#F4F0E8',
    aspectRatio: 2.1,
  },
  {
    id: 'stamp-postmark',
    label: 'Postmark',
    kind: 'shape',
    category: 'stamps',
    shape: 'postmark',
    defaultWidthPct: 22,
    defaultRotation: -6,
    defaultColor: '#F4F0E8',
    aspectRatio: 1.85,
  },
  {
    id: 'stamp-reg-crosshair',
    label: 'Crosshair',
    kind: 'shape',
    category: 'stamps',
    shape: 'crosshair',
    defaultWidthPct: 12,
    defaultRotation: 0,
    defaultColor: '#F4F0E8',
    aspectRatio: 1,
  },
  {
    id: 'stamp-cmyk-target',
    label: 'CMYK Target',
    kind: 'shape',
    category: 'stamps',
    shape: 'cmyk',
    defaultWidthPct: 18,
    defaultRotation: 0,
    defaultColor: '#F4F0E8',
    aspectRatio: 1.6,
  },
  {
    id: 'stamp-proof',
    label: 'PROOF',
    kind: 'stamp',
    category: 'stamps',
    stampText: 'PROOF',
    stampSub: 'COPY',
    defaultWidthPct: 20,
    defaultRotation: -6,
    defaultColor: '#FF4D00',
    aspectRatio: 2.4,
  },
  {
    id: 'stamp-first-ed',
    label: '1ST ED.',
    kind: 'stamp',
    category: 'stamps',
    stampText: '1ST ED.',
    stampSub: 'ZINE PRESS',
    defaultWidthPct: 22,
    defaultRotation: 4,
    defaultColor: '#E8C547',
    aspectRatio: 2.4,
  },
  {
    id: 'stamp-no-bend',
    label: 'FRAGILE',
    kind: 'stamp',
    category: 'stamps',
    stampText: 'DO NOT BEND',
    stampSub: 'KEEP FLAT',
    defaultWidthPct: 26,
    defaultRotation: -3,
    defaultColor: '#D93829',
    aspectRatio: 2.8,
  },
];

/** True transparent-alpha PNG emblems + hand-drawn SVG indie zine doodles. */
export const STICKER_LIBRARY: LibraryItem[] = [
  {
    id: 'sticker-fang-seal',
    label: 'FANG Seal',
    kind: 'asset',
    category: 'stickers',
    src: '/assets/logos/fang-circular-seal.png',
    blendMode: 'normal',
    defaultWidthPct: 18,
    defaultRotation: 10,
    aspectRatio: 1,
  },
  {
    id: 'sticker-fang-snake',
    label: 'Snake Mark',
    kind: 'asset',
    category: 'stickers',
    src: '/assets/logos/fang-snake-mark.png',
    blendMode: 'normal',
    defaultWidthPct: 16,
    defaultRotation: -4,
    aspectRatio: 1,
  },
  {
    id: 'sticker-fang-ticket',
    label: 'Zine Ticket',
    kind: 'asset',
    category: 'stickers',
    src: '/assets/logos/fang-ticket-lockup.png',
    blendMode: 'normal',
    defaultWidthPct: 26,
    defaultRotation: -3,
    aspectRatio: 2.2,
  },
  {
    id: 'sticker-sparkle',
    label: 'Sparkles',
    kind: 'shape',
    category: 'stickers',
    shape: 'sparkle',
    defaultWidthPct: 15,
    defaultRotation: 6,
    defaultColor: '#E8C547',
    aspectRatio: 1,
  },
  {
    id: 'sticker-loop-arrow',
    label: 'Loop Arrow',
    kind: 'shape',
    category: 'stickers',
    shape: 'loop-arrow',
    defaultWidthPct: 19,
    defaultRotation: -8,
    defaultColor: '#F4F0E8',
    aspectRatio: 1.5,
  },
  {
    id: 'sticker-scribble',
    label: 'Circle Doodle',
    kind: 'shape',
    category: 'stickers',
    shape: 'scribble-circle',
    defaultWidthPct: 22,
    defaultRotation: -4,
    defaultColor: '#FF4D00',
    aspectRatio: 1.4,
  },
  {
    id: 'sticker-zigzag',
    label: 'Zig-Zag',
    kind: 'shape',
    category: 'stickers',
    shape: 'zigzag',
    defaultWidthPct: 22,
    defaultRotation: -2,
    defaultColor: '#FF4D00',
    aspectRatio: 3.0,
  },
  {
    id: 'sticker-bolt',
    label: 'Bolt',
    kind: 'shape',
    category: 'stickers',
    shape: 'bolt',
    defaultWidthPct: 13,
    defaultRotation: 6,
    defaultColor: '#E8C547',
    aspectRatio: 0.75,
  },
  {
    id: 'sticker-smile',
    label: 'Smile',
    kind: 'shape',
    category: 'stickers',
    shape: 'smile',
    defaultWidthPct: 14,
    defaultRotation: 10,
    defaultColor: '#F4F0E8',
    aspectRatio: 1,
  },
  {
    id: 'sticker-scissors',
    label: 'Cut Mark',
    kind: 'shape',
    category: 'stickers',
    shape: 'scissors',
    defaultWidthPct: 24,
    defaultRotation: 0,
    defaultColor: '#F4F0E8',
    aspectRatio: 3.2,
  },
  {
    id: 'sticker-burst',
    label: 'Starburst',
    kind: 'shape',
    category: 'stickers',
    shape: 'burst',
    defaultWidthPct: 16,
    defaultRotation: 8,
    defaultColor: '#FF4D00',
    aspectRatio: 1,
  },
  {
    id: 'sticker-asterisk',
    label: 'Asterisk',
    kind: 'shape',
    category: 'stickers',
    shape: 'asterisk',
    defaultWidthPct: 13,
    defaultRotation: 0,
    defaultColor: '#F4F0E8',
    aspectRatio: 1,
  },
  {
    id: 'sticker-arrow-vec',
    label: 'Bold Arrow',
    kind: 'shape',
    category: 'stickers',
    shape: 'arrow',
    defaultWidthPct: 18,
    defaultRotation: -14,
    defaultColor: '#F4F0E8',
    aspectRatio: 1.5,
  },
  {
    id: 'sticker-corners',
    label: 'Crop Frame',
    kind: 'shape',
    category: 'stickers',
    shape: 'corners',
    defaultWidthPct: 26,
    defaultRotation: 0,
    defaultColor: '#F4F0E8',
    aspectRatio: 1,
  },
];

export const SHAPE_LIBRARY: LibraryItem[] = [
  { id: 'shape-rect', label: 'Square', kind: 'shape', category: 'shapes', shape: 'rect', defaultWidthPct: 16, defaultRotation: 0, defaultColor: '#FF4D00', aspectRatio: 1 },
  { id: 'shape-circle', label: 'Circle', kind: 'shape', category: 'shapes', shape: 'circle', defaultWidthPct: 16, defaultRotation: 0, defaultColor: '#1A1A1A', aspectRatio: 1 },
  { id: 'shape-triangle', label: 'Triangle', kind: 'shape', category: 'shapes', shape: 'triangle', defaultWidthPct: 16, defaultRotation: 0, defaultColor: '#E8C547', aspectRatio: 1 },
  { id: 'shape-diamond', label: 'Diamond', kind: 'shape', category: 'shapes', shape: 'diamond', defaultWidthPct: 15, defaultRotation: 0, defaultColor: '#1732E8', aspectRatio: 1 },
  { id: 'shape-pentagon', label: 'Pentagon', kind: 'shape', category: 'shapes', shape: 'pentagon', defaultWidthPct: 16, defaultRotation: 0, defaultColor: '#8A2B2B', aspectRatio: 1 },
  { id: 'shape-hexagon', label: 'Hexagon', kind: 'shape', category: 'shapes', shape: 'hexagon', defaultWidthPct: 16, defaultRotation: 0, defaultColor: '#1F4A38', aspectRatio: 1 },
  { id: 'shape-star', label: 'Star', kind: 'shape', category: 'shapes', shape: 'star', defaultWidthPct: 16, defaultRotation: 0, defaultColor: '#FF4D00', aspectRatio: 1 },
  { id: 'shape-heart', label: 'Heart', kind: 'shape', category: 'shapes', shape: 'heart', defaultWidthPct: 15, defaultRotation: -4, defaultColor: '#D93829', aspectRatio: 1 },
];

export const ALL_LIBRARY_ITEMS: LibraryItem[] = [
  ...TAPE_LIBRARY,
  ...STAMP_LIBRARY,
  ...STICKER_LIBRARY,
  ...SHAPE_LIBRARY,
];

export function getLibraryItem(itemId: string): LibraryItem | undefined {
  return ALL_LIBRARY_ITEMS.find((i) => i.id === itemId);
}

export const INK_SWATCHES = [
  '#F4F0E8',
  '#1A1A1A',
  '#FF4D00',
  '#D93829',
  '#E8C547',
  '#1732E8',
  '#1F4A38',
] as const;
