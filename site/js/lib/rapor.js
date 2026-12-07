// Pazar kapanış raporu üreticisi (01 §4, 04 §6, 05 §6).
// Tek tıkla kopyalanıp Claude/Antigravity oturumuna yapıştırılır.

import { haftaGunleri, haftaGorevleri, haftaGunu, bitmeDurumu, tabanYapildi } from './takvim.js';
import { haftaDurumuAl } from './depo.js';
import { haftaDiziBilgisi } from './dizi.js';
import { odakHataHesapla } from './srs.js';

/**
 * Kapanış raporunu düz Markdown olarak üretir.
 * girdi: { plan, haftalarVeri, taramaVeri, durum, takvimHaftasi, planHaftasi }
 */
export function kapanisRaporuUret({ plan, haftalarVeri, taramaVeri, durum, takvimHaftasi, planHaftasi, harita = null, gramerSifirdanAktif = false }) {
  const hd = haftaDurumuAl(durum, takvimHaftasi);
  const gunler = haftaGunleri(plan, takvimHaftasi, durum.ayar);
  const gorevler = haftaGorevleri(plan, planHaftasi);
  const bitme = bitmeDurumu(plan, planHaftasi, hd.yapilan);
  const haftaBilgi = planHaftasi === 0
    ? { yapi: plan.hafta0.baslik, candoMetin: 'Başlangıç' }
    : haftalarVeri.haftalar.find((h) => h.no === planHaftasi) || { yapi: '', candoMetin: '' };

  const satirlar = [];
  satirlar.push(`# Kapanış Raporu — Hafta ${String(planHaftasi).padStart(2, '0')} (${gunler[0]} – ${gunler[6]})`);
  if (harita) {
    satirlar.push(`- Yol haritası: ${harita.ad} (${harita.seviyeAraligi} · ${harita.sureEtiket})${gramerSifirdanAktif ? ' · Gramer: Sıfırdan' : ''}`);
  }
  satirlar.push(`- Takma ad: ${plan.pilot.takmaAd}`);
  satirlar.push(`- Konu: ${haftaBilgi.yapi}`);
  satirlar.push(`- Biten görev: ${bitme.biten}/${bitme.toplam} (iskelet kararı: ${bitme.karar})`);
  satirlar.push('');

  // Gün gün taban ve yapılan görevler
  satirlar.push('## Gün gün özet');
  for (const t of gunler) {
    const gNo = haftaGunu(t);
    const gAd = plan.gunKisa[gNo];
    const gk = hd.gun[t] || {};
    const oGunBiten = gorevler.filter((g) => hd.yapilan[g.id] === t).map((g) => g.id);
    const tabanOk = tabanYapildi(gk, oGunBiten.length > 0, planHaftasi >= 1);
    const bayraklar = [];
    if (planHaftasi >= 1) bayraklar.push(`Kartlar:${gk.anki ? 'evet' : 'hayır'}`);
    bayraklar.push(`Temas:${gk.temas || oGunBiten.length > 0 ? 'evet' : 'hayır'}`);
    if (gk.kotuGun) bayraklar.push('kötü gün');
    const gorevMetin = oGunBiten.length ? `görevler: ${oGunBiten.join(', ')}` : 'görev yok';
    satirlar.push(`- ${gAd} ${t} [${tabanOk ? '✓' : '—'}]: ${bayraklar.join(', ')} | ${gorevMetin}`);
  }
  satirlar.push('');

  // Yapılmayan görevler
  const yapilmayan = gorevler.filter((g) => !hd.yapilan[g.id]);
  satirlar.push('## Yapılmayan görevler');
  if (yapilmayan.length === 0) {
    satirlar.push('- Yok (hepsi tamam)');
  } else {
    for (const g of yapilmayan) satirlar.push(`- ${g.id}: ${g.ad}`);
  }
  satirlar.push('');

  // Kapanış formu
  satirlar.push('## Kapanış formu');
  const formAlanlari = planHaftasi === 0 ? plan.hafta0.kapanisFormu : plan.kapanisFormu;
  for (const a of formAlanlari) {
    if (a.tur === 'cando') {
      const cdSatir = (haftalarVeri.cando || [])
        .map((c) => `${c.kod}=${hd.cando[c.kod] ?? '—'}`)
        .join(' · ');
      satirlar.push(`- Can-do (1–4): ${cdSatir}`);
    } else {
      const val = hd.kapanis[a.id];
      satirlar.push(`- ${a.ad}: ${val !== undefined && String(val).trim() !== '' ? String(val).trim() : '—'}`);
    }
  }
  if (planHaftasi >= 1 && hd.kayit.dortUcIki) {
    satirlar.push(`- Cuma 4/3/2 (2 dk turu kelime sayısı): ${hd.kayit.dortUcIki}`);
  }
  satirlar.push('');

  // Haftalık kayıtlar (yazılar, dökümler, hata defterleri)
  const kayitTanim = planHaftasi === 0 ? plan.hafta0.kayitlar : plan.kayitlar;
  const doluKayitlar = [];
  for (const g of gorevler) {
    const alanlar = kayitTanim[String(g.id)] || [];
    const parcalar = [];
    for (const a of alanlar) {
      if (a.tur === 'cando') {
        const cdSatir = (haftalarVeri.cando || [])
          .map((c) => `${c.kod}=${hd.cando[c.kod] ?? '—'}`)
          .join(' · ');
        if (Object.keys(hd.cando).length) parcalar.push(`Can-do: ${cdSatir}`);
        continue;
      }
      const val = hd.kayit[a.id];
      if (val !== undefined && String(val).trim() !== '') {
        parcalar.push(`**${a.ad}:**\n${String(val).trim()}`);
      }
    }
    if (parcalar.length) {
      doluKayitlar.push(`### ${g.id} · ${g.ad}\n${parcalar.join('\n\n')}`);
    }
  }

  if (doluKayitlar.length) {
    satirlar.push('## Kayıtlarım');
    satirlar.push(doluKayitlar.join('\n\n'));
    satirlar.push('');
  }

  // Hafta 0 ise NGSL tarama özeti
  if (planHaftasi === 0 && taramaVeri && durum.tarama) {
    const bilm = durum.tarama.bilmediklerim || {};
    const sayilar = Object.keys(bilm).filter((k) => bilm[k]).map(Number).sort((a, b) => a - b);
    if (sayilar.length || Object.keys(durum.tarama.tamamlananBloklar || {}).length) {
      satirlar.push('## NGSL kelime taraması (H listesi)');
      satirlar.push(`Toplam bilemediğim (H): ${sayilar.length}`);
      for (const blok of taramaVeri.bloklar) {
        const blokH = blok.maddeler.filter((m) => bilm[m.no]).map((m) => m.no);
        const bitti = durum.tarama.tamamlananBloklar?.[blok.ad] ? ' ✓' : '';
        if (blokH.length || bitti) {
          satirlar.push(`- ${blok.ad}${bitti}: H(${blokH.length}) = ${blokH.length ? blokH.join(', ') : 'yok'}`);
        }
      }
      satirlar.push('');
    }
  }

  // Ek modül üretimleri ve izleme günlüğü (Yazma, Doğaçlama, Günlük/İş, Diziler)
  const modulNotlar = [];
  const haftaBas = gunler[0];
  const haftaSon = gunler[6];
  const aralikta = (t) => typeof t === 'string' && t >= haftaBas && t <= haftaSon;

  const yaziTaslaklar = Object.entries(durum.yazma?.taslaklar || {}).filter(([, v]) => v && (v.ilkTur?.trim() || v.ikinciTur?.trim()) && aralikta(v.tarih));
  if (yaziTaslaklar.length) {
    modulNotlar.push(`- Yazma Stüdyosu (${yaziTaslaklar.length} konu): ${yaziTaslaklar.map(([id, v]) => `${id}${v.ikinciTur?.trim() ? ' (2 tur)' : ' (1. tur)'}`).join(', ')}`);
  }
  const serbestler = (durum.yazma?.serbest || []).filter((s) => aralikta(s.tarih));
  if (serbestler.length) {
    const topK = serbestler.reduce((a, s) => a + (s.kelime || 0), 0);
    modulNotlar.push(`- 5 dk Serbest Yazma: ${serbestler.length} tur (toplam ${topK} kelime)`);
  }
  const birlestirmeSay = Object.values(durum.yazma?.birlestirme || {}).filter((v) => String(v || '').trim().length >= 8).length;
  if (birlestirmeSay) {
    modulNotlar.push(`- Etkileşimli Cümle Birleştirme: ${birlestirmeSay} alıştırma tamamlandı`);
  }
  const dogaclamalar = (durum.konular?.gecmis || []).filter((g) => aralikta(g.tarih));
  if (dogaclamalar.length) {
    modulNotlar.push(`- Rastgele Konu & Doğaçlama: ${dogaclamalar.length} tur (${dogaclamalar.map((g) => g.baslik).slice(0, 3).join('; ')})`);
  }
  const shBiten = Object.entries(durum.konusma?.shadowing || {}).filter(([, v]) => v?.tamam && aralikta(v.tarih));
  if (shBiten.length) {
    modulNotlar.push(`- Shadowing Lab: ${shBiten.length} sahne (${shBiten.map(([id, v]) => `${id}${v.enIyiSkor ? ` [%${v.enIyiSkor}]` : ''}`).join(', ')})`);
  }
  const akicilikTurlari = (durum.konusma?.akicilik || []).filter((x) => aralikta(x.tarih));
  if (akicilikTurlari.length) {
    modulNotlar.push(`- 4/3/2 Akıcılık Lab: ${akicilikTurlari.length} oturum (${akicilikTurlari.map((x) => `${x.konu}: ${x.sonWpm || 0} k/dk`).slice(0, 3).join('; ')})`);
  }
  const konusmaAnalizler = (durum.konusma?.analizler || []).filter((x) => aralikta(x.tarih));
  if (konusmaAnalizler.length) {
    modulNotlar.push(`- Konuşma Analizi & Görev 7→8: ${konusmaAnalizler.length} kayıt (${konusmaAnalizler.map((x) => `${x.baslik}${x.tekrarYapildi ? ' [Tekrar ✓]' : ''}`).slice(0, 3).join('; ')})`);
  }
  const gunlukBiten = Object.entries(durum.gunluk || {}).filter(([, v]) => v?.tamam && aralikta(v.tarih));
  if (gunlukBiten.length) {
    modulNotlar.push(`- Günlük Konuşma senaryoları: ${gunlukBiten.map(([id]) => id).join(', ')}`);
  }
  const isBiten = Object.entries(durum.is?.senaryolar || {}).filter(([, v]) => v?.tamam && aralikta(v.tarih));
  if (isBiten.length) {
    modulNotlar.push(`- İş İngilizcesi senaryoları: ${isBiten.map(([id]) => id).join(', ')}`);
  }
  const haftaHatalar = (durum.hataDefteri || []).filter((x) => aralikta(x.tarih));
  const genelOdak = odakHataHesapla(durum.hataDefteri || []);
  if (haftaHatalar.length || genelOdak.odak) {
    const parca = [];
    if (haftaHatalar.length) parca.push(`bu hafta ${haftaHatalar.length} hata satırı`);
    if (genelOdak.odak) parca.push(`güncel odak hata: ${genelOdak.odak.kod} (×${genelOdak.odak.sayi})`);
    modulNotlar.push(`- Kişisel Hata Defteri (İ10): ${parca.join(' · ')}`);
  }
  const haftaDizi = planHaftasi >= 1 ? haftaDiziBilgisi(durum, haftaBilgi) : null;
  if (haftaDizi && (haftaDizi.ozelMi || haftaDizi.izlendi5 || haftaDizi.izlendi11)) {
    modulNotlar.push(`- Dizi planı: ${haftaDizi.diziAd} (${haftaDizi.gorev5}${haftaDizi.izlendi5 ? ' ✓' : ''} / ${haftaDizi.gorev11}${haftaDizi.izlendi11 ? ' ✓' : ''})`);
  }
  const serbestDiziler = (durum.diziler?.izlenenler || []).filter((x) => aralikta(x.tarih));
  if (serbestDiziler.length) {
    modulNotlar.push(`- Serbest izlenen bölümler: ${serbestDiziler.map((x) => `${x.diziAd} ${x.bolum}`).join(', ')}`);
  }

  if (modulNotlar.length) {
    satirlar.push('## Modül çalışmaları ve ek üretim');
    satirlar.push(...modulNotlar);
    satirlar.push('');
  }

  return satirlar.join('\n').trim() + '\n';
}
