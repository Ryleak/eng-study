// 12 aylık ana programlar: 400 saat, haftada 4 belirli okuma/dinleme oturumu, aralıklı geri dönüş, saat sayacı.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aktifHaritaCoz, birlestirmeSeti } from '../site/js/lib/haritalar.js';
import { haftaBolGirdi, UZUN_METINLER, BBC_6DK, TED_KONUSMALARI, VOA_A2, VOA_B1 } from '../site/js/lib/bolGirdi.js';
import { geriDonusHaftalari, geriDonusListesi } from '../site/js/lib/geriDonus.js';
import { calismaSuresi, programSaati, gorevBecerisi, saatYaz } from '../site/js/lib/sure.js';
import { bosDurum, gocEt, haftaKaydiGaranti } from '../site/js/lib/depo.js';
import { durumBirlestir } from '../site/js/lib/birlestir.js';
import { gorevBaglantilari } from '../site/js/sayfalar/bugun.js';

const VERI = join(fileURLToPath(import.meta.url), '..', '..', 'site', 'veri');
const oku = (ad) => JSON.parse(readFileSync(join(VERI, `${ad}.json`), 'utf8'));
const haritalarVeri = oku('haritalar');
const coz = (id) => aktifHaritaCoz({ basePlan: oku('plan'), baseHaftalarVeri: oku('haftalar'), haritalarVeri, ayar: { yolHaritasiId: id, gramerSifirdan: true } });
const ANA = ['b1-c1-12ay', 'a1-b2-12ay'];
const OTURUM = ['okuma1', 'okuma2', 'dinleme1', 'dinleme2'];

test('ana programlar: görev + kart süresi 48 haftada 400 saat, D kolu %30 altında, her gün en çok 80 dk', () => {
  for (const id of ANA) {
    const { plan, meta } = coz(id);
    const dk = plan.gorevler.reduce((t, g) => t + g.dk, 0);
    assert.equal(((dk + 70) * meta.haftaSayisi) / 60, 400, id);
    assert.equal(programSaati(meta), 400);
    assert.ok(plan.gorevler.filter((g) => g.kol === 'D').reduce((t, g) => t + g.dk, 0) / dk <= 0.3);
    const gunluk = Object.values(plan.gunPlani).flat();
    assert.deepEqual([...gunluk].sort((a, b) => a - b), plan.gorevler.map((g) => g.id));
    for (const [gun, ids] of Object.entries(plan.gunPlani)) {
      const g = ids.map((x) => plan.gorevler.find((y) => y.id === x));
      assert.ok(g.every((x) => String(x.gun) === gun), `${id}: görev günü`);
      assert.ok(g.reduce((t, x) => t + x.dk, 0) <= 80, `${id} gün ${gun}`);
    }
    for (const g of plan.gorevler) assert.ok(Array.isArray(plan.kayitlar[String(g.id)]), `${g.id} kayıt alanı`);
  }
});

test('eski programlar değişmedi: Boost ve A1 girişi 12 görevle sürer', () => {
  for (const id of ['b1-c1', 'a1-b2']) assert.equal(coz(id).plan.gorevler.length, 12, id);
  assert.equal(coz('b1-c1').meta.haftaSayisi, 12);
  assert.equal(coz('a1-b2').meta.haftaSayisi, 24);
});

test('a1-b2-12ay: A1–B2 gramerinin hepsi, farklı yazı ve konuşma konuları, sıralı seviyeler', () => {
  const { haftalarVeri } = coz('a1-b2-12ay');
  const var_ = new Set(haftalarVeri.haftalar.flatMap((h) => h.gramerIds.map((g) => g.id)));
  for (const k of oku('gramer').konular) if (/^[AB]/.test(k.seviye)) assert.ok(var_.has(k.id), k.id);
  for (const alan of ['yazi', 'senaryo', 'kisaBaslik']) assert.equal(new Set(haftalarVeri.haftalar.map((h) => h[alan])).size, 48, alan);
  const sev = haftalarVeri.haftalar.map((h) => h.okumaSeviye);
  assert.deepEqual([...sev].sort(), sev);
  for (const no of [12, 24, 36, 48]) assert.match(haftalarVeri.haftalar[no - 1].olcum.tur, /ölçüm/);
  assert.ok(haftalarVeri.haftalar.every((h) => h.gramerIds.length >= 1 && h.gramerIds.length <= 2));
});

