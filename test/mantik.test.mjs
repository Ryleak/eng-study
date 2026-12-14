import { gorevBolumu } from '../site/js/lib/md.js';
// A2: takvim, telafi, depo, kapanış raporu ve markdown çevirici testleri.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  konum,
  haftaGunleri,
  planHaftasi,
  siraEngeli,
  bugunOnerisi,
  telafiSec,
  bitmeDurumu,
  tabanYapildi,
  bosGun,
  gunEkle,
} from '../site/js/lib/takvim.js';
import {
  bosDurum,
  gocEt,
  durumYukle,
  durumKaydet,
  haftaDurumuAl,
  haftaKaydiGaranti,
  olcumlerAl,
  olcumKaydet,
  yedekDisaAktar,
  yedekIceAktar,
} from '../site/js/lib/depo.js';
import { aktifHaritaCoz, haritaSecimiGerekliMi, etkinHaritaId } from '../site/js/lib/haritalar.js';
import { ieltsOverallHesapla, hamPuandanBand, smirnovaAnaliz, goNoGoKontrol, siteRehberiBul } from '../site/js/lib/ieltsAnaliz.js';
import { ieltsOrnekKartlar } from '../site/js/lib/srs.js';
import { kapanisRaporuUret } from '../site/js/lib/rapor.js';
import { mdToHtml, kacir } from '../site/js/lib/md.js';
import { hangisiYeni, bulutAyarKaydet, bulutAyarYukle, bulutAyarSil, gistGonder, gistCek, BOYUT_SINIR_BAYT } from '../site/js/lib/bulut.js';
import { haftaDiziBilgisi, aktifDiziBul } from '../site/js/lib/dizi.js';
import { dictoglossKarsilastir } from '../site/js/sayfalar/okuma.js';
import {
  wpmHesapla,
  konusmaEslestir,
  enIyiKonusmaEslesmesi,
  dolguKelimeAnaliz,
  turkceAktarimTara,
  hedefKalipTara,
  konusmaOzetAnaliz,
  tekrarZamaniGeldiMi,
  vurguIsaretleHtml,
} from '../site/js/lib/konusmaAnaliz.js';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const plan = JSON.parse(readFileSync(join(KOK, 'site/veri/plan.json'), 'utf8'));
const haftalarVeri = JSON.parse(readFileSync(join(KOK, 'site/veri/haftalar.json'), 'utf8'));
const taramaVeri = JSON.parse(readFileSync(join(KOK, 'site/veri/tarama.json'), 'utf8'));

// ---- Takvim ve kayma ----
test('konum: başlangıçtan önce, Hafta 0 ve Hafta 1 Pazartesi/Pazar sınırı', () => {
  const bas = plan.pilot.hafta0Pazartesi; // 2026-12-14 (Pzt)
  const once = konum(plan, gunEkle(bas, -2));
  assert.equal(once.durum, 'once');
  assert.equal(once.kalanGun, 2);

  const h0Pzt = konum(plan, bas);
  assert.equal(h0Pzt.durum, 'aktif');
  assert.equal(h0Pzt.takvimHaftasi, 0);
  assert.equal(h0Pzt.planHaftasi, 0);
  assert.equal(h0Pzt.gun, 1);

  const h0Paz = konum(plan, gunEkle(bas, 6));
  assert.equal(h0Paz.takvimHaftasi, 0);
  assert.equal(h0Paz.gun, 0);

  const h1Pzt = konum(plan, gunEkle(bas, 7));
  assert.equal(h1Pzt.takvimHaftasi, 1);
  assert.equal(h1Pzt.planHaftasi, 1);
  assert.equal(h1Pzt.gun, 1);
});

test('konum: yılbaşı sınırını doğru geçer (2026-12-28 -> 2027-01-03)', () => {
  const gunler = haftaGunleri(plan, 2);
  assert.equal(gunler[0], '2026-12-28');
  assert.equal(gunler[6], '2027-01-03');
  assert.equal(konum(plan, '2027-01-01').planHaftasi, 2);
});

test('kayma: 3. takvim haftası kayarsa 3. hafta 2. plan haftasını tekrar eder', () => {
  const kaymali = structuredClone(plan);
  kaymali.pilot.kaymalar = [{ takvimHaftasi: 3, neden: 'kötü hafta' }];
  assert.equal(planHaftasi(kaymali, 0), 0);
  assert.equal(planHaftasi(kaymali, 2), 2);
  assert.equal(planHaftasi(kaymali, 3), 2);
  assert.equal(planHaftasi(kaymali, 4), 3);
  assert.equal(konum(kaymali, gunEkle(plan.pilot.hafta0Pazartesi, 13 * 7)).planHaftasi, 12);
  assert.equal(konum(kaymali, gunEkle(plan.pilot.hafta0Pazartesi, 14 * 7)).durum, 'bitti');
});

