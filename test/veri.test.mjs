// A1: veri modeli testleri. Site verisi metot dosyalarıyla tutarlı mı?
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bolum, tablolar, nesneler, sade, hucreler } from '../site/js/lib/mdtablo.js';
import { uret, taramaUret, havuzUret } from '../scripts/plan-uret.mjs';
import { KIM_SECENEKLERI, HEDEF_SECENEKLERI } from '../site/js/sayfalar/kurulum.js';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (y) => readFileSync(join(KOK, y), 'utf8');
const plan = JSON.parse(oku('site/veri/plan.json'));
const haftalar = JSON.parse(oku('site/veri/haftalar.json'));

test('mdtablo: hücreler kaçışlı boru işaretini korur', () => {
  assert.deepEqual(hucreler('| a | b \\| c | d |'), ['a', 'b | c', 'd']);
});

test('mdtablo: sade işaretleri kaldırır', () => {
  assert.equal(sade('**Kalın** ve `kod` ve *italik*'), 'Kalın ve kod ve italik');
});

test('haftalar.json md kaynaklarıyla güncel (node scripts/plan-uret.mjs)', () => {
  assert.deepEqual(haftalar, JSON.parse(JSON.stringify(uret())));
});

test('12 hafta var, numaralar 1..12', () => {
  assert.deepEqual(haftalar.haftalar.map((h) => h.no), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test('her haftada zorunlu alanlar dolu', () => {
  for (const h of haftalar.haftalar) {
    for (const alan of ['yapi', 'yazi', 'senaryo', 'okuma']) {
      assert.ok(h[alan] && h[alan].length > 3, `hafta ${h.no}: ${alan} boş`);
    }
    assert.ok(h.yeniKart >= 5 && h.yeniKart <= 15, `hafta ${h.no}: yeni kart ${h.yeniKart} 5–15 dışında`);
    assert.match(h.dizi.gorev5, /^S\d\dE\d\d$/);
    assert.match(h.dizi.gorev11, /^S\d\dE\d\d$/);
    assert.ok(h.shadowing, `hafta ${h.no}: shadowing yok`);
  }
});

test('ölçüm haftalarında (6, 12) model ders yok, diğerlerinde var', () => {
  for (const h of haftalar.haftalar) {
    if (h.no === 6 || h.no === 12) assert.equal(h.model, null);
    else assert.ok(h.model && h.model.url, `hafta ${h.no}: model yok`);
  }
});

test('ölçüm takvimi: 4 ve 8 hafif kontrol, 6 ara ölçüm, 12 pilot sonu', () => {
  const o = Object.fromEntries(haftalar.haftalar.filter((h) => h.olcum).map((h) => [h.no, h.olcum.tur]));
  assert.deepEqual(o, { 4: 'Hafif kontrol', 6: 'Ara ölçüm', 8: 'Hafif kontrol', 12: 'Pilot sonu' });
});

test('dizi bölümleri sırayla ve tekrarsız', () => {
  const hepsi = haftalar.haftalar.flatMap((h) => [h.dizi.gorev5, h.dizi.gorev11]);
  assert.equal(new Set(hepsi).size, 24);
  assert.equal(hepsi[0], 'S01E01');
});

test('bütün bağlantılar https', () => {
  const metin = JSON.stringify(haftalar) + JSON.stringify(plan);
  const urller = metin.match(/"url":\s*"([^"]+)"/g) || [];
  assert.ok(urller.length > 20);
  for (const u of urller) assert.match(u, /"url":\s*"https:\/\//, u);
});

// ---- Kelime taraması ----
const tarama = JSON.parse(oku('site/veri/tarama.json'));

test('tarama.json güncel', () => {
  assert.deepEqual(tarama, JSON.parse(JSON.stringify(taramaUret())));
});

test('tarama: 10 blok × 100 + 10 örneklem × 20 = 1.200 madde, hepsinin cevabı var', () => {
  const A = tarama.bloklar.filter((b) => b.kisim === 'A');
  const B = tarama.bloklar.filter((b) => b.kisim === 'B');
  assert.equal(A.length, 10);
  assert.equal(B.length, 10);
  for (const b of A) assert.equal(b.maddeler.length, 100, b.ad);
  for (const b of B) assert.equal(b.maddeler.length, 20, b.ad);
  const hepsi = tarama.bloklar.flatMap((b) => b.maddeler);
  assert.equal(hepsi.length, 1200);
  for (const m of hepsi) assert.ok(m.en && m.tr && m.ipucu, `madde ${m.no}`);
  assert.equal(new Set(hepsi.map((m) => m.no)).size, 1200);
});

test('tarama: cevaplar veri/ngsl-tr-tarama.tsv ile aynı sırada', () => {
  const tsv = oku('veri/ngsl-tr-tarama.tsv').replace(/\r/g, '').trim().split('\n').map((s) => s.split('\t'));
  const hepsi = tarama.bloklar.flatMap((b) => b.maddeler);
  hepsi.forEach((m, i) => {
    assert.equal(m.en, tsv[i][0], `madde ${m.no}`);
    assert.equal(m.tr, tsv[i][1], `madde ${m.no} Türkçe`);
  });
  for (const m of hepsi) assert.equal(m.ipucu[0].toLowerCase(), m.en[0].toLowerCase(), `ipucu ${m.no}`);
});

// ---- Seviye Havuzu (A1–C2) ----
const havuz = JSON.parse(oku('site/veri/havuz.json'));

test('havuz.json güncel ve A1–C2 seviyelerinin hepsi dolu', () => {
  assert.deepEqual(havuz, JSON.parse(JSON.stringify(havuzUret())));
  for (const s of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
    assert.ok(havuz.seviyeler[s].length >= 40, `${s} seviyesi eksik`);
  }
  assert.equal(
    havuz.seviyeler.A1.length + havuz.seviyeler.A2.length + havuz.seviyeler.B1.length + havuz.seviyeler.B2.length,
    2809
  );
});

// ---- Okuma Parçaları (A1–C1) ----
const okuma = JSON.parse(oku('site/veri/okuma.json'));

test('okuma.json: A1–C1 her seviyede en az 2 parça ve tüm soru/cevap anahtarları doğrulanmış', () => {
  for (const s of ['A1', 'A2', 'B1', 'B2', 'C1']) {
    assert.ok(okuma.parcalar.filter((p) => p.seviye === s).length >= 2, `${s} okuma eksik`);
  }
  const idler = new Set();
  for (const p of okuma.parcalar) {
    assert.ok(!idler.has(p.id), `tekrarlanan id: ${p.id}`);
    idler.add(p.id);
    assert.ok(p.metin.length >= 2 && p.kelimeler.length >= 3 && p.sorular.length >= 3, p.id);
    const tamMetin = p.metin.join(' ').toLowerCase();
    for (const s of p.sorular) {
      assert.ok(s.aciklama && s.aciklama.length > 5, `${p.id}: açıklama yok`);
      if (s.tur === 'kelime_bul') {
        const cevap = Array.isArray(s.cevap) ? s.cevap[0] : s.cevap;
        assert.ok(cevap && tamMetin.includes(cevap.toLowerCase()), `${p.id}: kelime_bul cevabı "${cevap}" metinde geçmiyor!`);
      } else {
        assert.ok(s.dogru >= 0 && s.dogru < s.secenekler.length, `${p.id}: geçersiz doğru indeks`);
      }
    }
  }
});

// ---- Gramer Modülü (A1–C2) ----
const gramer = JSON.parse(oku('site/veri/gramer.json'));

test('gramer.json: A1–C2 tüm seviyeler dolu, 82 konu, trickler/detaylar/tablolar ve tüm soru/cevap anahtarları doğrulanmış', () => {
  assert.ok(gramer.konular.length >= 82, 'en az 82 gramer konusu olmalı');
  for (const s of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
    assert.ok(gramer.konular.filter((k) => k.seviye === s).length >= 6, `${s} gramer konuları eksik`);
  }
  const tablolu = gramer.konular.filter((k) => k.tablo && k.tablo.sutunlar.length >= 2 && k.tablo.satirlar.length >= 3);
  assert.ok(tablolu.length >= 20, 'en az 20 konuda referans tablosu olmalı');
  const idler = new Set();
  for (const k of gramer.konular) {
    assert.ok(!idler.has(k.id), `tekrarlanan gramer id: ${k.id}`);
    idler.add(k.id);
    assert.ok(k.baslik && k.ozet && k.mantik && k.ipucu, `${k.id}: temel alan eksik`);
    assert.ok(k.kalip.length >= 2 && k.ornekler.length >= 4 && k.hatalar.length >= 2, `${k.id}: içerik eksik`);
    assert.ok(Array.isArray(k.trickler) && k.trickler.length >= 2, `${k.id}: trickler eksik`);
    assert.ok(Array.isArray(k.detaylar) && k.detaylar.length >= 1, `${k.id}: detaylar eksik`);
    assert.ok(k.sorular.length >= 5, `${k.id}: en az 5 soru olmalı`);
    for (const s of k.sorular) {
      assert.ok(s.soru && s.aciklama && s.aciklama.length > 5, `${k.id}: soru/açıklama eksik`);
      if (s.tur === 'bosluk') {
        assert.ok(Array.isArray(s.cevap) && s.cevap.length >= 1 && s.cevap[0].length > 0, `${k.id}: boşluk cevabı eksik`);
      } else {
        assert.ok(Array.isArray(s.secenekler) && s.secenekler.length === 4, `${k.id}: 4 seçenek olmalı`);
        assert.ok(s.dogru >= 0 && s.dogru < s.secenekler.length, `${k.id}: geçersiz doğru indeks`);
      }
    }
  }
});

// ---- Yazma Stüdyosu ve Rastgele Konu Havuzu ----
const yazma = JSON.parse(oku('site/veri/yazma.json'));
const konular = JSON.parse(oku('site/veri/konular.json'));

test('yazma.json: 12 haftalık görev, ek/Essay konular, rehber, bağlaçlar ve cümle yükseltme geçerli', () => {
  assert.equal(yazma.haftalik.length, 12);
  assert.deepEqual(yazma.haftalik.map((h) => h.hafta), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.ok(yazma.ekKonular.length >= 20, `ekKonular sayısı: ${yazma.ekKonular.length}`);
  assert.ok(Array.isArray(yazma.rehber) && yazma.rehber.length >= 6);
  assert.ok(Array.isArray(yazma.baglacBankasi) && yazma.baglacBankasi.length >= 7);
  assert.ok(Array.isArray(yazma.cumleGelistirme) && yazma.cumleGelistirme.length >= 15);
  assert.ok(Array.isArray(yazma.cumleBirlestirme) && yazma.cumleBirlestirme.length >= 24);
  for (let h = 1; h <= 12; h++) {
    assert.ok(yazma.cumleBirlestirme.filter((c) => c.hafta === h).length >= 2, `Hafta ${h} cümle birleştirme eksik`);
  }
  const idler = new Set();
  for (const k of [...yazma.haftalik, ...yazma.ekKonular]) {
    assert.ok(!idler.has(k.id), `tekrarlanan yazma id: ${k.id}`);
    idler.add(k.id);
    assert.ok(k.baslik && k.trBaslik && k.aciklama && k.hedefYapi, `${k.id}: eksik alan`);
    assert.ok(k.kelimeMin > 0 && k.kelimeMax > k.kelimeMin, `${k.id}: kelime aralığı geçersiz`);
    assert.ok(Array.isArray(k.baglaclar) && k.baglaclar.length >= 2, `${k.id}: bağlaçlar eksik`);
    assert.ok(Array.isArray(k.iskelet) && k.iskelet.length >= 2, `${k.id}: iskelet eksik`);
  }
  for (const r of yazma.rehber) {
    assert.ok(r.id && r.baslik && r.ozet && Array.isArray(r.adimlar) && r.adimlar.length >= 4);
  }
  for (const c of yazma.cumleGelistirme) {
    assert.ok(c.id && c.beceri && c.zayif && c.guclu && c.neden && c.ipucu);
  }
});

test('konular.json: A2–C1 en az 40 rastgele konu, alt sorular ve kalıplar dolu', () => {
  assert.ok(konular.konular.length >= 40);
  for (const s of ['A2', 'B1', 'B2', 'C1']) {
    assert.ok(konular.konular.filter((k) => k.seviye === s).length >= 6, `${s} rastgele konu eksik`);
  }
  const idler = new Set();
  for (const k of konular.konular) {
    assert.ok(!idler.has(k.id), `tekrarlanan konu id: ${k.id}`);
    idler.add(k.id);
    assert.ok(k.baslik && k.tr && k.kategori, `${k.id}: eksik alan`);
    assert.ok(Array.isArray(k.altSorular) && k.altSorular.length >= 3, `${k.id}: altSorular eksik`);
    assert.ok(Array.isArray(k.kaliplar) && k.kaliplar.length >= 3, `${k.id}: kaliplar eksik`);
  }
});

// ---- plan.json ↔ 01-oturum-ve-hafta.md ----
const md01 = oku('docs/metot/01-oturum-ve-hafta.md');
const gorevTablosu = nesneler(tablolar(bolum(md01, /^3\. Haftalık çekirdek görevler/))[0]);
const gunTablosu = nesneler(tablolar(bolum(md01, /^Varsayılan gün planı/))[0]);

test('12 çekirdek görev; kol ve süre 01 §3 ile aynı', () => {
  assert.equal(plan.gorevler.length, 12);
  for (const r of gorevTablosu) {
    const id = Number(r['#']);
    const g = plan.gorevler.find((x) => x.id === id);
    assert.ok(g, `görev ${id} yok`);
    const dk = r['~dk'].split('+').reduce((a, b) => a + Number(b.trim()), 0);
    assert.equal(g.dk, dk, `görev ${id} süre`);
    assert.ok(r['Kol'].includes(g.kol), `görev ${id} kol ${g.kol} ∉ ${r['Kol']}`);
  }
});

test('gün planı 01 §3 tablosuyla aynı', () => {
  const gunNo = { Pzt: 1, Sal: 2, Çar: 3, Per: 4, Cum: 5, Cmt: 6, Paz: 0 };
  for (const r of gunTablosu) {
    const gun = gunNo[r['Gün']];
    const beklenen = sade(r['Görevler'])
      .split('·')
      .map((p) => /^\s*(\d+)\s/.exec(p))
      .filter(Boolean)
      .map((m) => Number(m[1]));
    assert.deepEqual(plan.gunPlani[String(gun)], beklenen, `${r['Gün']}`);
  }
});

test('her görev gün planında tam bir kez ve kendi gününde', () => {
  const sayac = {};
  for (const [gun, ids] of Object.entries(plan.gunPlani)) {
    for (const id of ids) {
      sayac[id] = (sayac[id] || 0) + 1;
      assert.equal(plan.gorevler.find((g) => g.id === id).gun, Number(gun), `görev ${id}`);
    }
  }
  for (const g of plan.gorevler) assert.equal(sayac[g.id], 1, `görev ${g.id}`);
});

test('sıra kuralları varsayılan planda bozulmuyor', () => {
  const sira = (gun) => (gun === 0 ? 7 : gun); // Pazar haftanın sonu
  for (const g of plan.gorevler) {
    for (const once of g.sira?.sonra || []) {
      const o = plan.gorevler.find((x) => x.id === once);
      const ara = sira(g.gun) - sira(o.gun);
      assert.ok(ara >= (g.sira.araGun || 0), `görev ${g.id}, ${once}'den ${g.sira.araGun || 0} gün sonra olmalı`);
      if (ara === 0) {
        const liste = plan.gunPlani[String(g.gun)];
        assert.ok(liste.indexOf(once) < liste.indexOf(g.id), `görev ${g.id} aynı gün ${once}'den sonra gelmeli`);
      }
    }
  }
});

test('kayıt alanları: kimlikler benzersiz, türler geçerli', () => {
  const turler = new Set(['metin', 'kisa', 'sayi', 'cando', 'konu']);
  const idler = [];
  const hepsi = [
    ...Object.values(plan.kayitlar).flat(),
    ...Object.values(plan.hafta0.kayitlar).flat().filter((a) => a.id !== 'cd'),
  ];
  for (const a of hepsi) {
    assert.ok(turler.has(a.tur), `${a.id}: ${a.tur}`);
    idler.push(a.id);
  }
  assert.equal(new Set(idler).size, idler.length, 'tekrarlanan kayıt kimliği');
  for (const id of Object.keys(plan.kayitlar)) assert.ok(plan.gorevler.some((g) => String(g.id) === id));
});

test('hafta 0: her gün en çok bir görev, Pazar kapanış', () => {
  const gunler = plan.hafta0.gorevler.map((g) => g.gun);
  assert.equal(new Set(gunler).size, gunler.length);
  assert.ok(!gunler.includes(0));
  for (const id of Object.keys(plan.hafta0.kayitlar)) assert.ok(plan.hafta0.gorevler.some((g) => g.id === id));
});

test('başlangıç tarihi bir Pazartesi', () => {
  const d = new Date(plan.pilot.hafta0Pazartesi + 'T12:00:00');
  assert.equal(d.getDay(), 1);
});

// ---- Gizlilik (değişmez 8) ----
function dosyalar(klasor) {
  const tam = join(KOK, klasor);
  if (!existsSync(tam)) return [];
  return readdirSync(tam, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && /\.(md|json|html|js|css|txt)$/.test(d.name))
    .map((d) => join(d.parentPath ?? d.path, d.name));
}

test('gizlilik: site ve paketlerde e-posta adresi yok', () => {
  const eposta = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
  for (const f of [...dosyalar('site'), ...dosyalar('ogrenci/paket')]) {
    const m = eposta.exec(readFileSync(f, 'utf8'));
    assert.equal(m, null, `${f}: ${m && m[0]}`);
  }
});

// ---- Günlük Konuşma & Phrasal Verbs veri bütünlüğü ----
test('gunluk.json: gerçek hayat senaryoları geçerli ve eksiksiz', () => {
  const gunluk = JSON.parse(oku('site/veri/gunluk.json'));
  assert.ok(Array.isArray(gunluk.senaryolar) && gunluk.senaryolar.length >= 60);
  const idler = new Set();
  for (const s of gunluk.senaryolar) {
    assert.ok(s.id && /^[a-z0-9-]+$/.test(s.id), `geçersiz senaryo id: ${s.id}`);
    assert.ok(!idler.has(s.id), `tekrarlayan senaryo id: ${s.id}`);
    idler.add(s.id);
    assert.ok(s.baslik && s.enBaslik && s.kategori && s.seviye && s.ozet);
    assert.ok(Array.isArray(s.diyalog) && s.diyalog.length >= 4, `${s.id} diyalog`);
    for (const d of s.diyalog) assert.ok(d.kisi && d.en && d.tr, `${s.id} diyalog satırı`);
    assert.ok(Array.isArray(s.kaliplar) && s.kaliplar.length >= 5, `${s.id} kalıplar`);
    for (const k of s.kaliplar) assert.ok(k.en && k.tr, `${s.id} kalıp`);
    assert.ok(Array.isArray(s.ipuclari) && s.ipuclari.length >= 2, `${s.id} ipuçları`);
    assert.ok(Array.isArray(s.quiz) && s.quiz.length >= 2, `${s.id} quiz`);
    for (const q of s.quiz) {
      assert.ok(q.soru && Array.isArray(q.secenekler) && q.secenekler.length === 4);
      assert.ok(Number.isInteger(q.dogru) && q.dogru >= 0 && q.dogru < q.secenekler.length);
      assert.ok(q.aciklama);
    }
  }
});

test('phrasal.json: phrasal verbs ve eşdizimler geçerli ve benzersiz', () => {
  const pv = JSON.parse(oku('site/veri/phrasal.json'));
  assert.ok(Array.isArray(pv.phrasalVerbs) && pv.phrasalVerbs.length >= 45);
  assert.ok(Array.isArray(pv.kaliplar) && pv.kaliplar.length >= 20);
  const idler = new Set();
  for (const p of pv.phrasalVerbs) {
    assert.ok(p.id && /^[a-z0-9-]+$/.test(p.id), `geçersiz pv id: ${p.id}`);
    assert.ok(!idler.has(p.id), `tekrarlayan pv id: ${p.id}`);
    idler.add(p.id);
    assert.ok(p.ifade && p.kok && p.seviye && p.tema && p.tr && p.esAnlam);
    assert.equal(typeof p.ayrilabilir, 'boolean', `${p.id} ayrilabilir boolean`);
    assert.ok(Array.isArray(p.ornekler) && p.ornekler.length >= 2, `${p.id} ornekler`);
    for (const o of p.ornekler) assert.ok(o.en && o.tr, `${p.id} örnek`);
  }
  for (const k of pv.kaliplar) {
    assert.ok(k.id && /^[a-z0-9-]+$/.test(k.id), `geçersiz kalıp id: ${k.id}`);
    assert.ok(!idler.has(k.id), `tekrarlayan kalıp id: ${k.id}`);
    idler.add(k.id);
    assert.ok(k.ifade && k.tur && k.seviye && k.tr && k.ornek && k.ornekTr);
  }
});

test('is.json: iş İngilizcesi senaryo, e-posta, diplomatik ton ve terimler geçerli', () => {
  const biz = JSON.parse(oku('site/veri/is.json'));
  assert.ok(Array.isArray(biz.senaryolar) && biz.senaryolar.length >= 10);
  assert.ok(Array.isArray(biz.mailler) && biz.mailler.length >= 12);
  assert.ok(Array.isArray(biz.tonDonusturucu) && biz.tonDonusturucu.length >= 15);
  assert.ok(Array.isArray(biz.sozluk) && biz.sozluk.length >= 30);

  const idler = new Set();
  for (const s of biz.senaryolar) {
    assert.ok(s.id && /^[a-z0-9-]+$/.test(s.id), `geçersiz iş senaryo id: ${s.id}`);
    assert.ok(!idler.has(s.id), `tekrarlayan iş id: ${s.id}`);
    idler.add(s.id);
    assert.ok(s.baslik && s.enBaslik && s.kategori && s.seviye && s.ozet);
    assert.ok(Array.isArray(s.diyalog) && s.diyalog.length >= 4, `${s.id} diyalog`);
    assert.ok(Array.isArray(s.kaliplar) && s.kaliplar.length >= 5, `${s.id} kalıplar`);
    assert.ok(Array.isArray(s.ipuclari) && s.ipuclari.length >= 2, `${s.id} ipuçları`);
    assert.ok(Array.isArray(s.quiz) && s.quiz.length >= 2, `${s.id} quiz`);
    for (const q of s.quiz) {
      assert.ok(q.soru && Array.isArray(q.secenekler) && q.secenekler.length === 4);
      assert.ok(Number.isInteger(q.dogru) && q.dogru >= 0 && q.dogru < q.secenekler.length);
      assert.ok(q.aciklama);
    }
  }
  for (const m of biz.mailler) {
    assert.ok(m.id && !idler.has(m.id), `mail id: ${m.id}`);
    idler.add(m.id);
    assert.ok(m.tur && m.ton && m.baslik && m.konu && m.govde && m.trOzet && m.altinKural);
  }
  for (const t of biz.tonDonusturucu) {
    assert.ok(t.id && !idler.has(t.id), `ton id: ${t.id}`);
    idler.add(t.id);
    assert.ok(t.kategori && t.sert && t.diplomatik && t.tr && t.neden);
  }
  for (const w of biz.sozluk) {
    assert.ok(w.id && !idler.has(w.id), `sözlük id: ${w.id}`);
    idler.add(w.id);
    assert.ok(w.ifade && w.kategori && w.seviye && w.tr && w.ornek && w.ornekTr);
  }
});

// ---- Çoklu Yol Haritası Kataloğu (12 Program) ----
test('haritalar.json: 12 yol haritası (IELTS Academic dahil), modül bütünlüğü, gramer ID doğrulaması ve tam gramer kapsamı', () => {
  const hv = JSON.parse(oku('site/veri/haritalar.json'));
  const gramerIdler = new Set(gramer.konular.map((k) => k.id));
  assert.equal(hv.haritalar.length, 12);

  const beklenenIdler = ['b1-c1', 'b1-c1-12ay', 'a1-b2-12ay', 'a1-b2', 'b2-c2', 'a2-b1', 'is-b1-c1', 'konusma-8h', 'ilkokul-6ay', 'ortaokul-6ay', 'lise-6ay', 'ielts-academic'];
  for (const id of beklenenIdler) {
    assert.ok(hv.haritalar.some((h) => h.id === id), `eksik harita: ${id}`);
  }

  for (const h of hv.haritalar) {
    assert.ok(h.id && h.ad && h.seviyeAraligi && h.sureEtiket && h.gunlukTempo && h.ozet, `${h.id} temel alan`);
    assert.ok(hv.sablonlar[h.sablon], `${h.id} geçersiz şablon: ${h.sablon}`);
    if (h.bazKullan) continue;

    assert.equal(h.haftalar.length, h.haftaSayisi, `${h.id} hafta sayısı`);
    assert.equal(h.cando.length, 4, `${h.id} 4 can-do hedefi olmalı`);
    const modHafta = h.moduller.flatMap((m) => m.haftalar);
    assert.deepEqual(modHafta, Array.from({ length: h.haftaSayisi + 1 }, (_, i) => i), `${h.id} modül hafta bütünlüğü`);

    for (let i = 0; i < h.haftalar.length; i++) {
      const hf = h.haftalar[i];
      assert.equal(hf.no, i + 1, `${h.id} hafta sırası`);
      assert.ok(hf.kisaBaslik && hf.yapi && hf.yazi && hf.senaryo && hf.okuma, `${h.id} H${hf.no} zorunlu alanlar`);
      for (const g of hf.gramerIds || []) {
        assert.ok(gramerIdler.has(g.id), `${h.id} H${hf.no} geçersiz gramerId: ${g.id}`);
      }
      for (const g of hf.gramerIdsSifirdan || []) {
        assert.ok(gramerIdler.has(g.id), `${h.id} H${hf.no} geçersiz gramerIdsSifirdan: ${g.id}`);
      }
    }
  }

  // B1->C1 sıfırdan gramer modu bütün A1–C1 konularını, B2->C2 bütün C2 konularını kapsamalı
  const kapsam = (id, alan) => new Set(hv.haritalar.find((h) => h.id === id).haftalar.flatMap((hf) => (hf[alan] || []).map((g) => g.id)));
  const b1c1 = kapsam('b1-c1', 'gramerIdsSifirdan');
  const b2c2 = kapsam('b2-c2', 'gramerIds');
  for (const k of gramer.konular) {
    const kume = k.seviye === 'C2' ? b2c2 : b1c1;
    assert.ok(kume.has(k.id), `${k.seviye} konusu yol haritasında yok: ${k.id}`);
  }

  // IELTS Academic: 35 hafta, her öğretim haftasında (H1–H26) gramer konusu, kişisel/kariyer ifadesi yok
  const ia = hv.haritalar.find((h) => h.id === 'ielts-academic');
  assert.equal(ia.haftaSayisi, 35);
  for (const hf of ia.haftalar.filter((x) => x.no <= 26)) {
    assert.ok(hf.gramerIds.length >= 1, `ielts-academic H${hf.no} gramer konusu yok`);
  }
  assert.ok(ia.haftalar.find((x) => x.no === 31).olcum?.tur === 'Resmî sınav', 'sınav H31');
  const iaMetin = JSON.stringify({ ia, s: hv.sablonlar['ielts-14'] });
  for (const yasak of ['YDS', 'PhD', 'tezine', 'Tez notu', 'arXiv', 'GitHub', 'GPA']) {
    assert.ok(!iaMetin.includes(yasak), `ielts-academic kişisel/kariyer ifadesi içeriyor: ${yasak}`);
  }

  // İ1 Dört Kol dengesi: tüm özel görev şablonlarında D kolu payı %30 tavanını aşmamalı
  for (const [sablonId, sab] of Object.entries(hv.sablonlar)) {
    if (!Array.isArray(sab.gorevler) || !sab.gorevler.length) continue;
    const toplamDk = sab.gorevler.reduce((a, g) => a + (g.dk || 0), 0);
    const dDk = sab.gorevler.filter((g) => g.kol === 'D').reduce((a, g) => a + (g.dk || 0), 0);
    const dPay = Math.round((dDk / toplamDk) * 100);
    assert.ok(dPay <= 30, `${sablonId} şablonunda D kolu payı %${dPay} (> %30 tavanı)`);
  }
});

// ---- Konuşma Stüdyosu (4 Modül) ----
test('konusma.json: Shadowing (24), Refleks (40+40+20), Telaffuz (12) ve 4/3/2 (12+6) verileri eksiksiz ve benzersiz', () => {
  const kn = JSON.parse(oku('site/veri/konusma.json'));
  assert.ok(Array.isArray(kn.shadowing) && kn.shadowing.length >= 24);
  for (const s of ['A2', 'B1', 'B2', 'C1']) {
    assert.ok(kn.shadowing.filter((p) => p.seviye === s).length >= 5, `${s} shadowing eksik`);
  }
  const idler = new Set();
  for (const p of kn.shadowing) {
    assert.ok(p.id && /^[a-z0-9-]+$/.test(p.id) && !idler.has(p.id), `shadowing id: ${p.id}`);
    idler.add(p.id);
    assert.ok(p.baslik && p.trBaslik && p.kategori && p.sureSn >= 20);
    assert.ok(Array.isArray(p.cumleler) && p.cumleler.length >= 4, `${p.id} cumleler`);
    for (const c of p.cumleler) assert.ok(c.en && c.isaretli && c.tr, `${p.id} cumle`);
    assert.ok(Array.isArray(p.anahtarKaliplar) && p.anahtarKaliplar.length >= 2, `${p.id} kalıplar`);
  }

  assert.ok(Array.isArray(kn.refleks?.kurtaricilar) && kn.refleks.kurtaricilar.length >= 20);
  assert.ok(Array.isArray(kn.refleks?.hizliSorular) && kn.refleks.hizliSorular.length >= 40);
  assert.ok(Array.isArray(kn.refleks?.sozluCeviri) && kn.refleks.sozluCeviri.length >= 40);
  for (const q of kn.refleks.hizliSorular) {
    assert.ok(q.id && !idler.has(q.id), `refleks soru id: ${q.id}`);
    idler.add(q.id);
    assert.ok(q.seviye && q.soru && q.tr && q.ornekBaslangic && q.takipSorusu);
  }
  for (const c of kn.refleks.sozluCeviri) {
    assert.ok(c.id && !idler.has(c.id), `sözlü çeviri id: ${c.id}`);
    idler.add(c.id);
    assert.ok(c.seviye && c.tr && c.hedef && c.tuzak);
  }

  assert.ok(Array.isArray(kn.telaffuz?.minimalCiftler) && kn.telaffuz.minimalCiftler.length >= 12);
  for (const g of kn.telaffuz.minimalCiftler) {
    assert.ok(g.id && !idler.has(g.id), `telaffuz id: ${g.id}`);
    idler.add(g.id);
    assert.ok(g.baslik && g.ipa && g.turkceTuzak && g.altinKural);
    assert.ok(Array.isArray(g.ciftler) && g.ciftler.length >= 4, `${g.id} ciftler`);
    assert.ok(Array.isArray(g.okumaCumleleri) && g.okumaCumleleri.length >= 3, `${g.id} okumaCumleleri`);
  }

  assert.ok(Array.isArray(kn.akicilik?.konular432) && kn.akicilik.konular432.length >= 12);
  assert.ok(Array.isArray(kn.akicilik?.senaryoAnaliz) && kn.akicilik.senaryoAnaliz.length >= 6);
  assert.equal(kn.akicilik?.rubrikOlcutleri?.length, 5);
});

test('kurulum sihirbazı: her cevap var olan bir yol haritasına bağlanır', () => {
  const ids = new Set(JSON.parse(oku('site/veri/haritalar.json')).haritalar.map((h) => h.id));
  for (const o of KIM_SECENEKLERI) if (o.harita) assert.ok(ids.has(o.harita), `${o.id} -> ${o.harita}`);
  for (const o of HEDEF_SECENEKLERI) assert.ok(ids.has(o.harita), `${o.id} -> ${o.harita}`);
  assert.ok(HEDEF_SECENEKLERI.some((o) => o.harita === 'ielts-academic'), 'sihirbazda IELTS Academic seçeneği olmalı');
  // yetişkin dışındaki her seçenek doğrudan haritaya gider, yetişkin 2. adıma geçer
  assert.equal(KIM_SECENEKLERI.filter((o) => !o.harita).map((o) => o.id).join(), 'yetiskin');
});

test('ielts.json: 13 makale, 11 örnek giriş şartı, 13 sınav kontrol maddesi, 15 site rehberi, kişisel/kariyer verisi yok ve tüm bağlantılar https', () => {
  const ielts = JSON.parse(oku('site/veri/ielts.json'));
  assert.equal(ielts.makaleler.length, 13);
  assert.equal(ielts.universiteler.length, 11);
  assert.equal(ielts.sinavKontrol.length, 13);
  assert.equal(ielts.siteRehberleri.length, 15);
  assert.equal(ielts.sertifikalar, undefined, 'sertifika bölümü kaldırıldı');
  assert.equal(ielts.lablar, undefined, 'laboratuvar bölümü kaldırıldı');
  const metin = JSON.stringify(ielts);
  for (const yasak of ['YDS', 'PhD/Tez', 'tezine', 'Tez notu', 'arXiv', 'Plan B', 'GPA', 'sertifika ROI']) {
    assert.ok(!metin.includes(yasak), `ielts.json kişisel/kariyer ifadesi içeriyor: ${yasak}`);
  }
  assert.equal(ielts.hikayeler.length, 8);
  assert.equal(ielts.rutin.length, 7);
  assert.equal(ielts.ozet.yasalar.length, 10);
  const urller = JSON.stringify(ielts).match(/"url":\s*"([^"]+)"/g) || [];
  assert.ok(urller.length >= 25);
  for (const u of urller) assert.match(u, /"url":\s*"https:\/\//, u);
});