test('bol girdi: her haftanın 4 oturumu belirli, bağlantılı ve program içinde tekrarsız', () => {
  for (const id of ANA) {
    const { meta, haftalarVeri, haftaRehberi, plan } = coz(id);
    const gorulen = new Set();
    const uzun = new Set();
    for (const { no } of haftalarVeri.haftalar) {
      const s = haftaBolGirdi({ harita: meta, haftalarVeri, rehber: haftaRehberi, no });
      assert.equal(s.seviye, haftaRehberi[no].okumaSeviye);
      for (const k of OTURUM) {
        const o = s[k];
        assert.ok(o.ad && o.url && o.not, `${id} H${no} ${k}`);
        assert.match(o.url, o.dis ? /^https:\/\// : /^#okuma\//);
        assert.doesNotMatch(o.ad, /undefined|NaN/);
        if (o.url.includes('-uzun-')) uzun.add(o.url);
        if (o.dis) {
          const anahtar = `${k}|${o.ad}`;
          assert.ok(!gorulen.has(anahtar), `${id} H${no} tekrar: ${anahtar}`);
          gorulen.add(anahtar);
        }
      }
      for (const g of plan.gorevler.filter((x) => x.girdi)) {
        const b = gorevBaglantilari(g, haftalarVeri.haftalar[no - 1], {}, haftaRehberi, meta);
        assert.equal(b[0].url, s[g.girdi].url);
      }
    }
    assert.ok(uzun.size >= 27, `${id}: ${uzun.size} uzun metin`);
  }
});

test('bol girdi: uzun metin listesi okuma.json ile aynı, dış kaynaklar benzersiz', () => {
  const veri = oku('okuma').parcalar.filter((p) => p.uzun);
  const duz = (s) => s.replace(/'/g, '’');
  assert.deepEqual(Object.values(UZUN_METINLER).flat(), veri.map((p) => [p.id, duz(p.baslik)]));
  for (const l of [BBC_6DK, TED_KONUSMALARI, VOA_A2, VOA_B1]) assert.equal(new Set(l.map((x) => x[0])).size, l.length);
});

test('geri dönüş: 2, 6 ve 12 hafta önceki konular; tekrar haftası kayar; eski kayıt gelir', () => {
  const { haftalarVeri, plan } = coz('b1-c1-12ay');
  assert.deepEqual(geriDonusHaftalari(haftalarVeri.haftalar, 2), []);
  assert.deepEqual(geriDonusHaftalari(haftalarVeri.haftalar, 3).map((x) => x.no), [1]);
  assert.deepEqual(geriDonusHaftalari(haftalarVeri.haftalar, 20).map((x) => x.no), [18, 14, 8]);
  assert.deepEqual(geriDonusHaftalari(haftalarVeri.haftalar, 13).map((x) => x.no), [10, 7, 1], '11. hafta dönem tekrarı, 10’a kayar');
  const d = bosDurum();
  d.ayar.yolHaritasiId = 'b1-c1-12ay';
  haftaKaydiGaranti(d, 18).kayit.yaziIlk = 'ilk';
  haftaKaydiGaranti(d, 18).kayit.yaziYeni = 'yeni hali';
  const l = geriDonusListesi({ tur: 'yazma', haftalar: haftalarVeri.haftalar, plan, durum: d, p: 20 });
  assert.equal(l[0].eski, 'yeni hali');
  assert.equal(l[1].eski, '');
});

test('saat sayacı: biten görev, yazılan gerçek süre, kart günü ve ekstra kayıt toplanır', () => {
  const { plan } = coz('b1-c1-12ay');
  const d = bosDurum();
  d.ayar.yolHaritasiId = 'b1-c1-12ay';
  const h = haftaKaydiGaranti(d, 1);
  Object.assign(h.yapilan, { 1: '2026-12-21', 13: '2026-12-24', 15: '2026-12-22' });
  h.kayit.sure13 = '45';
  h.kayit.sure14 = '50'; // görev bitmedi, sayılmaz
  h.gun['2026-12-21'] = { anki: true };
  d.sureGunlugu = [
    { id: 'a', yol: 'b1-c1-12ay', tur: 'dinleme', dk: 20, tarih: '2026-12-21' },
    { id: 'b', yol: 'b1-c1', tur: 'okuma', dk: 99, tarih: '2026-12-21' },
  ];
  assert.deepEqual(calismaSuresi({ plan, durum: d, yolId: 'b1-c1-12ay' }), { okuma: 45, dinleme: 50, diger: 25, ekstra: 20, toplam: 120 });
  assert.equal(saatYaz(75), '1,3');
  assert.equal(gorevBecerisi({ ad: 'Dizi bölümü 1 + özet' }), 'dinleme');
  assert.equal(gorevBecerisi({ ad: 'Hızlı okuma (sesli)' }), 'okuma');
  assert.equal(gorevBecerisi({ ad: 'Yazı görevi' }), 'diger');
});

test('sureGunlugu: göçte korunur, iki cihazın kayıtları birleşir', () => {
  assert.deepEqual(gocEt({ surum: 1 }).sureGunlugu, []);
  const kayit = (id) => ({ id, yol: 'b1-c1', tur: 'okuma', dk: 30, tarih: '2026-12-21', ad: '' });
  assert.deepEqual(gocEt({ surum: 1, sureGunlugu: [kayit('x'), { id: 'y', dk: 0 }, null] }).sureGunlugu, [kayit('x')]);
  const a = { ...bosDurum(), sureGunlugu: [kayit('a')] };
  const b = { ...bosDurum(), sureGunlugu: [kayit('b')] };
  assert.deepEqual(durumBirlestir(bosDurum(), a, b, true).sureGunlugu.map((x) => x.id).sort(), ['a', 'b']);
});

test('cümle birleştirme: 12 set uzun programda yıla yayılır', () => {
  assert.equal(birlestirmeSeti(7, 12), 7);
  assert.equal(birlestirmeSeti(1, 48), 1);
  assert.equal(birlestirmeSeti(48, 48), 12);
  assert.equal(birlestirmeSeti(13, 48), 4);
});

test('sw.js: yalnız bu sitenin eski önbellekleri silinir', async () => {
  const kod = readFileSync(join(VERI, '..', 'sw.js'), 'utf8');
  const surum = /eng-study-v\d+/.exec(kod)[0];
  const dinleyici = {};
  const silinen = [];
  const caches = { keys: async () => ['eng-study-v1', 'baska-uygulama-v1', surum], delete: async (a) => silinen.push(a) };
  const self = { addEventListener: (ad, f) => { dinleyici[ad] = f; }, clients: { claim() {} }, location: {} };
  new Function('self', 'caches', kod)(self, caches);
  let is;
  dinleyici.activate({ waitUntil: (p) => { is = p; } });
  await is;
  assert.deepEqual(silinen, ['eng-study-v1']);
});