test('ayar.hafta0Pazartesi yerel başlangıç tarihini ezer', () => {
  const k = konum(plan, '2027-01-04', { hafta0Pazartesi: '2027-01-04' });
  assert.equal(k.takvimHaftasi, 0);
  assert.equal(k.planHaftasi, 0);
});

// ---- Sıra kuralları ve telafi ----
test('siraEngeli: 8, 7’den en az 1 gün sonra; 9, 2’den en az 1 gün sonra', () => {
  const g1 = '2026-12-21';
  const g2 = '2026-12-22';
  // Görev 2 bugün yapıldıysa görev 9 bugün engelli, yarın açık
  assert.ok(siraEngeli(plan, 1, 9, g1, { 2: g1 }));
  assert.equal(siraEngeli(plan, 1, 9, g2, { 2: g1 }), null);
  // Görev 7 hiç yapılmadıysa görev 8 engelli
  assert.ok(siraEngeli(plan, 1, 8, g2, {}));
  assert.equal(siraEngeli(plan, 1, 8, g2, { 7: g1 }), null);
});

test('bugunOnerisi: 1 gün geride (Pzt kaçtı -> Salı önce 1-2-12, sonra 3-4-10)', () => {
  const gunler = haftaGunleri(plan, 1); // Pzt..Paz
  const oneri = bugunOnerisi({
    plan,
    p: 1,
    gunler,
    tarih: gunler[1], // Salı
    yapilan: {},
    gunKayit: { [gunler[0]]: { anki: true, temas: true } },
  });
  assert.equal(oneri.askida, false);
  assert.deepEqual(oneri.liste.map((x) => x.id), [1, 2, 12, 3, 4, 10]);
  assert.deepEqual(oneri.cumartesiye, []);
});

test('bugunOnerisi: 2 gün geride (Pzt ve Sal kaçtı, taban yapıldı -> Çar: en eski gün Pzt birleşir, Salı Cmt’ye; görev 9 engelli olduğu için Cmt’ye)', () => {
  const gunler = haftaGunleri(plan, 1);
  const oneri = bugunOnerisi({
    plan,
    p: 1,
    gunler,
    tarih: gunler[2], // Çarşamba
    yapilan: {},
    gunKayit: {
      [gunler[0]]: { anki: true, temas: true },
      [gunler[1]]: { anki: true, temas: true },
    },
  });
  assert.equal(oneri.askida, false);
  // Pzt (1,2,12) + Çar (5); 9 (2'den 1 gün sonra şartı) Cmt'ye gider; Salı (3,4,10) da Cmt'ye gider
  assert.deepEqual(oneri.liste.map((x) => x.id), [1, 2, 12, 5]);
  assert.ok(oneri.cumartesiye.includes(9));
  assert.ok(oneri.cumartesiye.includes(3));
});

test('bugunOnerisi: taban 2 gün üst üste boşsa 3. gün birleştirme askıya alınır (06 §4)', () => {
  const gunler = haftaGunleri(plan, 1);
  const oneri = bugunOnerisi({
    plan,
    p: 1,
    gunler,
    tarih: gunler[2], // Çarşamba; Pzt ve Salı hiç dokunuş yok
    yapilan: {},
    gunKayit: {},
  });
  assert.equal(oneri.askida, true);
  assert.deepEqual(oneri.liste.map((x) => x.id), [5]); // 9 engelli (2 yapılmadı), yalnız 5
  assert.ok(oneri.cumartesiye.includes(1));
  assert.ok(oneri.cumartesiye.includes(3));
});

test('telafiSec: Pazar telafisi ≤ 60 dk ve Ç → G → A öncelikli, kalan affedilir', () => {
  // 3 (Ç, 30dk), 7 (Ç, 35dk), 5 (G, 35dk), 10 (A, 10dk), 12 (A, 10dk)
  const { telafi, affedilen } = telafiSec(plan, 1, [12, 5, 7, 3, 10]);
  // 3 (30dk) alınır, 7 (35dk) 65 > 60 sığmaz, 5 (35dk) sığmaz, 10 (10dk) -> 40, 12 (10dk) -> 50
  assert.deepEqual(telafi, [3, 10, 12]);
  assert.deepEqual(affedilen, [7, 5]);
});

test('bitmeDurumu: 6/12 ilerler, 5/12 kayar (06 §6)', () => {
  assert.equal(bitmeDurumu(plan, 1, { 1: 'd', 2: 'd', 3: 'd', 4: 'd', 5: 'd', 6: 'd' }).karar, 'ilerler');
  assert.equal(bitmeDurumu(plan, 1, { 1: 'd', 2: 'd', 3: 'd', 4: 'd', 5: 'd' }).karar, 'kayar');
});

