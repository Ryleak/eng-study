import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { haftaSeti, haftaSeviyesi } from '../site/js/lib/phrasalHafta.js';

const oku = (y) => JSON.parse(readFileSync(new URL(`../${y}`, import.meta.url), 'utf8'));

test('phrasal.json: A1–C2 her seviyede en az 40 madde', () => {
  const v = oku('site/veri/phrasal.json');
  for (const s of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
    assert.ok(v.phrasalVerbs.filter((p) => p.seviye === s).length >= 40, `pv ${s}`);
    assert.ok(v.kaliplar.filter((k) => k.seviye === s).length >= 30, `kalıp ${s}`);
  }
});

test('haftalık set: seviyeye uygun, deterministik, haftalar ardışık madde alır', () => {
  const v = oku('site/veri/phrasal.json');
  const rehber = { 1: { okumaSeviye: 'A1' }, 2: { okumaSeviye: 'A1' } };
  const hv = { haftalar: [{ no: 1 }, { no: 2 }] };
  const a = haftaSeti(v, { id: 'x' }, hv, rehber, 1);
  const b = haftaSeti(v, { id: 'x' }, hv, rehber, 2);
  assert.equal(a.seviye, 'A1');
  assert.equal(a.pv.length, 5);
  assert.equal(a.kl.length, 3);
  assert.ok(a.pv.every((p) => p.seviye === 'A1'));
  assert.deepEqual(a, haftaSeti(v, { id: 'x' }, hv, rehber, 1));
  assert.ok(!a.pv.some((p) => b.pv.some((q) => q.id === p.id)), 'haftalar çakışmamalı');
});

test('b2-c2 haritasının ikinci yarısı C2 seviyesidir', () => {
  const hv = { haftalar: Array.from({ length: 16 }, (_, i) => ({ no: i + 1 })) };
  const rehber = Object.fromEntries(hv.haftalar.map((h) => [h.no, { okumaSeviye: 'C1' }]));
  assert.equal(haftaSeviyesi({ id: 'b2-c2' }, hv.haftalar, rehber, 3), 'C1');
  assert.equal(haftaSeviyesi({ id: 'b2-c2' }, hv.haftalar, rehber, 12), 'C2');
});
