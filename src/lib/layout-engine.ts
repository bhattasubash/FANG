import type {
  AccentKind,
  ChaosLevel,
  ComputedDropPlacement,
  Drop,
  SpreadLayout,
  TapePlacement,
  TapeVariant,
} from '../types/zine.ts';

const TAPE_POOL: TapeVariant[] = [
  'beige-creased',
  'washi-grid-bw',
  'kraft-angled',
  'washi-grid-red',
  'film-black',
  'beige-torn',
];

const ACCENT_POOL: AccentKind[] = ['reg-crosshair', 'sparkle', 'postmark'];

/** Deterministic Mulberry32 PRNG — same seed always produces identical spread. */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randRange(rng: () => number, min: number, max: number): number {
  return min + rng() * (max - min);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface SlotSpec {
  x: number;
  y: number;
  w: number;
}

/** Curated editorial base templates so every photo count (3–8) feels intentional. */
function getBaseTemplate(count: number, variantIndex: number): SlotSpec[] {
  const n = clamp(count, 3, 8);
  const v = Math.abs(variantIndex) % 2;

  if (n === 3) {
    return v === 0
      ? [
          { x: 34, y: 36, w: 46 },
          { x: 69, y: 30, w: 36 },
          { x: 56, y: 71, w: 48 },
        ]
      : [
          { x: 50, y: 29, w: 56 },
          { x: 29, y: 69, w: 39 },
          { x: 70, y: 70, w: 39 },
        ];
  }

  if (n === 4) {
    return v === 0
      ? [
          { x: 29, y: 29, w: 38 },
          { x: 71, y: 27, w: 36 },
          { x: 31, y: 70, w: 37 },
          { x: 70, y: 72, w: 39 },
        ]
      : [
          { x: 33, y: 34, w: 44 },
          { x: 72, y: 26, w: 32 },
          { x: 71, y: 64, w: 34 },
          { x: 32, y: 74, w: 40 },
        ];
  }

  if (n === 5) {
    return v === 0
      ? [
          { x: 25, y: 24, w: 32 },
          { x: 71, y: 23, w: 35 },
          { x: 49, y: 51, w: 30 },
          { x: 24, y: 78, w: 31 },
          { x: 75, y: 78, w: 31 },
        ]
      : [
          { x: 24, y: 22, w: 31 },
          { x: 70, y: 25, w: 37 },
          { x: 24, y: 63, w: 31 },
          { x: 54, y: 79, w: 29 },
          { x: 80, y: 65, w: 25 },
        ];
  }

  if (n === 6) {
    return v === 0
      ? [
          { x: 21, y: 24, w: 28 },
          { x: 51, y: 22, w: 27 },
          { x: 80, y: 26, w: 27 },
          { x: 22, y: 74, w: 28 },
          { x: 52, y: 75, w: 28 },
          { x: 80, y: 72, w: 26 },
        ]
      : [
          { x: 24, y: 24, w: 31 },
          { x: 65, y: 21, w: 30 },
          { x: 81, y: 50, w: 25 },
          { x: 22, y: 72, w: 28 },
          { x: 51, y: 59, w: 26 },
          { x: 75, y: 80, w: 27 },
        ];
  }

  if (n === 7) {
    return v === 0
      ? [
          { x: 21, y: 25, w: 27 },
          { x: 50, y: 22, w: 27 },
          { x: 79, y: 26, w: 27 },
          { x: 35, y: 53, w: 29 },
          { x: 69, y: 52, w: 27 },
          { x: 24, y: 78, w: 28 },
          { x: 66, y: 79, w: 30 },
        ]
      : [
          { x: 24, y: 28, w: 31 },
          { x: 56, y: 22, w: 26 },
          { x: 80, y: 29, w: 25 },
          { x: 51, y: 50, w: 29 },
          { x: 21, y: 69, w: 26 },
          { x: 49, y: 78, w: 27 },
          { x: 79, y: 72, w: 27 },
        ];
  }

  // n === 8
  return v === 0
    ? [
        { x: 18, y: 24, w: 24 },
        { x: 41, y: 21, w: 23 },
        { x: 65, y: 24, w: 24 },
        { x: 84, y: 28, w: 22 },
        { x: 20, y: 69, w: 25 },
        { x: 43, y: 73, w: 24 },
        { x: 67, y: 68, w: 24 },
        { x: 83, y: 74, w: 22 },
      ]
    : [
        { x: 22, y: 22, w: 27 },
        { x: 50, y: 20, w: 25 },
        { x: 78, y: 24, w: 26 },
        { x: 28, y: 50, w: 25 },
        { x: 71, y: 49, w: 26 },
        { x: 21, y: 77, w: 26 },
        { x: 51, y: 76, w: 26 },
        { x: 79, y: 78, w: 25 },
      ];
}

function getNeatGridTemplate(count: number): SlotSpec[] {
  const n = clamp(count, 3, 8);
  const cols = n <= 4 ? 2 : n <= 6 ? 3 : 4;
  const rows = Math.ceil(n / cols);
  const padX = 10;
  const padY = 12;
  const usableW = 100 - padX * 2;
  const usableH = 100 - padY * 2;
  const cellW = usableW / cols;
  const cellH = usableH / rows;
  const slots: SlotSpec[] = [];

  for (let i = 0; i < n; i += 1) {
    const r = Math.floor(i / cols);
    const itemsInRow = r === rows - 1 ? n - r * cols : cols;
    const c = i % cols;
    const rowWidth = itemsInRow * cellW;
    const rowStartX = 50 - rowWidth / 2;
    slots.push({
      x: rowStartX + cellW * (c + 0.5),
      y: padY + cellH * (r + 0.5),
      w: clamp(cellW * 0.84, 18, 40),
    });
  }
  return slots;
}

/**
 * Pure deterministic layout engine.
 * Same (drops, seed, chaos) always returns the exact same placements.
 * Rotations are strictly clamped between -4.0deg and +4.0deg.
 */
export function generateSpread(drops: Drop[], seed: number, chaos: ChaosLevel): SpreadLayout {
  const rng = createRng(seed);
  const count = drops.length;

  const chaosParams =
    chaos === 'grid'
      ? { jitterX: 0.6, jitterY: 0.7, rotMax: 0.8, scaleMin: 0.98, scaleMax: 1.02, tapeChance: 0.5 }
      : chaos === 'scattered'
        ? { jitterX: 2.5, jitterY: 2.6, rotMax: 2.6, scaleMin: 0.94, scaleMax: 1.05, tapeChance: 0.85 }
        : { jitterX: 3.9, jitterY: 3.9, rotMax: 3.9, scaleMin: 0.91, scaleMax: 1.06, tapeChance: 1.0 };

  const templateIdx = Math.floor(rng() * 2);
  const baseSlots =
    chaos === 'grid' ? getNeatGridTemplate(count) : getBaseTemplate(count, templateIdx);

  // Permute which drop lands in which slot for playful shuffle variety
  const slotOrder = shuffleWithRng(
    Array.from({ length: count }, (_, i) => i),
    rng
  );

  // Z-index order is unique across all items
  const zOrder = shuffleWithRng(
    Array.from({ length: count }, (_, i) => i + 1),
    rng
  );

  const placements: ComputedDropPlacement[] = drops.map((drop, i) => {
    const slot = baseSlots[slotOrder[i] % baseSlots.length] ?? { x: 50, y: 50, w: 34 };
    const xPct = clamp(slot.x + randRange(rng, -chaosParams.jitterX, chaosParams.jitterX), 15, 85);
    const yPct = clamp(slot.y + randRange(rng, -chaosParams.jitterY, chaosParams.jitterY), 16, 84);
    const rotation = clamp(randRange(rng, -chaosParams.rotMax, chaosParams.rotMax), -4, 4);
    const scale = randRange(rng, chaosParams.scaleMin, chaosParams.scaleMax);

    // Clamp aspect ratio to sane editorial photo proportions
    const rawRatio =
      drop.width && drop.height && drop.height > 0 ? drop.width / drop.height : randRange(rng, 0.72, 1.32);
    const aspectRatio = clamp(rawRatio, 0.66, 1.5);

    const tapes: TapePlacement[] = [];
    const tapeVariant = (drop.tapeVariant as TapeVariant | undefined) ?? TAPE_POOL[Math.floor(rng() * TAPE_POOL.length)];
    if (rng() < chaosParams.tapeChance) {
      const topAnchors: TapePlacement['anchor'][] = ['top-center', 'top-left', 'top-right'];
      const anchor = topAnchors[Math.floor(rng() * topAnchors.length)];
      tapes.push({
        variant: tapeVariant,
        anchor,
        offsetX: randRange(rng, -6, 6),
        offsetY: randRange(rng, -16, -8),
        rotation: randRange(rng, -10, 10),
        widthPct: randRange(rng, 34, 48),
      });
    }

    // Scrapbook mode occasionally pins a second opposite corner tape
    if (chaos === 'scrapbook' && rng() < 0.42) {
      const bottomAnchor: TapePlacement['anchor'] = rng() < 0.5 ? 'bottom-right' : 'bottom-left';
      const altVariant = TAPE_POOL[(TAPE_POOL.indexOf(tapeVariant) + 1 + Math.floor(rng() * 3)) % TAPE_POOL.length];
      tapes.push({
        variant: altVariant,
        anchor: bottomAnchor,
        offsetX: randRange(rng, -6, 6),
        offsetY: randRange(rng, -14, -6),
        rotation: randRange(rng, -14, 14),
        widthPct: randRange(rng, 28, 38),
      });
    }

    const frameChoices: ComputedDropPlacement['frameStyle'][] =
      chaos === 'grid'
        ? ['print', 'polaroid']
        : chaos === 'scattered'
          ? ['polaroid', 'print', 'film']
          : ['polaroid', 'cutout', 'film', 'print'];
    const frameStyle = frameChoices[Math.floor(rng() * frameChoices.length)];

    const shouldAccent = chaos !== 'grid' && rng() < (chaos === 'scrapbook' ? 0.36 : 0.2);
    const corners: NonNullable<ComputedDropPlacement['accent']>['position'][] = [
      'top-right',
      'bottom-left',
      'top-left',
      'bottom-right',
    ];

    return {
      dropId: drop.id,
      index: i,
      xPct,
      yPct,
      widthPct: slot.w,
      aspectRatio,
      rotation,
      zIndex: zOrder[i],
      scale,
      tapes,
      deckleSeed: Math.floor(rng() * 1_000_000),
      frameStyle,
      accent: shouldAccent
        ? {
            kind: ACCENT_POOL[Math.floor(rng() * ACCENT_POOL.length)],
            position: corners[Math.floor(rng() * corners.length)],
            rotation: randRange(rng, -12, 12),
            scale: randRange(rng, 0.85, 1.15),
          }
        : undefined,
    };
  });

  const stampCorners: SpreadLayout['stampCorner'][] = ['bottom-right', 'top-right', 'bottom-left'];

  return {
    seed,
    chaos,
    placements,
    stampCorner: stampCorners[Math.floor(rng() * stampCorners.length)],
    showBarcode: rng() > 0.2,
    showArrow: chaos !== 'grid' && rng() > 0.32,
    arrowTransform: {
      xPct: rng() > 0.5 ? randRange(rng, 10, 24) : randRange(rng, 76, 88),
      yPct: randRange(rng, 34, 62),
      rotation: randRange(rng, -24, 24),
      flipX: rng() > 0.5,
    },
    barcodeTransform: {
      xPct: randRange(rng, 6, 16),
      yPct: randRange(rng, 78, 90),
      rotation: rng() > 0.6 ? -90 : 0,
    },
    postmarkTransform: {
      xPct: randRange(rng, 76, 90),
      yPct: randRange(rng, 12, 24),
      rotation: randRange(rng, -14, 14),
    },
  };
}

/** Generate a deterministic torn/deckle CSS polygon clip-path for Cut & Tape mode. */
export function generateDeckleClipPath(seed: number, roughness = 1.6): string {
  const rng = createRng(seed);
  const steps = 16;
  const pts: string[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const x = (i / steps) * 100;
    const y = i === 0 || i === steps ? 0 : randRange(rng, 0, roughness);
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }
  for (let i = 1; i <= steps; i += 1) {
    const y = (i / steps) * 100;
    const x = i === steps ? 100 : 100 - randRange(rng, 0, roughness);
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }
  for (let i = steps - 1; i >= 0; i -= 1) {
    const x = (i / steps) * 100;
    const y = i === 0 ? 100 : 100 - randRange(rng, 0, roughness);
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }
  for (let i = steps - 1; i >= 1; i -= 1) {
    const y = (i / steps) * 100;
    const x = randRange(rng, 0, roughness);
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }

  return `polygon(${pts.join(', ')})`;
}