test('tabanYapildi ve bosGun kuralları', () => {
  assert.equal(tabanYapildi({ anki: true, temas: false }, true, true), true); // görev temas sayılır
  assert.equal(tabanYapildi({ anki: false, temas: true }, false, true), false); // Anki eksik
  assert.equal(tabanYapildi({ anki: false, temas: true }, false, false), true); // Hafta 0'da Anki yok
  assert.equal(bosGun({}, false), true);
  assert.equal(bosGun({ anki: true }, false), false);
});

// ---- Depo ve yedek ----
test('depo: kaydet, yükle, yedek dışa/içe aktarım birebir korunur', () => {
  const bellek = new Map();
  const sahteStorage = {
    getItem: (k) => bellek.get(k) ?? null,
    setItem: (k, v) => bellek.set(k, v),
  };
  const d = bosDurum();
  d.ayar.tema = 'koyu';
  d.haftalar.h1 = {
    yapilan: { 1: '2026-12-21' },
    gun: { '2026-12-21': { anki: true, temas: true } },
    kayit: { yaziIlk: 'Hello world.' },
    kapanis: { ankiOrt: '42' },
    cando: { CD1: 3 },
  };
  d.tarama.bilmediklerim[12] = true;
  d.yazma.taslaklar['h01-rutin'] = { ilkTur: 'I wake up at 7.', ikinciTur: 'I usually wake up at 7.', tarih: '2026-12-21' };
  d.yazma.serbest.push({ id: 's-1', tarih: '2026-12-21', konu: 'Test', metin: 'Hello world', kelime: 2, sureSn: 60 });
  d.konular.gecmis.push({ id: 'k-1', konuId: 'k01-sabah-rutini', baslik: 'Sunday', seviye: 'A2', mod: 'konus', kelime: 40, not: 'Nice', tarih: '2026-12-21' });
  d.gunluk.restoran = { tamam: true, dogru: 3, toplam: 3, tarih: '2026-12-21' };
  d.phrasal.ogrenilen['pv-figure-out'] = true;
  d.phrasal.quizSayi = 2;
  d.phrasal.enIyiSkor = 90;
  d.is.senaryolar['toplanti-yonetimi'] = { tamam: true, dogru: 2, toplam: 2, tarih: '2026-12-21' };
  d.is.ogrenilen['biz-on-same-page'] = true;
  d.konusma.shadowing['sh-a2-sabah-kahvesi'] = { tamam: true, enIyiSkor: 92, tarih: '2026-12-21' };
  d.konusma.refleks.soruSayi = 3;
  d.konusma.refleks.ceviriDogru = 4;
  d.konusma.refleks.ceviriToplam = 5;
  d.konusma.telaffuz['tel-th-s'] = { kulakDogru: 4, kulakToplam: 5, enIyiSkor: 88, tarih: '2026-12-21' };
  d.konusma.akicilik.push({ id: 'f432-1', tarih: '2026-12-21', konu: 'Test', seviye: 'B1', turlar: [{ tur: 1, kelime: 200, wpm: 50 }], sonWpm: 95, dolguSayi: 2 });
  d.konusma.analizler.push({ id: 'an-1', tarih: '2026-12-21', baslik: 'Otel', seviye: 'B1', metin: 'Hello', kelime: 1, wpm: 60, duzeltmeler: '', tekrarYapildi: false, tekrarTarih: null });
  d.yazma.birlestirme['cb-h01-1'] = 'I drink coffee, but I do not add sugar.';
  d.diziler.aktifDiziId = 'friends';
  d.diziler.ozelDiziler.push({ id: 'ozel-1', ad: 'Suits', seviye: 'B2', aksan: 'ABD', sureDk: 42, platform: 'Netflix', url: '', aciklama: 'İş İngilizcesi' });
  d.diziler.haftalikSecim['1'] = { diziAd: 'Friends', gorev5: 'S01E03', gorev11: 'S01E04', izlendi5: true, izlendi11: false };
  d.diziler.izlenenler.push({ id: 'iz-1', diziAd: 'Suits', bolum: 'S01E01', not: 'Great pilot', tarih: '2026-12-21' });

  assert.equal(durumKaydet(d, sahteStorage), true);
  const yuklenen = durumYukle(sahteStorage);
  assert.deepEqual(yuklenen, d);

  const yedek = yedekDisaAktar(d, '2026-12-27T18:00:00Z');
  const geri = yedekIceAktar(yedek);
  assert.deepEqual(geri, d);
});

test('depo: bozuk yedek hata fırlatır, bozuk nesne güvenli göç eder', () => {
  assert.throws(() => yedekIceAktar('not json'));
  assert.throws(() => yedekIceAktar('{"foo":1}'));
  assert.deepEqual(gocEt(null), bosDurum());
});

