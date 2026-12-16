import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bosDurum, durumOku, durumOzeti, gocEt } from '../site/js/lib/depo.js';
import { gistCek, gistSurumleri, guvenliBirlestir, surumleriSeyrelt } from '../site/js/lib/bulut.js';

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

test('gistSurumleri ve gistCek: geçmişi listeler, istenen sürümü okur', async () => {
  const adresler = [];
  const f = async (u) => {
    adresler.push(u);
    return { ok: true, json: async () => (u.includes('/commits')
      ? [{ version: 'abc', committed_at: '2026-12-16T10:00:00Z' }]
      : { files: { 'eng-study-sync.json': { content: JSON.stringify(dolu()) } } }) };
  };
  assert.deepEqual(await gistSurumleri('t', 'g', 2, f), [{ surum: 'abc', tarih: '2026-12-16T10:00:00Z' }]);
  assert.match(adresler[0], /gists\/g\/commits\?per_page=100&page=2$/);
  assert.equal((await gistCek('t', 'g', f, 'abc')).veri.okuma.p1.dogru, 5);
  assert.match(adresler[1], /gists\/g\/abc$/);
});

test('surumleriSeyrelt: her 15 dakikanın yalnız son kaydını bırakır', () => {
  const s = ['10:29', '10:16', '10:14', '10:01', '09:59'].map((t) => ({ surum: t, tarih: `2026-12-16T${t}:00Z` }));
  assert.deepEqual(surumleriSeyrelt(s).map((x) => x.surum), ['10:29', '10:14', '09:59']);
});

test('eksikleri geri getirme: silineni ekler, sonradan yapılanı ve bugünkü değeri korur', () => {
  const eski = dolu();
  const simdi = kopya(eski);
  simdi.sonGuncelleme = '2026-12-17T10:00:00Z';
  simdi.sureGunlugu = [];
  simdi.okuma = { p1: { dogru: 9 }, p2: { dogru: 1 } };
  const s = guvenliBirlestir(null, simdi, eski);
  assert.equal(s.sureGunlugu.length, 1);
  assert.deepEqual(s.okuma, { p1: { dogru: 9 }, p2: { dogru: 1 } });
});

test('durumOzeti: bütün programlardaki biten görevleri ve kayıtları sayar', () => {
  const d = dolu();
  d.haftalar.h1 = { yapilan: { a: '2026-12-16' } };
  d.haritaIlerleme['b1-c1'] = { haftalar: { h0: { yapilan: { a: '2026-12-16', b: '2026-12-16' } } } };
  const o = Object.fromEntries(durumOzeti(d));
  assert.equal(o['Biten program görevi'], 3);
  assert.equal(o['Yazı'], 1);
  assert.equal(o['Süre kaydı'], 1);
});

test('bulut hataları nedenini ve türünü söyler', async () => {
  const yanit = (status, baslik = {}) => async () => ({ ok: false, status, headers: new Headers(baslik) });
  const tur = (f) => gistCek('t', 'g', f).then(() => null, (e) => e.tur);
  assert.equal(await tur(yanit(401)), 'token');
  assert.equal(await tur(yanit(403)), 'token');
  assert.equal(await tur(yanit(403, { 'x-ratelimit-remaining': '0' })), 'sinir');
  assert.equal(await tur(yanit(429)), 'sinir');
  assert.equal(await tur(yanit(404)), 'kod');
  assert.equal(await tur(yanit(502)), 'sunucu');
  assert.equal(await tur(async () => { throw new TypeError('Failed to fetch'); }), 'ag');
  await assert.rejects(gistCek('t', 'g', yanit(401)), /süresi dolmuş/);
});
