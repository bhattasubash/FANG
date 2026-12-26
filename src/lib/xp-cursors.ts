/**
 * White pixel-art cursor set adapted directly from kayzee-xp (original sprites, zero OS assets).
 * Drawn on a 16-pixel grid at 2x / 4x HiDPI with native CSS image-set cursors.
 */

const K = '#0b0b0d';
const W = '#ffffff';
const G = '#9aa0aa';
const S = '#e0aa3e';
const s = '#b9852a';

const ARROW = [
  'K...........',
  'KK..........',
  'KWK.........',
  'KWWK........',
  'KWWWK.......',
  'KWWWWK......',
  'KWWWWWK.....',
  'KWWWWWWK....',
  'KWWWWWWWK...',
  'KWWWWWWWWK..',
  'KWWWWWKKKKK.',
  'KWWKWWK.....',
  'KWK.KWWK....',
  'KK..KWWK....',
  'K....KWWK...',
  '......KK....',
];

const HAND = [
  '.....KK.........',
  '....KWWK........',
  '....KWWK........',
  '....KWWK........',
  '....KWWKKK......',
  '....KWWKWWKKK...',
  '....KWWKWWKWWKK.',
  '.KK.KWWKWWKWWKWK',
  'KWWKKWWWWWWWWKWK',
  'KWWWKWWWWWWWWWWK',
  '.KWWWWWWWWWWWWWK',
  '..KWWWWWWWWWWWWK',
  '..KWWWWWWWWWWWK.',
  '...KWWWWWWWWWWK.',
  '....KWWWWWWWWK..',
  '.....KKKKKKKKK..',
];

const HOURGLASS = [
  'KKKKKKKKKKKK',
  'KGGGGGGGGGGK',
  '.KWWWWWWWWK.',
  '.KSSSSSSSsK.',
  '..KSSSSSsK..',
  '...KSSSsK...',
  '....KSSK....',
  '.....KK.....',
  '....KWWK....',
  '...KWWSWK...',
  '..KWWWSWWK..',
  '.KWWWSSSWWK.',
  '.KSSSSSSSsK.',
  'KGGGGGGGGGGK',
  'KKKKKKKKKKKK',
];

const IBEAM = [
  '.KKK.KKK.',
  'KWWWKWWWK',
  '.KKKWKKK.',
  '...KWK...',
  '...KWK...',
  '...KWK...',
  '...KWK...',
  '...KWK...',
  '...KWK...',
  '...KWK...',
  '...KWK...',
  '...KWK...',
  '.KKKWKKK.',
  'KWWWKWWWK',
  '.KKK.KKK.',
];

const PAL: Record<string, string> = { K, W, G, S, s };

function drawSprite(rows: string[], scale: number): string {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const cv = document.createElement('canvas');
  cv.width = (w + 1) * scale;
  cv.height = (h + 1) * scale;
  const g = cv.getContext('2d');
  if (!g) return '';
  g.fillStyle = 'rgba(0,0,0,0.30)';
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x += 1) {
      if (r[x] !== '.') g.fillRect((x + 1) * scale, (y + 1) * scale, scale, scale);
    }
  });
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x += 1) {
      const c = PAL[r[x]];
      if (!c) continue;
      g.fillStyle = c;
      g.fillRect(x * scale, y * scale, scale, scale);
    }
  });
  return cv.toDataURL('image/png');
}

let installed = false;

export function installXpCursors(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;

  const hasSet =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('cursor', 'image-set(url("data:,") 1x) 0 0, auto');

  const mk = (rows: string[], hx: number, hy: number, fallback: string) => {
    const u1 = drawSprite(rows, 2);
    const u2 = drawSprite(rows, 4);
    const x = hx * 2;
    const y = hy * 2;
    return hasSet
      ? `image-set(url("${u1}") 1x, url("${u2}") 2x) ${x} ${y}, ${fallback}`
      : `url("${u1}") ${x} ${y}, ${fallback}`;
  };

  const arrow = mk(ARROW, 0, 0, 'default');
  const hand = mk(HAND, 5, 0, 'pointer');
  const text = mk(IBEAM, 4, 7, 'text');
  const wait = mk(HOURGLASS, 6, 7, 'wait');

  const style = document.createElement('style');
  style.id = 'fang-xp-cursors';
  style.textContent = `
    html, body { cursor: ${arrow}; }
    button:not(:disabled), a[href], [role="button"], [role="tab"], [role="menuitem"], .xp-cursor-hand, .xp-link { cursor: ${hand}; }
    input[type="text"], textarea { cursor: ${text}; }
    .xp-wait { cursor: ${wait} !important; }
  `;
  document.head.appendChild(style);
}