// ---- Kapanış raporu ----
test('kapanisRaporuUret: hafta 1 raporu görev, form, kayıt ve can-do içerir', () => {
  const d = bosDurum();
  d.haftalar.h1 = {
    yapilan: { 1: '2026-12-21', 2: '2026-12-21', 3: '2026-12-22', 4: '2026-12-22', 5: '2026-12-23', 6: '2026-12-25' },
    gun: { '2026-12-21': { anki: true, temas: true } },
    kayit: { yaziIlk: 'I wake up at 7.', dortUcIki: '145' },
    kapanis: { zorlandigim: 'do-support', engel: 'yok', ankiOrt: '35' },
    cando: { CD1: 2, CD2: 2, CD3: 3, CD4: 2 },
  };
  d.konusma.shadowing['sh-a2-sabah-kahvesi'] = { tamam: true, enIyiSkor: 94, tarih: '2026-12-22' };
  d.konusma.akicilik.push({ id: 'f1', tarih: '2026-12-25', konu: 'Dizi özeti', seviye: 'B1', turlar: [], sonWpm: 104 });
  d.hataDefteri.push({ id: 'hd1', kod: 'EDAT', yanlis: 'depends to', dogru: 'depends on', kaynak: 'konusma', tarih: '2026-12-23' });
  const metin = kapanisRaporuUret({
    plan,
    haftalarVeri,
    taramaVeri,
    durum: d,
    takvimHaftasi: 1,
    planHaftasi: 1,
  });
  assert.match(metin, /Hafta 01/);
  assert.match(metin, /Biten görev: 6\/12 \(iskelet kararı: ilerler\)/);
  assert.match(metin, /I wake up at 7\./);
  assert.match(metin, /CD1=2 · CD2=2 · CD3=3 · CD4=2/);
  assert.match(metin, /145/);
  assert.match(metin, /Shadowing Lab: 1 sahne/);
  assert.match(metin, /104 k\/dk/);
  assert.match(metin, /Kişisel Hata Defteri \(İ10\)/);
});

test('kapanisRaporuUret: hafta 0 raporu NGSL H listesini ekler', () => {
  const d = bosDurum();
  d.tarama.bilmediklerim = { 42: true, 88: true };
  d.tarama.tamamlananBloklar = { 'Blok 1 (1–100)': true };
  const metin = kapanisRaporuUret({
    plan,
    haftalarVeri,
    taramaVeri,
    durum: d,
    takvimHaftasi: 0,
    planHaftasi: 0,
  });
  assert.match(metin, /NGSL kelime taraması/);
  assert.match(metin, /H\(2\) = 42, 88/);
});

// ---- Markdown çevirici ----
test('mdToHtml: XSS kaçar, başlık/tablo/liste/kod bloğu çevrilir', () => {
  assert.equal(kacir('<script>x</script>'), '&lt;script&gt;x&lt;/script&gt;');
  const html = mdToHtml('# Başlık\n\nMetin **kalın** ve [link](https://example.com) ve [kötü](javascript:alert(1))\n\n```\nkod()\n```\n\n| A | B |\n|---|---|\n| 1 | 2 |');
  assert.match(html, /<h1>Başlık<\/h1>/);
  assert.match(html, /<strong>kalın<\/strong>/);
  assert.match(html, /href="https:\/\/example\.com"/);
  assert.match(html, /href="#"/); // javascript: engellendi
  assert.match(html, /data-kopyala/);
  assert.match(html, /<table>/);
});

// ---- Bulut senkronizasyonu (GitHub Gist) ----
test('bulut: hangisiYeni zaman damgalarını doğru karşılaştırır', () => {
  assert.equal(hangisiYeni(null, '2026-12-06T10:00:00Z'), 'bulut');
  assert.equal(hangisiYeni('2026-12-06T10:00:00Z', null), 'yerel');
  assert.equal(hangisiYeni('2026-12-06T10:00:00Z', '2026-12-06T11:00:00Z'), 'bulut');
  assert.equal(hangisiYeni('2026-12-06T12:00:00Z', '2026-12-06T11:00:00Z'), 'yerel');
  assert.equal(hangisiYeni('2026-12-06T11:00:00Z', '2026-12-06T11:00:00Z'), 'ayni');
});

test('bulut: ayarlar ayrı anahtarda saklanır ve JSON yedeğine girmez', () => {
  const bellek = new Map();
  const s = {
    getItem: (k) => bellek.get(k) ?? null,
    setItem: (k, v) => bellek.set(k, v),
    removeItem: (k) => bellek.delete(k),
  };
  bulutAyarKaydet({ token: 'ghp_test', gistId: 'abc123' }, s);
  assert.deepEqual(bulutAyarYukle(s), { token: 'ghp_test', gistId: 'abc123' });
  const yedek = yedekDisaAktar(bosDurum());
  assert.ok(!yedek.includes('ghp_test'));
  bulutAyarSil(s);
  assert.deepEqual(bulutAyarYukle(s), { token: '', gistId: '' });
});

