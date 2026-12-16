import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bosDurum, durumOku, gocEt } from '../site/js/lib/depo.js';
import { gistCek, guvenliBirlestir } from '../site/js/lib/bulut.js';

const kopya = (x) => structuredClone(x);
const dolu = () => gocEt({
  surum: 1,
  sonGuncelleme: '2026-12-16T10:00:00Z',
  ayar: { yolHaritasiId: 'b1-c1' },
  okuma: { p1: { dogru: 5 } },
  yazma: { serbest: [{ id: 'y1' }] },
  sureGunlugu: [{ id: 's1', dk: 30 }],
});
const depo = (metin) => ({ getItem: () => metin });

test('durumOku: kayıt yok, bozuk ve sağlam durumlarını ayırt eder', () => {
  assert.equal(durumOku(depo(null)).sorun, 'yok');
  assert.equal(durumOku(depo('{boz')).sorun, 'bozuk');
  assert.equal(durumOku(depo('null')).sorun, 'bozuk');
  assert.equal(durumOku(depo(JSON.stringify(dolu()))).sorun, null);
});

test('veri kaybı: bozuk yerel kayıt buluttaki veriyi silmez, araya giren yeni kayıt da korunur', () => {
  const yerel = durumOku(depo('{boz')).durum;
  yerel.okuma.p9 = { dogru: 1 };
  yerel.sonGuncelleme = '2026-12-16T12:00:00Z'; // buluttan yeni olsa bile boş varsayılanlar kazanmaz
  const s = guvenliBirlestir(null, yerel, dolu());
  assert.deepEqual(Object.keys(s.okuma).sort(), ['p1', 'p9']);
  assert.equal(s.yazma.serbest.length, 1);
  assert.equal(s.ayar.yolHaritasiId, 'b1-c1');
});

test('veri kaybı: eski sekme, öbür sekmenin yazdığını korur', () => {
  const taban = dolu();
  const digerSekme = kopya(taban);
  digerSekme.okuma.p2 = { dogru: 3 };
  const buSekme = kopya(taban);
  buSekme.yazma.serbest.push({ id: 'y2' });
  const s = guvenliBirlestir(taban, buSekme, digerSekme);
  assert.deepEqual(Object.keys(s.okuma), ['p1', 'p2']);
  assert.equal(s.yazma.serbest.length, 2);
});

test('veri kaybı: alanı tanımayan eski sürümün yazdığı kayıt o alanı silmez', () => {
  const taban = dolu();
  const eski = kopya(taban);
  delete eski.sureGunlugu;
  delete eski.ayar.gramerSifirdan;
  taban.ayar.gramerSifirdan = false;
  const s = guvenliBirlestir(taban, kopya(taban), eski);
  assert.equal(s.sureGunlugu.length, 1);
  assert.equal(s.ayar.gramerSifirdan, false);
});

test('gerçek silme hâlâ eşitlenir', () => {
  const taban = dolu();
  const uzak = kopya(taban);
  uzak.sureGunlugu = [];
  delete uzak.okuma.p1;
  const s = guvenliBirlestir(taban, kopya(taban), uzak);
  assert.equal(s.sureGunlugu.length, 0);
  assert.deepEqual(s.okuma, {});
  const bos = { ...bosDurum(), sonGuncelleme: '2026-12-16T13:00:00Z' }; // "Her yerden sil"
  assert.deepEqual(guvenliBirlestir(taban, kopya(taban), bos), bos);
});

test('gocEt: yeni sürümün bilinmeyen alanlarını korur, geçersiz bilinen değeri almaz', () => {
  const s = gocEt({
    surum: 1,
    yeniModul: { a: 1 },
    ayar: { tema: 'mor', yeniAyar: 7 },
    haftalar: { h1: { yapilan: { g: true }, yeniAlan: 2 } },
  });
  assert.deepEqual(s.yeniModul, { a: 1 });
  assert.equal(s.ayar.yeniAyar, 7);
  assert.equal(s.ayar.tema, 'sistem');
  assert.equal(s.haftalar.h1.yeniAlan, 2);
});

test('gistCek: eng-study kaydı olmayan geçerli JSON reddedilir', async () => {
  const f = async () => ({ ok: true, json: async () => ({ files: { 'eng-study-sync.json': { content: '{}' } } }) });
  await assert.rejects(gistCek('t', 'g', f), /eng-study kaydı değil/);
});
