// Bugün: birleşik KPI özeti, bugünün görevleri, 7 günlük akış, modül ilerlemeleri ve 4 kol / Can-do takibi.

import {
  konum,
  haftaGunleri,
  haftaGorevleri,
  gunGorevleri,
  gorevBul,
  bugunOnerisi,
  bitmeDurumu,
  haftaGunu,
  planHaftasininTakvimi,
  siraNo,
} from '../lib/takvim.js';
import { haftaDurumuAl } from '../lib/depo.js';
import { bugunKuyrugu, son7GunIstatistik } from '../lib/srs.js';
import { kacir, mdToHtml, gorevBolumu } from '../lib/md.js';
import { kapanisKartiOlustur } from './hafta.js';
import { KOL_ACIKLAMA } from '../lib/haftaRehber.js';
import { haftaDiziBilgisi } from '../lib/dizi.js';
import { dikteBagla, kelimeSay } from '../lib/mikrofon.js';
import { siteRehberiBul } from '../lib/ieltsAnaliz.js';
import { birlestirmeSeti } from '../lib/haritalar.js';
import { haftaBolGirdi } from '../lib/bolGirdi.js';
import { geriDonusListesi } from '../lib/geriDonus.js';
import { sureKartiOlustur } from '../lib/sureKart.js';

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export function tarihGoster(tarih) {
  const [, a, g] = tarih.split('-').map(Number);
  return `${g} ${AYLAR[a - 1]}`;
}

/** Görev için tıklanabilir dış bağlantı / kısayol üretir (sıfır arama kuralı). */
export function gorevBaglantilari(g, haftaBilgi, durum, haftaRehberi = {}, harita = null) {
  const baglar = gorevBaglantilariTemel(g, haftaBilgi, durum, haftaRehberi, harita);
  if (!haftaBilgi?.no || harita?.ozelMod === 'ielts') return baglar;
  if (g.tekrar) {
    if (g.tekrar === 'yazma') baglar.push({ ad: 'Hata defteri', url: '#kartlar/hatalar', dis: false });
    return baglar;
  }
  if (g.girdi) {
    const o = haftaBolGirdi({ harita, haftalarVeri: { haftalar: harita.haftalar }, rehber: haftaRehberi, no: haftaBilgi.no })[g.girdi];
    baglar.push({ ad: o.ad, url: o.url, dis: o.dis });
    if (o.ek) baglar.push({ ad: o.ek.ad, url: o.ek.url, dis: true });
    if (o.dis && g.beceri === 'okuma') baglar.push({ ad: 'Sitedeki uzun metinler', url: '#okuma/uzun', dis: false });
    return baglar;
  }
  const hafta = { ad: '⚡ Bu haftanın kalıpları', url: `#phrasal/hafta-${haftaBilgi.no}`, dis: false };
  const i = baglar.findIndex((b) => b.url === '#phrasal');
  if (i >= 0) baglar.splice(i, 0, hafta);
  else if (g.arac === 'kartlar' || g.id === 8) baglar.push(hafta);
  return baglar;
}