test('bulut (GitHub Gist): tüm modüller (konusma, hataDefteri, haritaIlerleme, kartlar, yazma, is, gunluk vb.) eksiksiz Gist üzerinden eşitlenir', async () => {
  let gistDosyaIcerik = '';
  const sahteFetch = async (url, opt = {}) => {
    if (opt.method === 'PATCH') {
      const body = JSON.parse(opt.body);
      gistDosyaIcerik = body.files['eng-study-sync.json'].content;
      return { ok: true, status: 200, json: async () => ({ id: 'g1' }) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        updated_at: '2026-12-21T15:00:00Z',
        files: { 'eng-study-sync.json': { content: gistDosyaIcerik } },
      }),
    };
  };

  const d = bosDurum();
  d.sonGuncelleme = '2026-12-21T15:00:00Z';
  d.ayar.yolHaritasiId = 'b1-c1';
  d.konusma.shadowing['sh-a2-sabah-kahvesi'] = { tamam: true, enIyiSkor: 95, tarih: '2026-12-21' };
  d.konusma.akicilik.push({ id: 'f1', tarih: '2026-12-21', konu: 'Test', seviye: 'B1', turlar: [], sonWpm: 108, dolguSayi: 1 });
  d.hataDefteri.push({ id: 'hd-1', kod: 'EDAT', yanlis: 'depends to', dogru: 'depends on', kaynak: 'konusma', tarih: '2026-12-21' });
  d.ielts.buddy = true;
  d.ielts.sinavKontrol.c1 = true;
  d.ielts.denemeler.push({ id: 'dn-1', tarih: '2026-12-21', tur: 'H6', l: 7.5, r: 8.0, w: 6.5, s: 6.5, overall: 7.0, not: 'ok' });
  d.ielts.taslaklar.push({ id: 'iw-1', tarih: '2026-12-21', tur: 'task2', baslik: 'Test', metin: 'Sample', kelime: 1 });

  await gistGonder('tok', 'g1', d, sahteFetch);
  const cekilen = await gistCek('tok', 'g1', sahteFetch);
  assert.deepEqual(cekilen.veri, d);
});

test('bulut: 1 MB üstünde kırpılan Gist dosyası raw_url üzerinden tam okunur', async () => {
  const d = bosDurum();
  d.sonGuncelleme = '2026-12-09T10:00:00Z';
  d.hataDefteri.push({ id: 'hd-x', kod: 'EDAT', yanlis: 'x'.repeat(2000), dogru: 'y', kaynak: 'yazma', tarih: '2026-12-09' });
  const tam = JSON.stringify(d);
  const istekler = [];
  const sahteFetch = async (url, opt = {}) => {
    istekler.push({ url, opt });
    if (url === 'https://gist.example/raw/eng-study-sync.json') {
      return { ok: true, status: 200, text: async () => tam };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        updated_at: '2026-12-09T10:00:00Z',
        files: {
          'eng-study-sync.json': {
            truncated: true,
            content: tam.slice(0, 500),
            raw_url: 'https://gist.example/raw/eng-study-sync.json',
          },
        },
      }),
    };
  };
  const cekilen = await gistCek('tok', 'g1', sahteFetch);
  assert.deepEqual(cekilen.veri, d);
  assert.equal(cekilen.bayt, Buffer.byteLength(tam));
  assert.equal(istekler.length, 2);
  // Ham adrese token gitmez
  assert.equal(istekler[1].opt.headers, undefined);
});

test('bulut: bozuk Gist JSON anlaşılır hata verir, sınır üstü veri hiç gönderilmez', async () => {
  const bozuk = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ files: { 'eng-study-sync.json': { content: '{"sonGuncelleme":' } } }),
  });
  await assert.rejects(() => gistCek('tok', 'g1', bozuk), /JSON bozuk/);

  let cagrildi = false;
  const sayac = async () => {
    cagrildi = true;
    return { ok: true, status: 200 };
  };
  const d = bosDurum();
  d.hataDefteri.push({ id: 'buyuk', yanlis: 'a'.repeat(BOYUT_SINIR_BAYT + 1) });
  await assert.rejects(() => gistGonder('tok', 'g1', d, sayac), /10 MB/);
  assert.equal(cagrildi, false);

  const kucuk = await gistGonder('tok', 'g1', bosDurum(), sayac);
  assert.ok(kucuk.bayt > 0);
});

// ---- Dictogloss (Dinle-Yaz) & Dizi Seçimi ----
test('dictoglossKarsilastir: kaçırılan küçük kelimeleri ve doğruluğu hesaplar', () => {
  const res = dictoglossKarsilastir('She went to the station in the morning.', 'She went station morning');
  assert.equal(res.eslesen, 4);
  assert.equal(res.toplam, 8);
  assert.equal(res.yuzde, 50);
  assert.ok(res.kacirilanKucukler.includes('to'));
  assert.ok(res.kacirilanKucukler.includes('the'));
  assert.ok(res.kacirilanKucukler.includes('in'));
});

