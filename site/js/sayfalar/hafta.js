// Hafta sayfası: üst künye, açıklayıcı hafta rehberi ve 3 alt sekme (Görevler | Paket | Kapanış).

import {
  konum,
  haftaGunleri,
  haftaGorevleri,
  gunGorevleri,
  haftaGunu,
  bitmeDurumu,
  planHaftasininTakvimi,
} from '../lib/takvim.js';
import { haftaDurumuAl } from '../lib/depo.js';
import { kapanisRaporuUret } from '../lib/rapor.js';
import { mdToHtml, kacir } from '../lib/md.js';
import { KOL_ACIKLAMA } from '../lib/haftaRehber.js';
import { haftaDiziBilgisi } from '../lib/dizi.js';
import { son7GunIstatistik, odakHataHesapla } from '../lib/srs.js';
import { gorevKartiOlustur, candoSeciciOlustur, tarihGoster } from './bugun.js';

export function haftaCiz(kok, baglam, param) {
  const { plan, haftalarVeri, taramaVeri, durum, haftaYaz, paketGetir, panoyaKopyala, harita, modulRehberi, haftaRehberi, gramerSifirdanAktif } = baglam;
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
    a.textContent = `H${String(i).padStart(2, '0')}`;
    a.title = `Hafta ${String(i).padStart(2, '0')} — ${iRehber ? iRehber.kisaBaslik : ''} (${iBitme.biten}/${iBitme.toplam})`;
    secici.appendChild(a);
  }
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
        <h1 class="sayfa-baslik">Hafta ${String(p).padStart(2, '0')} — ${kacir(rehber ? rehber.kisaBaslik : (p === 0 ? plan.hafta0.baslik : haftaBilgi.yapi))}</h1>
        ${rehber ? `<p class="alt-yazi">${kacir(rehber.amac)}</p>` : ''}
      </div>
      <div class="satir-btn">
        ${p > 0 ? `<a class="btn ince" href="#hafta/${p - 1}">← H${String(p - 1).padStart(2, '0')}</a>` : ''}
        ${p < plan.pilot.sonHafta ? `<a class="btn ince" href="#hafta/${p + 1}">H${String(p + 1).padStart(2, '0')} →</a>` : ''}
      </div>
    </div>
    <div class="cubuk-sar"><div class="cubuk-ic" style="width:${yuzde}%"></div></div>
    <div class="kucuk-yazi" style="margin-top:8px">
      Biten görev: <strong>${bitme.biten}/${bitme.toplam}</strong> (%${yuzde}) ·
      Hafta sonu kararı: <strong>${bitme.karar}</strong> (eşik ${bitme.esik}/${bitme.toplam})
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
  } else {
    const gramerLinkler = (rehber?.gramerIds || [])
      .map((g) => `<a class="btn ince" href="#gramer/${kacir(g.id)}">📘 ${kacir(g.seviye ? `${g.seviye} · ${g.ad}` : g.ad)}</a>`)
      .join('');
    const birlestirmeHafta = Math.min(12, p);
    rehberKart.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:10px">
        <div>
          <h2>Bu Haftanın İçeriği ve Hedefleri</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Aşağıdaki 6 parça bu haftaki ${plan.gorevler.length} görevin tamamını besler.</p>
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
          <div class="ho-alt">${harita.cocukModu ? 'Haftanın yeni kelimelerini ve kalıbını kendi cümlelerinde kullan.' : 'Haftanın gramer yapısını ve bağlaçlarını kullanarak yazıp yapay zekâ ile revize edersin.'}</div>
          <div class="satir-btn" style="margin-top:8px">
            <a class="btn ince" href="#yazma">✍️ Yazma Stüdyosu</a>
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
            <a class="btn ince" href="#konusma/shadowing">🎧 Shadowing Lab</a>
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
            <a class="btn ince" href="#okuma">📖 Okuma (${kacir(rehber?.okumaSeviye || 'B1')})</a>
            <a class="btn ince" href="#kartlar">🃏 Kartlar</a>
            ${!harita.cocukModu ? '<a class="btn ince" href="#phrasal">⚡ Phrasal</a>' : ''}
          </div>
        </div>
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

  // 3. Üç ayrı alt sekme
  let altSekme = 'gorevler'; // 'gorevler' | 'paket' | 'kapanis'
  const sekmeBar = document.createElement('div');
  sekmeBar.className = 'sekme-bar';
  sekmeBar.setAttribute('role', 'tablist');
  const icerikKap = document.createElement('div');
  icerikKap.className = 'sutun-yigin';
  kok.appendChild(sekmeBar);
  kok.appendChild(icerikKap);

  function sekmeleriCiz() {
    const sekmeler = [
      ['gorevler', `Görevler (${bitme.biten}/${bitme.toplam})`],
      ['paket', 'Haftalık Paket'],
      ['kapanis', 'Pazar Kapanışı'],
    ];
    sekmeBar.innerHTML = sekmeler
      .map(([id, ad]) => `<button type="button" role="tab" aria-selected="${altSekme === id}" class="sekme-btn${altSekme === id ? ' aktif' : ''}" data-s="${id}">${ad}</button>`)
      .join('');
    sekmeBar.querySelectorAll('.sekme-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        altSekme = btn.dataset.s;
        sekmeleriCiz();
      });
    });

    icerikKap.innerHTML = '';
    if (altSekme === 'gorevler') gorevlerSekmesi();
    else if (altSekme === 'paket') paketSekmesi();
    else kapanisSekmesi();
  }

  function gorevlerSekmesi() {
    // İçinde bulunulan haftada sayfa bugünün görevleriyle açılır; tüm hafta bir tık uzakta.
    let seciliGun = gunler.includes(simdi) ? simdi : 'hepsi';
    const serit = document.createElement('div');
    serit.className = 'gun-serit';
    const listeKap = document.createElement('div');
    listeKap.className = 'sutun-yigin';

    // 4 Kol açıklaması (küçük rehber şeridi)
    if (p >= 1) {
      const kolBar = document.createElement('div');
      kolBar.className = 'kol-serit';
      kolBar.innerHTML = KOL_ACIKLAMA
        .map((kol) => `<span class="kol-serit-oge"><span class="hap kol-${kacir(kol.kod)}">${kacir(kol.kod)}</span><span>${kacir(kol.ad)}</span></span>`)
        .join('');
      icerikKap.appendChild(kolBar);
    }

    function gunListesiCiz() {
      serit.innerHTML = '';
      const tumGorevler = haftaGorevleri(plan, p);
      for (const t of gunler) {
        const gNo = haftaGunu(t);
        const ids = gunGorevleri(plan, p, gNo);
        const bitenSayi = ids.filter((id) => hd.yapilan[id]).length;
        const gunDk = tumGorevler.filter((g) => g.gun === gNo).reduce((top, g) => top + (g.dk || 0), 0);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `gun-kutu${seciliGun === t ? ' secili' : ''}${t === simdi ? ' bugun' : ''}${ids.length > 0 && bitenSayi === ids.length ? ' tamam' : ''}`;
        const nokta = gNo === 0 ? 'Kapanış' : ids.length === 0 ? '—' : bitenSayi === ids.length ? '✓ Bitti' : `${bitenSayi}/${ids.length} · ~${gunDk}dk`;
        btn.innerHTML = `<span class="gk-ad">${plan.gunKisa[gNo]}</span><span class="gk-no">${Number(t.slice(8))}</span><span class="gk-nokta">${nokta}</span>`;
        btn.addEventListener('click', () => {
          seciliGun = seciliGun === t ? 'hepsi' : t;
          gunListesiCiz();
        });
        serit.appendChild(btn);
      }

      listeKap.innerHTML = '';
      const gorevler = haftaGorevleri(plan, p);
      const gosterilecek = seciliGun === 'hepsi'
        ? gorevler
        : gorevler.filter((g) => g.gun === haftaGunu(seciliGun));

      if (seciliGun !== 'hepsi') {
        const bar = document.createElement('div');
        bar.className = 'satir-btn';
        bar.innerHTML = `<span class="kucuk-yazi">${seciliGun === simdi ? 'Bugün' : 'Seçili gün'}: <strong>${plan.gunAdlari[haftaGunu(seciliGun)]} (${tarihGoster(seciliGun)})</strong></span><button type="button" class="btn ince" id="hepsi-btn">Tüm haftayı göster</button>`;
        bar.querySelector('#hepsi-btn').addEventListener('click', () => {
          seciliGun = 'hepsi';
          gunListesiCiz();
        });
        listeKap.appendChild(bar);
      }

      if (gosterilecek.length === 0) {
        const bos = document.createElement('div');
        bos.className = 'uyari';
        bos.innerHTML = 'Pazar kapanış günü (~20 dk). <strong>Pazar Kapanışı</strong> sekmesine geçip haftalık değerlendirme formunu doldurabilirsin.';
        listeKap.appendChild(bos);
      } else {
        for (const g of gosterilecek) {
          const gunTarih = gunler.find((t) => haftaGunu(t) === g.gun) || simdi;
          listeKap.appendChild(
            gorevKartiOlustur({
              g,
              baglam,
              takvimHaftasi: tk,
              planHaftasi: p,
              tarih: gunTarih,
              haftaBilgi,
              kaynakEtiketi: plan.gunKisa[g.gun],
              acik: seciliGun !== 'hepsi',
            })
          );
        }
      }
    }

    icerikKap.appendChild(serit);
    icerikKap.appendChild(listeKap);
    gunListesiCiz();
  }

  function paketSekmesi() {
    const paketKart = document.createElement('section');
    paketKart.className = 'kart';
    paketKart.innerHTML = `
      <div class="kart-baslik">
        <h2>Hafta ${String(p).padStart(2, '0')} Paketi</h2>
        <span class="hap" id="paket-durum">Yükleniyor…</span>
      </div>
      <div id="paket-govde" class="md-icerik"></div>
    `;
    icerikKap.appendChild(paketKart);

    paketGetir(p).then((md) => {
      const durumEl = paketKart.querySelector('#paket-durum');
      const govdeEl = paketKart.querySelector('#paket-govde');
      if (!durumEl || !govdeEl) return;
      if (md) {
        durumEl.textContent = 'Hazır';
        durumEl.className = 'hap ok';
        govdeEl.innerHTML = mdToHtml(md);
      } else {
        durumEl.textContent = 'Pazar kapanışında üretilir';
        durumEl.className = 'hap mavi';
        govdeEl.innerHTML = `
          <div class="uyari mavi">
            <strong>Haftalık paket nedir?</strong> Bu haftaya özel seviyelendirilmiş okuma metni, alıştırmalar, hata defterine göre seçilmiş odak hata ve doldurulmuş Gemini/Claude prompt’ları bir önceki Pazar kapanışında üretilip <code>site/icerik/hafta-${String(p).padStart(2, '0')}.md</code> olarak buraya eklenir.
          </div>
          ${haftaBilgi ? `
            <h3 style="margin-top:16px">Bu haftanın kesinleşmiş kaynakları</h3>
            <div class="tablo-sar" style="margin-top:10px">
              <table>
                <tbody>
                  <tr><th>Dil bilgisi (Görev 1)</th><td>${kacir(haftaBilgi.yapi)}</td></tr>
                  <tr><th>Bağlama adımı</th><td>${kacir(haftaBilgi.baglama)}</td></tr>
                  <tr><th>Aktarım odağı</th><td>${kacir(haftaBilgi.aktarim)}</td></tr>
                  <tr><th>Yazı (Görev 3)</th><td>${kacir(haftaBilgi.yazi)}</td></tr>
                  <tr><th>Senaryo (Görev 7–8)</th><td>${kacir(haftaBilgi.senaryo)}</td></tr>
                  <tr><th>Okuma konusu (Görev 2)</th><td>${kacir(haftaBilgi.okuma)}</td></tr>
                  <tr><th>Dizi (Görev 5 / 11)</th><td>${(() => {
                    const db = haftaDiziBilgisi(durum, haftaBilgi);
                    return `${kacir(db.diziAd)} · ${kacir(db.gorev5)} / ${kacir(db.gorev11)}`;
                  })()} <a href="#kaynaklar" class="kucuk-yazi" style="margin-left:6px">(Değiştir)</a></td></tr>
                  ${haftaBilgi.model ? `<tr><th>Model ders (Görev 7)</th><td><a href="${kacir(haftaBilgi.model.url)}" target="_blank" rel="noopener noreferrer">${kacir(haftaBilgi.model.kod)} · ${kacir(haftaBilgi.model.baslik)} ↗</a>${haftaBilgi.modelNeden ? ` — ${kacir(haftaBilgi.modelNeden)}` : ''}</td></tr>` : ''}
                  ${haftaBilgi.modelYedek ? `<tr><th>Yedek model ders</th><td><a href="${kacir(haftaBilgi.modelYedek.url)}" target="_blank" rel="noopener noreferrer">${kacir(haftaBilgi.modelYedek.kod)} · ${kacir(haftaBilgi.modelYedek.baslik)} ↗</a></td></tr>` : ''}
                  ${haftaBilgi.shadowing ? `<tr><th>Shadowing (Görev 10)</th><td><a href="${kacir(haftaBilgi.shadowing.url)}" target="_blank" rel="noopener noreferrer">${kacir(haftaBilgi.shadowing.kod)} · ${kacir(haftaBilgi.shadowing.baslik)} ↗</a></td></tr>` : ''}
                </tbody>
              </table>
            </div>
            <div class="satir-btn" style="margin-top:14px">
              <a href="#promptlar" class="btn ince">Prompt şablonlarını aç</a>
              <a href="#kaynaklar" class="btn ince">Tüm kaynak havuzu</a>
            </div>
          ` : ''}
        `;
      }
    });
  }

  function kapanisSekmesi() {
    const kapanisKart = document.createElement('section');
    kapanisKart.className = 'kart';
    kapanisKart.innerHTML = `
      <h2>Pazar kapanış formu (~20 dk)</h2>
      <p class="alt-yazi">Hafta bittiğinde bu formu doldur, <strong>Kapanış raporunu kopyala</strong> düğmesine bas ve sohbete yapıştır. Böylece bir sonraki haftanın paketi ve kelime kartları hata defterine göre hazırlanır.</p>
      <div class="uyari" style="margin-top:12px">
        <strong>Hafta sonu karar kuralları:</strong>
        ${p === 0
          ? `Hafta 0 için en az ${bitme.esik}/${bitme.toplam} görev bittiğinde 1. haftaya geçilir.`
          : `En az ${bitme.esik}/${bitme.toplam} görev bittiğinde sonraki haftaya ilerlenir; eksik kalan görevler sıkıştırılmadan telafi edilir.`}
      </div>
      <div id="kapanis-alanlar" style="margin-top:12px"></div>
      <div class="satir-btn" style="margin-top:18px;flex-wrap:wrap;gap:8px">
        <button type="button" class="btn birincil" id="rapor-kopyala">Kapanış raporunu kopyala</button>
        <button type="button" class="btn" id="rapor-onizle">Raporu göster</button>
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
      taramaVeri,
      durum: baglam.durum,
      takvimHaftasi: tk,
      planHaftasi: p,
      harita,
      gramerSifirdanAktif,
    });

    kapanisKart.querySelector('#rapor-kopyala').addEventListener('click', () => {
      panoyaKopyala(raporUret(), 'Kapanış raporu kopyalandı');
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
      sekmeleriCiz();
    });

    const raporKutu = kapanisKart.querySelector('#rapor-kutu');
    kapanisKart.querySelector('#rapor-onizle').addEventListener('click', () => {
      const ac = raporKutu.hidden;
      raporKutu.hidden = !ac;
      if (ac) {
        raporKutu.innerHTML = `<div class="kod-kutu"><button type="button" class="kopyala-btn" data-kopyala>Kopyala</button><pre><code>${kacir(raporUret())}</code></pre></div>`;
      }
    });

    icerikKap.appendChild(kapanisKart);
  }

  sekmeleriCiz();
}
