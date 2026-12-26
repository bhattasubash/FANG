import type { PageShadowPreset, PrintEffectType } from '@/types/zine';

export const PRINT_EFFECT_OPTIONS: {
  id: PrintEffectType;
  label: string;
  short: string;
  hint: string;
}[] = [
  { id: 'none', label: 'Clean Print', short: 'None', hint: 'Original ink & paper' },
  { id: 'halftone', label: 'Halftone Dots', short: 'Halftone', hint: 'Newsprint rosette screen' },
  { id: 'dither', label: '1-Bit Dither', short: 'Dither', hint: 'Stippled zine grain' },
  { id: 'photocopy', label: 'Photocopy', short: 'Xerox', hint: 'High-contrast toner bite' },
  { id: 'duotone', label: 'Ink Duotone', short: 'Duotone', hint: 'Two-tone riso wash' },
  { id: 'posterize', label: 'Posterize', short: 'Poster', hint: 'Flat screenprint bands' },
];

export const PAGE_SHADOW_OPTIONS: {
  id: PageShadowPreset;
  label: string;
  css: string;
}[] = [
  {
    id: 'flat',
    label: 'Flat',
    css: '0 0 0 1px rgba(26, 26, 26, 0.22)',
  },
  {
    id: 'paper',
    label: 'Paper',
    css: '0 2px 6px rgba(26, 24, 22, 0.14), 0 8px 20px rgba(26, 24, 22, 0.12), 0 0 0 1px rgba(26, 26, 26, 0.16)',
  },
  {
    id: 'cardstock',
    label: 'Cardstock',
    css: '0 4px 10px rgba(22, 20, 20, 0.18), 0 18px 46px rgba(26, 24, 34, 0.28), 0 0 0 1px rgba(26, 26, 26, 0.2)',
  },
  {
    id: 'raised',
    label: 'Raised',
    css: '0 10px 24px rgba(16, 14, 18, 0.24), 0 28px 64px rgba(16, 14, 22, 0.36), 0 0 0 1px rgba(26, 26, 26, 0.24)',
  },
];

export function getPageShadowCss(preset: PageShadowPreset = 'cardstock'): string {
  return (
    PAGE_SHADOW_OPTIONS.find((opt) => opt.id === preset)?.css ??
    PAGE_SHADOW_OPTIONS[2].css
  );
}

/**
 * CSS filter string applied to the content layer of a zine sheet.
 * For `posterize`, references the inline SVG `<filter id="fang-posterize">`
 * rendered by `PrintEffectOverlay`.
 */
export function getPrintEffectFilter(effect: PrintEffectType = 'none'): string {
  switch (effect) {
    case 'halftone':
      return 'contrast(1.18) saturate(0.88)';
    case 'dither':
      return 'grayscale(1) contrast(1.55) brightness(1.06)';
    case 'photocopy':
      return 'grayscale(1) contrast(2.05) brightness(1.08)';
    case 'duotone':
      return 'grayscale(1) contrast(1.25) brightness(1.02)';
    case 'posterize':
      return 'url(#fang-posterize) contrast(1.12) saturate(1.18)';
    case 'none':
    default:
      return 'none';
  }
}

/**
 * Apply matching print effect directly to an HTML5 2D canvas context so
 * exported PNGs/ZIPs stay visually faithful to the studio screen.
 */
export function applyCanvasPrintEffect(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  effect: PrintEffectType = 'none',
  accentColor = '#FF4D00',
  ox = 0,
  oy = 0
): void {
  if (effect === 'none') return;

  if (effect === 'halftone') {
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, w, h);
    ctx.clip();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.2;
    const step = 6;
    ctx.fillStyle = '#1A1A1A';
    for (let y = oy + 3; y < oy + h; y += step) {
      const offset = (Math.floor((y - oy) / step) % 2) * (step / 2);
      for (let x = ox + offset; x < ox + w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (effect === 'duotone') {
    ctx.save();
    const img = ctx.getImageData(ox, oy, w, h);
    const d = img.data;
    const hex = accentColor.replace('#', '');
    const ar = parseInt(hex.slice(0, 2), 16) || 255;
    const ag = parseInt(hex.slice(2, 4), 16) || 77;
    const ab = parseInt(hex.slice(4, 6), 16) || 0;
    for (let i = 0; i < d.length; i += 4) {
      const luma = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
      const t = Math.min(1, Math.max(0, (luma - 0.1) * 1.2));
      d[i] = Math.round(ar * 0.2 + (244 - ar * 0.2) * t);
      d[i + 1] = Math.round(ag * 0.2 + (240 - ag * 0.2) * t);
      d[i + 2] = Math.round(ab * 0.2 + (232 - ab * 0.2) * t);
    }
    ctx.putImageData(img, ox, oy);
    ctx.restore();
    return;
  }

  if (effect === 'dither' || effect === 'photocopy') {
    ctx.save();
    const img = ctx.getImageData(ox, oy, w, h);
    const d = img.data;
    const bayer4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 4;
        const luma = (0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2]) / 255;
        if (effect === 'photocopy') {
          const v = luma > 0.52 ? 244 : luma > 0.34 ? 115 : 22;
          d[idx] = v;
          d[idx + 1] = Math.max(0, v - 2);
          d[idx + 2] = Math.max(0, v - 6);
        } else {
          const threshold = (bayer4[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
          const v = luma > threshold * 0.92 ? 244 : 26;
          d[idx] = v;
          d[idx + 1] = v === 244 ? 240 : 26;
          d[idx + 2] = v === 244 ? 232 : 26;
        }
      }
    }
    ctx.putImageData(img, ox, oy);
    ctx.restore();
    return;
  }

  if (effect === 'posterize') {
    ctx.save();
    const img = ctx.getImageData(ox, oy, w, h);
    const d = img.data;
    const levels = 4;
    const step = 255 / (levels - 1);
    for (let i = 0; i < d.length; i += 4) {
      d[i] = Math.round(d[i] / step) * step;
      d[i + 1] = Math.round(d[i + 1] / step) * step;
      d[i + 2] = Math.round(d[i + 2] / step) * step;
    }
    ctx.putImageData(img, ox, oy);
    ctx.restore();
  }
}