test('dizi: aktif dizi seçimi ve haftalık özel bölüm ataması doğru çalışır', () => {
  const d = bosDurum();
  const h1 = haftalarVeri.haftalar[0];
  assert.equal(aktifDiziBul(d).ad, 'The Good Place');
  assert.equal(haftaDiziBilgisi(d, h1).diziAd, 'The Good Place');

  d.diziler.aktifDiziId = 'friends';
  assert.equal(haftaDiziBilgisi(d, h1).diziAd, 'Friends');

  d.diziler.haftalikSecim['1'] = { diziAd: 'Ted Lasso', gorev5: 'S02E01', gorev11: 'S02E02', izlendi5: true, izlendi11: false };
  const oz = haftaDiziBilgisi(d, h1);
  assert.equal(oz.diziAd, 'Ted Lasso');
  assert.equal(oz.gorev5, 'S02E01');
  assert.equal(oz.izlendi5, true);
});

// ---- Çoklu Yol Haritası Çözücü & İzole Depolama ----
test('haritalar: aktifHaritaCoz b1-c1 (sıfırdan gramer vs seviye), ilkokul-6ay ve a2-b1 doğru çözümler', () => {
  const haritalarVeri = JSON.parse(readFileSync(join(KOK, 'site/veri/haritalar.json'), 'utf8'));

  // 1. B1 -> C1 Sıfırdan Gramer AÇIK
  const b1Sifir = aktifHaritaCoz({
    basePlan: plan,
    baseHaftalarVeri: haftalarVeri,
    haritalarVeri,
    ayar: { yolHaritasiId: 'b1-c1', gramerSifirdan: true },
  });
  assert.equal(b1Sifir.plan.pilot.sonHafta, 12);
  assert.equal(b1Sifir.gramerSifirdanAktif, true);
  assert.equal(b1Sifir.haftaRehberi[1].gramerIds.length, 7);
  assert.equal(b1Sifir.haftaRehberi[1].gramerIds[0].id, 'to-be-zamirler');

  // 2. B1 -> C1 Sıfırdan Gramer KAPALI (seviyemden başlat)
  const b1Seviye = aktifHaritaCoz({
    basePlan: plan,
    baseHaftalarVeri: haftalarVeri,
    haritalarVeri,
    ayar: { yolHaritasiId: 'b1-c1', gramerSifirdan: false },
  });
  assert.equal(b1Seviye.gramerSifirdanAktif, false);
  assert.equal(b1Seviye.haftaRehberi[1].gramerIds[0].id, 'present-perfect-continuous');

  // 3. İlkokul 6 Ay (24 hafta, 6 oyunlu görev)
  const ilkokul = aktifHaritaCoz({
    basePlan: plan,
    baseHaftalarVeri: haftalarVeri,
    haritalarVeri,
    ayar: { yolHaritasiId: 'ilkokul-6ay', gramerSifirdan: true },
  });
  assert.equal(ilkokul.plan.pilot.sonHafta, 24);
  assert.equal(ilkokul.plan.gorevler.length, 6);
  assert.equal(ilkokul.haftalarVeri.haftalar.length, 24);

  // 4. Klasik pilot (a2-b1) mevcut planı bozmadan kullanır
  const klasik = aktifHaritaCoz({
    basePlan: plan,
    baseHaftalarVeri: haftalarVeri,
    haritalarVeri,
    ayar: { yolHaritasiId: 'a2-b1' },
  });
  assert.equal(klasik.plan, plan);
  assert.equal(klasik.haftalarVeri, haftalarVeri);
});

test('haritalar: her yol haritasının ilerlemesi ve ölçümleri izole saklanır, yedekte korunur', () => {
  const d = bosDurum();
  assert.equal(haritaSecimiGerekliMi(d), true);
  assert.equal(etkinHaritaId(d), 'b1-c1');

  d.ayar.yolHaritasiId = 'b1-c1';
  d.ayar.gramerSifirdan = true;
  assert.equal(haritaSecimiGerekliMi(d), false);

  haftaKaydiGaranti(d, 1, 'b1-c1').yapilan[1] = '2026-12-21';
  olcumKaydet(d, 'efset_h0', '52 (B2)', 'b1-c1');

  // Başka haritaya geçince önceki haritanın ilerlemesi silinmez ve karışmaz
  d.ayar.yolHaritasiId = 'ilkokul-6ay';
  assert.deepEqual(haftaDurumuAl(d, 1).yapilan, {});
  assert.deepEqual(olcumlerAl(d), {});
  haftaKaydiGaranti(d, 1, 'ilkokul-6ay').yapilan[1] = '2026-12-22';

  // Geri b1-c1'e dönünce kayıtlar yerli yerinde
  d.ayar.yolHaritasiId = 'b1-c1';
  assert.equal(haftaDurumuAl(d, 1).yapilan[1], '2026-12-21');
  assert.equal(olcumlerAl(d).efset_h0, '52 (B2)');

  // JSON yedekleme/geri yükleme birebir korur
  const geri = yedekIceAktar(yedekDisaAktar(d, '2026-12-27T18:00:00Z'));
  assert.deepEqual(geri, d);
});

