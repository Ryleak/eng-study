import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { haftaKonusmaSeti, seviyeUzakligi, HAFTA_KONU, HAFTA_432, HAFTA_TELAFFUZ } from '../site/js/lib/konusmaHafta.js';

const oku = (f) => JSON.parse(readFileSync(new URL(`../site/veri/${f}`, import.meta.url), 'utf8'));
const konularVeri = oku('konular.json');
const konusmaVeri = oku('konusma.json');
const { refleks, telaffuz, akicilik } = konusmaVeri;
const SEVIYELER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const dolu = (x) => typeof x === 'string' && x.trim().length > 0;
const liste = (x, n) => Array.isArray(x) && x.length >= n && x.every(dolu);
const benzersiz = (dizi, alan, ad) => assert.equal(new Set(dizi.map((x) => x[alan].toLowerCase())).size, dizi.length, `${ad}: ${alan} tekrarı`);
function seviyeAlt(dizi, enAz, ad) {
  for (const s of SEVIYELER) {
    const n = dizi.filter((x) => x.seviye === s).length;
    assert.ok(n >= enAz[s], `${ad} ${s}: ${n} < ${enAz[s]}`);
  }
  for (const x of dizi) assert.ok(SEVIYELER.includes(x.seviye), `${x.id}: seviye ${x.seviye}`);
}

test('konuşma içeriği: rastgele konular A1–C2, şema ve id benzersiz', () => {
  const k = konularVeri.konular;
  assert.ok(k.length >= 108);
  seviyeAlt(k, { A1: 14, A2: 18, B1: 20, B2: 20, C1: 18, C2: 14 }, 'konu');
  benzersiz(k, 'id', 'konu');
  benzersiz(k, 'baslik', 'konu');
  for (const x of k) {
    assert.match(x.id, /^k\d{2,3}-[a-z0-9-]+$/);
    assert.ok(dolu(x.kategori) && dolu(x.tr) && liste(x.altSorular, 3) && liste(x.kaliplar, 3), x.id);
  }
});

test('konuşma içeriği: refleks soruları, sözlü çeviri ve kurtarıcılar', () => {
  const enAz = { A1: 8, A2: 12, B1: 12, B2: 12, C1: 12, C2: 8 };
  seviyeAlt(refleks.hizliSorular, enAz, 'hızlı soru');
  seviyeAlt(refleks.sozluCeviri, enAz, 'sözlü çeviri');
  for (const x of refleks.hizliSorular) {
    assert.ok(x.id.startsWith(`hq-${x.seviye.toLowerCase()}-`), x.id);
    assert.ok(dolu(x.kategori) && dolu(x.soru) && dolu(x.tr) && x.sureSn > 0 && liste(x.ipucuKaliplar, 3) && dolu(x.ornekBaslangic) && dolu(x.takipSorusu), x.id);
  }
  for (const x of refleks.sozluCeviri) {
    assert.ok(x.id.startsWith(`sc-${x.seviye.toLowerCase()}-`), x.id);
    assert.ok(dolu(x.kategori) && dolu(x.tr) && dolu(x.hedef) && liste(x.alternatifler, 2) && dolu(x.tuzak) && x.sureSn > 0, x.id);
    assert.ok(!x.alternatifler.includes(x.hedef), `${x.id}: alternatif hedefle aynı`);
  }
  assert.ok(refleks.kurtaricilar.length >= 32);
  benzersiz(refleks.kurtaricilar, 'en', 'kurtarıcı');
  for (const x of refleks.kurtaricilar) assert.ok(dolu(x.kategori) && dolu(x.tr) && dolu(x.neZaman), x.en);
  benzersiz([...refleks.hizliSorular, ...refleks.sozluCeviri, ...telaffuz.minimalCiftler, ...konusmaVeri.shadowing], 'id', 'konuşma');
});

test('konuşma içeriği: telaffuz grupları ve 4/3/2 konuları her seviyeyi kapsar', () => {
  assert.ok(telaffuz.minimalCiftler.length >= 24);
  assert.ok(akicilik.konular432.length >= 30);
  assert.ok(akicilik.senaryoAnaliz.length >= 12);
  for (const s of SEVIYELER) {
    const tel = telaffuz.minimalCiftler.filter((x) => seviyeUzakligi(x.seviye, s) === 0).length;
    const ak = akicilik.konular432.filter((x) => seviyeUzakligi(x.seviye, s) === 0).length;
    assert.ok(tel >= 3 && ak >= 3, `${s}: telaffuz ${tel}, 4/3/2 ${ak}`);
  }
  for (const g of telaffuz.minimalCiftler) {
    assert.ok(g.ciftler.length >= 4 && liste(g.okumaCumleleri, 3), g.id);
    for (const c of g.ciftler) {
      assert.ok(['a', 'aIpa', 'aTr', 'b', 'bIpa', 'bTr'].every((alan) => dolu(c[alan])), `${g.id}: ${c.a}`);
      assert.notEqual(c.a, c.b, g.id);
    }
  }
  benzersiz(akicilik.konular432, 'id', '4/3/2');
  for (const x of akicilik.konular432) assert.ok(dolu(x.baslik) && dolu(x.trBaslik) && x.planMaddeleri.length === 3 && liste(x.hedefKaliplar, 5), x.id);
  for (const x of akicilik.senaryoAnaliz) assert.ok(dolu(x.baslik) && dolu(x.aciklama) && liste(x.hedefKaliplar, 5), x.id);
});

test('konuşma içeriği: seviye uzaklığı aralıkları doğru okur', () => {
  assert.equal(seviyeUzakligi('A2–B1', 'B1'), 0);
  assert.equal(seviyeUzakligi('A2–B1', 'A1'), 1);
  assert.equal(seviyeUzakligi('B2', 'C2'), 2);
});

test('konuşma içeriği: haftalık set deterministik, seviyeye uygun ve haftadan haftaya değişir', () => {
  const haftalarVeri = { haftalar: Array.from({ length: 12 }, (_, i) => ({ no: i + 1 })) };
  const set = (sev, no) => haftaKonusmaSeti(konularVeri, konusmaVeri, { id: sev === 'C2' ? 'b2-c2' : 'x' }, haftalarVeri,
    Object.fromEntries(haftalarVeri.haftalar.map((h) => [h.no, { okumaSeviye: sev === 'C2' ? 'C1' : sev }])), no);
  for (const sev of SEVIYELER) {
    const hafta = sev === 'C2' ? 7 : 1;
    const a = set(sev, hafta);
    assert.deepEqual(a, set(sev, hafta));
    assert.equal(a.seviye, sev);
    assert.equal(a.konular.length, HAFTA_KONU);
    assert.equal(a.akicilik.length, HAFTA_432);
    assert.equal(a.telaffuz.length, HAFTA_TELAFFUZ);
    assert.equal(new Set(a.konular.map((k) => k.kategori)).size, HAFTA_KONU, `${sev}: iki konu aynı kategoriden`);
    assert.notEqual(a.telaffuz[0].id, a.telaffuz[1].id);
    for (const x of [...a.konular, ...a.akicilik, ...a.telaffuz]) assert.equal(seviyeUzakligi(x.seviye, sev), 0, x.id);
    const b = set(sev, hafta + 1);
    assert.notDeepEqual(a.konular.map((k) => k.id), b.konular.map((k) => k.id));
    assert.notEqual(a.akicilik[0].id, b.akicilik[0].id);
  }
});