function gorevBaglantilariTemel(g, haftaBilgi, durum, haftaRehberi = {}, harita = null) {
  const baglar = [];
  const haftaOkuma = haftaBilgi?.no ? `#okuma/hafta-${haftaBilgi.no}` : '#okuma';
  if (g.id === 'h0-baslangic') baglar.push({ ad: 'Nasıl çalışılır?', url: '#rehber', dis: false });
  if (g.id === 'h0-anlati' && harita?.sablon === 'konusma-8') baglar.push({ ad: 'Rastgele konu çek', url: '#konu/konus', dis: false });
  if (g.baglanti) baglar.push({ ad: g.baglanti.ad, url: g.baglanti.url, dis: true });
  if (g.arac === 'tarama') baglar.push({ ad: 'Kelime taramasını aç', url: '#tarama', dis: false });
  if (g.arac === 'kartlar') baglar.push({ ad: harita?.ozelMod === 'ielts' ? 'Kartlar ve hata defteri' : 'Kelime kartlarını aç', url: '#kartlar', dis: false });
  if (harita?.ozelMod === 'ielts' && !haftaBilgi) {
    if (g.id === 'h0-lab-tanima') baglar.push({ ad: 'Writing pratiği', url: '#ielts/writing', dis: false }, { ad: 'Speaking pratiği', url: '#ielts/speaking', dis: false });
    if (g.id === 'h0-format') {
      baglar.push({ ad: 'BC ücretsiz bilgisayar ekranı', url: 'https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-english-practice-tests', dis: true });
      baglar.push({ ad: 'Sınav formatı', url: '#ielts/plan/format', dis: false });
    }
    return baglar;
  }
  if (!haftaBilgi) return baglar;

  const rehber = haftaRehberi[haftaBilgi.no];
  const sablon = harita?.sablon || 'yetiskin-12';

  if (sablon === 'ielts-14') {
    const wLinks = Array.isArray(haftaBilgi.links) ? haftaBilgi.links : [];
    const gramerler = rehber?.gramerIds?.length ? rehber.gramerIds : (haftaBilgi.gramerIds || []);
    const dis = (tipler, adet = 2) => {
      for (const lk of wLinks.filter((x) => tipler.includes(x.t)).slice(0, adet)) baglar.push({ ad: lk.l, url: lk.u, dis: true });
    };
    if (g.id === 1 || g.id === 10) {
      for (const gr of gramerler) baglar.push({ ad: `Gramer: ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
      if (!gramerler.length) baglar.push({ ad: 'Hata defterindeki gramer konuları', url: '#kartlar/hatalar', dis: false });
      if (g.id === 10) baglar.push({ ad: 'Cümle birleştirme alıştırmaları', url: '#yazma/birlestirme', dis: false });
    }
    if (g.id === 2 || g.id === 8 || g.id === 14) {
      baglar.push({ ad: 'Writing pratiği', url: '#ielts/writing', dis: false });
      baglar.push({ ad: 'Writing taktikleri', url: '#ielts/taktik/writing', dis: false });
      if (g.id !== 14) dis(['read'], 1);
    }
    if (g.id === 4) {
      baglar.push({ ad: 'Shadowing stüdyosu', url: '#konusma/shadowing', dis: false });
      baglar.push({ ad: 'BBC 6 Minute English', url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english', dis: true });
    }
    if (g.id === 5 || g.id === 6) {
      baglar.push({ ad: 'Speaking pratiği', url: '#ielts/speaking', dis: false });
      baglar.push({ ad: 'Speaking taktikleri', url: '#ielts/taktik/speaking', dis: false });
      dis(['vid'], 1);
    }
    if (g.id === 11) {
      baglar.push({ ad: 'Rastgele konu', url: '#konu', dis: false });
      baglar.push({ ad: 'Günlük konuşma senaryoları', url: '#gunluk', dis: false });
    }
    if (g.id === 12) baglar.push({ ad: 'Hata Defteri', url: '#kartlar/hatalar', dis: false });
    if (g.id === 3 || g.id === 7 || g.id === 13) dis(['test', 'read']);
    if (g.id === 13) baglar.push({ ad: 'Band takibi & kapılar', url: '#ilerleme', dis: false });
    if (!baglar.length && wLinks.length) baglar.push({ ad: wLinks[0].l, url: wLinks[0].u, dis: true });
    return baglar;
  }

  if (sablon === 'ilkokul-6') {
    if (g.id === 1) baglar.push({ ad: '🃏 Kelime Kartları', url: '#kartlar', dis: false });
    if (g.id === 3) baglar.push({ ad: '📖 A1 Hikâye Okuma', url: haftaOkuma, dis: false });
    if (g.id === 4 && rehber?.gramerIds?.length) {
      for (const gr of rehber.gramerIds) baglar.push({ ad: `📘 ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
    }
    if (g.id === 5) {
      baglar.push({ ad: '💬 Günlük Konuşma', url: '#gunluk', dis: false });
      baglar.push({ ad: '🎧 Sesli Shadowing', url: '#konusma/shadowing', dis: false });
    }
    if (g.id === 6) baglar.push({ ad: '✍️ Kısa Yazı', url: '#yazma', dis: false });
    return baglar;
  }

  if (sablon === 'ortaokul-7') {
    if (g.id === 1 && rehber?.gramerIds?.length) {
      for (const gr of rehber.gramerIds) baglar.push({ ad: `📘 ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
    }
    if (g.id === 2) baglar.push({ ad: '📖 Okuma Parçaları', url: haftaOkuma, dis: false });
    if (g.id === 3) baglar.push({ ad: '🎬 Dizi / Video Seç', url: '#kaynaklar', dis: false });
    if (g.id === 4) baglar.push({ ad: '✍️ Yazma Stüdyosu', url: '#yazma', dis: false });
    if (g.id === 5) {
      baglar.push({ ad: '💬 Günlük Konuşma', url: '#gunluk', dis: false });
      baglar.push({ ad: '⚡ Hızlı Refleks', url: '#konusma/refleks', dis: false });
    }
    if (g.id === 6) {
      baglar.push({ ad: '🎧 Gölgeleme (Shadowing)', url: '#konusma/shadowing', dis: false });
      baglar.push({ ad: '🗣️ Telaffuz', url: '#konusma/telaffuz', dis: false });
    }
    if (g.id === 7) {
      baglar.push({ ad: '⏱️ 4/3/2 Sunum Lab', url: '#konusma/akicilik', dis: false });
      baglar.push({ ad: '🎲 Mini Sunum / Konu', url: '#konu', dis: false });
    }
    return baglar;
  }

  if (sablon === 'lise-9') {
    if (g.id === 1) {
      for (const gr of rehber?.gramerIds || []) baglar.push({ ad: `📘 ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
      baglar.push({ ad: `🔗 Cümle Birleştirme`, url: `#yazma/birlestirme-${birlestirmeSeti(haftaBilgi.no, harita?.haftaSayisi)}`, dis: false });
    }
    if (g.id === 2) baglar.push({ ad: '📖 Okuma Parçaları', url: haftaOkuma, dis: false });
    if (g.id === 3) baglar.push({ ad: '✍️ Yazma Stüdyosu', url: '#yazma', dis: false });
    if (g.id === 4) baglar.push({ ad: '✍️ Öz-kontrol ve 2. tur', url: '#yazma', dis: false }, { ad: '📓 Hata defteri', url: '#kartlar/hatalar', dis: false });
    if (g.id === 5) baglar.push({ ad: '🎬 Dizi / Belgesel', url: '#kaynaklar', dis: false });
    if (g.id === 6) {
      baglar.push({ ad: '💬 Konuşma Senaryosu', url: '#gunluk', dis: false });
      baglar.push({ ad: '⚡ Refleks & Sözlü Çeviri', url: '#konusma/refleks', dis: false });
      baglar.push({ ad: '🔬 Konuşma Analizi', url: '#konusma/akicilik', dis: false });
    }
    if (g.id === 7) {
      baglar.push({ ad: '🎧 Gölgeleme (Shadowing)', url: '#konusma/shadowing', dis: false });
      baglar.push({ ad: '🗣️ Telaffuz Atölyesi', url: '#konusma/telaffuz', dis: false });
    }
    if (g.id === 8) {
      baglar.push({ ad: '⚡ Phrasal Verbs', url: '#phrasal', dis: false });
      baglar.push({ ad: '🃏 Kelime Kartları', url: '#kartlar', dis: false });
    }
    if (g.id === 9) {
      baglar.push({ ad: '⏱️ 4/3/2 Akıcılık Lab', url: '#konusma/akicilik', dis: false });
      baglar.push({ ad: '🎲 Rastgele Konu', url: '#konu', dis: false });
    }
    return baglar;
  }

  if (sablon === 'is-10') {
    if (g.id === 1) {
      for (const gr of rehber?.gramerIds || []) baglar.push({ ad: `📘 ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
    }
    if (g.id === 2) {
      baglar.push({ ad: '💼 İş Senaryoları', url: '#is', dis: false });
      baglar.push({ ad: '🎧 İş Shadowing Sahneleri', url: '#konusma/shadowing', dis: false });
    }
    if (g.id === 3) {
      baglar.push({ ad: '✉️ İş Mailleri & Ton', url: '#is', dis: false });
      baglar.push({ ad: '✍️ Yazma Stüdyosu', url: '#yazma', dis: false });
    }
    if (g.id === 4) baglar.push({ ad: '✍️ Öz-kontrol ve 2. tur', url: '#yazma', dis: false }, { ad: '📓 Hata defteri', url: '#kartlar/hatalar', dis: false });
    if (g.id === 5) baglar.push({ ad: '📖 Okuma Parçaları', url: haftaOkuma, dis: false });
    if (g.id === 6) {
      baglar.push({ ad: '⏱️ 4/3/2 Sunum Lab', url: '#konusma/akicilik', dis: false });
      baglar.push({ ad: '🎲 Rastgele Konu', url: '#konu', dis: false });
    }
    if (g.id === 7 || g.id === 8) {
      baglar.push({ ad: '⚡ İş Refleks & Sözlü Çeviri', url: '#konusma/refleks', dis: false });
      baglar.push({ ad: '🔬 Döküm Analizi & Tekrar', url: '#konusma/akicilik', dis: false });
    }
    if (g.id === 9) {
      baglar.push({ ad: '🎧 Gölgeleme (Shadowing) (US/UK)', url: '#konusma/shadowing', dis: false });
      baglar.push({ ad: '🗣️ İş Tuzak Telaffuz', url: '#konusma/telaffuz', dis: false });
    }
    if (g.id === 10) {
      baglar.push({ ad: '⚡ Phrasal Verbs', url: '#phrasal', dis: false });
      baglar.push({ ad: '🃏 Kelime Kartları', url: '#kartlar', dis: false });
    }
    return baglar;
  }

  if (sablon === 'konusma-8') {
    if (g.id === 1) {
      for (const gr of rehber?.gramerIds || []) baglar.push({ ad: `📘 ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
    }
    if (g.id === 2) {
      baglar.push({ ad: '💬 Günlük Konuşma', url: '#gunluk', dis: false });
      baglar.push({ ad: '⚡ Refleks & Kurtarıcılar', url: '#konusma/refleks', dis: false });
    }
    if (g.id === 3) {
      baglar.push({ ad: '🎧 Gölgeleme (Shadowing) (4 Adım)', url: '#konusma/shadowing', dis: false });
      baglar.push({ ad: '🗣️ Telaffuz & Minimal Çiftler', url: '#konusma/telaffuz', dis: false });
    }
    if (g.id === 4 || g.id === 8) {
      baglar.push({ ad: '🔬 Döküm Analizi & Görev 7→8', url: '#konusma/akicilik', dis: false });
    }
    if (g.id === 5) baglar.push({ ad: '🎬 Dizi Seçimi', url: '#kaynaklar', dis: false });
    if (g.id === 6) {
      baglar.push({ ad: '⏱️ 4/3/2 Akıcılık Lab', url: '#konusma/akicilik', dis: false });
      baglar.push({ ad: '🎲 Rastgele Konu', url: '#konu', dis: false });
    }
    if (g.id === 7) baglar.push({ ad: '⚡ Phrasal Verbs', url: '#phrasal', dis: false });
    return baglar;
  }

  // Yetişkin-12 varsayılan bağlantıları
  if (g.id === 1) {
    if (rehber?.gramerIds?.length) {
      for (const gr of rehber.gramerIds) {
        baglar.push({ ad: `Gramer · ${gr.seviye ? `${gr.seviye} ` : ''}${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
      }
    }
    baglar.push({ ad: `🔗 Cümle Birleştirme`, url: `#yazma/birlestirme-${birlestirmeSeti(haftaBilgi.no, harita?.haftaSayisi)}`, dis: false });
  }
  if (g.id === 2) {
    baglar.push({ ad: `📖 Okuma parçaları (${rehber?.okumaSeviye || 'B1'})`, url: haftaOkuma, dis: false });
  }
  if (g.id === 3) {
    baglar.push({ ad: '✍️ Yazma Stüdyosunda Yaz', url: '#yazma', dis: false });
  }
  if (g.id === 6) {
    baglar.push({ ad: '⏱️ 4/3/2 Akıcılık Lab', url: '#konusma/akicilik', dis: false });
    baglar.push({ ad: '🎲 Rastgele Konu', url: '#konu', dis: false });
  }
  if (g.id === 9) baglar.push({ ad: '📖 Haftanın okuma metni', url: haftaOkuma, dis: false });
  if (g.id === 12) {
    baglar.push({ ad: '⚡ 5 dk serbest yazma', url: '#yazma/serbest', dis: false });
  }
  if ((g.id === 5 || g.id === 11) && haftaBilgi.dizi) {
    const db = haftaDiziBilgisi(durum, haftaBilgi);
    const bolum = g.id === 5 ? db.gorev5 : db.gorev11;
    if (db.url) {
      baglar.push({ ad: `${db.platform || 'İzle'} · ${db.diziAd} (${bolum})`, url: db.url, dis: true });
    }
    baglar.push({ ad: '🎬 Dizi / Bölüm Değiştir', url: '#kaynaklar', dis: false });
  }
  if ((g.id === 7 || g.id === 8) && haftaBilgi.model) {
    baglar.push({ ad: `Model ders · ${haftaBilgi.model.kod} ${haftaBilgi.model.baslik}`, url: haftaBilgi.model.url, dis: true });
    baglar.push({ ad: '🔬 Konuşma Analizi & Tekrar', url: '#konusma/akicilik', dis: false });
    baglar.push({ ad: '⚡ Refleks & Kurtarıcılar', url: '#konusma/refleks', dis: false });
  } else if (g.id === 7 || g.id === 8) {
    baglar.push({ ad: '💬 Günlük / İş Senaryoları', url: '#gunluk', dis: false });
    baglar.push({ ad: '⚡ Refleks & Sözlü Çeviri', url: '#konusma/refleks', dis: false });
    baglar.push({ ad: '🔬 Konuşma Analizi & Tekrar', url: '#konusma/akicilik', dis: false });
  }
  if (g.id === 10) {
    baglar.push({ ad: '🎧 Gölgeleme (Shadowing) sahneleri', url: '#konusma/shadowing', dis: false });
    baglar.push({ ad: '🗣️ Telaffuz Atölyesi', url: '#konusma/telaffuz', dis: false });
    if (haftaBilgi.shadowing) {
      baglar.push({ ad: `VOA · ${haftaBilgi.shadowing.kod} ${haftaBilgi.shadowing.baslik}`, url: haftaBilgi.shadowing.url, dis: true });
    }
  }
  if (g.id === 4) {
    baglar.push({ ad: '✍️ Öz-kontrol ve 2. tur', url: '#yazma', dis: false });
    baglar.push({ ad: '📓 Hata defteri', url: '#kartlar/hatalar', dis: false });
  }
  return baglar;
}

/** Geri dönüş görevi: 2, 6 ve 12 hafta önceki konular ve o günkü ilk kayıt. */
function geriDonusHtml(g, haftaBilgi, baglam) {
  const liste = geriDonusListesi({
    tur: g.tekrar, haftalar: baglam.haftalarVeri.haftalar, plan: baglam.plan, durum: baglam.durum, p: haftaBilgi.no,
  });
  const ad = g.tekrar === 'konusma' ? 'konuşma' : 'yazı';
  if (!liste.length) {
    return `<strong>İlk iki hafta:</strong> Geri dönülecek eski konu henüz yok. Bu haftanın konusunu çalış: ${kacir(g.tekrar === 'konusma' ? haftaBilgi.senaryo : haftaBilgi.yazi)}. Buradaki kaydın ileride karşılaştıracağın ilk kayıt olur.`;
  }
  return `<strong>Bugün döneceğin ${liste.length > 1 ? `${liste.length} konu` : 'konu'}:</strong>
    <ul class="geri-donus-liste">${liste.map((x) => `<li><strong>${x.aralik} hafta önce (Hafta ${x.no}):</strong> ${kacir(x.konu)}
      ${x.eski
        ? `<details><summary>O günkü ${ad} kaydını göster (önce yenisini yap)</summary><div class="geri-donus-eski">${kacir(x.eski)}</div></details>`
        : '<span class="kucuk-yazi"> · o haftadan kayıt yok; bugünküyü ilk kayıt say</span>'}</li>`).join('')}</ul>`;
}

/** Görev kartının içine o haftaya özel konu/odak satırı üretir. */
function gorevHaftaBaglami(g, haftaBilgi, durum, baglam) {
  if (!haftaBilgi || typeof g.id !== 'number') return '';
  if (g.girdi) {
    const o = haftaBolGirdi({ harita: baglam.harita, haftalarVeri: baglam.haftalarVeri, rehber: baglam.haftaRehberi, no: haftaBilgi.no })[g.girdi];
    return `<strong>Bu hafta:</strong> ${kacir(o.ad)}${o.ek ? ` ve ${kacir(o.ek.ad)}` : ''}. ${kacir(o.not)}`;
  }
  if (g.tekrar) return geriDonusHtml(g, haftaBilgi, baglam);
  if (haftaBilgi.ieltsDetay) {
    const d = haftaBilgi.ieltsDetay;
    if (g.id === 1 || g.id === 10) {
      const dikkat = haftaBilgi.aktarim && haftaBilgi.aktarim !== '—' ? ` · <strong>Dikkat:</strong> ${kacir(haftaBilgi.aktarim)}` : '';
      return `<strong>Bu haftanın grameri:</strong> ${kacir(haftaBilgi.yapi)}${dikkat}`;
    }
    if (g.id === 2 || g.id === 8 || g.id === 14) return `<strong>Bu haftanın Writing odağı:</strong> ${kacir(d.w)}`;
    if (g.id === 3 || g.id === 7 || g.id === 13) return `<strong>Bu haftanın Listening &amp; Reading odağı:</strong> ${kacir(d.lr)}`;
    if (g.id === 4 || g.id === 5 || g.id === 6 || g.id === 11) return `<strong>Bu haftanın Speaking odağı:</strong> ${kacir(d.s)}`;
    if (g.id === 9 || g.id === 12) return `<strong>Bu haftanın kelime odağı:</strong> ${kacir(d.gk || '')}`;
    return '';
  }
  if (g.id === 1) {
    return `<strong>Bu haftanın yapısı:</strong> ${kacir(haftaBilgi.yapi)}${haftaBilgi.baglama && haftaBilgi.baglama !== '—' ? ` · <strong>Bağlaçlar:</strong> ${kacir(haftaBilgi.baglama)}` : ''} · <strong>Dikkat:</strong> ${kacir(haftaBilgi.aktarim)}`;
  }
  if (g.id === 2) return `<strong>Bu haftanın okuma konusu:</strong> ${kacir(haftaBilgi.okuma)}`;
  if (g.id === 3) return `<strong>Bu haftanın yazı konusu:</strong> ${kacir(haftaBilgi.yazi)}`;
  if (g.id === 5 && haftaBilgi.dizi) {
    const db = haftaDiziBilgisi(durum, haftaBilgi);
    return `<strong>İzlenecek bölüm:</strong> ${kacir(db.diziAd)} — ${kacir(db.gorev5)}`;
  }
  if (g.id === 11 && haftaBilgi.dizi) {
    const db = haftaDiziBilgisi(durum, haftaBilgi);
    return `<strong>İzlenecek bölüm:</strong> ${kacir(db.diziAd)} — ${kacir(db.gorev11)}`;
  }
  if (g.id === 7 || g.id === 8) {
    return `<strong>Konuşma senaryosu:</strong> ${kacir(haftaBilgi.senaryo)}${haftaBilgi.modelNeden && haftaBilgi.modelNeden !== '—' ? ` · <strong>Model odağı:</strong> ${kacir(haftaBilgi.modelNeden)}` : ''}`;
  }
  return '';
}

/** Tek bir görev kartını oluşturur (Bugün ve Hafta sayfalarında ortak kullanılır). */
export function gorevKartiOlustur({ g, baglam, takvimHaftasi, planHaftasi, tarih, haftaBilgi, kaynakEtiketi, acik = false }) {
  const { plan, haftalarVeri, durum, haftaYaz, haftaRehberi, harita } = baglam;
  const hd = haftaDurumuAl(durum, takvimHaftasi);
  const bitti = !!hd.yapilan[g.id];
  const olcumOzel = plan.olcumGorevleri[String(planHaftasi)]?.[String(g.id)];
  const kayitAlanlari = (planHaftasi === 0 ? plan.hafta0.kayitlar : plan.kayitlar)[String(g.id)] || [];
  const baglar = gorevBaglantilari(g, haftaBilgi, durum, haftaRehberi, harita);
  const ozelBaglam = gorevHaftaBaglami(g, haftaBilgi, durum, baglam);
  // Satırdaki "Başla": görevin ilk site içi bağlantısı, yoksa dış bağlantısı
  const hedef = baglar.find((b) => !b.dis) || baglar.find((b) => b.dis) || null;
  // IELTS modunda dış bağlantılar için "Gittiğin sitede neyi açacaksın?" adım adım rehberini otomatik eşle
  const disRehberler = [];
  if (harita?.ozelMod === 'ielts' && baglam.ieltsVeri?.siteRehberleri) {
    const gorulen = new Set();
    for (const b of baglar) {
      if (!b.dis) continue;
      const r = siteRehberiBul(b.url, baglam.ieltsVeri.siteRehberleri);
      if (r && !gorulen.has(r.id)) {
        gorulen.add(r.id);
        disRehberler.push(r);
      }
    }
  }
  const disRehberHtml = disRehberler.length
    ? `<details class="ielts-rehber-kutu">
        <summary>Gittiğin sitede neyi açacaksın? (${disRehberler.map((r) => kacir(r.ad.split(' (')[0])).join(' · ')})</summary>
        ${disRehberler.map((r) => `
          <div class="ielts-rehber-bolum">
            <strong>${kacir(r.ad)}</strong>
            <ol class="gorev-adimlar" style="margin-top:4px">
              ${r.adimlar.map((a) => `<li>${kacir(a)}</li>`).join('')}
            </ol>
          </div>
        `).join('')}
      </details>`
    : '';

  const kart = document.createElement('article');
  kart.className = `gorev-kart${bitti ? ' bitti' : ''}`;

  const kolRozet = g.kol && g.kol !== '-'
    ? `<span class="hap kol-${kacir(g.kol)}" title="Görevin geliştirdiği alan">${kacir(plan.kollar[g.kol] || '')}</span>`
    : '';
  const kaynakRozet = kaynakEtiketi ? `<span class="hap warn">${kacir(kaynakEtiketi)}</span>` : '';

  kart.innerHTML = `
    <div class="gorev-ust">
      <button type="button" class="gorev-tik" aria-pressed="${bitti}" aria-label="${kacir(g.ad)} tamamlandı">${bitti ? '✓' : ''}</button>
      <div class="gorev-bilgi">
        <div class="gorev-ad">${typeof g.id === 'number' ? `${g.id}. ` : ''}${kacir(g.ad)}</div>
        <div class="gorev-meta">
          <span class="hap">~${g.dk} dk</span>
          ${kaynakRozet}
          ${bitti ? `<span class="hap ok">Bitti · ${tarihGoster(hd.yapilan[g.id])}</span>` : ''}
        </div>
      </div>
      ${hedef && !bitti ? `<a class="btn ince birincil gorev-basla" href="${kacir(hedef.url)}"${hedef.dis ? ' target="_blank" rel="noopener noreferrer"' : ''} title="${kacir(hedef.ad)}">Başla ${hedef.dis ? '↗' : '→'}</a>` : ''}
      <button type="button" class="gorev-ac-btn" aria-expanded="${acik}" aria-label="Ayrıntıları aç">${acik ? '▴' : '▾'}</button>
    </div>
    <div class="gorev-govde"${acik ? '' : ' hidden'}>
      ${ozelBaglam ? `<div class="gorev-baglam">${ozelBaglam}</div>` : ''}
      <p class="alt-yazi" style="margin:0">${kacir(olcumOzel || g.kisa)}</p>
      ${g.adimlar?.length ? `<ol class="gorev-adimlar">${g.adimlar.map((a) => `<li>${kacir(a)}</li>`).join('')}</ol>` : ''}
      ${baglar.length ? `<div class="satir-btn">${baglar.map((b) => `<a class="btn ince" href="${kacir(b.url)}"${b.dis ? ' target="_blank" rel="noopener noreferrer"' : ''}>${kacir(b.ad)}${b.dis ? ' ↗' : ''}</a>`).join('')}</div>` : ''}
      ${disRehberHtml}
      ${kolRozet ? `<div class="gorev-meta" style="margin:0">${kolRozet}</div>` : ''}
      ${acik && !bitti && !Object.keys(hd.yapilan).length ? '<p class="kucuk-yazi" style="margin:0">Bitirince başlığın solundaki kutuya dokun; görev işaretlenir, sıradaki açılır.</p>' : ''}
      <div class="gorev-paket md-icerik" hidden></div>
      <div class="kayit-alanlari"></div>
    </div>
  `;

  const govde = kart.querySelector('.gorev-govde');
  const acBtn = kart.querySelector('.gorev-ac-btn');
  const toggleAc = () => {
    const yeni = govde.hidden;
    govde.hidden = !yeni;
    acBtn.setAttribute('aria-expanded', String(yeni));
    acBtn.textContent = yeni ? '▴' : '▾';
  };
  acBtn.addEventListener('click', toggleAc);
  kart.querySelector('.gorev-bilgi').addEventListener('click', toggleAc);

  kart.querySelector('.gorev-tik').addEventListener('click', () => {
    haftaYaz(takvimHaftasi, (h) => {
      if (h.yapilan[g.id]) delete h.yapilan[g.id];
      else h.yapilan[g.id] = tarih;
    });
  });

  // Haftalık paketin bu göreve ait bölümü (okuma metni, alıştırma) görevin içinde gösterilir.
  if (planHaftasi >= 1 && harita?.ozelMod !== 'ielts') {
    baglam.paketGetir(planHaftasi).then((md) => {
      const bolum = gorevBolumu(md, g.id);
      if (!bolum) return;
      const paketEl = kart.querySelector('.gorev-paket');
      paketEl.innerHTML = mdToHtml(bolum);
      paketEl.hidden = false;
    });
  }

  const kutuSar = kart.querySelector('.kayit-alanlari');
  if (kayitAlanlari.length) kutuSar.className = 'kayit-alanlari kayit-izgara';
  for (const alan of kayitAlanlari) {
    if (alan.tur === 'cando') {
      const cdEl = candoSeciciOlustur({ haftalarVeri, plan, hd, takvimHaftasi, haftaYaz });
      cdEl.classList.add('tam');
      kutuSar.appendChild(cdEl);
      continue;
    }
    const sar = document.createElement('div');
    sar.className = `alan${alan.tur === 'metin' || alan.tur === 'konu' ? ' tam' : ''}`;
    const uid = `k-${takvimHaftasi}-${g.id}-${alan.id}`;
    const deger = hd.kayit[alan.id] ?? '';
    const kaydet = (v) => haftaYaz(takvimHaftasi, (h) => { h.kayit[alan.id] = v; }, false);

    if (alan.tur === 'konu') {
      // Ölçüm konusu sitede, o an çekilir; bir kez çekilince sabit kalır.
      const ciz = (konu) => {
        sar.innerHTML = konu
          ? `<label>${kacir(alan.ad)}</label><div class="olcum-konu">${kacir(konu)}</div>`
          : `<label>${kacir(alan.ad)}</label><div class="satir-btn"><button type="button" class="btn birincil ince">Konuyu göster</button><span class="kucuk-yazi">Hazır olunca bas; konu o an çekilir.</span></div>`;
        sar.querySelector('button')?.addEventListener('click', () => {
          const liste = plan.hafta0?.olcumKonulari || [];
          if (!liste.length) return;
          const secilen = liste[Math.floor(Math.random() * liste.length)];
          kaydet(secilen);
          ciz(secilen);
        });
      };
      ciz(deger);
      kutuSar.appendChild(sar);
      continue;
    }

    if (alan.tur === 'metin') {
      sar.innerHTML = `<label for="${uid}">${kacir(alan.ad)}</label>
        <textarea id="${uid}" placeholder="${alan.mikrofon ? 'Mikrofona bas ve konuş ya da buraya yaz…' : 'Buraya yaz…'}">${kacir(deger)}</textarea>
        <div class="kutu-alt">
          <span class="kucuk-yazi kutu-sayac">${kelimeSay(deger)} kelime</span>
          ${alan.mikrofon ? '<button type="button" class="btn ince kutu-mik">🎙️ Mikrofon</button>' : ''}
        </div>`;
    } else {
      sar.innerHTML = `<label for="${uid}">${kacir(alan.ad)}</label><input id="${uid}" type="${alan.tur === 'sayi' ? 'number' : 'text'}" value="${kacir(deger)}" placeholder="${kacir(alan.ornek || '')}">`;
    }
    const girdi = sar.querySelector('input, textarea');
    const sayac = sar.querySelector('.kutu-sayac');
    const guncelle = () => {
      kaydet(girdi.value);
      if (sayac) sayac.textContent = `${kelimeSay(girdi.value)} kelime`;
    };
    girdi.addEventListener('input', guncelle);
    const mik = sar.querySelector('.kutu-mik');
    if (mik) dikteBagla(mik, girdi, guncelle, (m) => baglam.bildir?.(m));
    kutuSar.appendChild(sar);
  }

  return kart;
}

export function candoSeciciOlustur({ haftalarVeri, plan, hd, takvimHaftasi, haftaYaz }) {
  const sar = document.createElement('div');
  sar.className = 'alan';
  sar.innerHTML = `<label>Can-do öz değerlendirmesi (1–4)</label><div class="kucuk-yazi">${Object.entries(plan.candoOlcek).map(([k, v]) => `${k}=${v}`).join(' · ')}</div>`;
  for (const cd of haftalarVeri.cando) {
    const satir = document.createElement('div');
    satir.className = 'cd-satir';
    const mevcut = Number(hd.cando[cd.kod] || 0);
    satir.innerHTML = `
      <div><strong>${kacir(cd.kod)}</strong> — ${kacir(cd.metin)}</div>
      <div class="cd-puanlar">
        ${[1, 2, 3, 4].map((n) => `<button type="button" class="cd-btn${mevcut === n ? ' secili' : ''}" data-n="${n}">${n}</button>`).join('')}
      </div>
    `;
    satir.querySelectorAll('.cd-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.n);
        haftaYaz(takvimHaftasi, (h) => {
          h.cando[cd.kod] = n;
        });
      });
    });
    sar.appendChild(satir);
  }
  return sar;
}

function genelIstatistik(baglam, tarih) {
  const { plan, durum, gramerVeri, okumaVeri } = baglam;
  let biten = 0;
  let toplam = 0;
  for (let p = 0; p <= plan.pilot.sonHafta; p++) {
    const tk = planHaftasininTakvimi(plan, p);
    const b = bitmeDurumu(plan, p, haftaDurumuAl(durum, tk).yapilan);
    biten += b.biten;
    toplam += b.toplam;
  }

  // NGSL tarama
  const hSay = Object.keys(durum.tarama?.bilmediklerim || {}).filter((k) => durum.tarama.bilmediklerim[k]).length;
  const yazilanSay = Object.keys(durum.tarama?.cevaplar || {}).filter((k) => (durum.tarama.cevaplar[k] || '').trim()).length;
  const blokSay = Object.keys(durum.tarama?.tamamlananBloklar || {}).filter((k) => durum.tarama.tamamlananBloklar[k]).length;

  // SRS kartlar
  const kartlar = durum.kartlar || { liste: [], gecmis: {}, gunlukYeni: 5 };
  const kuyruk = bugunKuyrugu(kartlar, tarih);
  const srs7 = son7GunIstatistik(kartlar.gecmis, tarih);
  const toplamKart = (kartlar.liste || []).length;

  // Gramer
  const toplamGramer = gramerVeri?.konular?.length || 0;
  const gramerKayitlar = Object.values(durum.gramer || {});
  const bitenGramer = gramerKayitlar.filter((x) => x && (x.okundu || x.toplam > 0)).length;
  const testliGramer = gramerKayitlar.filter((x) => x && x.toplam > 0);
  const gramerOrt = testliGramer.length
    ? Math.round(testliGramer.reduce((a, x) => a + ((x.enIyi ?? x.dogru ?? 0) / x.toplam) * 100, 0) / testliGramer.length)
    : 0;

  // Okuma
  const toplamOkuma = okumaVeri?.parcalar?.length || 0;
  const okumaKayitlar = Object.values(durum.okuma || {}).filter(Boolean);
  const bitenOkuma = okumaKayitlar.length;
  const wpmKayitlar = okumaKayitlar.filter((x) => x.wpm > 0);
  const ortWpm = wpmKayitlar.length
    ? Math.round(wpmKayitlar.reduce((a, x) => a + x.wpm, 0) / wpmKayitlar.length)
    : 0;

  // Yazma & Rastgele Konu
  const yazmaTaslaklar = Object.values(durum.yazma?.taslaklar || {}).filter((t) => t && (t.ilkTur?.trim() || t.ikinciTur?.trim()));
  const yazmaSayi = yazmaTaslaklar.length;
  const yazmaSerbestSayi = (durum.yazma?.serbest || []).length;
  const toplamYazmaKonu = (baglam.yazmaVeri?.haftalik?.length || 0) + (baglam.yazmaVeri?.ekKonular?.length || 0);
  const konuGecmis = durum.konular?.gecmis || [];
  const konuSayi = new Set(konuGecmis.map((g) => g.konuId)).size;
  const toplamRastgeleKonu = baglam.konularVeri?.konular?.length || 48;

  // Günlük Konuşma, İş İngilizcesi, Konuşma Stüdyosu & Phrasal Verbs
  const toplamGunluk = baglam.gunlukVeri?.senaryolar?.length || 20;
  const bitenGunluk = Object.values(durum.gunluk || {}).filter((x) => x && x.tamam).length;
  const toplamIsSen = baglam.isVeri?.senaryolar?.length || 10;
  const bitenIsSen = Object.values(durum.is?.senaryolar || {}).filter((x) => x && x.tamam).length;
  const ogrenilenIsTerim = Object.keys(durum.is?.ogrenilen || {}).length;
  const toplamIsTerim = baglam.isVeri?.sozluk?.length || 36;
  const toplamKonusmaSahne = (baglam.konusmaVeri?.shadowing?.length || 24) + toplamGunluk + toplamIsSen;
  const bitenKonusmaShadow = Object.values(durum.konusma?.shadowing || {}).filter((x) => x && x.tamam).length;
  const konusmaRefleksSay = (durum.konusma?.refleks?.soruSayi || 0) + (durum.konusma?.refleks?.ceviriToplam || 0);
  const konusmaSonWpm = durum.konusma?.akicilik?.[0]?.sonWpm || 0;
  const toplamPhrasal = (baglam.phrasalVeri?.phrasalVerbs?.length || 0) + (baglam.phrasalVeri?.kaliplar?.length || 0);
  const ogrenilenPhrasal = Object.keys(durum.phrasal?.ogrenilen || {}).length;
  const phrasalRekor = durum.phrasal?.enIyiSkor || 0;

  // En güncel Can-do öz değerlendirmeleri
  const sonCando = {};
  for (let p = plan.pilot.sonHafta; p >= 0; p--) {
    const tk = planHaftasininTakvimi(plan, p);
    const cd = haftaDurumuAl(durum, tk).cando || {};
    for (const kod of ['CD1', 'CD2', 'CD3', 'CD4']) {
      if (!sonCando[kod] && cd[kod]) sonCando[kod] = Number(cd[kod]);
    }
  }

  return {
    biten,
    toplam,
    yuzde: toplam ? Math.round((biten / toplam) * 100) : 0,
    hSay,
    yazilanSay,
    blokSay,
    srsBekleyen: kuyruk.kuyruk.length,
    srsVadesi: kuyruk.vadesiGelenSayi,
    srsYeni: kuyruk.yeniSayi,
    toplamKart,
    srs7,
    toplamGramer,
    bitenGramer,
    gramerOrt,
    toplamOkuma,
    bitenOkuma,
    ortWpm,
    yazmaSayi,
    yazmaSerbestSayi,
    toplamYazmaKonu,
    konuSayi,
    konuTurSayi: konuGecmis.length,
    toplamRastgeleKonu,
    toplamGunluk,
    bitenGunluk,
    toplamIsSen,
    bitenIsSen,
    ogrenilenIsTerim,
    toplamIsTerim,
    toplamKonusmaSahne,
    bitenKonusmaShadow,
    konusmaRefleksSay,
    konusmaSonWpm,
    toplamPhrasal,
    ogrenilenPhrasal,
    phrasalRekor,
    sonCando,
  };
}

/** Öğrenme modüllerinin canlı ilerleme kartlarını oluşturur. */
function modulHubOlustur(ist) {
  const srsYuzde = ist.toplamKart ? Math.min(100, Math.round(((ist.toplamKart - ist.srsBekleyen) / ist.toplamKart) * 100)) : 0;
  const gramerYuzde = ist.toplamGramer ? Math.round((ist.bitenGramer / ist.toplamGramer) * 100) : 0;
  const okumaYuzde = ist.toplamOkuma ? Math.round((ist.bitenOkuma / ist.toplamOkuma) * 100) : 0;
  const yazmaYuzde = ist.toplamYazmaKonu ? Math.round((ist.yazmaSayi / ist.toplamYazmaKonu) * 100) : 0;
  const konuYuzde = ist.toplamRastgeleKonu ? Math.round((ist.konuSayi / ist.toplamRastgeleKonu) * 100) : 0;
  const gunlukYuzde = ist.toplamGunluk ? Math.round((ist.bitenGunluk / ist.toplamGunluk) * 100) : 0;
  const isYuzde = ist.toplamIsSen ? Math.round((ist.bitenIsSen / ist.toplamIsSen) * 100) : 0;
  const konusmaYuzde = ist.toplamKonusmaSahne ? Math.min(100, Math.round(((ist.bitenKonusmaShadow + ist.konusmaRefleksSay) / Math.max(20, ist.toplamKonusmaSahne)) * 100)) : 0;
  const phrasalYuzde = ist.toplamPhrasal ? Math.round((ist.ogrenilenPhrasal / ist.toplamPhrasal) * 100) : 0;
  const taramaYuzde = Math.round((ist.blokSay / 20) * 100);

  const sec = document.createElement('section');
  sec.className = 'kart';
  sec.innerHTML = `
    <div class="kart-baslik" style="margin-bottom:12px">
      <div>
        <h2>Çalışma Alanları</h2>
        <p class="kucuk-yazi" style="margin:3px 0 0">Dört becerideki canlı ilerlemen — istediğin modülden hemen devam et.</p>
      </div>
    </div>
    <div class="modul-hub-izgara">
      <a class="modul-hub-kart" href="#konusma">
        <div class="mh-ust">
          <strong>🎙️ Konuşma Stüdyosu</strong>
          <span class="hap ${ist.bitenKonusmaShadow + ist.konusmaRefleksSay > 0 ? 'ok' : 'mavi'}">${ist.konusmaSonWpm ? `${ist.konusmaSonWpm} k/dk` : `${ist.bitenKonusmaShadow}/${ist.toplamKonusmaSahne} sahne`}</span>
        </div>
        <div class="mh-alt">4 uzman modül: ${ist.toplamKonusmaSahne} sahneli Gölgeleme (Shadowing), Refleks &amp; Sözlü Çeviri kartları, Türkçe konuşanlara özel Telaffuz grupları ve 4/3/2 WPM analizi.</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${konusmaYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#gunluk">
        <div class="mh-ust">
          <strong>💬 Günlük Konuşma</strong>
          <span class="hap mavi">${ist.bitenGunluk} / ${ist.toplamGunluk}</span>
        </div>
        <div class="mh-alt">Restoran, kafe, havaalanı, otel, tanışma ve sosyal durumlar — aradığın kalıbı anında bul, sesli rol yap.</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${gunlukYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#is">
        <div class="mh-ust">
          <strong>💼 İş İngilizcesi</strong>
          <span class="hap mavi">${ist.bitenIsSen} / ${ist.toplamIsSen}</span>
        </div>
        <div class="mh-alt">Toplantı, sunum, mülakat, pazarlık, 12 düzenlenebilir e-posta/Slack şablonu ve diplomatik dil (${ist.ogrenilenIsTerim}/${ist.toplamIsTerim} terim).</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${isYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#phrasal">
        <div class="mh-ust">
          <strong>⚡ Phrasal Verbs &amp; Kalıplar</strong>
          <span class="hap ${ist.ogrenilenPhrasal > 0 ? 'ok' : ''}">${ist.ogrenilenPhrasal} / ${ist.toplamPhrasal}</span>
        </div>
        <div class="mh-alt">${ist.phrasalRekor ? `Quiz rekoru: %${ist.phrasalRekor} · ` : ''}A1’den C2’ye ${ist.toplamPhrasal} phrasal verb, eşdizim ve deyim; Türkçe tuzak uyarıları ve 10 soruluk pratik quizi.</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${phrasalYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#yazma">
        <div class="mh-ust">
          <strong>✍️ Yazma Stüdyosu</strong>
          <span class="hap mavi">${ist.yazmaSayi} / ${ist.toplamYazmaKonu}</span>
        </div>
        <div class="mh-alt">${ist.yazmaSerbestSayi ? `Serbest yazma: ${ist.yazmaSerbestSayi} tur · İskelet, bağlaç sayacı ve 2 tur kontrol.` : 'Sistemin konu önerileri, paragraf planı, canlı bağlaç sayacı ve 5 dk serbest yazma.'}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${yazmaYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#konu">
        <div class="mh-ust">
          <strong>🎲 Rastgele Konu &amp; Doğaçlama</strong>
          <span class="hap ${ist.konuTurSayi > 0 ? 'ok' : ''}">${ist.konuSayi} / ${ist.toplamRastgeleKonu}</span>
        </div>
        <div class="mh-alt">${ist.konuTurSayi ? `Toplam ${ist.konuTurSayi} doğaçlama turu tamamlandı.` : 'Rastgele konu çek, 30 sn düşün — 1-2-2 / 4-3-2 konuş veya 5 dk hızlı yaz!'}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${konuYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#kartlar">
        <div class="mh-ust">
          <strong>🗂️ Kelime kartları</strong>
          <span class="hap ${ist.srsBekleyen > 0 ? 'mavi' : 'ok'}">${ist.srsBekleyen > 0 ? `${ist.srsBekleyen} bekliyor` : 'Temiz'}</span>
        </div>
        <div class="mh-alt">${ist.toplamKart > 0 ? `Toplam ${ist.toplamKart} kart · Son 7 gün: ${ist.srs7.toplamTekrar} tekrar` : 'Henüz kart eklenmedi; örnek kartlarla veya NGSL havuzundan başla.'}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${srsYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#okuma">
        <div class="mh-ust">
          <strong>📖 Okuma parçaları</strong>
          <span class="hap">${ist.bitenOkuma} / ${ist.toplamOkuma}</span>
        </div>
        <div class="mh-alt">${ist.ortWpm ? `Ortalama hız: ${ist.ortWpm} kelime/dk` : 'A1–C2 seviyeli metinler, sesli dinleme, anlama soruları ve kelime ekleme.'}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${okumaYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#gramer">
        <div class="mh-ust">
          <strong>📘 Gramer modülü</strong>
          <span class="hap">${ist.bitenGramer} / ${ist.toplamGramer}</span>
        </div>
        <div class="mh-alt">${ist.gramerOrt ? `Ortalama test başarısı: %${ist.gramerOrt}` : 'A1–C2 arası 82 konu, Türkçe mantık anlatımı ve testler.'}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${gramerYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#tarama">
        <div class="mh-ust">
          <strong>📋 NGSL kelime taraması</strong>
          <span class="hap">${ist.blokSay} / 20 blok</span>
        </div>
        <div class="mh-alt">Yazılan: ${ist.yazilanSay} · Bilinmeyen (H): ${ist.hSay}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${taramaYuzde}%"></div></div>
      </a>
    </div>
  `;
  return sec;
}

/** Bugün sayfasının üstündeki gün şeridi: bugün seçili gelir, başka güne tıklanınca o günün görevleri açılır. */
function gunSeridiOlustur({ plan, p, gunler, hd, secili, bugun, h0 = false, onSec }) {
  const serit = document.createElement('div');
  serit.className = 'gun-serit bugun-serit';
  const tum = haftaGorevleri(plan, p);
  for (const t of gunler) {
    const gNo = haftaGunu(t);
    const ids = gunGorevleri(plan, p, gNo);
    const biten = ids.filter((id) => hd.yapilan[id]).length;
    const dk = tum.filter((g) => g.gun === gNo).reduce((top, g) => top + (Number(g.dk) || 0), 0);
    const tamam = ids.length > 0 && biten === ids.length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `gun-kutu${t === secili ? ' secili' : ''}${t === bugun ? ' bugun' : ''}${tamam ? ' tamam' : ''}`;
    btn.setAttribute('aria-pressed', String(t === secili));
    const nokta = gNo === 0 ? 'Kapanış' : !ids.length ? '—' : tamam ? '✓ Bitti' : `${biten}/${ids.length}<br>${dk} dk`;
    btn.setAttribute('aria-label', `${plan.gunAdlari[gNo]}: ${gNo === 0 ? 'hafta kapanışı' : `${ids.length} görevden ${biten} tanesi bitti, ${dk} dakika`}`);
    // Program başlamadan Hafta 0 tarihleri ileridedir; orada tarih yerine "Bugün" yazılır.
    const no = h0 ? (t === bugun ? 'Bugün' : '&nbsp;') : String(Number(t.slice(8)));
    btn.innerHTML = `<span class="gk-ad">${plan.gunKisa[gNo]}</span><span class="gk-no">${no}</span><span class="gk-nokta">${nokta}</span>`;
    btn.addEventListener('click', () => onSec(t));
    serit.appendChild(btn);
  }
  return serit;
}

function siradakiIsaretle(gKart, sira, toplam) {
  gKart.classList.add('sirada');
  const etiket = document.createElement('div');
  etiket.className = 'sirada-etiket';
  etiket.textContent = `Sıradaki görev${toplam > 1 ? ` · ${sira}/${toplam}` : ''}`;
  gKart.querySelector('.gorev-bilgi')?.prepend(etiket);
}

// Seçili gün yeniden çizimde korunur (görev işaretlenince sayfa baştan çizilir); gün değişince sıfırlanır.
const gunSecimi = { tarih: null, secili: null };

export function bugunCiz(kok, baglam, onizlemeTarih) {
  const { plan, haftalarVeri, durum, haftaYaz, harita, haftaRehberi } = baglam;
  const tarih = onizlemeTarih && /^\d{4}-\d{2}-\d{2}$/.test(onizlemeTarih) ? onizlemeTarih : baglam.bugunTarih();
  const k = konum(plan, tarih, durum.ayar);
  const ist = genelIstatistik(baglam, tarih);

  const gosterTk = k.durum === 'aktif' ? k.takvimHaftasi : 0;
  const gosterHd = haftaDurumuAl(durum, gosterTk);
  const gunler = haftaGunleri(plan, gosterTk, durum.ayar);


  // Pilot henüz başlamadıysa: zengin Dashboard düzeni
  if (k.durum === 'once') {
    const sol = document.createElement('div');
    sol.className = 'sutun-yigin';

    // Program başlamadan da "Bugün": Hafta 0 gün şeridi bugünün haftagünüyle seçili açılır,
    // altında yalnız seçili günün görevleri (bugünse önceki günlerden kalanlar da) durur.
    const h0Bugun = gunler.find((t) => haftaGunu(t) === haftaGunu(tarih)) || gunler[0];
    if (gunSecimi.tarih !== tarih) Object.assign(gunSecimi, { tarih, secili: null });
    let h0Secili = gunler.includes(gunSecimi.secili) ? gunSecimi.secili : h0Bugun;
    const bugunBaslik = document.createElement('div');
    bugunBaslik.className = 'bugun-baslik';
    const seritKap = document.createElement('div');
    const listeKap = document.createElement('div');
    listeKap.className = 'sutun-yigin';
    const h0Ciz = () => {
      gunSecimi.secili = h0Secili;
      const gNo = haftaGunu(h0Secili);
      const bugunMu = h0Secili === h0Bugun;
      const gunun = plan.hafta0.gorevler.filter((g) => g.gun === gNo);
      const kalan = bugunMu
        ? plan.hafta0.gorevler.filter((g) => !gosterHd.yapilan[g.id] && g.gun !== 0 && siraNo(g.gun) < siraNo(gNo))
        : [];
      const yapilacak = [...kalan, ...gunun.filter((g) => !gosterHd.yapilan[g.id])];
      const biten = gunun.filter((g) => gosterHd.yapilan[g.id]);
      const dk = yapilacak.reduce((t, g) => t + (Number(g.dk) || 0), 0);
      const ozet = yapilacak.length ? `${yapilacak.length} görev · ~${dk} dk` : gunun.length ? 'Bu günün görevleri bitti' : gNo === 0 ? 'Pazar kapanışı' : 'Görev yok';
      bugunBaslik.innerHTML = bugunMu
        ? `<h1 class="sayfa-baslik">Bugün</h1><span class="kucuk-yazi">${plan.gunAdlari[haftaGunu(tarih)]} · ${tarihGoster(tarih)} · Hafta 0 · <strong>${ozet}</strong></span>`
        : `<h1 class="sayfa-baslik">${plan.gunAdlari[gNo]}</h1><span class="kucuk-yazi">Hafta 0 · <strong>${ozet}</strong></span><button type="button" class="btn ince" id="bugune-don">Bugüne dön</button>`;
      bugunBaslik.querySelector('#bugune-don')?.addEventListener('click', () => { h0Secili = h0Bugun; h0Ciz(); });

      seritKap.replaceChildren(gunSeridiOlustur({
        plan, p: 0, gunler, hd: gosterHd, secili: h0Secili, bugun: h0Bugun, h0: true,
        onSec: (t) => { h0Secili = t; h0Ciz(); },
      }));

      listeKap.innerHTML = '';
      if (gNo === 0) {
        listeKap.appendChild(kapanisKartiOlustur({ baglam, p: 0, tk: 0 }));
      } else if (!yapilacak.length && !biten.length) {
        const bos = document.createElement('div');
        bos.className = 'uyari';
        bos.textContent = 'Bu gün için görev yok.';
        listeKap.appendChild(bos);
      }
      for (const g of [...yapilacak, ...biten]) {
        const gKart = gorevKartiOlustur({
          g,
          baglam,
          takvimHaftasi: 0,
          planHaftasi: 0,
          tarih,
          haftaBilgi: null,
          kaynakEtiketi: kalan.includes(g) ? `${plan.gunKisa[g.gun]}’den kaldı` : '',
          acik: g === yapilacak[0],
        });
        gKart.dataset.gorevId = String(g.id);
        if (g === yapilacak[0]) siradakiIsaretle(gKart, 1, yapilacak.length);
        listeKap.appendChild(gKart);
      }
    };
    h0Ciz();
    sol.appendChild(bugunBaslik);
    sol.appendChild(seritKap);
    sol.appendChild(listeKap);
    sol.classList.add('bugun-tek');
    kok.appendChild(sol);
    return;
  }

  if (k.durum === 'bitti') {
    const kart = document.createElement('section');
    kart.className = 'kart hero';
    kart.innerHTML = `
      <span class="hap ok">${plan.pilot.sonHafta} hafta tamamlandı</span>
      <h1 class="sayfa-baslik" style="margin-top:8px">${kacir(harita.ad)} (${kacir(harita.seviyeAraligi)}) tamamlandı!</h1>
      <p class="alt-yazi">Toplam <strong>${ist.biten}/${ist.toplam}</strong> görev (%${ist.yuzde}) tamamlandı. İlerleme ve ölçüm sonuçlarını İlerleme sayfasından inceleyebilir, bir sonraki seviye yol haritasına hemen geçebilirsin.</p>
      <div class="satir-btn" style="margin-top:14px">
        <a href="#secim" class="btn birincil">Yeni yol haritası seç →</a>
        <a href="#ilerleme" class="btn">İlerleme ve ölçümler</a>
        <a href="#yol" class="btn">Yol haritası</a>
      </div>
    `;
    kok.appendChild(kart);
    kok.appendChild(modulHubOlustur(ist));
    return;
  }

  // Aktif Dashboard (2 sütunlu)
  const tk = k.takvimHaftasi;
  const p = k.planHaftasi;
  const hd = haftaDurumuAl(durum, tk);
  const haftaBilgi = p === 0 ? null : haftalarVeri.haftalar.find((h) => h.no === p);
  const rehber = haftaRehberi[p];
  const gunKaydi = hd.gun[tarih] || {};
  const ankiAktif = p >= 1;
  const bitme = bitmeDurumu(plan, p, hd.yapilan);
  const oneri = bugunOnerisi({ plan, p, gunler, tarih, yapilan: hd.yapilan, gunKayit: hd.gun, ankiAktif });

  const sol = document.createElement('div');
  sol.className = 'sutun-yigin';

  // Sol üst: "Bugün" başlığı — günün adı, tarih, kalan görev sayısı ve süresi
  const bugunGorevleri = gunKaydi.kotuGun || oneri.kapanis
    ? []
    : oneri.liste.map((o) => gorevBul(plan, p, o.id)).filter(Boolean);
  const bugunDk = bugunGorevleri.reduce((t, g) => t + (Number(g.dk) || 0), 0);
  const bugunOzet = gunKaydi.kotuGun
    ? 'Kötü gün modu: yalnız küçük iş'
    : oneri.kapanis
      ? 'Pazar kapanışı'
      : bugunGorevleri.length
        ? `${bugunGorevleri.length} görev · ~${bugunDk} dk`
        : 'Bugünün görevleri bitti';
  const bugunBaslik = document.createElement('div');
  bugunBaslik.className = 'bugun-baslik';
  bugunBaslik.innerHTML = `
    <h1 class="sayfa-baslik">Bugün</h1>
    <span class="kucuk-yazi">${plan.gunAdlari[k.gun]} · ${tarihGoster(tarih)} · <strong>${bugunOzet}</strong></span>
  `;
  sol.appendChild(bugunBaslik);


  if (gunSecimi.tarih !== tarih) Object.assign(gunSecimi, { tarih, secili: null });
  let secili = gunler.includes(gunSecimi.secili) ? gunSecimi.secili : tarih;
  const seritKap = document.createElement('div');
  const listeKap = document.createElement('div');
  listeKap.className = 'sutun-yigin';
  const bugunOzetMetni = bugunBaslik.innerHTML;

  const digerGunCiz = () => {
    const gNo = haftaGunu(secili);
    const ids = gunGorevleri(plan, p, gNo);
    const gorevler = ids.map((id) => gorevBul(plan, p, id)).filter(Boolean);
    const dk = gorevler.filter((g) => !hd.yapilan[g.id]).reduce((t, g) => t + (Number(g.dk) || 0), 0);
    const kalanSay = gorevler.filter((g) => !hd.yapilan[g.id]).length;
    bugunBaslik.innerHTML = `<h1 class="sayfa-baslik">${plan.gunAdlari[gNo]}</h1><span class="kucuk-yazi">${tarihGoster(secili)} · <strong>${gNo === 0 ? 'Pazar kapanışı' : !gorevler.length ? 'Planlı görev yok' : kalanSay ? `${kalanSay} görev · ~${dk} dk` : 'Bu günün görevleri bitti'}</strong></span><button type="button" class="btn ince" id="bugune-don">Bugüne dön</button>`;
    bugunBaslik.querySelector('#bugune-don').addEventListener('click', () => { secili = tarih; listeCiz(); });
    if (gNo === 0) {
      listeKap.appendChild(kapanisKartiOlustur({ baglam, p, tk }));
      return;
    }
    if (!gorevler.length) {
      const bos = document.createElement('div');
      bos.className = 'uyari';
      bos.innerHTML = harita?.ozelMod === 'ielts'
        ? 'Bu gün için planlı görev yok — dinlenme veya serbest tekrar yapabilirsin. İstersen <a href="#ielts/writing">Writing</a> ya da <a href="#ielts/speaking">Speaking</a> pratiği yap veya <a href="#kartlar">kartlarını</a> tekrarla.'
        : 'Bu gün için planlı görev yok.';
      listeKap.appendChild(bos);
      return;
    }
    const sirali = [...gorevler.filter((g) => !hd.yapilan[g.id]), ...gorevler.filter((g) => hd.yapilan[g.id])];
    for (const g of sirali) {
      listeKap.appendChild(gorevKartiOlustur({ g, baglam, takvimHaftasi: tk, planHaftasi: p, tarih, haftaBilgi, kaynakEtiketi: '', acik: g === sirali[0] && !hd.yapilan[g.id] }));
    }
  };

  const bugunListeCiz = () => {
    bugunBaslik.innerHTML = bugunOzetMetni;
    if (gunKaydi.kotuGun) {
      const uy = document.createElement('div');
      uy.className = 'uyari yesil';
      uy.innerHTML = harita?.ozelMod === 'ielts'
        ? '<strong>Kötü gün modu açık (20 dk minimum oturum).</strong> Bugün yalnız 10 dk kolokasyon/hata kartı + 10 dk shadowing (veya 2 dk ses kaydı) günü kurtarır. Kalan görev sıkıştırılmaz.'
        : '<strong>Kötü gün modu açık.</strong> Bugün yalnız aşağıdaki küçük iş yeterli. Yapılmayan görevler silinmez; sonraki günlere ya da Cumartesiye kalır.';
      listeKap.appendChild(uy);
    } else {
      const ilkGelis = !Object.keys(hd.yapilan).length && !Object.keys(hd.gun || {}).length;
      if (ilkGelis && oneri.gerideGunler.length && !oneri.kapanis) {
        const uy = document.createElement('div');
        uy.className = 'uyari mavi';
        uy.innerHTML = '<strong>Hoş geldin.</strong> Yapman gereken tek şey sıradaki görevden başlamak. Üstteki günlere dokunursan haftanın kalanını görürsün.';
        listeKap.appendChild(uy);
      } else if (oneri.askida && !oneri.kapanis) {
        const uy = document.createElement('div');
        uy.className = 'uyari sari';
        uy.innerHTML = '<strong>İki gündür ara verdin.</strong> Sorun değil: bugün yalnız bugünün görevlerini yap, kalanlar Cumartesiye gider.';
        listeKap.appendChild(uy);
      } else if (oneri.gerideGunler.length && !oneri.kapanis) {
        const uy = document.createElement('div');
        uy.className = 'uyari mavi';
        const gunlerMetin = oneri.gerideGunler.map((t) => plan.gunKisa[haftaGunu(t)]).join(', ');
        uy.innerHTML = `<strong>Kalan iş var (${gunlerMetin}).</strong> En eskisini bugünün listesinin başına ekledik.${oneri.cumartesiye.length ? ` Kalan ${oneri.cumartesiye.length} görev Cumartesiye bırakıldı.` : ''}`;
        listeKap.appendChild(uy);
      }

      if (oneri.kapanis) {
        const adlar = (ids) => ids.map((id) => kacir(gorevBul(plan, p, id)?.ad || String(id))).join(', ');
        const paz = document.createElement('section');
        paz.className = 'kart';
        paz.innerHTML = `
          <h2>Hafta özeti</h2>
          <p class="alt-yazi">Hafta sonu özeti: <strong>${bitme.biten}/${bitme.toplam}</strong> görev bitti (hedef en az ${bitme.esik}).</p>
          ${oneri.telafi.length ? `<p class="alt-yazi"><strong>Bugün yetiştirebileceklerin (en çok 60 dk):</strong> ${adlar(oneri.telafi)}</p>${oneri.affedilen.length ? `<p class="alt-yazi"><strong>Bu hafta bırakabileceklerin:</strong> ${adlar(oneri.affedilen)}</p>` : ''}` : '<p class="alt-yazi">Telafi edilecek görev yok.</p>'}
        `;
        listeKap.appendChild(paz);
        listeKap.appendChild(kapanisKartiOlustur({ baglam, p, tk }));
      } else if (oneri.liste.length === 0) {
        const tamam = document.createElement('div');
        tamam.className = 'uyari yesil';
        tamam.innerHTML = harita?.ozelMod === 'ielts'
          ? '<strong>Bugünün IELTS görevleri tamamlandı!</strong> Enerjin varsa <a href="#ielts/writing">Writing</a> ya da <a href="#ielts/speaking">Speaking</a> pratiği yap veya <a href="#kartlar">kartlarını</a> tekrarla.'
          : '<strong>Bugünün görevleri tamamlandı!</strong> Fazla enerjin varsa aşağıdan kelime kartı çalışabilir, okuma parçası okuyabilir veya gramer testi çözebilirsin.';
        listeKap.appendChild(tamam);
      } else {
        let ilk = true;
        for (const oge of oneri.liste) {
          const g = gorevBul(plan, p, oge.id);
          if (!g) continue;
          const etiket = oge.kaynak === 'geride' && ilkGelis
            ? 'Haftanın ilk işi'
            : oge.kaynak === 'geride'
            ? `${plan.gunKisa[haftaGunu(oge.gun)]}’den kaldı`
            : oge.kaynak === 'yetisme'
              ? 'Yetişme'
              : '';
          const gKart = gorevKartiOlustur({
            g,
            baglam,
            takvimHaftasi: tk,
            planHaftasi: p,
            tarih,
            haftaBilgi,
            kaynakEtiketi: etiket,
            acik: ilk,
          });
          gKart.dataset.gorevId = String(g.id);
          if (ilk) {
            siradakiIsaretle(gKart, 1, oneri.liste.length);
            ilk = false;
          }
          listeKap.appendChild(gKart);
        }
      }

      // Bugün bitirilenler listenin altında işaretli kalır (yanlış işaret buradan geri alınır)
      if (!oneri.kapanis) {
        for (const [id, gun] of Object.entries(hd.yapilan)) {
          if (gun !== tarih) continue;
          const g = gorevBul(plan, p, Number.isNaN(Number(id)) ? id : Number(id));
          if (!g) continue;
          listeKap.appendChild(gorevKartiOlustur({ g, baglam, takvimHaftasi: tk, planHaftasi: p, tarih, haftaBilgi, kaynakEtiketi: '', acik: false }));
        }
      }
    }
  };

  function listeCiz() {
    gunSecimi.secili = secili;
    seritKap.replaceChildren(gunSeridiOlustur({
      plan, p, gunler, hd, secili, bugun: tarih,
      onSec: (t) => { secili = t; listeCiz(); },
    }));
    listeKap.innerHTML = '';
    if (secili === tarih) bugunListeCiz();
    else digerGunCiz();
  }
  listeCiz();
  sol.appendChild(seritKap);
  sol.appendChild(listeKap);

  // Görevlerin altında: her gün taban (kelime kartları + İngilizce temas)
  const tabanKart = document.createElement('section');
  tabanKart.className = 'kart';
  const bugunGorevYapildi = Object.values(hd.yapilan).includes(tarih);
  const temasTamam = !!gunKaydi.temas || bugunGorevYapildi;
  tabanKart.innerHTML = `
    <div class="kart-baslik">
      <div>
        <h2>Her günün küçük işi</h2>
        <p class="kucuk-yazi" style="margin:3px 0 0">Vaktin yoksa “Kötü gün”e bas: bugün yalnız bu kadarı yeter.</p>
      </div>
      <button type="button" class="btn ince${gunKaydi.kotuGun ? ' aktif-secim' : ''}" id="kotu-gun-btn">${gunKaydi.kotuGun ? 'Kötü gün açık' : 'Kötü gün'}</button>
    </div>
    <div class="taban-izgara">
      ${ankiAktif ? `
        <label class="taban-oge${gunKaydi.anki ? ' tamam' : ''}">
          <input type="checkbox" id="taban-anki"${gunKaydi.anki ? ' checked' : ''}>
          <span><span class="taban-ad">Kelime kartları</span><span class="taban-alt">~10 dk tekrar${ist.srsBekleyen ? ` (${ist.srsBekleyen} bekliyor)` : ''}</span></span>
        </label>
      ` : ''}
      <label class="taban-oge${temasTamam ? ' tamam' : ''}">
        <input type="checkbox" id="taban-temas"${temasTamam ? ' checked' : ''}>
        <span><span class="taban-ad">İngilizceyle temas</span><span class="taban-alt">${bugunGorevYapildi ? 'Bugünkü görevle tamam' : '~10 dk dizi, metin veya ses'}</span></span>
      </label>
    </div>
  `;
  tabanKart.querySelector('#taban-anki')?.addEventListener('change', (e) => {
    haftaYaz(tk, (h) => {
      h.gun[tarih] = { ...(h.gun[tarih] || {}), anki: e.target.checked };
    });
  });
  tabanKart.querySelector('#taban-temas')?.addEventListener('change', (e) => {
    haftaYaz(tk, (h) => {
      h.gun[tarih] = { ...(h.gun[tarih] || {}), temas: e.target.checked };
    });
  });
  tabanKart.querySelector('#kotu-gun-btn').addEventListener('click', () => {
    haftaYaz(tk, (h) => {
      const mevcut = h.gun[tarih] || {};
      h.gun[tarih] = { ...mevcut, kotuGun: !mevcut.kotuGun };
    });
  });
  sol.appendChild(tabanKart);
  const sureKarti = sureKartiOlustur(baglam, { planHaftasi: p });
  if (sureKarti) sol.appendChild(sureKarti);
  sol.classList.add('bugun-tek');
  kok.appendChild(sol);
}