// ---- Konuşma Stüdyosu Analiz Motoru ----
test('konusmaAnaliz: LCS eşleştirme sayıları (3,000↔three thousand), kısaltmaları ve yanlış/eksik kelime açıklamasını doğru verir', () => {
  assert.equal(wpmHesapla(180, 120), 90);
  const esl = konusmaEslestir("I'm going to leave early.", 'I am gonna leave early');
  assert.equal(esl.yuzde, 100);
  assert.equal(esl.gecti, true);

  // Kullanıcının yakaladığı gerçek hata: Chrome STT "three thousand" yerine "3,000" yazar!
  const sayiEsl = konusmaEslestir(
    'I think three thousand people walked along this path.',
    'I think 3,000 people walked along this path'
  );
  assert.equal(sayiEsl.yuzde, 100);
  assert.equal(sayiEsl.eslesen, 9);
  assert.deepEqual(sayiEsl.yanlislar, []);
  assert.deepEqual(sayiEsl.eksikKelimeler, []);

  // Yüzde, saat ve tireli sayı normalizasyonu
  assert.equal(konusmaEslestir('Retention climbs by twelve percent in forty-eight hours.', 'Retention climbs by 12% in 48 hours').yuzde, 100);
  assert.equal(konusmaEslestir("We are ready by three o'clock.", 'We are ready by 3:00').yuzde, 100);

  // "think" yerine "sink" + cümle sonu kesilmesi -> açık yanlış & eksik tanısı
  const tani = konusmaEslestir(
    'I think three thousand people walked along this path.',
    'I sink 3,000 people walked along'
  );
  assert.equal(tani.yanlislar.length, 1);
  assert.equal(tani.yanlislar[0].hedef, 'think');
  assert.equal(tani.yanlislar[0].algilanan, 'sink');
  assert.match(tani.yanlislar[0].ipucu, /th/);
  assert.deepEqual(tani.eksikKelimeler, ['this', 'path']);

  const enIyi = enIyiKonusmaEslesmesi(
    ['Could we put off the meeting until tomorrow?', 'Can we postpone the meeting until tomorrow?'],
    'Can we postpone the meeting until tomorrow'
  );
  assert.equal(enIyi.yuzde, 100);
});

test('konusmaAnaliz: dolgu kelime, Türkçe aktarım hataları, hedef kalıp, Görev 8 ve güvenli vurgu HTML', () => {
  const metin = 'Actually, um, I am agree with you because it depends to the weather, so I will make a photo and share informations.';
  const dolgu = dolguKelimeAnaliz(metin);
  assert.equal(dolgu.toplamDolgu, 2);
  const aktarim = turkceAktarimTara(metin);
  const kodlar = aktarim.map((x) => x.kod);
  assert.ok(kodlar.includes('ZAMAN'));
  assert.ok(kodlar.includes('EDAT'));
  assert.ok(kodlar.includes('KELIME'));
  assert.ok(kodlar.includes('COGUL'));
  assert.ok(kodlar.includes('BAG'));

  const kaliplar = hedefKalipTara('On the one hand it works, however it takes time.', ['on the one hand', 'however', 'in the end']);
  assert.deepEqual(kaliplar.map((x) => x.kullanildi), [true, true, false]);

  const ozet = konusmaOzetAnaliz(metin, 60, ['actually']);
  assert.ok(ozet.kelimeler > 15 && ozet.wpm === ozet.kelimeler);
  assert.equal(tekrarZamaniGeldiMi('2026-12-06', '2026-12-07'), true);
  assert.equal(tekrarZamaniGeldiMi('2026-12-07', '2026-12-07'), false);

  const html = vurguIsaretleHtml('We *worked* <script> / hard.', kacir);
  assert.match(html, /<strong class="kn-vurgu">worked<\/strong>/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /kn-durak/);
});

test('paket: görev bölümü yalnız kendi başlığının altını alır', () => {
  const md = '# Paket\n\n### Görev 1 · Gramer\nbir\n\n#### Sorular\niki\n\n### Görev 12 · Diğer\nüç\n\n## Pazar\ndört';
  assert.equal(gorevBolumu(md, 1), 'bir\n\n#### Sorular\niki');
  assert.equal(gorevBolumu(md, 12), 'üç');
  assert.equal(gorevBolumu(md, 2), '');
  assert.equal(gorevBolumu(null, 1), '');
});

