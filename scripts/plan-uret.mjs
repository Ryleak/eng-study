// Haftaların verisini repodaki metot dosyalarından üretir.
// Tek doğru kaynak md dosyalarıdır; site/veri/haftalar.json bu betiğin çıktısıdır.
//   node scripts/plan-uret.mjs          -> dosyayı yazar
//   node scripts/plan-uret.mjs --kontrol -> dosya güncel değilse hata verir
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { bolum, tablolar, nesneler, sade } from '../site/js/lib/mdtablo.js';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (yol) => readFileSync(join(KOK, yol), 'utf8');
const VOA = 'https://learningenglish.voanews.com';

/** "L1-16 *Where Are You From?* `/a/..html` (not)" -> { kod, baslik, url, not } */
export function dersCoz(hucre) {
  const h = String(hucre).trim();
  if (!h || h === '—') return null;
  const yol = /`(\/[^`]+)`/.exec(h);
  if (!yol) return null;
  const baslik = /\*([^*]+)\*/.exec(h);
  const kod = h.split('*')[0].trim();
  const sonrasi = h.slice(h.indexOf(yol[0]) + yol[0].length).trim();
  const not = sade(sonrasi.replace(/^\(|\)$/g, ''));
  return {
    kod,
    baslik: baslik ? baslik[1].trim() : kod,
    url: VOA + yol[1],
    ...(not ? { not } : {}),
  };
}

function cdListesi(hucre) {
  const s = sade(hucre);
  const cd = s.match(/CD\d/g);
  return cd ? [...new Set(cd)] : [];
}

export function haftalariUret() {
  const mufredat = oku('docs/metot/02-mufredat.md');
  const kaynak = oku('ogrenci/kaynaklar.md');

  const ana = nesneler(tablolar(bolum(mufredat, /^3\. Ana plan/))[0]);
  const olcumler = nesneler(tablolar(bolum(mufredat, /^5\. Ölçüm haftaları/))[0]);
  const dizi = nesneler(tablolar(bolum(kaynak, /^Bölüm dağılımı/))[0]);
  const modeller = nesneler(tablolar(bolum(kaynak, /^2\. Model videolar/))[0]);
  const shadow = nesneler(tablolar(bolum(kaynak, /^3\. Shadowing/))[0]);

  const olcumBul = (no) => {
    const r = olcumler.find((o) => Number(o['Hafta'].split(' ')[0]) === no);
    return r ? { tur: sade(r['Ne']), ayrinti: sade(r['Ayrıntı']) } : null;
  };

  const shadowBul = (no) => {
    for (const r of shadow) {
      const hf = r['Hf'];
      if (/^\d+$/.test(hf) && Number(hf) === no) return dersCoz(r['Shadowing kaynağı']);
    }
    return 'model';
  };

  return ana.map((r) => {
    const no = Number(r['Hf']);
    const d = dizi.find((x) => Number(x['Hafta']) === no);
    const m = modeller.find((x) => Number(x['Hf']) === no);
    const model = m ? dersCoz(m['Model (görev 7)']) : null;
    const sh = shadowBul(no);
    return {
      no,
      cando: cdListesi(r['Can-do']),
      candoMetin: sade(r['Can-do']),
      yapi: sade(r['Yapı (görev 1)']),
      baglama: sade(r['Bağlama adımı']),
      aktarim: sade(r['Aktarım odağı']),
      yazi: sade(r['Yazı (görev 3)']),
      senaryo: sade(r['Konuşma senaryosu (görev 7–8)']),
      okuma: sade(r['Okuma konusu (görev 2)']),
      yeniKart: Number(r['Yeni kart/gün']),
      olcum: olcumBul(no),
      dizi: d ? { gorev5: d['Görev 5 (Çar)'], gorev11: d['Görev 11 (Cum)'] } : null,
      model,
      modelNeden: m ? sade(m['Neden bu ders']) : null,
      modelYedek: m ? dersCoz(m['Yedek']) : null,
      shadowing: sh === 'model' ? model : sh,
    };
  });
}

export function canDolar() {
  const mufredat = oku('docs/metot/02-mufredat.md');
  return nesneler(tablolar(bolum(mufredat, /^1\. Pilotun hedefi/))[0]).map((r) => ({
    kod: sade(r['Kod']),
    metin: sade(r['Can-do (B1)']),
    olcumGorevi: sade(r['Ölçüm görevi (12. hafta)']),
  }));
}

export function uret() {
  return {
    _not: 'Bu dosya scripts/plan-uret.mjs ile üretilir. Elle düzenleme; kaynağı docs/metot/02-mufredat.md ve ogrenci/kaynaklar.md.',
    cando: canDolar(),
    haftalar: haftalariUret(),
  };
}

/** ogrenci/kelime-tarama.md -> bloklar: [{ ad, kisim, maddeler: [{ no, tr, ipucu, en }] }] */
export function taramaUret() {
  const md = oku('ogrenci/kelime-tarama.md').replace(/\r\n?/g, '\n');
  const parcalar = md.split(/^### /m).slice(1);
  const bloklar = [];
  for (const p of parcalar) {
    const ad = p.split('\n')[0].trim();
    if (!/^(Blok|Örneklem) \d+/.test(ad)) continue;
    const tablo = nesneler(tablolar(p)[0]);
    const cevapMetni = (/<summary>Cevaplar<\/summary>([\s\S]*?)<\/details>/.exec(p) || [])[1] || '';
    const cevap = {};
    for (const m of cevapMetni.matchAll(/(\d+)\s+([^,\n]+)/g)) cevap[Number(m[1])] = m[2].trim();
    bloklar.push({
      ad,
      kisim: ad.startsWith('Blok') ? 'A' : 'B',
      maddeler: tablo.map((r) => ({
        no: Number(r['No']),
        tr: r['Türkçe'],
        ipucu: r['İpucu'],
        en: cevap[Number(r['No'])] ?? null,
      })),
    });
  }
  return {
    _not: 'Bu dosya scripts/plan-uret.mjs ile ogrenci/kelime-tarama.md dosyasından üretilir. Lisans: NGSL 1.2 (Browne, Culligan & Phillips), CC BY-SA 4.0; Türkçe anlamlar projenin üretimidir.',
    bloklar,
  };
}

/** docs/metot/promptlar/{gemini,claude-konusma}.md -> site/veri/promptlar.json */
export function promptlarUret() {
  const gemini = oku('docs/metot/promptlar/gemini.md').replace(/\r\n?/g, '\n');
  const claude = oku('docs/metot/promptlar/claude-konusma.md').replace(/\r\n?/g, '\n');

  const kodBlok = (metin, baslikDesen) => {
    const b = bolum(metin, baslikDesen);
    const m = /```[^\n]*\n([\s\S]*?)```/.exec(b);
    return m ? m[1].trim() : '';
  };

  const hataKodlari = kodBlok(gemini, /^Hata kodları/);
  const list = [
    {
      id: 'p1',
      arac: 'Gemini',
      baslik: 'Prompt 1 — Yazı geri bildirimi (Salı, görev 4)',
      neZaman: 'Salı · Görev 4',
      aciklama: 'Yeni sohbet aç, yapıştır, altına yazını ekle. Önce ipucu al, metni kendin yeniden yaz.',
      metin: kodBlok(gemini, /^Prompt 1:/).replace('[HATA KODLARI]', hataKodlari),
    },
    {
      id: 'p1b',
      arac: 'Gemini',
      baslik: 'Prompt 1b — Yeniden yazdıktan sonra (aynı sohbette)',
      neZaman: 'Salı · Görev 4 (2. tur)',
      aciklama: 'Yeniden yazdığın metni aynı sohbete yapıştır. Sonda HATA DEFTERİ bloğunu al.',
      metin: kodBlok(gemini, /^Prompt 1b:/),
    },
    {
      id: 'p2',
      arac: 'Gemini',
      baslik: 'Prompt 2 — Konuşma metni düzeltme (Perşembe, görev 7)',
      neZaman: 'Perşembe · Görev 7',
      aciklama: 'Claude sesli konuşma dökümünü yapıştır. İşaretli 3 cümleyi kendin düzelt.',
      metin: kodBlok(gemini, /^Prompt 2:/).replace('[HATA KODLARI]', hataKodlari),
    },
    {
      id: 'p2b',
      arac: 'Gemini',
      baslik: 'Prompt 2b — Düzelttikten sonra (aynı sohbette)',
      neZaman: 'Perşembe · Görev 7 (2. tur)',
      aciklama: 'Düzelttiğin 3 cümleyi yapıştır. Sonda HATA DEFTERİ bloğunu al.',
      metin: kodBlok(gemini, /^Prompt 2b:/),
    },
    {
      id: 'claude-konusma',
      arac: 'Claude (iOS sesli)',
      baslik: 'Claude sesli konuşma senaryosu (Perşembe, görev 7)',
      neZaman: 'Perşembe · Görev 7',
      aciklama: 'iOS Claude uygulamasında yeni sohbet aç, yapıştır, sesli moda geç. Bitirmek için: "Let\'s finish".',
      metin: kodBlok(claude, /^Şablon/),
    },
    {
      id: 'claude-tekrar',
      arac: 'Claude (iOS sesli)',
      baslik: 'Konuşma tekrar turu satırı (Cumartesi, görev 8)',
      neZaman: 'Cumartesi · Görev 8',
      aciklama: 'Yukarıdaki şablonda [TEKRAR TURU] yerine bu satırı koy.',
      metin: kodBlok(claude, /^Tekrar turu/),
    },
    {
      id: 'p3',
      arac: 'Gemini',
      baslik: 'Prompt 3 — Kelime kartı (SRS) bağlam cümleleri (Pazar kapanış)',
      neZaman: 'Pazar · Paket hazırlığı',
      aciklama: 'Claude\'un verdiği öğe listesini yapıştır, çıktıyı geri ver.',
      metin: kodBlok(gemini, /^Prompt 3:/),
    },
    {
      id: 'p5',
      arac: 'Gemini',
      baslik: 'Prompt 5 — Ölçüm puanlaması (0., 6., 12. hafta)',
      neZaman: 'Ölçüm haftaları',
      aciklama: 'Claude\'un puanını göstermeden, ayrı sohbette metni ilk haliyle puanlat.',
      metin: kodBlok(gemini, /^Prompt 5:/).replace('[HATA KODLARI]', hataKodlari),
    },
  ];

  return {
    _not: 'Bu dosya scripts/plan-uret.mjs ile docs/metot/promptlar/ dosyalarından üretilir.',
    hataKodlari,
    promptlar: list,
  };
}

/** veri/NGSL_12_stats.csv + veri/ngsl-tr-tarama.tsv + veri/c1-c2-havuz.tsv -> site/veri/havuz.json */
export function havuzUret() {
  const csv = oku('veri/NGSL_12_stats.csv').replace(/\r\n?/g, '\n').trim().split('\n').slice(1);
  const trSatirlar = oku('veri/ngsl-tr-tarama.tsv').replace(/\r\n?/g, '\n').trim().split('\n');
  const trSozluk = new Map();
  for (const s of trSatirlar) {
    const [en, tr] = s.split('\t');
    if (en && tr) trSozluk.set(en.trim().toLowerCase(), tr.trim());
  }

  const seviyeler = { A1: [], A2: [], B1: [], B2: [], C1: [], C2: [] };
  for (const satir of csv) {
    const [hamLemma, hamRank] = satir.split(',');
    const lemma = hamLemma === 'TRUE' ? 'true' : hamLemma.trim();
    const sira = Number(hamRank);
    if (!lemma || !sira) continue;
    const oge = { sira, en: lemma, tr: trSozluk.get(lemma.toLowerCase()) || '' };
    if (sira <= 500) seviyeler.A1.push(oge);
    else if (sira <= 1000) seviyeler.A2.push(oge);
    else if (sira <= 2000) seviyeler.B1.push(oge);
    else seviyeler.B2.push(oge);
  }

  const cSatirlar = oku('veri/c1-c2-havuz.tsv').replace(/\r\n?/g, '\n').trim().split('\n');
  let cSira = 3001;
  for (const satir of cSatirlar) {
    if (!satir.trim()) continue;
    const [sev, en, tr, c1, c1tr] = satir.split('\t');
    if (!seviyeler[sev]) continue;
    seviyeler[sev].push({ sira: cSira++, en: en.trim(), tr: tr.trim(), c1: (c1 || '').trim(), c1tr: (c1tr || '').trim() });
  }

  return {
    _not: 'Bu dosya scripts/plan-uret.mjs ile veri/NGSL_12_stats.csv (CC BY-SA 4.0), veri/ngsl-tr-tarama.tsv ve veri/c1-c2-havuz.tsv dosyalarından üretilir.',
    seviyeler,
  };
}

const CIKTILAR = [
  [join(KOK, 'site/veri/haftalar.json'), uret],
  [join(KOK, 'site/veri/tarama.json'), taramaUret],
  [join(KOK, 'site/veri/promptlar.json'), promptlarUret],
  [join(KOK, 'site/veri/havuz.json'), havuzUret],
];

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let hata = false;
  for (const [HEDEF, fn] of CIKTILAR) {
    const metin = JSON.stringify(fn(), null, 2) + '\n';
    const ad = HEDEF.slice(KOK.length + 1);
    if (process.argv.includes('--kontrol')) {
      let eski = '';
      try {
        eski = readFileSync(HEDEF, 'utf8');
      } catch {}
      if (eski.replace(/\r\n/g, '\n') !== metin) {
        console.error(`${ad} güncel değil. Çalıştır: node scripts/plan-uret.mjs`);
        hata = true;
      } else console.log(`${ad} güncel.`);
    } else {
      mkdirSync(dirname(HEDEF), { recursive: true });
      writeFileSync(HEDEF, metin);
      console.log(`Yazıldı: ${ad}`);
    }
  }
  if (hata) process.exit(1);
}
