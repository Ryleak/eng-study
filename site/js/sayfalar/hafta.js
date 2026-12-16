// Hafta sayfası: üst künye ve açıklayıcı hafta rehberi. Görevler ve Pazar kapanış formu Bugün sayfasındadır.

import {
  konum,
  haftaGunleri,
  bitmeDurumu,
  planHaftasininTakvimi,
} from '../lib/takvim.js';
import { haftaDurumuAl } from '../lib/depo.js';
import { kapanisRaporuUret } from '../lib/rapor.js';
import { kacir } from '../lib/md.js';
import { haftaDiziBilgisi } from '../lib/dizi.js';
import { son7GunIstatistik, odakHataHesapla } from '../lib/srs.js';
import { siteRehberiBul } from '../lib/ieltsAnaliz.js';
import { birlestirmeSeti } from '../lib/haritalar.js';
import { haftaBolGirdi } from '../lib/bolGirdi.js';
import { candoSeciciOlustur, tarihGoster } from './bugun.js';

export function haftaCiz(kok, baglam, param) {
  const { plan, haftalarVeri, durum, harita, modulRehberi, haftaRehberi, gramerSifirdanAktif } = baglam;
  const simdi = baglam.bugunTarih();
  const k = konum(plan, simdi, durum.ayar);
  const varsayilanP = k.durum === 'aktif' ? k.planHaftasi : 0;
  const p = param !== undefined && /^\d+$/.test(param)
    ? Math.max(0, Math.min(plan.pilot.sonHafta, Number(param)))
    : varsayilanP;
  const tk = k.durum === 'aktif' && k.planHaftasi === p ? k.takvimHaftasi : planHaftasininTakvimi(plan, p);

  const hd = haftaDurumuAl(durum, tk);
  const gunler = haftaGunleri(plan, tk, durum.ayar);
  const haftaBilgi = p === 0 ? null : haftalarVeri.haftalar.find((h) => h.no === p);
  const rehber = haftaRehberi[p];
  const modul = modulRehberi.find((m) => m.haftalar.includes(p));
  const bitme = bitmeDurumu(plan, p, hd.yapilan);
  const yuzde = bitme.toplam ? Math.round((bitme.biten / bitme.toplam) * 100) : 0;

  // 0. Doğrudan hafta seçici şeridi (H00 – H{sonHafta})
  const secici = document.createElement('nav');
  secici.className = 'hafta-secici';
  secici.setAttribute('aria-label', 'Hafta seç');
  for (let i = 0; i <= plan.pilot.sonHafta; i++) {
    const iBilgi = i === 0 ? null : haftalarVeri.haftalar.find((h) => h.no === i);
    const olcumMu = i === 0 || !!iBilgi?.olcum;
    const iTk = planHaftasininTakvimi(plan, i);
    const iBitme = bitmeDurumu(plan, i, haftaDurumuAl(durum, iTk).yapilan);
    const tamam = iBitme.biten >= iBitme.esik;
    const iRehber = haftaRehberi[i];
    const a = document.createElement('a');
    a.href = `#hafta/${i}`;
    a.className = `hafta-hap${i === p ? ' aktif' : ''}${olcumMu ? ' olcum' : ''}${tamam && i !== p ? ' tamam' : ''}`;
    a.textContent = String(i);
    a.setAttribute('aria-label', `Hafta ${i}`);
    a.title = `Hafta ${i} — ${iRehber ? iRehber.kisaBaslik : ''} (${iBitme.biten}/${iBitme.toplam})`;
    secici.appendChild(a);
  }
  kok.insertAdjacentHTML('beforeend', '<div class="bolum-baslik" style="margin-top:0">Hafta seç</div>');
  kok.appendChild(secici);

  // 1. Üst hafta başlığı ve amaç özeti
  const ust = document.createElement('section');
  ust.className = 'kart hero';
  ust.innerHTML = `
    <div class="kart-baslik">
      <div>
        <div class="gorev-meta" style="margin-top:0;margin-bottom:8px">
          <span class="hap mavi">${kacir(harita.kisaAd || harita.ad)}</span>
          ${modul ? `<span class="hap">${kacir(modul.ad)}</span>` : ''}
          <span class="hap">${tarihGoster(gunler[0])} – ${tarihGoster(gunler[6])}</span>
          ${gramerSifirdanAktif && p >= 1 ? '<span class="hap ok">Sıfırdan Gramer</span>' : ''}
          ${haftaBilgi?.olcum ? `<span class="hap warn">📏 ${kacir(haftaBilgi.olcum.tur)}</span>` : ''}
          ${p === 0 ? '<span class="hap warn">📏 Başlangıç ölçümü</span>' : ''}
        </div>
        <h1 class="sayfa-baslik">Hafta ${p} — ${kacir(rehber ? rehber.kisaBaslik : (p === 0 ? plan.hafta0.baslik : haftaBilgi.yapi))}</h1>
        ${rehber ? `<p class="alt-yazi">${kacir(rehber.amac)}</p>` : ''}
      </div>
      <div class="satir-btn">
        ${p > 0 ? `<a class="btn ince" href="#hafta/${p - 1}">← Hafta ${p - 1}</a>` : ''}
        ${p < plan.pilot.sonHafta ? `<a class="btn ince" href="#hafta/${p + 1}">Hafta ${p + 1} →</a>` : ''}
      </div>
    </div>
    <div class="cubuk-sar"><div class="cubuk-ic" style="width:${yuzde}%"></div></div>
    <div class="kucuk-yazi" style="margin-top:8px">
      Biten görev: <strong>${bitme.biten}/${bitme.toplam}</strong> (%${yuzde}) ·
      ${bitme.biten >= bitme.esik ? '<strong>Hedef tamam, sonraki haftaya hazırsın</strong>' : `Bu haftanın hedefi en az <strong>${bitme.esik} görev</strong>. Yetişmezse <a href="#ayarlar">Ayarlar</a>’dan başlangıç tarihini bir hafta ileri alıp haftayı tekrar edebilirsin`}
      ${haftaBilgi ? ` · Hedef: <strong>${kacir(haftaBilgi.candoMetin)}</strong> · Günlük yeni kart: <strong>${haftaBilgi.yeniKart}</strong>` : ''}
    </div>
  `;
  kok.appendChild(ust);

  // 2. Açıklayıcı Hafta Rehberi (Bu haftanın 6 temel taşı + kazanım + Türkçe tuzağı)
  const rehberKart = document.createElement('details');
  rehberKart.className = 'kart rehber-katla';
  if (p === 0) {
    rehberKart.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:10px">
        <div>
          <h2>Bu Hafta Neler Yapacaksın?</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Hafta 0, ${kacir(harita.ad)} (${kacir(harita.sureEtiket)}) programının temelini atar.</p>
        </div>
        <a href="#yol" class="btn ince">Tüm yol haritası</a>
      </div>
      <div class="hafta-ozet-izgara">
        ${plan.hafta0.gorevler.map((g, idx) => `
          <div class="hafta-ozet-kutu">
            <div class="ho-etiket">${idx + 1}. ${kacir(plan.gunAdlari[g.gun])} (~${g.dk} dk)</div>
            <div class="ho-deger">${kacir(g.ad)}</div>
            <div class="ho-alt">${kacir(g.kisa)}</div>
          </div>
        `).join('')}
      </div>
      ${rehber ? `
        <div class="uyari mavi" style="margin-top:12px">
          <strong>Hafta sonu kazanımı:</strong> ${kacir(rehber.kazanim)}<br>
          <span class="kucuk-yazi" style="display:inline-block;margin-top:4px"><strong>İpucu:</strong> ${kacir(rehber.ipucu)}</span>
        </div>
      ` : ''}
    `;
  } else if (harita.ozelMod === 'ielts' && haftaBilgi.ieltsDetay) {
    const d = haftaBilgi.ieltsDetay;
    const links = Array.isArray(haftaBilgi.links) ? haftaBilgi.links : [];
    const rehberler = [];
    const gorulen = new Set();
    for (const lk of links) {
      const r = siteRehberiBul(lk.u, baglam.ieltsVeri?.siteRehberleri);
      if (r && !gorulen.has(r.id)) { gorulen.add(r.id); rehberler.push(r); }
    }
    rehberKart.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:10px">
        <div>
          <h2>Bu Haftanın IELTS Academic Aksiyon Planı (${tarihGoster(gunler[0])} – ${tarihGoster(gunler[6])})</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Bu haftanın 4 beceri hedefleri, bağlantıları ve site kullanım adımları.</p>
        </div>
      </div>
      <div class="satir-btn" style="margin:0 0 12px">
        <a href="#ielts" class="btn birincil ince">IELTS merkezi →</a>
        <a href="#yol" class="btn ince">35 Hafta Haritası</a>
      </div>
      <div class="hafta-ozet-izgara">
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">Listening &amp; Reading</div>
          <div class="ho-deger">${kacir(d.lr)}</div>
        </div>
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">Writing (yaz + yeniden yaz)</div>
          <div class="ho-deger">${kacir(d.w)}</div>
        </div>
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">Speaking &amp; Shadowing</div>
          <div class="ho-deger">${kacir(d.s)}</div>
        </div>
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">Kelime &amp; Haftanın Hedefi</div>
          <div class="ho-deger">${kacir(d.gk || '')}</div>
        </div>
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">Gramer</div>
          <div class="ho-deger">${(haftaBilgi.gramerIds || []).length
            ? (haftaBilgi.gramerIds || []).map((g) => `<a href="#gramer/${kacir(g.id)}">${kacir(g.ad)}</a>`).join(' · ')
            : kacir(haftaBilgi.yapi || '')}</div>
        </div>
      </div>
      ${links.length ? `<div class="satir-btn" style="margin-top:12px">${links.map((lk) => `<a class="btn ince" href="${kacir(lk.u)}" target="_blank" rel="noopener noreferrer">${kacir(lk.l)} ↗</a>`).join('')}</div>` : ''}
      ${rehberler.length ? `
        <details class="ielts-rehber-kutu" style="margin-top:12px">
          <summary>Gittiğin sitelerde neyi açacaksın? (${rehberler.map((r) => kacir(r.ad.split(' (')[0])).join(' · ')})</summary>
          ${rehberler.map((r) => `
            <div class="ielts-rehber-bolum">
              <strong>${kacir(r.ad)}</strong>
              <ol class="gorev-adimlar" style="margin-top:4px">${r.adimlar.map((a) => `<li>${kacir(a)}</li>`).join('')}</ol>
            </div>
          `).join('')}
        </details>
      ` : ''}
      ${haftaBilgi.olcum ? `<div class="uyari sari" style="margin-top:12px"><strong>📏 ${kacir(haftaBilgi.olcum.tur)}:</strong> ${kacir(haftaBilgi.olcum.ayrinti)}</div>` : ''}
    `;
  } else {
    const gramerLinkler = (rehber?.gramerIds || [])
      .map((g) => `<a class="btn ince" href="#gramer/${kacir(g.id)}">📘 ${kacir(g.seviye ? `${g.seviye} · ${g.ad}` : g.ad)}</a>`)
      .join('');
    const birlestirmeHafta = birlestirmeSeti(p, plan.pilot.sonHafta);
    const bolGirdi = plan.gorevler.some((g) => g.girdi)
      ? haftaBolGirdi({ harita, haftalarVeri, rehber: haftaRehberi, no: p })
      : null;
    const bolGirdiKutu = !bolGirdi ? '' : `
        <div class="hafta-ozet-kutu hafta-bol-girdi">
          <div class="ho-etiket">Bol okuma ve dinleme (4 oturum, ~2 saat)</div>
          <ul class="bol-girdi-liste">${plan.gorevler.filter((g) => g.girdi).map((g) => {
            const o = bolGirdi[g.girdi];
            const bag = (x, dis) => `<a href="${kacir(x.url)}"${dis ? ' target="_blank" rel="noopener noreferrer"' : ''}>${kacir(x.ad)}${dis ? ' ↗' : ''}</a>`;
            return `<li><span class="kucuk-yazi">${plan.gunKisa[g.gun]} · ${kacir(g.ad)}</span>${bag(o, o.dis)}${o.ek ? bag(o.ek, true) : ''}</li>`;
          }).join('')}</ul>
        </div>`;
    rehberKart.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:10px">
        <div>
          <h2>Bu Haftanın İçeriği ve Hedefleri</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Aşağıdaki ${bolGirdi ? 7 : 6} parça bu haftaki ${plan.gorevler.length} görevin tamamını besler.</p>
        </div>
        <a href="#yol" class="btn ince">Yol haritası</a>
      </div>
      <div class="hafta-ozet-izgara">
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">Dil bilgisi yapısı (Görev 1)</div>
          <div class="ho-deger">${kacir(haftaBilgi.yapi)}</div>
          ${gramerLinkler ? `<div class="satir-btn" style="margin-top:8px">${gramerLinkler}</div>` : ''}
        </div>
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">Bağlama adımı (Cümle birleştirme)</div>
          <div class="ho-deger">${kacir(haftaBilgi.baglama === '—' ? 'Önceki haftaların tüm bağlaçları' : haftaBilgi.baglama)}</div>
          <div class="ho-alt">Yazma ve konuşmada cümleleri akıcı biçimde birbirine bağlamanı sağlar.</div>
          ${!harita.cocukModu ? `<div class="satir-btn" style="margin-top:8px"><a class="btn ince" href="#yazma/birlestirme-${birlestirmeHafta}">🔗 Cümle Birleştirme</a></div>` : ''}
        </div>
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">Odak &amp; Dikkat Noktası</div>
          <div class="ho-deger">${kacir(haftaBilgi.aktarim)}</div>
          ${rehber ? `<div class="ho-alt">${kacir(rehber.ipucu)}</div>` : ''}
        </div>
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">${harita.cocukModu ? 'Yazı / Mini Proje' : 'Yazı görevi'}</div>
          <div class="ho-deger">${kacir(haftaBilgi.yazi)}</div>
          <div class="ho-alt">${harita.cocukModu ? 'Haftanın yeni kelimelerini ve kalıbını kendi cümlelerinde kullan.' : 'Haftanın gramer yapısını ve bağlaçlarını kullanarak yazar, öz-kontrol listesiyle düzeltirsin.'}</div>
          <div class="satir-btn" style="margin-top:8px">
            <a class="btn ince" href="#yazma">✍️ Yazma Stüdyosu</a>
            ${haftaBilgi.no > 0 && !harita.cocukModu ? `<a class="btn ince" href="#yazma/hafta-${haftaBilgi.no}">📝 Haftanın ek yazıları</a>` : ''}
            ${harita.id === 'is-b1-c1' ? '<a class="btn ince" href="#is">💼 İş Mailleri</a>' : ''}
          </div>
        </div>
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">Konuşma senaryosu</div>
          <div class="ho-deger">${kacir(haftaBilgi.senaryo)}</div>
          ${haftaBilgi.model ? `
            <div class="ho-alt">
              <strong>Model ders:</strong> <a href="${kacir(haftaBilgi.model.url)}" target="_blank" rel="noopener noreferrer">${kacir(haftaBilgi.model.kod)} · ${kacir(haftaBilgi.model.baslik)} ↗</a>
              ${haftaBilgi.modelNeden && haftaBilgi.modelNeden !== '—' ? ` — ${kacir(haftaBilgi.modelNeden)}` : ''}
            </div>
          ` : `<div class="ho-alt">${haftaBilgi.olcum ? 'Ölçüm haftası: kendi doğal üretimini test edersin.' : 'Günlük/İş konuşma senaryoları ve sesli modla yüksek sesle pratik yap.'}</div>`}
          <div class="satir-btn" style="margin-top:8px">
            ${haftaBilgi.no > 0 && !harita.cocukModu ? `<a class="btn ince" href="#konusma/hafta-${haftaBilgi.no}">🗓️ Haftanın konuşma seti</a>` : ''}
            <a class="btn ince" href="#konusma/shadowing">🎧 Gölgeleme (Shadowing)</a>
            <a class="btn ince" href="#konusma/refleks">⚡ Refleks</a>
            <a class="btn ince" href="#konusma/akicilik">⏱️ 4/3/2 &amp; Analiz</a>
            <a class="btn ince" href="${harita.id === 'is-b1-c1' ? '#is' : '#gunluk'}">💬 Senaryolar</a>
            <a class="btn ince" href="#konu">🎲 Rastgele Konu</a>
          </div>
        </div>
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">${harita.cocukModu ? 'Hikâye, Video & Kartlar' : 'Okuma, Dizi & Kelime Kartları'}</div>
          <div class="ho-deger">${kacir(haftaBilgi.okuma)}</div>
          <div class="ho-alt">
            ${rehber?.medyaNot
              ? `Öneri: <strong>${kacir(rehber.medyaNot)}</strong>`
              : (() => {
                  const db = haftaDiziBilgisi(durum, haftaBilgi);
                  return `Dizi: <strong>${kacir(db.diziAd)} ${kacir(db.gorev5)} &amp; ${kacir(db.gorev11)}</strong>`;
                })()} ·
            Kart: <strong>${haftaBilgi.yeniKart} yeni/gün</strong>
          </div>
          <div class="satir-btn" style="margin-top:8px">
            <a class="btn ince" href="#okuma/hafta-${haftaBilgi.no}">📖 Haftanın okumaları (${kacir(rehber?.okumaSeviye || 'B1')})</a>
            <a class="btn ince" href="#kartlar">🃏 Kartlar</a>
            <a class="btn ince" href="#phrasal/hafta-${haftaBilgi.no}">⚡ Haftanın kalıpları</a>
          </div>
        </div>${bolGirdiKutu}
      </div>
      ${haftaBilgi.olcum ? `
        <div class="uyari sari" style="margin-top:12px">
          <strong>📏 ${kacir(haftaBilgi.olcum.tur)}:</strong> ${kacir(haftaBilgi.olcum.ayrinti)}
        </div>
      ` : ''}
      ${rehber ? `
        <div class="uyari yesil" style="margin-top:12px">
          <strong>Hafta sonu kazanımı:</strong> ${kacir(rehber.kazanim)}
        </div>
      ` : ''}
    `;
  }
  // Katlanır: başlık özet satırı olur, içerik altında. İçinde bulunulan haftada
  // kapalı gelir (önce bugünün görevleri), diğer haftalarda açık.
  {
    const baslik = rehberKart.querySelector('.kart-baslik');
    const ozet = document.createElement('summary');
    ozet.className = 'rehber-ozet';
    baslik.style.marginBottom = '0';
    ozet.appendChild(baslik);
    ozet.insertAdjacentHTML('beforeend', '<svg class="grup-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>');
    const govde = document.createElement('div');
    govde.className = 'rehber-govde';
    while (rehberKart.firstChild) govde.appendChild(rehberKart.firstChild);
    rehberKart.append(ozet, govde);
    rehberKart.open = !gunler.includes(simdi);
  }
  kok.appendChild(rehberKart);
}

/** Pazar kapanış formu (Bugün ve Haftalar sayfalarında ortak). */
export function kapanisKartiOlustur({ baglam, p, tk }) {
  const { plan, haftalarVeri, durum, haftaYaz, harita, gramerSifirdanAktif } = baglam;
  const simdi = baglam.bugunTarih();
  const hd = haftaDurumuAl(durum, tk);
  const bitme = bitmeDurumu(plan, p, hd.yapilan);

  const kapanisKart = document.createElement('section');
  kapanisKart.className = 'kart';
  kapanisKart.innerHTML = `
    <h2>Pazar kapanış formu (~20 dk)</h2>
    <p class="alt-yazi">Hafta bittiğinde bu formu doldur; yazdıkların burada kayıtlı kalır. <strong>Kapanış raporunu göster</strong> düğmesi haftanın özetini (biten görevler, telafi, hata defteri, kartlar) bu sayfada açar.</p>
    <div class="uyari" style="margin-top:12px">
      <strong>Hafta sonu karar kuralları:</strong>
      ${p === 0
        ? `Hafta 0 için en az ${bitme.esik}/${bitme.toplam} görev bittiğinde 1. haftaya geçilir.`
        : `En az ${bitme.esik}/${bitme.toplam} görev bittiğinde sonraki haftaya ilerlenir; eksik kalan görevler sıkıştırılmadan telafi edilir.`}
    </div>
    <div id="kapanis-alanlar" style="margin-top:12px"></div>
    <div class="satir-btn" style="margin-top:18px;flex-wrap:wrap;gap:8px">
      <button type="button" class="btn birincil" id="rapor-onizle">Kapanış raporunu göster</button>
      ${p >= 1 ? '<button type="button" class="btn ince" id="rapor-oto-doldur">⚡ Yazı &amp; Doğaçlamalarımı Otomatik Çek</button>' : ''}
    </div>
    <div id="rapor-kutu" hidden style="margin-top:14px"></div>
  `;

  const alanlarKap = kapanisKart.querySelector('#kapanis-alanlar');
  const formAlanlari = p === 0 ? plan.hafta0.kapanisFormu : plan.kapanisFormu;
  for (const a of formAlanlari) {
    if (a.tur === 'cando') {
      alanlarKap.appendChild(candoSeciciOlustur({ haftalarVeri, plan, hd, takvimHaftasi: tk, haftaYaz }));
      continue;
    }
    const sar = document.createElement('div');
    sar.className = 'alan';
    const uid = `kap-${tk}-${a.id}`;
    const deger = hd.kapanis[a.id] ?? '';
    if (a.tur === 'metin') {
      sar.innerHTML = `<label for="${uid}">${kacir(a.ad)}</label><textarea id="${uid}">${kacir(deger)}</textarea>`;
    } else {
      sar.innerHTML = `<label for="${uid}">${kacir(a.ad)}</label><input id="${uid}" type="${a.tur === 'sayi' ? 'number' : 'text'}" value="${kacir(deger)}">`;
    }
    const girdi = sar.querySelector('input, textarea');
    girdi.addEventListener('input', () => {
      haftaYaz(tk, (h) => {
        h.kapanis[a.id] = girdi.value;
      }, false);
    });
    alanlarKap.appendChild(sar);
  }

  const raporUret = () => kapanisRaporuUret({
    plan,
    haftalarVeri,
    taramaVeri: baglam.taramaVeri,
    durum: baglam.durum,
    takvimHaftasi: tk,
    planHaftasi: p,
    harita,
    gramerSifirdanAktif,
  });

  kapanisKart.querySelector('#rapor-oto-doldur')?.addEventListener('click', () => {
    const eklenenler = [];
    const hYazma = (baglam.yazmaVeri?.haftalik || []).find((x) => x.hafta === p);
    const taslak = hYazma ? baglam.durum.yazma?.taslaklar?.[hYazma.id] : null;
    const son432 = (baglam.durum.konusma?.akicilik || [])[0] || null;
    const sonAnaliz = (baglam.durum.konusma?.analizler || [])[0] || null;
    const sonKonusma = (baglam.durum.konular?.gecmis || []).find((g) => g.mod === 'konus' && g.kelime > 0);
    const odakBilgi = odakHataHesapla(baglam.durum.hataDefteri || []);
    const srs7 = son7GunIstatistik(baglam.durum.kartlar?.gecmis, simdi);

    haftaYaz(tk, (h) => {
      if (taslak?.ilkTur?.trim() && !h.kayit.yaziIlk?.trim()) {
        h.kayit.yaziIlk = taslak.ilkTur.trim();
        eklenenler.push('Yazı 1. tur');
      }
      if (taslak?.ikinciTur?.trim() && !h.kayit.yaziYeni?.trim()) {
        h.kayit.yaziYeni = taslak.ikinciTur.trim();
        eklenenler.push('Yazı 2. tur');
      }
      if (!h.kayit.dortUcIki) {
        const sonTurKelime = son432?.turlar?.[2]?.kelime || son432?.turlar?.[1]?.kelime || son432?.turlar?.[0]?.kelime || 0;
        if (sonTurKelime > 0) {
          h.kayit.dortUcIki = String(sonTurKelime);
          eklenenler.push(`4/3/2 (${sonTurKelime} k.${son432.sonWpm ? ` · ${son432.sonWpm} k/dk` : ''})`);
        } else if (sonKonusma) {
          h.kayit.dortUcIki = String(sonKonusma.kelime);
          eklenenler.push(`4/3/2 (${sonKonusma.kelime} k.)`);
        }
      }
      if (sonAnaliz?.metin && !h.kayit.konusmaMetni?.trim()) {
        h.kayit.konusmaMetni = sonAnaliz.metin;
        eklenenler.push('Konuşma dökümü');
      }
      if (odakBilgi.odak && !h.kapanis.zorlandigim?.trim()) {
        h.kapanis.zorlandigim = `${odakBilgi.odak.kod} — ${odakBilgi.odak.ad}`;
        eklenenler.push(`Odak hata (${odakBilgi.odak.kod})`);
      }
      if (srs7.ortalama > 0 && !h.kapanis.ankiOrt) {
        h.kapanis.ankiOrt = String(Math.round(srs7.ortalama));
        eklenenler.push(`Kart ort. (${Math.round(srs7.ortalama)}/gün)`);
      }
    }, false);

    baglam.bildir(
      eklenenler.length
        ? `Otomatik çekildi: ${eklenenler.join(', ')} (rapora eklendi)`
        : 'Tüm alanlar zaten dolu veya bu hafta için yeni taslak bulunamadı; ek modül aktivitelerin rapora otomatik dahil edilir.'
    );
    kapanisKart.replaceWith(kapanisKartiOlustur({ baglam, p, tk }));
  });

  const raporKutu = kapanisKart.querySelector('#rapor-kutu');
  kapanisKart.querySelector('#rapor-onizle').addEventListener('click', () => {
    const ac = raporKutu.hidden;
    raporKutu.hidden = !ac;
    if (ac) {
      raporKutu.innerHTML = `<div class="kod-kutu"><button type="button" class="kopyala-btn" data-kopyala>Kopyala</button><pre><code>${kacir(raporUret())}</code></pre></div>`;
    }
  });

  return kapanisKart;
}
