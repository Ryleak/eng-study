// Hafta sayfası: üst künye + 3 ayrı alt sekme (Görevler | Haftalık Paket | Pazar Kapanışı).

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
import { gorevKartiOlustur, candoSeciciOlustur, tarihGoster } from './bugun.js';

export function haftaCiz(kok, baglam, param) {
  const { plan, haftalarVeri, taramaVeri, durum, haftaYaz, paketGetir, panoyaKopyala } = baglam;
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
  const bitme = bitmeDurumu(plan, p, hd.yapilan);

  // 0. Doğrudan hafta seçici şeridi (H00 – H12, tek tıkla istediğin haftaya git)
  const secici = document.createElement('nav');
  secici.className = 'hafta-secici';
  secici.setAttribute('aria-label', 'Hafta seç');
  for (let i = 0; i <= plan.pilot.sonHafta; i++) {
    const olcumMu = i === 0 || i === 4 || i === 6 || i === 8 || i === 12;
    const a = document.createElement('a');
    a.href = `#hafta/${i}`;
    a.className = `hafta-hap${i === p ? ' aktif' : ''}${olcumMu ? ' olcum' : ''}`;
    a.textContent = `H${String(i).padStart(2, '0')}`;
    a.title = i === 0 ? 'Hafta 00 — Başlangıç' : `Hafta ${String(i).padStart(2, '0')}`;
    secici.appendChild(a);
  }
  kok.appendChild(secici);

  // 1. Üst hafta başlığı + hafta seçici
  const ust = document.createElement('section');
  ust.className = 'kart hero';
  ust.innerHTML = `
    <div class="kart-baslik">
      <div>
        <div class="kucuk-yazi">${tarihGoster(gunler[0])} – ${tarihGoster(gunler[6])}</div>
        <h1 class="sayfa-baslik">Hafta ${String(p).padStart(2, '0')} — ${kacir(p === 0 ? plan.hafta0.baslik : haftaBilgi.yapi)}</h1>
      </div>
      <div class="satir-btn">
        ${p > 0 ? `<a class="btn ince" href="#hafta/${p - 1}">← Hafta ${String(p - 1).padStart(2, '0')}</a>` : ''}
        ${p < plan.pilot.sonHafta ? `<a class="btn ince" href="#hafta/${p + 1}">Hafta ${String(p + 1).padStart(2, '0')} →</a>` : ''}
      </div>
    </div>
    ${haftaBilgi ? `
      <div class="gorev-meta" style="margin-bottom:12px">
        <span class="hap mavi">${kacir(haftaBilgi.candoMetin)}</span>
        <span class="hap">Yeni kart: ${haftaBilgi.yeniKart}/gün</span>
        <span class="hap">Bağlama: ${kacir(haftaBilgi.baglama)}</span>
        ${haftaBilgi.olcum ? `<span class="hap warn">📏 ${kacir(haftaBilgi.olcum.tur)}</span>` : ''}
      </div>
    ` : ''}
    <div class="cubuk-sar"><div class="cubuk-ic" style="width:${Math.round((bitme.biten / bitme.toplam) * 100)}%"></div></div>
    <div class="kucuk-yazi" style="margin-top:8px">Biten görev: <strong>${bitme.biten}/${bitme.toplam}</strong> · İskelet kararı: <strong>${bitme.karar}</strong> (eşik ${bitme.esik}/${bitme.toplam})</div>
  `;
  kok.appendChild(ust);

  // 2. Üç ayrı alt sekme — hiçbir şey alt alta sıkışmaz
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
      ['paket', 'Paket'],
      ['kapanis', 'Kapanış'],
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
    let seciliGun = 'hepsi';
    const serit = document.createElement('div');
    serit.className = 'gun-serit';
    const listeKap = document.createElement('div');
    listeKap.className = 'sutun-yigin';

    function gunListesiCiz() {
      serit.innerHTML = '';
      for (const t of gunler) {
        const gNo = haftaGunu(t);
        const ids = gunGorevleri(plan, p, gNo);
        const bitenSayi = ids.filter((id) => hd.yapilan[id]).length;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `gun-kutu${seciliGun === t ? ' secili' : ''}${t === simdi ? ' bugun' : ''}`;
        const nokta = gNo === 0 ? 'Paz' : ids.length === 0 ? '—' : bitenSayi === ids.length ? '✓' : `${bitenSayi}/${ids.length}`;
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
        bar.innerHTML = `<span class="kucuk-yazi">Filtre: <strong>${plan.gunAdlari[haftaGunu(seciliGun)]} (${tarihGoster(seciliGun)})</strong></span><button type="button" class="btn ince" id="hepsi-btn">Tüm haftayı göster</button>`;
        bar.querySelector('#hepsi-btn').addEventListener('click', () => {
          seciliGun = 'hepsi';
          gunListesiCiz();
        });
        listeKap.appendChild(bar);
      }

      if (gosterilecek.length === 0) {
        const bos = document.createElement('div');
        bos.className = 'uyari';
        bos.innerHTML = 'Pazar kapanış günü. <strong>Pazar Kapanışı & Rapor</strong> sekmesine geçip formu doldurabilirsin.';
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
        durumEl.textContent = 'Henüz yazılmadı';
        govdeEl.innerHTML = `
          <p class="alt-yazi">Bu haftanın ayrıntılı okuma metinleri ve doldurulmuş prompt’ları bir önceki Pazar kapanışında hazırlanır (<code>site/icerik/hafta-${String(p).padStart(2, '0')}.md</code>).</p>
          ${haftaBilgi ? `
            <div class="tablo-sar" style="margin-top:14px">
              <table>
                <tbody>
                  <tr><th>Yapı (Görev 1)</th><td>${kacir(haftaBilgi.yapi)}</td></tr>
                  <tr><th>Bağlama adımı</th><td>${kacir(haftaBilgi.baglama)}</td></tr>
                  <tr><th>Aktarım odağı</th><td>${kacir(haftaBilgi.aktarim)}</td></tr>
                  <tr><th>Yazı (Görev 3)</th><td>${kacir(haftaBilgi.yazi)}</td></tr>
                  <tr><th>Senaryo (Görev 7–8)</th><td>${kacir(haftaBilgi.senaryo)}</td></tr>
                  <tr><th>Okuma (Görev 2)</th><td>${kacir(haftaBilgi.okuma)}</td></tr>
                  <tr><th>Dizi (Görev 5 / 11)</th><td>${kacir(haftaBilgi.dizi.gorev5)} / ${kacir(haftaBilgi.dizi.gorev11)}</td></tr>
                </tbody>
              </table>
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
      <h2>Pazar kapanış formu</h2>
      <p class="alt-yazi">Formu doldur, <strong>Kapanış raporunu kopyala</strong> düğmesine bas ve Claude/Antigravity sohbetine yapıştır.</p>
      <div id="kapanis-alanlar"></div>
      <div class="satir-btn" style="margin-top:18px">
        <button type="button" class="btn birincil" id="rapor-kopyala">Kapanış raporunu kopyala</button>
        <button type="button" class="btn" id="rapor-onizle">Raporu göster</button>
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
    });

    kapanisKart.querySelector('#rapor-kopyala').addEventListener('click', () => {
      panoyaKopyala(raporUret(), 'Kapanış raporu kopyalandı');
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
