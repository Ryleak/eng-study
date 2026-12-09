// Dinleme (shadowing) içeriği: şema, seviye alt sınırı ve haftalık set seçimi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HAFTA_DINLEME, haftaDinlemeSeti } from '../site/js/lib/dinlemeHafta.js';

const veri = JSON.parse(readFileSync(new URL('../site/veri/konusma.json', import.meta.url), 'utf8'));
const SEVIYELER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

test('shadowing: şema tam, kimlikler benzersiz', () => {
  const idler = veri.shadowing.map((k) => k.id);
  assert.equal(new Set(idler).size, idler.length, 'kimlikler benzersiz olmalı');
  for (const k of veri.shadowing) {
    for (const alan of ['id', 'kategori', 'baslik', 'trBaslik', 'odak']) {
      assert.ok(typeof k[alan] === 'string' && k[alan].trim(), `${k.id}: ${alan} boş`);
    }
    assert.ok(SEVIYELER.includes(k.seviye), `${k.id}: seviye ${k.seviye}`);
    assert.ok(Number.isInteger(k.sureSn) && k.sureSn > 0, `${k.id}: sureSn`);
    assert.ok(k.cumleler.length >= 4, `${k.id}: en az 4 cümle`);
    for (const c of k.cumleler) {
      for (const alan of ['en', 'isaretli', 'tr', 'baglama']) {
        assert.ok(typeof c[alan] === 'string' && c[alan].trim(), `${k.id}: cümlede ${alan} boş`);
      }
      assert.doesNotMatch(c.en, /[*/]/, `${k.id}: en alanında vurgu işareti olmamalı`);
      assert.equal(c.isaretli.split('*').length % 2, 1, `${k.id}: kapanmamış vurgu: ${c.isaretli}`);
    }
    assert.ok(k.anahtarKaliplar.length >= 2, `${k.id}: en az 2 anahtar kalıp`);
    for (const a of k.anahtarKaliplar) assert.ok(a.en && a.tr, `${k.id}: anahtar kalıp eksik`);
  }
});

test('shadowing: toplam en az 70, A1–C2 her seviyede en az 8 kayıt', () => {
  assert.ok(veri.shadowing.length >= 70, `toplam ${veri.shadowing.length}`);
  for (const s of SEVIYELER) {
    const n = veri.shadowing.filter((k) => k.seviye === s).length;
    assert.ok(n >= 8, `${s}: ${n}`);
  }
});

test('haftalık dinleme seti: seviyeye uygun, deterministik, ardışık haftalar çakışmaz', () => {
  const hv = { haftalar: [{ no: 1 }, { no: 2 }] };
  for (const s of SEVIYELER) {
    const rehber = { 1: { okumaSeviye: s }, 2: { okumaSeviye: s } };
    const a = haftaDinlemeSeti(veri, { id: 'x' }, hv, rehber, 1);
    const b = haftaDinlemeSeti(veri, { id: 'x' }, hv, rehber, 2);
    assert.equal(a.seviye, s);
    assert.equal(a.kayitlar.length, HAFTA_DINLEME);
    assert.ok([...a.kayitlar, ...b.kayitlar].every((k) => k.seviye === s));
    assert.deepEqual(a, haftaDinlemeSeti(veri, { id: 'x' }, hv, rehber, 1));
    assert.equal(new Set([...a.kayitlar, ...b.kayitlar].map((k) => k.id)).size, 2 * HAFTA_DINLEME);
    assert.ok(new Set(a.kayitlar.map((k) => k.kategori)).size >= 2, `${s}: hafta tek türe sıkışmamalı`);
  }
});

test('haftalık dinleme seti: b2-c2 haritasının ikinci yarısı C2 kayıt alır', () => {
  const hv = { haftalar: Array.from({ length: 16 }, (_, i) => ({ no: i + 1 })) };
  const rehber = Object.fromEntries(hv.haftalar.map((h) => [h.no, { okumaSeviye: 'C1' }]));
  const set = haftaDinlemeSeti(veri, { id: 'b2-c2' }, hv, rehber, 12);
  assert.equal(set.seviye, 'C2');
  assert.ok(set.kayitlar.length && set.kayitlar.every((k) => k.seviye === 'C2'));
});
