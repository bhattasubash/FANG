import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSinglePageJpegPdf, PDF_PAGE_SIZES_PT } from '../src/lib/pdf-builder.ts';
import { parseAndValidateBackup, serializeBackup } from '../src/lib/backup.ts';
import type { ZineIssue } from '../src/types/zine.ts';

const SAMPLE_JPEG = new Uint8Array([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01,
  0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
]);

test('buildSinglePageJpegPdf emits valid A4 PDF with exact xref byte offsets', () => {
  const bytes = buildSinglePageJpegPdf({
    jpegBytes: SAMPLE_JPEG,
    pixelWidth: 2480,
    pixelHeight: 1754,
    pageWidthPt: PDF_PAGE_SIZES_PT.a4.widthPt,
    pageHeightPt: PDF_PAGE_SIZES_PT.a4.heightPt,
    title: 'Issue (01) \\ Test',
  });

  const text = new TextDecoder('latin1').decode(bytes);
  assert.ok(text.startsWith('%PDF-1.4\n'), 'missing PDF 1.4 header');
  assert.ok(text.includes('/MediaBox [0 0 841.89 595.28]'), 'wrong A4 MediaBox');
  assert.ok(text.includes('/CropBox [0 0 841.89 595.28]'), 'wrong A4 CropBox');
  assert.ok(text.includes('/Width 2480 /Height 1754'), 'wrong pixel dims');
  assert.ok(text.includes('/Filter /DCTDecode'), 'missing DCTDecode filter');
  assert.ok(text.includes(`/Length ${SAMPLE_JPEG.byteLength}`), 'wrong JPEG length');
  assert.ok(text.includes('/Title (Issue \\(01\\) \\\\ Test)'), 'PDF title escaping failed');
  assert.ok(text.endsWith('%%EOF\n'), 'missing EOF marker');

  // Verify startxref literally points to `xref\n`
  const m = text.match(/startxref\n(\d+)\n%%EOF\n$/);
  assert.ok(m, 'missing startxref');
  const xrefPos = Number(m[1]);
  assert.equal(text.slice(xrefPos, xrefPos + 5), 'xref\n', 'startxref offset mismatch');

  // Verify every single xref object offset points straight to `N 0 obj\n`
  const xrefBlock = text.slice(xrefPos).split('trailer')[0].trim().split('\n');
  for (let i = 1; i <= 6; i += 1) {
    const line = xrefBlock[i + 2];
    const objOffset = Number(line.slice(0, 10));
    assert.equal(
      text.slice(objOffset, objOffset + `${i} 0 obj\n`.length),
      `${i} 0 obj\n`,
      `xref offset mismatch for obj ${i}`
    );
  }
});

test('buildSinglePageJpegPdf emits exact US Letter landscape bounds', () => {
  const bytes = buildSinglePageJpegPdf({
    jpegBytes: SAMPLE_JPEG,
    pixelWidth: 2464,
    pixelHeight: 1904,
    pageWidthPt: PDF_PAGE_SIZES_PT.letter.widthPt,
    pageHeightPt: PDF_PAGE_SIZES_PT.letter.heightPt,
  });
  const text = new TextDecoder('latin1').decode(bytes);
  assert.ok(text.includes('/MediaBox [0 0 792 612]'), 'wrong US Letter MediaBox');
});

test('buildSinglePageJpegPdf rejects invalid inputs', () => {
  assert.throws(() =>
    buildSinglePageJpegPdf({
      jpegBytes: new Uint8Array(0),
      pixelWidth: 100,
      pixelHeight: 100,
      pageWidthPt: 792,
      pageHeightPt: 612,
    })
  );
  assert.throws(() =>
    buildSinglePageJpegPdf({
      jpegBytes: SAMPLE_JPEG,
      pixelWidth: 0,
      pixelHeight: 100,
      pageWidthPt: 792,
      pageHeightPt: 612,
    })
  );
});

const SAMPLE_ISSUE: ZineIssue = {
  id: 'issue-test-1',
  issueNumber: 7,
  title: 'Late Night Tea',
  dateLabel: '27.12.26',
  preset: 'paper_archive',
  texture: 'matte',
  chaos: 'scattered',
  layoutSeed: 42,
  createdAt: 1700000000000,
  drops: [
    {
      id: 'drop-1',
      authorName: '',
      imageData: 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=',
    },
  ],
};

test('backup serialize and parse round-trip valid issues', () => {
  const raw = serializeBackup([SAMPLE_ISSUE]);
  const res = parseAndValidateBackup(raw);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.issues.length, 1);
    assert.equal(res.issues[0].id, 'issue-test-1');
    assert.equal(res.issues[0].title, 'Late Night Tea');
  }
});

test('backup validator rejects unsafe image URLs and malformed payloads', () => {
  assert.equal(parseAndValidateBackup('{not json').ok, false);
  assert.equal(parseAndValidateBackup(JSON.stringify({ hello: 'world' })).ok, false);

  const unsafe: ZineIssue = {
    ...SAMPLE_ISSUE,
    drops: [{ id: 'bad', authorName: '', imageData: 'javascript:alert(1)' }],
  };
  const res = parseAndValidateBackup(serializeBackup([unsafe]));
  assert.equal(res.ok, false);
});