// ---- IELTS Academic Analiz & İzole Yol Haritası ----
test('ieltsAnaliz: resmî yuvarlama, ham puan dönüşümü, Smirnova tarayıcı ve Go/No-Go', () => {
  assert.equal(ieltsOverallHesapla(8.5, 8.5, 7.0, 7.0), 8.0); // 7.75 -> 8.0
  assert.equal(ieltsOverallHesapla(8.0, 8.5, 7.0, 7.0), 7.5); // 7.625 -> 7.5
  assert.equal(ieltsOverallHesapla(7.5, 7.5, 7.0, 7.0), 7.5); // 7.25 -> 7.5
  assert.equal(ieltsOverallHesapla(7.5, 7.0, 7.0, 7.0), 7.0); // 7.125 -> 7.0

  assert.equal(hamPuandanBand(37, 'listening'), 8.5);
  assert.equal(hamPuandanBand(35, 'reading'), 8.0);
  assert.equal(hamPuandanBand(30, 'reading'), 7.0);

  const zayif = smirnovaAnaliz('It is possible to say this is why it may possibly be true. It is important to note I suggest to study more.', 'task2');
  const uKodlar = zayif.uyarilar.map((u) => u.kod);
  assert.ok(uKodlar.includes('SMIRNOVA-POSSIBLE'));
  assert.ok(uKodlar.includes('SMIRNOVA-TUTUM'));
  assert.ok(uKodlar.includes('SMIRNOVA-WHY'));
  assert.ok(uKodlar.includes('SMIRNOVA-HEDGE'));
  assert.ok(uKodlar.includes('L1-KALIP'));

  const guclu = smirnovaAnaliz(
    'Although expanding urban rail may initially seem costly, evidence suggests that it might reduce congestion rather than increase pollution. When facing rapid population growth, cities would benefit from sustained transit investment, whereas car-centric policies rarely resolve bottlenecks.',
    'task2'
  );
  assert.ok(guclu.tekliHedgeSay >= 3);
  assert.ok(guclu.odunlemeSay >= 2);
  assert.ok(guclu.ortacSay >= 1);

  // Kademeli kapı: hedef = Overall ≥ 7.0 ve her beceri ≥ 6.5; dizide ardışık 2 deneme gerekir.
  assert.equal(goNoGoKontrol([{ l: 7.5, r: 8.0, w: 6.5, s: 6.5 }]).hazir, false);
  assert.equal(goNoGoKontrol([{ l: 7.5, r: 8.0, w: 6.5, s: 6.5 }, { l: 7.5, r: 7.5, w: 6.5, s: 6.5 }]).hazir, true);
  assert.equal(goNoGoKontrol([{ l: 7.5, r: 8.0, w: 6.5, s: 6.5 }, { l: 8.0, r: 8.5, w: 6.0, s: 6.5 }]).hazir, false);
  assert.equal(goNoGoKontrol({ l: 8.5, r: 8.5, w: 7.0, s: 7.0 }).kademe, 'zirve');
  assert.equal(goNoGoKontrol({ l: 7.5, r: 8.0, w: 6.5, s: 6.5 }).kademe, 'hedef');
  assert.equal(goNoGoKontrol({ l: 7.0, r: 7.0, w: 6.0, s: 6.0 }).kademe, 'taban');
  assert.equal(goNoGoKontrol({ l: 7.0, r: 7.0, w: 6.0, s: 6.0 }).hazir, false);
  assert.equal(goNoGoKontrol({ l: 8.5, r: 8.5, w: 5.5, s: 7.0 }).kademe, null);

  const ieltsVeri = JSON.parse(readFileSync(join(KOK, 'site/veri/ielts.json'), 'utf8'));
  assert.equal(siteRehberiBul('https://engnovate.com/', ieltsVeri.siteRehberleri)?.id, 'engnovate');
  assert.equal(siteRehberiBul('https://mini-ielts.com/reading', ieltsVeri.siteRehberleri)?.id, 'mini-ielts');
  assert.equal(ieltsOrnekKartlar().length, 12);
});

test('haritalar: ielts-academic 35 hafta, 14 görev ve ozelMod=ielts olarak çözümlenir', () => {
  const haritalarVeri = JSON.parse(readFileSync(join(KOK, 'site/veri/haritalar.json'), 'utf8'));
  const res = aktifHaritaCoz({
    basePlan: plan,
    baseHaftalarVeri: haftalarVeri,
    haritalarVeri,
    ayar: { yolHaritasiId: 'ielts-academic' },
  });
  assert.equal(res.meta.ozelMod, 'ielts');
  assert.equal(res.plan.pilot.sonHafta, 35);
  assert.equal(res.plan.gorevler.length, 14);
  assert.equal(res.haftalarVeri.haftalar.length, 35);
  assert.ok(res.haftaRehberi[1].gramerIds.some((g) => g.id === 'articles'), 'H1 gramer rehberi');
});
