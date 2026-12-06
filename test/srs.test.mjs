// SRS kelime kartı motoru testleri.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  kartOlustur,
  kartDegerlendir,
  bugunKuyrugu,
  son7GunIstatistik,
  clozeCoz,
  clozeHedef,
  geminiCsvCoz,
  MAX_ARALIK,
  SIZINTI_ESIK,
} from '../site/js/lib/srs.js';

test('kartDegerlendir: yeni kart Good ile 1 gün sonraya gider, tekrar Good ile aralık büyür ve 180 günü geçmez', () => {
  let k = kartOlustur({ ifade: 'commute', tr: 'işe gidip gelmek' });
  k = kartDegerlendir(k, 'good', '2026-12-14');
  assert.equal(k.durum, 'tekrar');
  assert.equal(k.aralik, 1);
  assert.equal(k.sonrakiTarih, '2026-12-15');

  k = kartDegerlendir(k, 'good', '2026-12-15');
  assert.equal(k.aralik, 3);
  assert.equal(k.sonrakiTarih, '2026-12-18');

  // Uzun vadede MAX_ARALIK (180) tavanını aşmaz
  k.aralik = 150;
  k = kartDegerlendir(k, 'good', '2026-12-18');
  assert.equal(k.aralik, MAX_ARALIK);
});

test('kartDegerlendir: 6 unutma sonrası sızıntı (leech) işaretlenir', () => {
  let k = kartOlustur({ ifade: 'though', tr: 'gerçi' });
  k = kartDegerlendir(k, 'good', '2026-12-14');
  for (let i = 0; i < SIZINTI_ESIK; i++) {
    k.durum = 'tekrar';
    k = kartDegerlendir(k, 'again', '2026-12-15');
  }
  assert.equal(k.unutma, SIZINTI_ESIK);
  assert.equal(k.sizinti, true);
  assert.equal(k.sonrakiTarih, '2026-12-15');
});

test('bugunKuyrugu: geciken kartları en çok gecikenden başlayarak sıralar ve günlük yeni limiti uygular', () => {
  const k1 = { ...kartOlustur({ ifade: 'a' }), durum: 'tekrar', aralik: 2, sonrakiTarih: '2026-12-10' }; // 4 gün gecikmiş / 2 = 2.0
  const k2 = { ...kartOlustur({ ifade: 'b' }), durum: 'tekrar', aralik: 10, sonrakiTarih: '2026-12-12' }; // 2 gün / 10 = 0.2
  const y1 = kartOlustur({ ifade: 'y1' });
  const y2 = kartOlustur({ ifade: 'y2' });
  const y3 = kartOlustur({ ifade: 'y3' });

  const q = bugunKuyrugu({ gunlukYeni: 2, liste: [k2, k1, y1, y2, y3], gecmis: {} }, '2026-12-14');
  assert.equal(q.vadesiGelenSayi, 2);
  assert.equal(q.yeniSayi, 2);
  assert.deepEqual(q.kuyruk.map((x) => x.ifade), ['a', 'b', 'y1', 'y2']);
});

test('clozeCoz ve clozeHedef: boşluk ve cevabı doğru çıkarır', () => {
  const c = 'I {{c1::wake up}} at 7.';
  assert.equal(clozeCoz(c, false), 'I _____ at 7.');
  assert.equal(clozeCoz(c, true), 'I [wake up] at 7.');
  assert.equal(clozeHedef(c), 'wake up');
});

test('geminiCsvCoz: Prompt 3 noktalı virgüllü çıktısını ayrıştırır', () => {
  const metin = `#separator:Semicolon
#html:true
#notetype:eng-study
as soon as;kalıp;-er -mez;I'll call you {{c1::as soon as}} I arrive.;Varır varmaz seni ararım.;{{c1::As soon as}} it rained, we left.;Yağmur başlar başlamaz çıktık.;;;;`;
  const { kartlar, hatalar } = geminiCsvCoz(metin);
  assert.equal(hatalar.length, 0);
  assert.equal(kartlar.length, 1);
  assert.equal(kartlar[0].ifade, 'as soon as');
  assert.equal(kartlar[0].tur, 'kalıp');
  assert.equal(kartlar[0].cumleler.length, 2);
});

test('son7GunIstatistik: ortalama ve again oranını hesaplar', () => {
  const gecmis = {
    '2026-12-14': { tekrar: 21, again: 3 },
    '2026-12-13': { tekrar: 14, again: 4 },
  };
  const s = son7GunIstatistik(gecmis, '2026-12-14');
  assert.equal(s.toplamTekrar, 35);
  assert.equal(s.ortalama, 5);
  assert.equal(s.againOrani, 20);
});
