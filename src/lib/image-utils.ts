import { ASSETS, MAX_PHOTOS } from './constants';
import type { Drop } from '@/types/zine';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_DIMENSION = 1200;
const TARGET_MAX_BYTES = 300 * 1024;

export function isSupportedImageFile(file: File): boolean {
  if (ALLOWED_TYPES.has(file.type)) return true;
  const lower = file.name.toLowerCase();
  return lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png') || lower.endsWith('.webp');
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image data'));
    reader.readAsDataURL(blob);
  });
}

function canvasToWebpBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas export returned empty blob'));
          return;
        }
        resolve(blob);
      },
      'image/webp',
      quality
    );
  });
}

/**
 * Silent client-side compression to WebP, max 1200px longest side, under 300KB.
 */
export async function compressImageToWebp(
  file: File
): Promise<{ dataUrl: string; width: number; height: number; byteSize: number }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');
    ctx.drawImage(img, 0, 0, width, height);

    let quality = 0.84;
    let blob = await canvasToWebpBlob(canvas, quality);
    while (blob.size > TARGET_MAX_BYTES && quality > 0.45) {
      quality -= 0.08;
      blob = await canvasToWebpBlob(canvas, quality);
    }

    const dataUrl = await blobToDataUrl(blob);
    return { dataUrl, width, height, byteSize: blob.size };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function createDropFromFile(file: File): Promise<Drop> {
  const compressed = await compressImageToWebp(file);
  return {
    id: crypto.randomUUID(),
    authorName: '',
    imageData: compressed.dataUrl,
    caption: '',
    width: compressed.width,
    height: compressed.height,
  };
}

/**
 * Loads curated sample candid shots from /public/assets/samples/ and converts them to data URLs
 * so IndexedDB persistence & Canvas export work identically to user uploads.
 */
export async function loadSampleRoll(count = 6): Promise<Drop[]> {
  const slice = ASSETS.samples.slice(0, Math.min(count, MAX_PHOTOS));
  const drops: Drop[] = [];
  for (const sample of slice) {
    const res = await fetch(sample.url);
    const blob = await res.blob();
    const file = new File([blob], sample.url.split('/').pop() ?? 'sample.jpg', {
      type: blob.type || 'image/jpeg',
    });
    const compressed = await compressImageToWebp(file);
    drops.push({
      id: crypto.randomUUID(),
      authorName: '',
      imageData: compressed.dataUrl,
      caption: sample.caption,
      width: compressed.width,
      height: compressed.height,
    });
  }
  return drops;
}
