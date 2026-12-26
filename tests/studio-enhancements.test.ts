import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ALL_LIBRARY_ITEMS,
  SHAPE_LIBRARY,
  STAMP_LIBRARY,
  STICKER_LIBRARY,
  TAPE_LIBRARY,
  getLibraryItem,
} from '../src/lib/element-library.ts';
import {
  PAGE_SHADOW_OPTIONS,
  PRINT_EFFECT_OPTIONS,
  getPageShadowCss,
  getPrintEffectFilter,
} from '../src/lib/print-effects.ts';

test('all library items have unique IDs and valid aspect ratios', () => {
  const ids = new Set<string>();
  for (const item of ALL_LIBRARY_ITEMS) {
    assert.ok(!ids.has(item.id), `duplicate item id: ${item.id}`);
    ids.add(item.id);
    assert.ok(item.defaultWidthPct >= 4 && item.defaultWidthPct <= 60);
    assert.ok(item.aspectRatio > 0.2 && item.aspectRatio < 5);
    assert.equal(getLibraryItem(item.id)?.id, item.id);
  }
  assert.ok(TAPE_LIBRARY.length >= 6);
  assert.ok(STAMP_LIBRARY.length >= 6);
  assert.ok(STICKER_LIBRARY.length >= 10);
  assert.ok(SHAPE_LIBRARY.length === 8);
  // Every stamp & doodle should be true transparent-alpha (no white-background .jpg multiply hacks!)
  for (const item of [...STAMP_LIBRARY, ...STICKER_LIBRARY]) {
    if (item.src) {
      assert.ok(item.src.endsWith('.png'), `expected transparent PNG for ${item.id}, got ${item.src}`);
    }
  }
});

test('every image-backed library item points to an existing file in public/', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  for (const item of ALL_LIBRARY_ITEMS) {
    if (!item.src) continue;
    const diskPath = path.join(publicDir, item.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `missing asset for ${item.id}: ${diskPath}`);
  }
});

test('print effect and page shadow helpers return valid non-empty CSS values', () => {
  assert.equal(getPrintEffectFilter('none'), 'none');
  for (const opt of PRINT_EFFECT_OPTIONS) {
    const f = getPrintEffectFilter(opt.id);
    assert.ok(typeof f === 'string' && f.length > 0);
  }
  for (const opt of PAGE_SHADOW_OPTIONS) {
    const css = getPageShadowCss(opt.id);
    assert.ok(css.includes('rgba('));
  }
});
