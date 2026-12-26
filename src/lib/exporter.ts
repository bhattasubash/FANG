import JSZip from 'jszip';
import { ASSETS, formatIssueStamp } from './constants';
import { createRng, generateSpread } from './layout-engine';
import {
  getEffectiveBook,
  getTemplate,
  getTemplatePalette,
  resolveSlotImage,
  type TemplatePalette,
} from './zine-templates';
import type { ComputedDropPlacement, Drop, EmulsionType, TapeVariant, ZineBookContent, ZineIssue } from '@/types/zine';

const PAPER_BG = '#F4F0E8';
const STOCK_LIGHT = '#FAF7F1';
const INK = '#1A1A1A';
const MUTED = '#8C877D';
const ACCENT = '#FF4D00';

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!src.startsWith('data:')) imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Image failed to load: ${src.slice(0, 64)}`));
    img.src = src;
  });
}

async function tryLoadImage(src: string): Promise<HTMLImageElement | null> {
  try {
    return await loadImage(src);
  } catch {
    return null;
  }
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/** Draw an image into a box with full emulsion / duotone / cobalt Riso / B&W Xerox parity. */
async function drawTintedPhoto(
  ctx: CanvasRenderingContext2D,
  issue: ZineIssue,
  slotKey: string,
  fallbackIndex: number,
  x: number,
  y: number,
  w: number,
  h: number,
  tintMode: 'auto' | 'color' | 'duotone' | 'cobalt' | 'bw' = 'auto',
  tintColor?: string
): Promise<void> {
  const src = resolveSlotImage(issue, slotKey, fallbackIndex);
  const img = await tryLoadImage(src);
  const emulsion: EmulsionType = issue.emulsion ?? getTemplate(issue.templateId).defaultEmulsion;
  const pal = getTemplatePalette(issue);
  const effectiveTint = tintColor ?? pal.primary;

  const mode =
    tintMode !== 'auto'
      ? tintMode
      : emulsion === 'duotone-accent'
        ? 'duotone'
        : emulsion === 'riso-blue'
          ? 'cobalt'
          : emulsion === 'bw-xerox'
            ? 'bw'
            : 'color';

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (!img) {
    ctx.fillStyle = effectiveTint;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return;
  }

  if (mode === 'duotone' || mode === 'cobalt') {
    ctx.fillStyle = effectiveTint;
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.92;
    ctx.filter =
      mode === 'cobalt'
        ? 'grayscale(1) contrast(1.38) brightness(1.06)'
        : 'grayscale(1) contrast(1.18) brightness(1.04)';
    drawImageCover(ctx, img, x, y, w, h);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = mode === 'cobalt' ? 0.24 : 0.14;
    ctx.fillStyle = effectiveTint;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  } else if (mode === 'bw') {
    ctx.filter = 'grayscale(1) contrast(1.42) brightness(1.04)';
    drawImageCover(ctx, img, x, y, w, h);
  } else {
    ctx.filter =
      emulsion === 'warm-film'
        ? 'contrast(1.06) saturate(0.92) sepia(0.14) brightness(0.99)'
        : 'contrast(1.03) saturate(0.97) sepia(0.03)';
    drawImageCover(ctx, img, x, y, w, h);
  }
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const paragraphs = text.replace(/\r/g, '').split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      if (lines.length < maxLines) lines.push('');
      continue;
    }
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
        if (lines.length >= maxLines) return lines.slice(0, maxLines);
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    if (lines.length >= maxLines) return lines.slice(0, maxLines);
  }
  return lines.slice(0, maxLines);
}

function drawMultiline(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const lines = wrapTextLines(ctx, text, maxWidth, maxLines);
  lines.forEach((line, idx) => ctx.fillText(line, x, y + idx * lineHeight));
  return lines.length;
}

async function overlayPaperTexture(
  ctx: CanvasRenderingContext2D,
  issue: ZineIssue,
  x: number,
  y: number,
  w: number,
  h: number
): Promise<void> {
  const texImg = await tryLoadImage(ASSETS.textures[issue.texture]);
  if (!texImg) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalCompositeOperation = issue.texture === 'wrinkled' ? 'soft-light' : 'multiply';
  ctx.globalAlpha = issue.texture === 'wrinkled' ? 0.34 : issue.texture === 'grain' ? 0.16 : 0.14;
  drawImageCover(ctx, texImg, x, y, w, h);
  ctx.restore();
}

function drawFilmNoise(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const rng = createRng(seed + 77);
  ctx.save();
  ctx.fillStyle = INK;
  const dots = Math.floor((w * h) / 480);
  for (let i = 0; i < dots; i += 1) {
    ctx.globalAlpha = rng() * 0.04;
    ctx.fillRect(rng() * w, rng() * h, rng() > 0.78 ? 2 : 1, rng() > 0.78 ? 2 : 1);
  }
  ctx.restore();
}

function traceDeckleRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  roughnessPx: number
): void {
  const rng = createRng(seed);
  const steps = 14;
  ctx.beginPath();
  for (let i = 0; i <= steps; i += 1) {
    const px = x + (i / steps) * w;
    const py = y + (i === 0 || i === steps ? 0 : rng() * roughnessPx);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  for (let i = 1; i <= steps; i += 1) {
    ctx.lineTo(x + w - (i === steps ? 0 : rng() * roughnessPx), y + (i / steps) * h);
  }
  for (let i = steps - 1; i >= 0; i -= 1) {
    ctx.lineTo(x + (i / steps) * w, y + h - (i === 0 ? 0 : rng() * roughnessPx));
  }
  for (let i = steps - 1; i >= 1; i -= 1) {
    ctx.lineTo(x + rng() * roughnessPx, y + (i / steps) * h);
  }
  ctx.closePath();
}

async function drawTapeStrip(
  ctx: CanvasRenderingContext2D,
  variant: TapeVariant,
  x: number,
  y: number,
  w: number,
  rotDeg: number
): Promise<void> {
  const h = w * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rotDeg * Math.PI) / 180);
  const img = await tryLoadImage(ASSETS.tape[variant]);
  if (img) {
    ctx.globalAlpha = variant === 'film-black' ? 0.94 : 0.9;
    const aspect = img.naturalHeight / img.naturalWidth;
    const drawW = variant === 'kraft-angled' ? w * 0.72 : w * 1.05;
    ctx.drawImage(img, -drawW / 2, -(drawW * aspect) / 2, drawW, drawW * aspect);
  } else {
    ctx.fillStyle = 'rgba(232,223,200,0.84)';
    ctx.fillRect(-w / 2, -h / 2, w, h);
  }
  ctx.restore();
}

async function renderSingleTemplatePage(
  ctx: CanvasRenderingContext2D,
  issue: ZineIssue,
  pageIndex: number, // 0=Cover, 1..6=Pages 01..06, 7=Back Cover
  x: number,
  y: number,
  W: number,
  H: number
): Promise<void> {
  const tplId = issue.templateId ?? 'monster-crimson';
  const book: ZineBookContent = getEffectiveBook(issue);
  const pal: TemplatePalette = getTemplatePalette(issue);
  const u = W / 1080; // scale unit relative to 1080px base width
  const isCrimson = tplId === 'monster-crimson';
  const isCobalt = tplId === 'cobalt-riso';
  const isColorBlock = tplId === 'color-block';
  const isPulse = tplId === 'pulse-mag';
  const isLookbook = tplId === 'home-lookbook';

  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  // Base fill
  ctx.fillStyle = pal.paper;
  ctx.fillRect(0, 0, W, H);

  if (pageIndex === 0) {
    // COVER
    if (isCrimson) {
      ctx.fillStyle = pal.primary;
      ctx.fillRect(0, 0, W, H);
      await drawTintedPhoto(ctx, issue, 'cover-hero', 0, 0, 0, W, H, 'duotone', pal.primary);
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, `${pal.primary}cc`);
      grad.addColorStop(0.5, `${pal.primary}55`);
      grad.addColorStop(1, `${pal.primary}cc`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = pal.onPrimary;
      ctx.font = `500 ${Math.round(24 * u)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(book.coverKicker.toUpperCase(), 82 * u, 82 * u);

      ctx.fillStyle = pal.accent;
      ctx.textAlign = 'right';
      ctx.fillText(book.coverYear, W - 82 * u, 82 * u);

      ctx.fillStyle = pal.onPrimary;
      ctx.font = `400 ${Math.round(136 * u)}px "Instrument Serif", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      drawMultiline(ctx, book.coverTitle, W / 2, H * 0.44, W * 0.84, 128 * u, 3);

      ctx.fillStyle = pal.accent;
      ctx.fillRect(W / 2 - 54 * u, H * 0.56, 108 * u, Math.max(2, 3 * u));

      ctx.fillStyle = `${pal.onPrimary}ee`;
      ctx.font = `italic 400 ${Math.round(34 * u)}px "Instrument Serif", Georgia, serif`;
      drawMultiline(ctx, book.coverSubtitle, W / 2, H * 0.62, W * 0.72, 42 * u, 3);

      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = Math.max(1, 2 * u);
      ctx.beginPath();
      ctx.moveTo(82 * u, H - 118 * u);
      ctx.lineTo(W - 82 * u, H - 118 * u);
      ctx.stroke();

      ctx.font = `500 ${Math.round(22 * u)}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'top';
      ctx.fillStyle = pal.accent;
      ctx.textAlign = 'left';
      ctx.fillText(book.coverBadge, 82 * u, H - 96 * u);
      ctx.fillStyle = pal.onPrimary;
      ctx.textAlign = 'right';
      ctx.fillText('FANG PRESS', W - 82 * u, H - 96 * u);
    } else if (isCobalt) {
      ctx.fillStyle = pal.paper;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = pal.ink;
      ctx.font = `500 ${Math.round(22 * u)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(book.coverKicker.toUpperCase(), 76 * u, 72 * u);
      ctx.textAlign = 'right';
      ctx.fillText(book.coverYear, W - 76 * u, 72 * u);

      ctx.fillStyle = pal.primary;
      ctx.font = `400 ${Math.round(138 * u)}px "Anton", Impact, sans-serif`;
      ctx.textAlign = 'left';
      drawMultiline(ctx, book.coverTitle.toUpperCase(), 76 * u, 210 * u, W * 0.48, 128 * u, 4);

      ctx.fillStyle = pal.ink;
      ctx.font = `italic 400 ${Math.round(34 * u)}px "Instrument Serif", Georgia, serif`;
      drawMultiline(ctx, book.coverSubtitle, 76 * u, H * 0.72, W * 0.44, 42 * u, 3);

      await drawTintedPhoto(ctx, issue, 'cover-hero', 0, W * 0.52, 200 * u, W * 0.41, H * 0.62, 'bw');
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = Math.max(2, 4 * u);
      ctx.strokeRect(W * 0.52, 200 * u, W * 0.41, H * 0.62);

      ctx.strokeStyle = pal.primary;
      ctx.lineWidth = Math.max(2, 4 * u);
      ctx.beginPath();
      ctx.moveTo(76 * u, H - 110 * u);
      ctx.lineTo(W - 76 * u, H - 110 * u);
      ctx.stroke();
      ctx.fillStyle = pal.ink;
      ctx.font = `600 ${Math.round(22 * u)}px "JetBrains Mono", monospace`;
      ctx.fillText(book.coverBadge, 76 * u, H - 86 * u);
      ctx.textAlign = 'right';
      ctx.fillText('COBALT + CARBON', W - 76 * u, H - 86 * u);
    } else if (isPulse) {
      ctx.fillStyle = pal.paper;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = pal.ink;
      ctx.font = `400 ${Math.round(210 * u)}px "Anton", Impact, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(book.coverTitle.toUpperCase().slice(0, 12), W / 2, 48 * u);
      await drawTintedPhoto(ctx, issue, 'cover-hero', 0, 68 * u, 290 * u, W * 0.6, H - 360 * u, 'auto');
      ctx.fillStyle = pal.accent;
      ctx.fillRect(92 * u, H - 135 * u, 250 * u, 44 * u);
      ctx.fillStyle = pal.primary;
      ctx.font = `700 ${Math.round(20 * u)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText(book.coverBadge, 108 * u, H - 122 * u);

      ctx.fillStyle = pal.ink;
      ctx.font = `700 ${Math.round(22 * u)}px "JetBrains Mono", monospace`;
      drawMultiline(ctx, book.coverSubtitle.toUpperCase(), W * 0.7, 300 * u, W * 0.24, 34 * u, 6);
      ctx.font = `400 ${Math.round(64 * u)}px "Anton", Impact, sans-serif`;
      ctx.fillText(book.coverYear, W * 0.7, H - 140 * u);
    } else if (isLookbook) {
      ctx.fillStyle = pal.paper;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = pal.accent;
      ctx.font = `400 ${Math.round(210 * u)}px "Instrument Serif", Georgia, serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(book.coverTitle.toUpperCase(), 68 * u, 36 * u);
      ctx.fillStyle = pal.muted;
      ctx.font = `italic 400 ${Math.round(34 * u)}px "Instrument Serif", Georgia, serif`;
      ctx.fillText(book.coverSubtitle, 72 * u, 232 * u);
      await drawTintedPhoto(ctx, issue, 'cover-hero', 0, 0, 305 * u, W, H * 0.45, 'auto');
      ctx.fillStyle = pal.primary;
      ctx.fillRect(0, 305 * u + H * 0.45, W, H - (305 * u + H * 0.45));
      ctx.fillStyle = pal.onPrimary;
      ctx.font = `500 ${Math.round(22 * u)}px "JetBrains Mono", monospace`;
      drawMultiline(ctx, book.coverKicker.toUpperCase(), 72 * u, H - 230 * u, W * 0.72, 34 * u, 3);
      ctx.fillStyle = pal.accent;
      ctx.fillText(book.coverBadge, 72 * u, H - 88 * u);
    } else if (isColorBlock) {
      ctx.fillStyle = pal.secondary;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 ${Math.round(136 * u)}px "Instrument Serif", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(book.coverTitle.toLowerCase(), W / 2, 170 * u);
      ctx.fillRect(W / 2 - 80 * u, 326 * u, 160 * u, Math.max(1, 2 * u));
      ctx.font = `italic 400 ${Math.round(34 * u)}px "Instrument Serif", Georgia, serif`;
      ctx.fillText(book.coverSubtitle, W / 2, 348 * u);
      ctx.fillStyle = '#F7F5F0';
      ctx.fillRect(W * 0.14, H * 0.46, W * 0.72, H * 0.54);
      await drawTintedPhoto(ctx, issue, 'cover-hero', 0, W * 0.165, H * 0.485, W * 0.67, H * 0.515, 'color');
    } else {
      // First Gen Collage Cover
      ctx.fillStyle = pal.paper;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = pal.accent;
      ctx.font = `600 ${Math.round(22 * u)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(book.coverKicker.toUpperCase(), 72 * u, 72 * u);
      ctx.fillStyle = pal.muted;
      ctx.textAlign = 'right';
      ctx.fillText(book.coverBadge, W - 72 * u, 72 * u);
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'left';
      ctx.font = `400 ${Math.round(134 * u)}px "Instrument Serif", Georgia, serif`;
      drawMultiline(ctx, book.coverTitle, 72 * u, 360 * u, W * 0.46, 122 * u, 3);
      ctx.fillStyle = pal.muted;
      ctx.font = `400 ${Math.round(24 * u)}px "JetBrains Mono", monospace`;
      drawMultiline(ctx, book.coverSubtitle, 72 * u, 650 * u, W * 0.42, 34 * u, 4);
      await drawTintedPhoto(ctx, issue, 'cover-hero', 0, W * 0.52, 240 * u, W * 0.41, H * 0.56, 'color');
    }
  } else if (pageIndex === 7) {
    // BACK COVER
    const backBg = isCrimson || isPulse ? pal.primary : isColorBlock ? '#B85A3A' : pal.paper;
    const backInk = isCrimson || isPulse || isColorBlock ? '#F7F3EA' : pal.ink;
    ctx.fillStyle = backBg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = backInk;
    ctx.font = isCobalt
      ? `400 ${Math.round(86 * u)}px "Anton", Impact, sans-serif`
      : `400 ${Math.round(72 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawMultiline(ctx, book.backQuote, 82 * u, 130 * u, W - 180 * u, isCobalt ? 90 * u : 82 * u, 5);

    await drawTintedPhoto(
      ctx,
      issue,
      'back-strip',
      2,
      82 * u,
      H * 0.56,
      W - 164 * u,
      H * 0.28,
      isCrimson ? 'duotone' : isCobalt ? 'cobalt' : 'auto',
      pal.primary
    );

    ctx.fillStyle = isCrimson || isPulse ? pal.accent : backInk;
    ctx.font = `italic 400 ${Math.round(28 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.fillText(book.backColophon, 82 * u, H - 102 * u);

    ctx.fillStyle = backInk;
    ctx.font = `500 ${Math.round(20 * u)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(formatIssueStamp(issue.issueNumber, issue.dateLabel), W - 82 * u, H - 100 * u);
  } else if (pageIndex === 1) {
    // PAGE 01
    const dark = isCrimson;
    ctx.fillStyle = dark ? pal.primary : isColorBlock ? '#A82424' : pal.paper;
    ctx.fillRect(0, 0, W, H);
    const ink = dark || isColorBlock ? '#F7F3EA' : pal.ink;

    ctx.fillStyle = ink;
    ctx.font = isCobalt
      ? `400 ${Math.round(108 * u)}px "Anton", Impact, sans-serif`
      : `400 ${Math.round(76 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawMultiline(ctx, book.p1Title, 72 * u, 68 * u, W * 0.72, isCobalt ? 98 * u : 72 * u, 3);

    ctx.fillStyle = dark ? pal.accent : ink;
    ctx.font = `500 ${Math.round(28 * u)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(book.p1Meta, W - 72 * u, 78 * u);

    await drawTintedPhoto(ctx, issue, 'p1-top', 0, 72 * u, 280 * u, W - 144 * u, 360 * u, isCobalt ? 'bw' : 'color');
    await drawTintedPhoto(ctx, issue, 'p1-bottom', 1, 72 * u, 668 * u, W - 144 * u, 380 * u, isCobalt ? 'bw' : 'color');

    ctx.fillStyle = ink;
    ctx.font = `400 ${Math.round(22 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'left';
    drawMultiline(ctx, book.p1CreditsLeft, 72 * u, H - 230 * u, W * 0.36, 30 * u, 5);
    drawMultiline(ctx, book.p1CreditsRight, W * 0.45, H - 230 * u, W * 0.36, 30 * u, 5);

    ctx.fillStyle = dark ? pal.accent : pal.primary;
    ctx.font = `400 ${Math.round(68 * u)}px "Anton", Impact, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText('01', W - 72 * u, H - 140 * u);
  } else if (pageIndex === 2) {
    // PAGE 02
    ctx.fillStyle = isPulse ? pal.primary : pal.paper;
    ctx.fillRect(0, 0, W, H);
    const ink = isPulse ? '#F7F7F4' : pal.ink;

    await drawTintedPhoto(
      ctx,
      issue,
      'p2-hero',
      2,
      64 * u,
      100 * u,
      W - 128 * u,
      H - 280 * u,
      isCrimson ? 'duotone' : isCobalt ? 'bw' : 'auto',
      pal.primary
    );

    ctx.fillStyle = isCrimson ? pal.primary : isPulse ? pal.accent : pal.primary;
    ctx.font = isCobalt
      ? `400 ${Math.round(108 * u)}px "Anton", Impact, sans-serif`
      : `400 ${Math.round(112 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(book.p2TitleTop, W / 2, 48 * u);
    ctx.textAlign = 'right';
    ctx.fillText(book.p2TitleBottom, W - 64 * u, H - 260 * u);

    ctx.fillStyle = ink;
    ctx.font = `400 ${Math.round(21 * u)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    drawMultiline(ctx, book.p2Caption, 64 * u, H - 135 * u, W * 0.72, 28 * u, 3);
    ctx.font = `400 ${Math.round(48 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'right';
    ctx.fillText('02', W - 64 * u, H - 122 * u);
  } else if (pageIndex === 3) {
    // PAGE 03
    if (isCrimson) {
      ctx.fillStyle = pal.primary;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = pal.paper;
      ctx.fillRect(54 * u, 54 * u, W - 108 * u, H - 108 * u);
    } else if (isColorBlock) {
      ctx.fillStyle = '#E8C4C4';
      ctx.fillRect(0, 0, W, H);
    } else if (isPulse) {
      ctx.fillStyle = pal.primary;
      ctx.fillRect(0, 0, W, H);
    }
    const fg = isPulse ? '#F7F7F4' : pal.ink;

    await drawTintedPhoto(ctx, issue, 'p3-top', 3, 110 * u, 110 * u, W - 310 * u, 330 * u, isCrimson ? 'duotone' : 'auto', pal.primary);
    ctx.strokeStyle = isPulse ? pal.accent : pal.primary;
    ctx.lineWidth = Math.max(2, 3 * u);
    ctx.beginPath();
    ctx.arc(W - 148 * u, 162 * u, 44 * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = isPulse ? pal.accent : pal.primary;
    ctx.font = `400 ${Math.round(40 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('03', W - 148 * u, 164 * u);

    ctx.fillStyle = fg;
    ctx.font = `500 ${Math.round(22 * u)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(book.p3Coords, 110 * u, 456 * u);

    drawMultiline(ctx, book.p3Label, 110 * u, 530 * u, 210 * u, 28 * u, 3);
    await drawTintedPhoto(ctx, issue, 'p3-mid', 0, 350 * u, 520 * u, W - 460 * u, 300 * u, 'color');

    ctx.fillStyle = fg;
    ctx.font = `400 ${Math.round(24 * u)}px "Instrument Serif", Georgia, serif`;
    drawMultiline(ctx, book.p3Body, 350 * u, 838 * u, W - 460 * u, 32 * u, 3);

    await drawTintedPhoto(ctx, issue, 'p3-bot-a', 1, 110 * u, 960 * u, 370 * u, 130 * u, isCrimson ? 'duotone' : 'auto', pal.primary);
    await drawTintedPhoto(ctx, issue, 'p3-bot-b', 2, 110 * u, 1106 * u, 370 * u, 130 * u, 'color');
    ctx.fillStyle = isPulse ? pal.accent : pal.primary;
    ctx.textAlign = 'right';
    drawMultiline(ctx, book.p3Credits, W - 110 * u, 980 * u, 380 * u, 32 * u, 6);
  } else if (pageIndex === 4) {
    // PAGE 04
    ctx.fillStyle = isCrimson ? pal.primary : isCobalt ? pal.ink : pal.paper;
    ctx.fillRect(0, 0, W, H);
    const fg = isCrimson || isCobalt ? '#F7F3EA' : pal.ink;

    await drawTintedPhoto(ctx, issue, 'p4-strip', 3, W * 0.67, 0, W * 0.33, H, isCobalt ? 'cobalt' : 'color');

    ctx.fillStyle = fg;
    ctx.font = `400 ${Math.round(24 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    drawMultiline(ctx, book.p4BodyTop, W * 0.61, 110 * u, W * 0.5, 34 * u, 5);

    ctx.font = `400 ${Math.round(210 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('04', W * 0.33, H * 0.52);

    ctx.font = `400 ${Math.round(23 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawMultiline(ctx, book.p4BodyBottom, 80 * u, H - 240 * u, W * 0.52, 32 * u, 5);
  } else if (pageIndex === 5) {
    // PAGE 05 (left half of panoramic cross-gutter spread)
    ctx.fillStyle = isColorBlock ? '#2347A8' : pal.paper;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = pal.primary;
    ctx.fillRect(0, 0, W * 0.24, H);
    ctx.fillStyle = pal.onPrimary;
    ctx.font = `400 ${Math.round(92 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.save();
    ctx.translate(W * 0.12, H * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('05—', 0, 0);
    ctx.restore();

    ctx.fillStyle = isColorBlock ? '#F7F5F0' : pal.ink;
    ctx.font = `400 ${Math.round(24 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawMultiline(ctx, book.p5Quote, W * 0.3, 86 * u, W * 0.62, 32 * u, 4);

    await drawTintedPhoto(ctx, issue, 'p5-hero', 0, W * 0.24, 280 * u, W * 0.76, H - 510 * u, 'color');

    ctx.fillStyle = isColorBlock ? '#F7F5F0' : pal.ink;
    ctx.font = `400 ${Math.round(78 * u)}px "Anton", Impact, sans-serif`;
    drawMultiline(ctx, book.p5Headline.toUpperCase(), W * 0.3, H - 196 * u, W * 0.66, 76 * u, 2);
  } else if (pageIndex === 6) {
    // PAGE 06 (right half of panoramic cross-gutter spread)
    ctx.fillStyle = pal.paper;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = pal.ink;
    ctx.font = `400 ${Math.round(76 * u)}px "Anton", Impact, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    drawMultiline(ctx, book.p6Headline.toUpperCase(), W - 76 * u, 76 * u, W * 0.84, 72 * u, 2);

    ctx.fillStyle = pal.primary;
    ctx.font = `600 ${Math.round(20 * u)}px "JetBrains Mono", monospace`;
    ctx.fillText(book.p6Subhead.toUpperCase(), W - 76 * u, 212 * u);

    await drawTintedPhoto(ctx, issue, 'p5-hero', 0, 0, 280 * u, W * 0.78, H - 510 * u, 'color');

    ctx.fillStyle = pal.muted;
    ctx.font = `400 ${Math.round(20 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'left';
    drawMultiline(ctx, book.p6Body, W * 0.81, 310 * u, W * 0.14, 26 * u, 14);

    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = Math.max(2, 3 * u);
    ctx.beginPath();
    ctx.arc(W - 110 * u, H - 290 * u, 38 * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = pal.primary;
    ctx.font = `400 ${Math.round(32 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('06', W - 110 * u, H - 288 * u);

    ctx.fillStyle = pal.ink;
    ctx.font = `italic 400 ${Math.round(26 * u)}px "Instrument Serif", Georgia, serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    drawMultiline(ctx, book.p6Footer, W - 76 * u, H - 150 * u, W * 0.76, 32 * u, 3);
  }

  await overlayPaperTexture(ctx, issue, 0, 0, W, H);
  ctx.restore();
}

async function renderClassicSpread(
  ctx: CanvasRenderingContext2D,
  issue: ZineIssue,
  W: number,
  H: number
): Promise<void> {
  ctx.fillStyle =
    issue.preset === 'minimal_print'
      ? '#F7F4EE'
      : issue.preset === 'cut_and_tape'
        ? '#EFE9DC'
        : PAPER_BG;
  ctx.fillRect(0, 0, W, H);
  await overlayPaperTexture(ctx, issue, 0, 0, W, H);
  drawFilmNoise(ctx, W, H, issue.layoutSeed);

  const layout = generateSpread(issue.drops, issue.layoutSeed, issue.chaos);
  const titleText = issue.title.trim() || `Issue #${String(issue.issueNumber).padStart(2, '0')}`;
  ctx.fillStyle = INK;
  ctx.font = `400 ${Math.round(W * 0.08)}px "Instrument Serif", Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(titleText, 64, 68);
  ctx.fillStyle = issue.preset === 'minimal_print' ? INK : ACCENT;
  ctx.fillRect(64, 160, 120, 4);

  const sorted = [...layout.placements].sort((a, b) => a.zIndex - b.zIndex);
  for (const placement of sorted) {
    const drop: Drop | undefined = issue.drops.find((d) => d.id === placement.dropId);
    if (!drop) continue;
    await renderClassicFrame(ctx, drop, placement, issue, W, H * 0.76, H * 0.14);
  }

  ctx.fillStyle = MUTED;
  ctx.font = `500 ${Math.round(W * 0.02)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(formatIssueStamp(issue.issueNumber, issue.dateLabel), 64, H - 56);
  ctx.textAlign = 'right';
  ctx.fillText('FANG', W - 64, H - 56);
}

async function renderClassicFrame(
  ctx: CanvasRenderingContext2D,
  drop: Drop,
  placement: ComputedDropPlacement,
  issue: ZineIssue,
  canvasW: number,
  spreadH: number,
  topOffset: number
): Promise<void> {
  const img = await tryLoadImage(drop.imageData);
  const cx = (placement.xPct / 100) * canvasW;
  const cy = topOffset + (placement.yPct / 100) * spreadH;
  const frameW = (placement.widthPct / 100) * canvasW * placement.scale;
  const isCutTape = issue.preset === 'cut_and_tape';
  const pad = Math.round(frameW * 0.045);
  const bottomPad = Math.round(frameW * 0.15);
  const imgW = frameW - pad * 2;
  const imgH = Math.round(imgW / placement.aspectRatio);
  const frameH = imgH + pad + bottomPad;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((placement.rotation * Math.PI) / 180);

  ctx.fillStyle = 'rgba(26,26,26,0.16)';
  if (isCutTape) {
    traceDeckleRect(ctx, -frameW / 2 + 5, -frameH / 2 + 7, frameW, frameH, placement.deckleSeed, 7);
    ctx.fill();
    traceDeckleRect(ctx, -frameW / 2, -frameH / 2, frameW, frameH, placement.deckleSeed, 7);
    ctx.fillStyle = STOCK_LIGHT;
    ctx.fill();
  } else {
    ctx.fillRect(-frameW / 2 + 5, -frameH / 2 + 7, frameW, frameH);
    ctx.fillStyle = STOCK_LIGHT;
    ctx.fillRect(-frameW / 2, -frameH / 2, frameW, frameH);
  }
  if (img) drawImageCover(ctx, img, -frameW / 2 + pad, -frameH / 2 + pad, imgW, imgH);
  if (issue.preset !== 'minimal_print') {
    for (const tape of placement.tapes) {
      const tx = tape.anchor === 'top-left' ? -frameW * 0.36 : tape.anchor === 'top-right' ? frameW * 0.36 : 0;
      await drawTapeStrip(ctx, tape.variant, tx, -frameH / 2 - 4, frameW * (tape.widthPct / 100), tape.rotation);
    }
  }
  ctx.restore();
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to render PNG'))),
      'image/png',
      1
    );
  });
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function ensureFontsReady(): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }
}

/** 4:5 Instagram Carousel Pages ZIP (Cover + Pages 01..06 + Back Cover) */
export async function exportCarouselZip(issue: ZineIssue, onProgress?: (pct: number) => void): Promise<void> {
  await ensureFontsReady();
  const zip = new JSZip();
  const folderName = `fang-issue-${String(issue.issueNumber).padStart(2, '0')}`;
  const isClassic = (issue.templateId ?? 'monster-crimson') === 'classic-collage';

  if (isClassic) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    await renderClassicSpread(ctx, issue, 1080, 1350);
    zip.file(`${folderName}/00-spread.png`, await canvasToPngBlob(canvas));
    onProgress?.(90);
  } else {
    const names = [
      '00-cover',
      '01-page',
      '02-page',
      '03-page',
      '04-page',
      '05-page',
      '06-page',
      '07-back-cover',
    ];
    for (let i = 0; i < names.length; i += 1) {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      await renderSingleTemplatePage(ctx, issue, i, 0, 0, 1080, 1350);
      zip.file(`${folderName}/${names[i]}.png`, await canvasToPngBlob(canvas));
      onProgress?.(Math.round(((i + 1) / names.length) * 88));
    }
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100);
  triggerDownload(zipBlob, `${folderName}-carousel.zip`);
}

/** Double-Page Spreads ZIP (Flipsnack / Portfolio ready!) */
export async function exportDoubleSpreadsZip(issue: ZineIssue, onProgress?: (pct: number) => void): Promise<void> {
  await ensureFontsReady();
  const zip = new JSZip();
  const folderName = `fang-issue-${String(issue.issueNumber).padStart(2, '0')}-spreads`;
  const steps: { name: string; pages: number[] }[] = [
    { name: '00-cover', pages: [0] },
    { name: '01-spread-01-02', pages: [1, 2] },
    { name: '02-spread-03-04', pages: [3, 4] },
    { name: '03-spread-05-06', pages: [5, 6] },
    { name: '04-back-cover', pages: [7] },
  ];

  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i];
    const isDouble = step.pages.length === 2;
    const canvas = document.createElement('canvas');
    canvas.width = isDouble ? 2160 : 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    if (isDouble) {
      await renderSingleTemplatePage(ctx, issue, step.pages[0], 0, 0, 1080, 1350);
      await renderSingleTemplatePage(ctx, issue, step.pages[1], 1080, 0, 1080, 1350);
      // Subtle center gutter fold line
      const crease = ctx.createLinearGradient(1058, 0, 1102, 0);
      crease.addColorStop(0, 'rgba(0,0,0,0)');
      crease.addColorStop(0.5, 'rgba(0,0,0,0.2)');
      crease.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = crease;
      ctx.fillRect(1058, 0, 44, 1350);
    } else {
      await renderSingleTemplatePage(ctx, issue, step.pages[0], 0, 0, 1080, 1350);
    }

    zip.file(`${folderName}/${step.name}.png`, await canvasToPngBlob(canvas));
    onProgress?.(Math.round(((i + 1) / steps.length) * 88));
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100);
  triggerDownload(zipBlob, `${folderName}.zip`);
}

/** 9:16 Story Card PNG (1080×1920) */
export async function exportStoryCard(issue: ZineIssue, onProgress?: (pct: number) => void): Promise<void> {
  await ensureFontsReady();
  onProgress?.(25);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const isClassic = (issue.templateId ?? 'monster-crimson') === 'classic-collage';
  if (isClassic) {
    await renderClassicSpread(ctx, issue, 1080, 1920);
  } else {
    const pal = getTemplatePalette(issue);
    ctx.fillStyle = pal.paper;
    ctx.fillRect(0, 0, 1080, 1920);
    await overlayPaperTexture(ctx, issue, 0, 0, 1080, 1920);
    // Framed cover centerpiece + subtle editorial footer
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.25)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(90, 260, 900, 1125);
    ctx.restore();
    await renderSingleTemplatePage(ctx, issue, 0, 90, 260, 900, 1125);

    ctx.fillStyle = pal.ink;
    ctx.font = `500 24px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(`NEW ZINE · ${formatIssueStamp(issue.issueNumber, issue.dateLabel)}`, 540, 1480);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(460, 1522, 160, 4);
    ctx.fillStyle = pal.muted;
    ctx.font = `italic 400 32px "Instrument Serif", Georgia, serif`;
    ctx.fillText('8-Page Mini Issue · Printed locally with FANG XP', 540, 1554);
  }

  onProgress?.(100);
  triggerDownload(
    await canvasToPngBlob(canvas),
    `fang-issue-${String(issue.issueNumber).padStart(2, '0')}-story.png`
  );
}

/**
 * Printable A4 Landscape 8-Page One-Sheet Foldy Mini-Zine (2480×1754 PNG)
 * Standard zine imposition:
 *   Top row (rotated 180°):   04 | 03 | 02 | 01
 *   Bottom row (upright):     05 | 06 | Back(7) | Cover(0)
 * Print 1 page, fold in half & quarters, slit the center fold → instant pocket zine!
 */
export async function exportFoldySheetPng(issue: ZineIssue, onProgress?: (pct: number) => void): Promise<void> {
  await ensureFontsReady();
  const W = 2480;
  const H = 1754;
  const cellW = W / 4;
  const cellH = H / 2;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  const layout = [
    { page: 4, col: 0, row: 0, rot: true },
    { page: 3, col: 1, row: 0, rot: true },
    { page: 2, col: 2, row: 0, rot: true },
    { page: 1, col: 3, row: 0, rot: true },
    { page: 5, col: 0, row: 1, rot: false },
    { page: 6, col: 1, row: 1, rot: false },
    { page: 7, col: 2, row: 1, rot: false },
    { page: 0, col: 3, row: 1, rot: false },
  ];

  for (let i = 0; i < layout.length; i += 1) {
    const item = layout[i];
    const ox = item.col * cellW;
    const oy = item.row * cellH;
    ctx.save();
    if (item.rot) {
      ctx.translate(ox + cellW, oy + cellH);
      ctx.rotate(Math.PI);
      await renderSingleTemplatePage(ctx, issue, item.page, 0, 0, cellW, cellH);
    } else {
      await renderSingleTemplatePage(ctx, issue, item.page, ox, oy, cellW, cellH);
    }
    ctx.restore();
    onProgress?.(Math.round(((i + 1) / layout.length) * 90));
  }

  // Faint fold guides
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  for (let c = 1; c < 4; c += 1) {
    ctx.beginPath();
    ctx.moveTo(c * cellW, 0);
    ctx.lineTo(c * cellW, H);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, cellH);
  ctx.lineTo(W, cellH);
  ctx.stroke();

  // Bold center scissor-cut indicator (middle two columns only)
  ctx.strokeStyle = '#D93829';
  ctx.lineWidth = 4;
  ctx.setLineDash([16, 8]);
  ctx.beginPath();
  ctx.moveTo(cellW, cellH);
  ctx.lineTo(cellW * 3, cellH);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#D93829';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('✂ CUT ALONG RED LINE ONLY — FOLD DOTTED LINES', W / 2, cellH - 16);
  ctx.restore();

  onProgress?.(100);
  triggerDownload(
    await canvasToPngBlob(canvas),
    `fang-issue-${String(issue.issueNumber).padStart(2, '0')}-printable-8page-sheet.png`
  );
}
