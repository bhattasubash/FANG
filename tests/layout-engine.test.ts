import assert from 'node:assert/strict';
import test from 'node:test';
import { createRng, generateDeckleClipPath, generateSpread } from '../src/lib/layout-engine.ts';
import type { Drop } from '../src/types/zine.ts';

function makeDrops(count: number): Drop[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `drop-${i + 1}`,
    authorName: '',
    imageData: `data:image/webp;base64,fake-${i}`,
    caption: `caption ${i + 1}`,
    width: i % 2 === 0 ? 1200 : 800,
    height: i % 2 === 0 ? 800 : 1200,
  }));
}

test('createRng produces deterministic sequence for same seed', () => {
  const a = createRng(42069);
  const b = createRng(42069);
  const seqA = [a(), a(), a(), a(), a()];
  const seqB = [b(), b(), b(), b(), b()];
  assert.deepEqual(seqA, seqB);
});

test('generateSpread is strictly deterministic for identical inputs', () => {
  const drops = makeDrops(6);
  const s1 = generateSpread(drops, 1337, 'scrapbook');
  const s2 = generateSpread(drops, 1337, 'scrapbook');
  assert.deepEqual(s1, s2);
});

test('generateSpread changes layout when seed changes', () => {
  const drops = makeDrops(6);
  const s1 = generateSpread(drops, 100, 'scattered');
  const s2 = generateSpread(drops, 200, 'scattered');
  assert.notDeepEqual(
    s1.placements.map((p) => p.rotation),
    s2.placements.map((p) => p.rotation)
  );
});

test('generateSpread keeps all rotations strictly inside [-4, 4] across all chaos levels and counts 3..8', () => {
  const levels = ['grid', 'scattered', 'scrapbook'] as const;
  for (let count = 3; count <= 8; count += 1) {
    const drops = makeDrops(count);
    for (const chaos of levels) {
      for (let seed = 1; seed <= 10; seed += 1) {
        const layout = generateSpread(drops, seed * 997, chaos);
        assert.equal(layout.placements.length, count);
        const zSet = new Set(layout.placements.map((p) => p.zIndex));
        assert.equal(zSet.size, count, 'zIndex values must be unique');
        for (const p of layout.placements) {
          assert.ok(p.rotation >= -4 && p.rotation <= 4, `rotation out of bounds: ${p.rotation}`);
          assert.ok(p.xPct >= 15 && p.xPct <= 85, `xPct out of bounds: ${p.xPct}`);
          assert.ok(p.yPct >= 16 && p.yPct <= 84, `yPct out of bounds: ${p.yPct}`);
        }
      }
    }
  }
});

test('generateDeckleClipPath returns deterministic CSS polygon()', () => {
  const p1 = generateDeckleClipPath(888, 1.8);
  const p2 = generateDeckleClipPath(888, 1.8);
  assert.equal(p1, p2);
  assert.ok(p1.startsWith('polygon(') && p1.endsWith(')'));
});
