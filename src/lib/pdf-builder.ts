/**
 * Zero-dependency, standards-compliant PDF 1.4 single-page image wrapper.
 * Embeds a JPEG byte stream (DCTDecode) at exact physical dimensions (A4 / US Letter)
 * so home printers output Foldy mini-zines at true 100% scale with no browser resizing.
 */

export const PDF_PAGE_SIZES_PT = {
  a4: { widthPt: 841.89, heightPt: 595.28 },     // 297 × 210 mm landscape
  letter: { widthPt: 792, heightPt: 612 },       // 11 × 8.5 in landscape
} as const;

export interface BuildJpegPdfInput {
  jpegBytes: Uint8Array;
  pixelWidth: number;
  pixelHeight: number;
  pageWidthPt: number;
  pageHeightPt: number;
  title?: string;
}

const encoder = new TextEncoder();

function concatChunks(chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const c of chunks) total += c.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

function escapePdfString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function pad10(n: number): string {
  return String(n).padStart(10, '0');
}

function fmtPt(n: number): string {
  return Number(n.toFixed(2)).toString();
}

/**
 * Builds a valid PDF 1.4 binary containing a single page filled edge-to-edge
 * by the provided JPEG image (DCTDecode). Safe in both browser and Node.js.
 */
export function buildSinglePageJpegPdf({
  jpegBytes,
  pixelWidth,
  pixelHeight,
  pageWidthPt,
  pageHeightPt,
  title = 'FANG XP Printable Mini-Zine',
}: BuildJpegPdfInput): Uint8Array {
  if (jpegBytes.byteLength === 0) {
    throw new Error('Cannot build PDF from empty JPEG bytes');
  }
  if (!Number.isFinite(pixelWidth) || pixelWidth <= 0 || !Number.isFinite(pixelHeight) || pixelHeight <= 0) {
    throw new Error('Invalid image dimensions for PDF');
  }
  if (!Number.isFinite(pageWidthPt) || pageWidthPt <= 0 || !Number.isFinite(pageHeightPt) || pageHeightPt <= 0) {
    throw new Error('Invalid page dimensions for PDF');
  }

  const chunks: Uint8Array[] = [];
  let cursor = 0;
  const push = (data: string | Uint8Array) => {
    const bytes = typeof data === 'string' ? encoder.encode(data) : data;
    chunks.push(bytes);
    cursor += bytes.byteLength;
  };

  // PDF header with binary marker comment per PDF 1.4 §3.4.1
  push('%PDF-1.4\n');
  push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const offsets: number[] = [0]; // index 0 reserved for free entry

  const wStr = fmtPt(pageWidthPt);
  const hStr = fmtPt(pageHeightPt);
  const safeTitle = escapePdfString(title.slice(0, 120));

  // Object 1: Catalog
  offsets.push(cursor);
  push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Object 2: Pages
  offsets.push(cursor);
  push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // Object 3: Single Page
  offsets.push(cursor);
  push(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wStr} ${hStr}] /CropBox [0 0 ${wStr} ${hStr}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // Object 4: JPEG Image XObject
  offsets.push(cursor);
  push(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${Math.round(pixelWidth)} /Height ${Math.round(pixelHeight)} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.byteLength} >>\nstream\n`
  );
  push(jpegBytes);
  push('\nendstream\nendobj\n');

  // Object 5: Draw image edge-to-edge on page
  const contentStream = `q\n${wStr} 0 0 ${hStr} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStream);
  offsets.push(cursor);
  push(`5 0 obj\n<< /Length ${contentBytes.byteLength} >>\nstream\n`);
  push(contentBytes);
  push('endstream\nendobj\n');

  // Object 6: Info metadata
  offsets.push(cursor);
  push(
    `6 0 obj\n<< /Title (${safeTitle}) /Creator (FANG XP Zine Press) /Producer (FANG XP) >>\nendobj\n`
  );

  // Cross-reference table
  const xrefOffset = cursor;
  push(`xref\n0 ${offsets.length}\n`);
  push('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    push(`${pad10(offsets[i])} 00000 n \n`);
  }

  push(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  return concatChunks(chunks);
}
