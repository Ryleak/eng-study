import { test } from 'node:test';
import assert from 'node:assert/strict';
import { durumBirlestir } from '../site/js/lib/birlestir.js';

test('birlestir: iki cihazdaki farklı değişiklikler birbirini silmez', () => {
  const taban = { a: { x: 1 }, liste: [{ id: 'k1', v: 1 }], sonGuncelleme: '2026-12-09T10:00:00Z' };
  const yerel = { a: { x: 1, y: true }, liste: [{ id: 'k1', v: 1 }, { id: 'k2', v: 2 }], sonGuncelleme: '2026-12-09T11:00:00Z' };
  const bulut = { a: { x: 1, z: true }, liste: [{ id: 'k3', v: 3 }, { id: 'k1', v: 1 }], sonGuncelleme: '2026-12-09T12:00:00Z' };
  const s = durumBirlestir(taban, yerel, bulut, false);
  assert.deepEqual(s.a, { x: 1, y: true, z: true });
  assert.deepEqual(s.liste.map((o) => o.id), ['k3', 'k1', 'k2']);
  assert.equal(s.sonGuncelleme, '2026-12-09T12:00:00Z');
});

test('birlestir: tek tarafta silinen öğe silinmiş kalır, çakışmada yeni taraf kazanır', () => {
  const taban = { liste: [{ id: 'k1' }, { id: 'k2' }], t: 'sistem' };
  const yerel = { liste: [{ id: 'k2' }], t: 'koyu' };
  const bulut = { liste: [{ id: 'k1' }, { id: 'k2' }], t: 'acik' };
  const s = durumBirlestir(taban, yerel, bulut, true);
  assert.deepEqual(s.liste, [{ id: 'k2' }]);
  assert.equal(s.t, 'koyu');
});

test('birlestir: taban yoksa iki taraf birleşim olarak toplanır', () => {
  const s = durumBirlestir(null, { a: { p: 1 } }, { a: { q: 2 } }, true);
  assert.deepEqual(s.a, { p: 1, q: 2 });
});
