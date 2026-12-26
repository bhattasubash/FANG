import JSZip from 'jszip';
import { ASSETS, formatIssueStamp } from './constants';
import { createRng, generateSpread } from './layout-engine';
import { buildSinglePageJpegPdf, PDF_PAGE_SIZES_PT } from './pdf-builder';
import {
  getEffectiveBook,
  getTemplate,
  getTemplatePalette,
  resolveSlotImage,
  type TemplatePalette,
} from './zine-templates';
import { getLibraryItem, type LibraryItem } from './element-library';
import { applyCanvasPrintEffect } from './print-effects';
import type {
  ComputedDropPlacement,
  Drop,
  EmulsionType,
  FoldyPaperSize,
  TapeVariant,
  ZineBookContent,
  ZineIssue,
} from '@/types/zine';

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
  h: number,
  panXPct = 50,
  panYPct = 50,
  zoom = 1
): void {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
  } else {
    sh = img.naturalWidth / boxRatio;
  }
  const safeZoom = Math.max(1, zoom);
  sw /= safeZoom;
  sh /= safeZoom;
  const maxSx = Math.max(0, img.naturalWidth - sw);
  const maxSy = Math.max(0, img.naturalHeight - sh);
  sx = maxSx * Math.max(0, Math.min(1, panXPct / 100));
  sy = maxSy * Math.max(0, Math.min(1, panYPct / 100));
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/** Draw an image into a box with full emulsion / duotone / cobalt Riso / B&W Xerox + framing parity. */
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
  const framing = issue.zineBook?.slotFraming?.[slotKey];
  const panX = framing?.x ?? 50;
  const panY = framing?.y ?? 50;
  const zoom = framing?.zoom ?? 1;
  const mask = framing?.mask ?? 'rect';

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

  let dx = x;
  let dy = y;
  let dw = w;
  let dh = h;

  ctx.save();
  if (mask === 'polaroid') {
    ctx.fillStyle = '#FAF7F1';
    ctx.fillRect(x, y, w, h);
    const pad = Math.round(Math.min(w, h) * 0.04);
    dx = x + pad;
    dy = y + pad;
    dw = w - pad * 2;
    dh = h - pad * 3.1;
  }

  ctx.beginPath();
  if (mask === 'circle') {
    ctx.ellipse(dx + dw / 2, dy + dh / 2, dw / 2, dh / 2, 0, 0, Math.PI * 2);
  } else if (mask === 'torn') {
    const rng = createRng(slotKey.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 13));
    const steps = 14;
    const jit = Math.min(dw, dh) * 0.024;
    for (let i = 0; i <= steps; i += 1) {
      const px = dx + (dw * i) / steps;
      const py = dy + (i === 0 || i === steps ? 0 : rng() * jit);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = 1; i <= steps; i += 1) {
      ctx.lineTo(dx + dw - rng() * jit, dy + (dh * i) / steps);
    }
    for (let i = steps - 1; i >= 0; i -= 1) {
      ctx.lineTo(dx + (dw * i) / steps, dy + dh - rng() * jit);
    }
    for (let i = steps - 1; i > 0; i -= 1) {
      ctx.lineTo(dx + rng() * jit, dy + (dh * i) / steps);
    }
    ctx.closePath();
  } else {
    ctx.rect(dx, dy, dw, dh);
  }
  ctx.clip();

  if (!img) {
    ctx.fillStyle = effectiveTint;
    ctx.fillRect(dx, dy, dw, dh);
    ctx.restore();
    return;
  }

  if (mode === 'duotone' || mode === 'cobalt') {
    ctx.fillStyle = effectiveTint;
    ctx.fillRect(dx, dy, dw, dh);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.92;
    ctx.filter =
      mode === 'cobalt'
        ? 'grayscale(1) contrast(1.38) brightness(1.06)'
        : 'grayscale(1) contrast(1.18) brightness(1.04)';
    drawImageCover(ctx, img, dx, dy, dw, dh, panX, panY, zoom);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = mode === 'cobalt' ? 0.24 : 0.14;
    ctx.fillStyle = effectiveTint;
    ctx.fillRect(dx, dy, dw, dh);
    ctx.restore();
  } else if (mode === 'bw') {
    ctx.filter = 'grayscale(1) contrast(1.42) brightness(1.04)';
    drawImageCover(ctx, img, dx, dy, dw, dh, panX, panY, zoom);
  } else {
    ctx.filter =
      emulsion === 'warm-film'
        ? 'contrast(1.06) saturate(0.92) sepia(0.14) brightness(0.99)'
        : 'contrast(1.03) saturate(0.97) sepia(0.03)';
    drawImageCover(ctx, img, dx, dy, dw, dh, panX, panY, zoom);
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
  const tplId = issue.templateId ?? 'color-block';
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

function drawVectorShapeOnCanvas(
  ctx: CanvasRenderingContext2D,
  shape: NonNullable<LibraryItem['shape']>,
  size: number,
  color: string
): void {
  const r = size * 0.44;
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (shape === 'rect') {
    ctx.fillRect(-r, -r, r * 2, r * 2);
  } else if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'triangle') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r, r * 0.9);
    ctx.lineTo(-r, r * 0.9);
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r, 0);
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'pentagon' || shape === 'hexagon') {
    const sides = shape === 'pentagon' ? 5 : 6;
    ctx.beginPath();
    for (let i = 0; i < sides; i += 1) {
      const a = (i * Math.PI * 2) / sides - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'star' || shape === 'burst') {
    const spikes = shape === 'star' ? 5 : 12;
    const inner = shape === 'star' ? r * 0.44 : r * 0.56;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i += 1) {
      const rad = i % 2 === 0 ? r : inner;
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'heart') {
    const s = size / 100;
    ctx.beginPath();
    ctx.moveTo(0, 38 * s);
    ctx.bezierCurveTo(-30 * s, 18 * s, -44 * s, -2 * s, -44 * s, -21 * s);
    ctx.bezierCurveTo(-44 * s, -35 * s, -33 * s, -44 * s, -20 * s, -44 * s);
    ctx.bezierCurveTo(-11 * s, -44 * s, -4 * s, -39 * s, 0, -32 * s);
    ctx.bezierCurveTo(4 * s, -39 * s, 11 * s, -44 * s, 20 * s, -44 * s);
    ctx.bezierCurveTo(33 * s, -44 * s, 44 * s, -35 * s, 44 * s, -21 * s);
    ctx.bezierCurveTo(44 * s, -2 * s, 30 * s, 18 * s, 0, 38 * s);
    ctx.fill();
  } else if (shape === 'asterisk') {
    ctx.lineWidth = size * 0.1;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, r);
    ctx.moveTo(-r * 0.85, -r * 0.48);
    ctx.lineTo(r * 0.85, r * 0.48);
    ctx.moveTo(r * 0.85, -r * 0.48);
    ctx.lineTo(-r * 0.85, r * 0.48);
    ctx.stroke();
  } else if (shape === 'arrow') {
    ctx.lineWidth = size * 0.09;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r * 0.9, 0);
    ctx.moveTo(r * 0.35, -r * 0.5);
    ctx.lineTo(r * 0.9, 0);
    ctx.lineTo(r * 0.35, r * 0.5);
    ctx.stroke();
  } else if (shape === 'corners') {
    ctx.lineWidth = size * 0.05;
    const len = r * 0.45;
    ctx.beginPath();
    ctx.moveTo(-r, -r + len); ctx.lineTo(-r, -r); ctx.lineTo(-r + len, -r);
    ctx.moveTo(r - len, -r); ctx.lineTo(r, -r); ctx.lineTo(r, -r + len);
    ctx.moveTo(r, r - len); ctx.lineTo(r, r); ctx.lineTo(r - len, r);
    ctx.moveTo(-r + len, r); ctx.lineTo(-r, r); ctx.lineTo(-r, r - len);
    ctx.stroke();
  } else if (shape === 'barcode') {
    const bars = [4, 2, 6, 3, 2, 5, 4, 2, 3, 6, 2, 4, 3, 5, 2, 4, 2, 5, 3];
    const unit = (size * 1.9) / 168;
    const h = size * 0.62;
    let bx = -size * 0.9;
    bars.forEach((bw, idx) => {
      ctx.fillRect(bx, -h * 0.62, bw * unit, h);
      bx += (bw + (idx % 3 === 0 ? 4 : 3.2)) * unit;
    });
    ctx.font = `700 ${Math.max(8, Math.round(size * 0.13))}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('0426-FANG-01', 0, h * 0.6);
  } else if (shape === 'postmark') {
    const pr = size * 0.34;
    ctx.lineWidth = Math.max(1.8, size * 0.032);
    ctx.beginPath();
    ctx.arc(-size * 0.32, 0, pr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `700 ${Math.max(7, Math.round(size * 0.11))}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ISSUE', -size * 0.32, -size * 0.07);
    ctx.fillText('2026', -size * 0.32, size * 0.08);
    [-0.18, 0, 0.18].forEach((yy) => {
      ctx.beginPath();
      ctx.moveTo(size * 0.08, size * yy);
      ctx.quadraticCurveTo(size * 0.32, size * (yy - 0.08), size * 0.56, size * yy);
      ctx.quadraticCurveTo(size * 0.72, size * (yy + 0.06), size * 0.85, size * yy);
      ctx.stroke();
    });
  } else if (shape === 'crosshair') {
    ctx.lineWidth = Math.max(2, size * 0.045);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
    ctx.moveTo(0, -r); ctx.lineTo(0, r);
    ctx.moveTo(-r, 0); ctx.lineTo(r, 0);
    ctx.stroke();
  } else if (shape === 'cmyk') {
    const cr = size * 0.22;
    const cols = ['#00A8E8', '#E6007E', '#FFD400', '#1A1A1A'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc((i - 1.5) * cr * 1.35, 0, cr, 0, Math.PI * 2);
      ctx.fill();
      if (i === 3) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
  } else if (shape === 'sparkle') {
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.lineTo(r * 0.22, -r * 0.22); ctx.lineTo(r, 0);
    ctx.lineTo(r * 0.22, r * 0.22); ctx.lineTo(0, r); ctx.lineTo(-r * 0.22, r * 0.22);
    ctx.lineTo(-r, 0); ctx.lineTo(-r * 0.22, -r * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-r * 0.65, -r * 0.6, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'loop-arrow' || shape === 'scribble-circle') {
    ctx.lineWidth = Math.max(2.5, size * 0.065);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (shape === 'scribble-circle') {
      ctx.ellipse(0, 0, size * 0.56, size * 0.36, -0.08, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.moveTo(-size * 0.58, size * 0.28);
      ctx.bezierCurveTo(-size * 0.12, size * 0.36, size * 0.12, -size * 0.38, -size * 0.08, -size * 0.26);
      ctx.bezierCurveTo(-size * 0.28, -size * 0.14, size * 0.16, size * 0.22, size * 0.58, -size * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(size * 0.38, -size * 0.18);
      ctx.lineTo(size * 0.58, -size * 0.1);
      ctx.lineTo(size * 0.48, size * 0.12);
      ctx.stroke();
    }
  } else if (shape === 'zigzag') {
    ctx.lineWidth = Math.max(3, size * 0.1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const zw = size * 2.4;
    for (let i = 0; i <= 8; i += 1) {
      const px = -zw / 2 + (zw / 8) * i;
      const py = i % 2 === 0 ? size * 0.22 : -size * 0.22;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (shape === 'bolt') {
    ctx.beginPath();
    ctx.moveTo(r * 0.15, -r);
    ctx.lineTo(-r * 0.65, r * 0.12);
    ctx.lineTo(-r * 0.05, r * 0.12);
    ctx.lineTo(-r * 0.3, r);
    ctx.lineTo(r * 0.65, -r * 0.18);
    ctx.lineTo(r * 0.05, -r * 0.18);
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'smile') {
    ctx.lineWidth = Math.max(2.5, size * 0.065);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.2, r * 0.09, 0, Math.PI * 2);
    ctx.arc(r * 0.3, -r * 0.2, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, r * 0.05, r * 0.45, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (shape === 'scissors') {
    ctx.lineWidth = Math.max(2, size * 0.055);
    ctx.beginPath();
    ctx.arc(-size * 1.1, -size * 0.22, size * 0.18, 0, Math.PI * 2);
    ctx.arc(-size * 1.1, size * 0.22, size * 0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-size * 0.94, -size * 0.12);
    ctx.lineTo(-size * 0.42, size * 0.18);
    ctx.moveTo(-size * 0.94, size * 0.12);
    ctx.lineTo(-size * 0.42, -size * 0.18);
    ctx.stroke();
    ctx.setLineDash([size * 0.14, size * 0.12]);
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, 0);
    ctx.lineTo(size * 1.25, 0);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

/** Composite user drawings, stickers/tapes/stamps/shapes, and print effect onto a canvas rect. */
async function drawSectionOverlaysAndEffects(
  ctx: CanvasRenderingContext2D,
  issue: ZineIssue,
  sectionKey: string,
  ox: number,
  oy: number,
  w: number,
  h: number
): Promise<void> {
  const pal = getTemplatePalette(issue);

  if (issue.printEffect && issue.printEffect !== 'none') {
    applyCanvasPrintEffect(ctx, w, h, issue.printEffect, pal.accent, ox, oy);
  }

  const drawUrl = issue.drawings?.[sectionKey];
  if (drawUrl) {
    const drawImg = await tryLoadImage(drawUrl);
    if (drawImg) {
      ctx.drawImage(drawImg, ox, oy, w, h);
    }
  }

  const items = (issue.overlays ?? [])
    .filter((o) => o.section === sectionKey)
    .sort((a, b) => a.zIndex - b.zIndex);

  for (const el of items) {
    const item = getLibraryItem(el.itemId);
    if (!item) continue;
    const cx = ox + (el.xPct / 100) * w;
    const cy = oy + (el.yPct / 100) * h;
    const drawW = (el.widthPct / 100) * w;
    const drawH = drawW / item.aspectRatio;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((el.rotation * Math.PI) / 180);
    ctx.globalAlpha = el.opacity;

    if (item.src) {
      const img = await tryLoadImage(item.src);
      if (img) {
        if (item.blendMode === 'multiply') ctx.globalCompositeOperation = 'multiply';
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      }
    } else if (item.kind === 'stamp') {
      const ink = el.color ?? item.defaultColor ?? '#D93829';
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(2, drawW * 0.025);
      ctx.strokeRect(-drawW / 2, -drawH / 2, drawW, drawH);
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(drawH * 0.42)}px "Anton", Impact, sans-serif`;
      ctx.fillText(item.stampText ?? '', 0, item.stampSub ? -drawH * 0.08 : 0);
      if (item.stampSub) {
        ctx.font = `700 ${Math.round(drawH * 0.16)}px "JetBrains Mono", monospace`;
        ctx.fillText(item.stampSub, 0, drawH * 0.24);
      }
    } else if (item.shape) {
      drawVectorShapeOnCanvas(ctx, item.shape, Math.min(drawW, drawH), el.color ?? item.defaultColor ?? '#1A1A1A');
    }
    ctx.restore();
  }
}

/** Render a single zine page (0=cover, 1..6=inner, 7=back) with full split-spread overlay/drawing/effect parity. */
export async function renderIssuePageToCanvas(
  issue: ZineIssue,
  pageIndex: number,
  w = 1080,
  h = 1350
): Promise<HTMLCanvasElement> {
  await ensureFontsReady();
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const isClassic = (issue.templateId ?? 'color-block') === 'classic-collage';
  if (isClassic) {
    await renderClassicSpread(ctx, issue, w, h);
    await drawSectionOverlaysAndEffects(ctx, issue, 'classic', 0, 0, w, h);
    return canvas;
  }

  await renderSingleTemplatePage(ctx, issue, pageIndex, 0, 0, w, h);

  if (pageIndex === 0) {
    await drawSectionOverlaysAndEffects(ctx, issue, 'cover', 0, 0, w, h);
  } else if (pageIndex === 7) {
    await drawSectionOverlaysAndEffects(ctx, issue, 'back', 0, 0, w, h);
  } else {
    // Inner page belongs to a double spread: slice exact left/right half of spread drawing & overlays!
    if (issue.printEffect && issue.printEffect !== 'none') {
      applyCanvasPrintEffect(ctx, w, h, issue.printEffect, getTemplatePalette(issue).accent);
    }
    const sectionKey = pageIndex <= 2 ? 'spread-1' : pageIndex <= 4 ? 'spread-2' : 'spread-3';
    const isRightHalf = pageIndex % 2 === 0;
    const hasDrawing = Boolean(issue.drawings?.[sectionKey]);
    const hasOverlays = (issue.overlays ?? []).some((o) => o.section === sectionKey);
    if (hasDrawing || hasOverlays) {
      const spreadLayer = document.createElement('canvas');
      spreadLayer.width = w * 2;
      spreadLayer.height = h;
      const sctx = spreadLayer.getContext('2d');
      if (sctx) {
        await drawSectionOverlaysAndEffects(
          sctx,
          { ...issue, printEffect: 'none' },
          sectionKey,
          0,
          0,
          w * 2,
          h
        );
        ctx.drawImage(spreadLayer, isRightHalf ? w : 0, 0, w, h, 0, 0, w, h);
      }
    }
  }

  return canvas;
}

/** 4:5 Instagram Carousel Pages ZIP (Cover + Pages 01..06 + Back Cover) */
export async function exportCarouselZip(issue: ZineIssue, onProgress?: (pct: number) => void): Promise<void> {
  await ensureFontsReady();
  const zip = new JSZip();
  const folderName = `fang-issue-${String(issue.issueNumber).padStart(2, '0')}`;
  const isClassic = (issue.templateId ?? 'color-block') === 'classic-collage';

  if (isClassic) {
    const canvas = await renderIssuePageToCanvas(issue, 0, 1080, 1350);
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
      const canvas = await renderIssuePageToCanvas(issue, i, 1080, 1350);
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
  const steps: { name: string; pages: number[]; section: string }[] = [
    { name: '00-cover', pages: [0], section: 'cover' },
    { name: '01-spread-01-02', pages: [1, 2], section: 'spread-1' },
    { name: '02-spread-03-04', pages: [3, 4], section: 'spread-2' },
    { name: '03-spread-05-06', pages: [5, 6], section: 'spread-3' },
    { name: '04-back-cover', pages: [7], section: 'back' },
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

    await drawSectionOverlaysAndEffects(ctx, issue, step.section, 0, 0, canvas.width, canvas.height);

    zip.file(`${folderName}/${step.name}.png`, await canvasToPngBlob(canvas));
    onProgress?.(Math.round(((i + 1) / steps.length) * 88));
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100);
  triggerDownload(zipBlob, `${folderName}.zip`);
}

/** Build the 9:16 Story Card PNG Blob (1080×1920) for download, share, or clipboard copy. */
export async function buildStoryCardBlob(
  issue: ZineIssue,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  await ensureFontsReady();
  onProgress?.(25);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const isClassic = (issue.templateId ?? 'color-block') === 'classic-collage';
  if (isClassic) {
    await renderClassicSpread(ctx, issue, 1080, 1920);
    await drawSectionOverlaysAndEffects(ctx, issue, 'classic', 0, 0, 1080, 1920);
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
    await drawSectionOverlaysAndEffects(ctx, issue, 'cover', 90, 260, 900, 1125);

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
  return canvasToPngBlob(canvas);
}

/** 9:16 Story Card PNG (1080×1920) download */
export async function exportStoryCard(
  issue: ZineIssue,
  onProgress?: (pct: number) => void
): Promise<void> {
  const blob = await buildStoryCardBlob(issue, onProgress);
  triggerDownload(
    blob,
    `fang-issue-${String(issue.issueNumber).padStart(2, '0')}-story.png`
  );
}

/** Build individual 4:5 Carousel PNG File objects for 1-tap mobile Web Share. */
export async function buildCarouselSlideFiles(
  issue: ZineIssue,
  onProgress?: (pct: number) => void
): Promise<File[]> {
  await ensureFontsReady();
  const folderName = `fang-issue-${String(issue.issueNumber).padStart(2, '0')}`;
  const isClassic = (issue.templateId ?? 'color-block') === 'classic-collage';
  const files: File[] = [];

  if (isClassic) {
    const canvas = await renderIssuePageToCanvas(issue, 0, 1080, 1350);
    const blob = await canvasToPngBlob(canvas);
    files.push(new File([blob], `${folderName}-spread.png`, { type: 'image/png' }));
    onProgress?.(100);
    return files;
  }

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
    const canvas = await renderIssuePageToCanvas(issue, i, 1080, 1350);
    const blob = await canvasToPngBlob(canvas);
    files.push(new File([blob], `${folderName}-${names[i]}.png`, { type: 'image/png' }));
    onProgress?.(Math.round(((i + 1) / names.length) * 100));
  }
  return files;
}

/** Copy the rendered 9:16 Story PNG to the system clipboard (desktop quick-paste). */
export async function copyStoryCardToClipboard(issue: ZineIssue): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
    return false;
  }
  const blob = await buildStoryCardBlob(issue);
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  return true;
}

export const FOLDY_PAPER_SIZES: Record<
  FoldyPaperSize,
  { width: number; height: number; label: string; dims: string; slug: string }
> = {
  a4: {
    width: 2480,
    height: 1754,
    label: 'A4',
    dims: '210 × 297 mm',
    slug: 'a4',
  },
  letter: {
    width: 2464,
    height: 1904,
    label: 'US Letter',
    dims: '8.5 × 11 in',
    slug: 'us-letter',
  },
};

function canvasToJpegBytes(canvas: HTMLCanvasElement, quality = 0.93): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode JPEG'));
          return;
        }
        resolve(new Uint8Array(await blob.arrayBuffer()));
      },
      'image/jpeg',
      quality
    );
  });
}

/** Shared canvas builder for the 8-Page Foldy imposition sheet (PNG, PDF, Print, Share). */
async function renderFoldySheetCanvas(
  issue: ZineIssue,
  onProgress?: (pct: number) => void,
  paperSize: FoldyPaperSize = 'a4'
): Promise<{ canvas: HTMLCanvasElement; paper: (typeof FOLDY_PAPER_SIZES)[FoldyPaperSize] }> {
  await ensureFontsReady();
  const paper = FOLDY_PAPER_SIZES[paperSize] ?? FOLDY_PAPER_SIZES.a4;
  const W = paper.width;
  const H = paper.height;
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
    onProgress?.(Math.round(((i + 1) / layout.length) * 85));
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

  return { canvas, paper };
}

/**
 * Printable Landscape 8-Page One-Sheet Foldy Mini-Zine PNG
 */
export async function exportFoldySheetPng(
  issue: ZineIssue,
  onProgress?: (pct: number) => void,
  paperSize: FoldyPaperSize = 'a4'
): Promise<void> {
  const { canvas, paper } = await renderFoldySheetCanvas(issue, onProgress, paperSize);
  onProgress?.(100);
  triggerDownload(
    await canvasToPngBlob(canvas),
    `fang-issue-${String(issue.issueNumber).padStart(2, '0')}-printable-8page-${paper.slug}.png`
  );
}

/**
 * Builds a true-scale A4 or US Letter PDF Blob for the 8-Page Foldy mini-zine sheet.
 */
export async function buildFoldySheetPdfBlob(
  issue: ZineIssue,
  onProgress?: (pct: number) => void,
  paperSize: FoldyPaperSize = 'a4'
): Promise<{ blob: Blob; filename: string }> {
  const { canvas, paper } = await renderFoldySheetCanvas(issue, onProgress, paperSize);
  const jpegBytes = await canvasToJpegBytes(canvas, 0.93);
  const dimsPt = PDF_PAGE_SIZES_PT[paperSize] ?? PDF_PAGE_SIZES_PT.a4;
  const pdfBytes = buildSinglePageJpegPdf({
    jpegBytes,
    pixelWidth: paper.width,
    pixelHeight: paper.height,
    pageWidthPt: dimsPt.widthPt,
    pageHeightPt: dimsPt.heightPt,
    title: `${issue.title || `Issue #${String(issue.issueNumber).padStart(2, '0')}`} — ${paper.label} 8-Page Zine`,
  });
  onProgress?.(100);
  const copy = new Uint8Array(pdfBytes.byteLength);
  copy.set(pdfBytes);
  return {
    blob: new Blob([copy], { type: 'application/pdf' }),
    filename: `fang-issue-${String(issue.issueNumber).padStart(2, '0')}-printable-8page-${paper.slug}.pdf`,
  };
}

/** Downloads a true-scale print-ready PDF for the 8-Page Foldy mini-zine. */
export async function exportFoldySheetPdf(
  issue: ZineIssue,
  onProgress?: (pct: number) => void,
  paperSize: FoldyPaperSize = 'a4'
): Promise<void> {
  const { blob, filename } = await buildFoldySheetPdfBlob(issue, onProgress, paperSize);
  triggerDownload(blob, filename);
}

/** Opens the rendered Foldy sheet PDF in a new tab ready for 1-click home printing. */
export async function printFoldySheetPdf(
  issue: ZineIssue,
  onProgress?: (pct: number) => void,
  paperSize: FoldyPaperSize = 'a4'
): Promise<'opened' | 'blocked'> {
  const { blob, filename } = await buildFoldySheetPdfBlob(issue, onProgress, paperSize);
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  if (!win) {
    triggerDownload(blob, filename);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return 'blocked';
  }
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'opened';
}
