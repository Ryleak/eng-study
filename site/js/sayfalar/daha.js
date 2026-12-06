// Daha menüsü ve Araçlar alt sayfaları:
// Kelime taraması (NGSL), Yapay zekâ promptları, Dizi & video kaynakları,
// Nasıl çalışılır? (Rehber), İlerleme ve ölçümler, Ayarlar ve yedek.

import { haftaDurumuAl, yedekDisaAktar, yedekIceAktar, bosDurum } from '../lib/depo.js';
import { bulutAyarYukle, bulutAyarKaydet, bulutAyarSil, gistOlustur } from '../lib/bulut.js';
import { bitmeDurumu, planHaftasininTakvimi, haftaGunu } from '../lib/takvim.js';
import { kacir } from '../lib/md.js';

export function dahaCiz(kok) {
  const bas = document.createElement('section');
  bas.className = 'kart';
  bas.innerHTML = `
    <h1 class="sayfa-baslik">Tüm Modüller ve Araçlar</h1>
    <p class="alt-yazi">Çalışma alanlarına ve yardımcı araçlara buradan tek tıkla ulaşabilirsin.</p>
  `;
  kok.appendChild(bas);

  const calisma = [
    ['#gunluk', '💬 Günlük Konuşma & Gerçek Hayat', 'Restoran, kafe, havaalanı, otel, alışveriş, doktor, tanışma ve sosyal senaryolar — anlık kalıp arama ve sesli rol yapma.'],
    ['#is', '💼 İş İngilizcesi (Business English)', 'Toplantı yönetimi, sunum, mülakat (STAR), pazarlık, 12 canlı e-posta/Slack şablonu, diplomatik dil dönüştürücü ve 36 iş terimi.'],
    ['#phrasal', '⚡ Phrasal Verbs & Günlük Kalıplar', 'En sık kullanılan 60 phrasal verb, 24 eşdizim/deyim, Türkçe tuzak uyarıları, tek tık SRS kart ve pratik quizi.'],
    ['#yazma', '✍️ Yazma Stüdyosu', 'Haftalık yazılar, sistemin konu önerileri, paragraf iskeleti, 5 dk serbest yazma ve 2 turlu geri bildirim.'],
    ['#konu', '🎲 Rastgele Konu & Doğaçlama', 'Rastgele konu çek, 30 sn düşün; ister 1-2-2 / 4-3-2 zamanlayıcıyla konuş ister 5 dk hızlı paragraf yaz.'],
    ['#okuma', '📖 Okuma Parçaları (A1–C1)', '160 özgün seviyelendirilmiş metin, sesli dinleme (TTS), hız ölçer (WPM) ve 4 tip anlama sorusu.'],
    ['#kartlar', '🗂 Kelime Kartları (SRS)', 'Unutmak üzere olduğun kelimeleri otomatik hatırlatan akıllı kartlar ve A1–C2 seviye havuzu.'],
    ['#gramer', '📘 Gramer (A1–C1)', '48 konu: sade Türkçe mantık, tablolar, sık yapılan Türkçe hataları ve karışık testler.'],
    ['#tarama', '📋 Başlangıç Kelime Taraması', 'En sık 1.200 İngilizce kelimeden hangilerini zaten bildiğini ölç; bilmediklerini karta çevir.'],
  ];

  const araclar = [
    ['#promptlar', '🤖 Yapay Zekâ Promptları', 'Yazını kontrol ettirmek veya sesli konuşma pratiği yapmak için Gemini ve Claude’a hazır metinler.'],
    ['#kaynaklar', '🎬 Dizi ve Video Kaynakları', 'Hangi hafta hangi The Good Place bölümü ve hangi ücretsiz VOA konuşma dersi izlenecek.'],
    ['#rehber', '🧭 Nasıl Çalışılır? & Sözlük', 'Günlük düzen, bir gün kaçırırsan ne yapacağın ve terimlerin sade Türkçe açıklamaları.'],
    ['#ilerleme', '📈 İlerleme ve Ölçümler', 'Tüm modüllerdeki canlı istatistiklerin ve 0 / 6 / 12. hafta seviye kıyaslama tablon.'],
    ['#ayarlar', '⚙️ Ayarlar ve Yedek', 'Başlangıç tarihi, açık/koyu tema, yedek indir/yükle ve isteğe bağlı bulut eşitleme.'],
  ];

  const bolumEkle = (baslik, ogeler) => {
    const h = document.createElement('div');
    h.className = 'bolum-baslik';
    h.textContent = baslik;
    kok.appendChild(h);

    const iz = document.createElement('div');
    iz.className = 'menu-izgara';
    for (const [href, ad, aciklama] of ogeler) {
      const a = document.createElement('a');
      a.className = 'menu-kart';
      a.href = href;
      a.innerHTML = `<strong>${kacir(ad)}</strong><span>${kacir(aciklama)}</span>`;
      iz.appendChild(a);
    }
    kok.appendChild(iz);
  };

  bolumEkle('Çalışma Modülleri', calisma);
  bolumEkle('Yardımcı Araçlar', araclar);
}

// ---- 1. Etkileşimli NGSL Kelime Taraması (yazarak cevaplama + hızlı Enter akışı) ----
export function taramaCiz(kok, baglam) {
  const { taramaVeri, durum, durumDegistir, panoyaKopyala, bildir } = baglam;
  const bloklar = taramaVeri.bloklar;
  let seciliIdx = 0;
  let cevapAcik = false;
  let kontrolEdildi = false;

  const ust = document.createElement('section');
  ust.className = 'kart';
  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const govde = document.createElement('section');
  govde.className = 'kart';
  kok.appendChild(ust);
  kok.appendChild(kpi);
  kok.appendChild(govde);

  const normalize = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');

  function ciz() {
    const blok = bloklar[seciliIdx];
    const bilm = durum.tarama.bilmediklerim || {};
    const tamam = durum.tarama.tamamlananBloklar || {};
    const cevaplar = durum.tarama.cevaplar || {};
    const toplamH = Object.keys(bilm).filter((k) => bilm[k]).length;

    const blokH = blok.maddeler.filter((m) => bilm[m.no]).map((m) => m.no);
    const blokYazilan = blok.maddeler.filter((m) => normalize(cevaplar[m.no]) !== '').length;
    const blokDogru = blok.maddeler.filter((m) => !bilm[m.no] && normalize(cevaplar[m.no]) === normalize(m.en)).length;
    const blokKalan = blok.maddeler.length - blokYazilan;
    const blokBitti = !!tamam[blok.ad];
    const sonucGoster = kontrolEdildi || blokH.length > 0;

    ust.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">NGSL kelime taraması</h1>
          <p class="alt-yazi">İngilizcesini yazıp <strong>Enter</strong>’a basarak sıradakine geç; bilmediklerini boş bırak. Blok bitince <strong>Bloku kontrol et</strong>’e bas. Bilmediklerini sonra tek tıkla Kelime Kartları’na aktarabilirsin.</p>
        </div>
      </div>
      <div class="alan">
        <label for="blok-sec">Blok seç (Genel bilemediklerim: ${toplamH} / 1200)</label>
        <select id="blok-sec">
          ${bloklar.map((b, i) => {
            const hSay = b.maddeler.filter((m) => bilm[m.no]).length;
            const tik = tamam[b.ad] ? '✓ ' : '';
            return `<option value="${i}"${i === seciliIdx ? ' selected' : ''}>${tik}${kacir(b.ad)} — Bilemedim: ${hSay}/${b.maddeler.length}</option>`;
          }).join('')}
        </select>
      </div>
      <div class="satir-btn" style="margin-top:14px">
        <button type="button" class="btn birincil ince" id="kontrol-btn">Bloku kontrol et</button>
        <button type="button" class="btn ince" id="cevap-btn">${cevapAcik ? 'Cevapları gizle' : 'Cevapları göster'}</button>
        <button type="button" class="btn ince${blokBitti ? ' aktif-secim' : ''}" id="blok-bitti-btn">${blokBitti ? '✓ Blok tamamlandı' : 'Tamamlandı işaretle'}</button>
        <button type="button" class="btn ince" id="h-kopyala-btn">Bilemediklerimi kopyala (${blokH.length})</button>
        <button type="button" class="btn ince tehlike" id="blok-temizle-btn">Bloku temizle</button>
      </div>
      ${blok.kisim === 'B' && blokH.length > 6 ? `<div class="uyari sari" style="margin-top:12px">Bu örneklemde bilemediğin sayı <strong>${blokH.length}</strong> (> 6, %30 üstü). Kurala göre bu 100’lük blok sonradan tam taranır.</div>` : ''}
    `;

    kpi.innerHTML = `
      <div class="kpi-kart"><div class="kpi-etiket">Blok</div><div class="kpi-deger" style="font-size:19px">${kacir(blok.ad.split(' ')[0] + ' ' + blok.ad.split(' ')[1])}</div><div class="kpi-alt">${blok.maddeler.length} kelime</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Doğru</div><div class="kpi-deger" style="color:var(--ok)">${sonucGoster ? blokDogru : '—'}</div><div class="kpi-alt">Kontrol sonrası</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Bilemedim</div><div class="kpi-deger" style="color:var(--err)">${sonucGoster ? blokH.length : '—'}</div><div class="kpi-alt">Yanlış veya boş</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Yazılan</div><div class="kpi-deger">${blokYazilan} / ${blok.maddeler.length}</div><div class="kpi-alt">Boş: ${blokKalan}</div></div>
    `;

    ust.querySelector('#blok-sec').addEventListener('change', (e) => {
      seciliIdx = Number(e.target.value);
      cevapAcik = false;
      kontrolEdildi = false;
      ciz();
    });
    ust.querySelector('#blok-bitti-btn').addEventListener('click', () => {
      durumDegistir((d) => {
        if (d.tarama.tamamlananBloklar[blok.ad]) delete d.tarama.tamamlananBloklar[blok.ad];
        else d.tarama.tamamlananBloklar[blok.ad] = true;
      }, false);
      ciz();
    });
    ust.querySelector('#cevap-btn').addEventListener('click', () => {
      cevapAcik = !cevapAcik;
      ciz();
    });
    ust.querySelector('#kontrol-btn').addEventListener('click', () => {
      let dogru = 0;
      let bilemedim = 0;
      durumDegistir((d) => {
        if (!d.tarama.cevaplar) d.tarama.cevaplar = {};
        for (const m of blok.maddeler) {
          const yaz = normalize(d.tarama.cevaplar[m.no]);
          if (yaz && yaz === normalize(m.en)) {
            delete d.tarama.bilmediklerim[m.no];
            dogru++;
          } else {
            d.tarama.bilmediklerim[m.no] = true;
            bilemedim++;
          }
        }
      }, false);
      kontrolEdildi = true;
      ciz();
      bildir(`Sonuç: ${dogru} doğru · ${bilemedim} yanlış/boş`);
    });
    ust.querySelector('#blok-temizle-btn').addEventListener('click', () => {
      durumDegistir((d) => {
        for (const m of blok.maddeler) {
          delete d.tarama.bilmediklerim[m.no];
          if (d.tarama.cevaplar) delete d.tarama.cevaplar[m.no];
        }
        delete d.tarama.tamamlananBloklar[blok.ad];
      }, false);
      kontrolEdildi = false;
      cevapAcik = false;
      ciz();
      bildir('Blok temizlendi');
    });
    ust.querySelector('#h-kopyala-btn').addEventListener('click', () => {
      panoyaKopyala(`${blok.ad} · H(${blokH.length}): ${blokH.join(', ') || 'yok'}`, 'Liste kopyalandı');
    });

    govde.innerHTML = `
      <div class="kart-baslik">
        <h2>${kacir(blok.ad)}</h2>
        ${sonucGoster ? `<span class="hap${blokH.length ? ' err' : ' ok'}">Doğru: ${blokDogru} · Bilemedim: ${blokH.length}</span>` : `<span class="hap">${blokYazilan}/${blok.maddeler.length} yazıldı</span>`}
      </div>
      <div class="tarama-izgara"></div>
    `;

    const iz = govde.querySelector('.tarama-izgara');
    blok.maddeler.forEach((m, idx) => {
      const h = !!bilm[m.no];
      const yazilan = cevaplar[m.no] || '';
      const dogruMu = sonucGoster && !h && yazilan.trim() !== '' && normalize(yazilan) === normalize(m.en);
      const yanlisMu = sonucGoster && h;

      const kart = document.createElement('div');
      kart.className = `kelime-kart${dogruMu ? ' dogru' : yanlisMu ? ' bilmiyorum' : ''}`;
      kart.innerHTML = `
        <div class="kelime-ust">
          <span class="kelime-no">#${m.no}</span>
          ${dogruMu ? '<span class="hap ok">✓ Doğru</span>' : yanlisMu ? `<span class="hap err">${yazilan.trim() ? 'Yanlış' : 'Boş'}</span>` : ''}
        </div>
        <div class="kelime-tr">${kacir(m.tr)}</div>
        <div class="kelime-ipucu-satir">
          <span class="kelime-ipucu">İpucu: ${kacir(m.ipucu)}</span>
          ${cevapAcik || yanlisMu ? `<span class="kelime-en">${kacir(m.en)}</span>` : ''}
        </div>
        <input type="text" class="kelime-input" data-idx="${idx}" value="${kacir(yazilan)}" placeholder="İngilizcesini yaz…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
      `;

      const inp = kart.querySelector('.kelime-input');
      inp.addEventListener('input', () => {
        const val = inp.value;
        durumDegistir((d) => {
          if (!d.tarama.cevaplar) d.tarama.cevaplar = {};
          d.tarama.cevaplar[m.no] = val;
        }, false);
      });

      inp.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const sonraki = govde.querySelector(`.kelime-input[data-idx="${idx + 1}"]`);
        if (sonraki) {
          sonraki.focus();
          sonraki.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      });

      iz.appendChild(kart);
    });
  }

  ciz();
}

// ---- 2. Yapay Zekâ Promptları (Sadeleştirilmiş, hedef odaklı) ----
const PROMPT_REHBER = {
  p1: {
    grup: 'yazi',
    ad: '1. Tur — Yazımdaki Hatalara İpucu Ver',
    ozet: 'Yazını bitirdikten sonra Gemini’de yeni sohbet aç, bunu yapıştır ve en alta kendi metnini ekle. Doğrudan cevabı vermez, en fazla 3 hata türüne Türkçe ipucu verir.',
    uygulama: { ad: 'Gemini’yi Aç', url: 'https://gemini.google.com' },
    neZaman: 'Salı · Yazı görevi sonrası',
  },
  p1b: {
    grup: 'yazi',
    ad: '2. Tur — Yeniden Yazdığım Metni Kontrol Et',
    ozet: 'İpuçlarına göre metnini baştan yazıp AYNI Gemini sohbetine yapıştır. Neyin düzeldiğini ve hata defteri özetini verir.',
    uygulama: { ad: 'Gemini’yi Aç', url: 'https://gemini.google.com' },
    neZaman: 'Salı · Yeniden yazım sonrası',
  },
  'claude-konusma': {
    grup: 'konusma',
    ad: 'Sesli Konuşma Partneri Başlat (Rol Yapma)',
    ozet: 'Telefonunda Claude uygulamasını aç, bunu yapıştır ve sesli konuşma moduna geç. Bitirmek istediğinde "Let’s finish" de.',
    uygulama: { ad: 'Claude’u Aç', url: 'https://claude.ai' },
    neZaman: 'Perşembe · Konuşma pratiği',
  },
  'claude-tekrar': {
    grup: 'konusma',
    ad: 'Cumartesi Tekrar Turu Eki (Aynı Senaryo, Yeni Sürpriz)',
    ozet: 'Cumartesi günü aynı senaryoyu ezbere dönmeden tekrar etmek için yukarıdaki konuşma şablonunun en altına bu satırı ekle.',
    uygulama: { ad: 'Claude’u Aç', url: 'https://claude.ai' },
    neZaman: 'Cumartesi · Konuşma tekrarı',
  },
  p2: {
    grup: 'konusma',
    ad: '1. Tur — Konuşma Dökümümü İncele',
    ozet: 'Sesli konuşma bitince sohbet metnini kopyala, Gemini’de yeni sohbete bu şablonla birlikte yapıştır. En önemli 3 hata türüne ipucu verir.',
    uygulama: { ad: 'Gemini’yi Aç', url: 'https://gemini.google.com' },
    neZaman: 'Perşembe · Konuşma sonrası',
  },
  p2b: {
    grup: 'konusma',
    ad: '2. Tur — Düzelttiğim 3 Cümleyi Kontrol Et',
    ozet: 'İpuçlarına göre düzelttiğin 3 cümleyi AYNI Gemini sohbetine yapıştır. Ayrıca daha doğal İngilizce alternatifler önerir.',
    uygulama: { ad: 'Gemini’yi Aç', url: 'https://gemini.google.com' },
    neZaman: 'Perşembe · Düzeltme sonrası',
  },
  p3: {
    grup: 'kart',
    ad: 'Kelime Kartı (SRS) İçin Bağlam Cümlesi Üret',
    ozet: 'Seçtiğin kelimeler için 4’er farklı günlük örnek cümle ürettir. Çıktıyı doğrudan Kelime Kartları → Kart Ekle sekmesine yapıştırabilirsin.',
    uygulama: { ad: 'Gemini’yi Aç', url: 'https://gemini.google.com' },
    neZaman: 'Pazar · Yeni kart eklerken',
  },
  p5: {
    grup: 'olcum',
    ad: 'Seviye Ölçümü Puanlatma (Yalnız 0., 6. ve 12. Hafta)',
    ozet: 'Sadece ölçüm haftalarında kullanılır. Metnini düzeltmeden CEFR seviyesine (A2 / A2+ / B1) göre puanlar.',
    uygulama: { ad: 'Gemini’yi Aç', url: 'https://gemini.google.com' },
    neZaman: '0., 6. ve 12. hafta',
  },
};

export function promptlarCiz(kok, baglam) {
  const { promptlarVeri, haftalarVeri, panoyaKopyala } = baglam;
  let seciliHafta = 1;
  let grupFiltre = 'hepsi'; // 'hepsi' | 'yazi' | 'konusma' | 'kart' | 'olcum'

  const ust = document.createElement('section');
  ust.className = 'kart';
  const liste = document.createElement('div');
  liste.className = 'sutun-yigin';
  kok.appendChild(ust);
  kok.appendChild(liste);

  function ciz() {
    const h = haftalarVeri.haftalar.find((x) => x.no === seciliHafta);
    ust.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">🤖 Yapay Zekâ Promptları</h1>
          <p class="alt-yazi">Gemini veya Claude’a ne yazacağını düşünme. <strong>1) Haftanı seç</strong> → <strong>2) Yapacağın işe göre Kopyala’ya bas</strong> → <strong>3) Yeni bir sohbette yapıştır.</strong> (İpucu: Yazma Stüdyosu’nda yazını yazınca prompt zaten senin metninle otomatik hazır gelir!)</p>
        </div>
        <a href="#yazma" class="btn ince">✍️ Yazma Stüdyosu →</a>
      </div>

      <div class="kayit-izgara" style="margin-top:12px">
        <div class="alan">
          <label for="prompt-hafta">Hangi haftadasın? (Konu ve dil bilgisi otomatik dolar)</label>
          <select id="prompt-hafta">
            ${haftalarVeri.haftalar.map((x) => `<option value="${x.no}"${x.no === seciliHafta ? ' selected' : ''}>Hafta ${String(x.no).padStart(2, '0')} — ${kacir(x.yapi)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="hafta-secici" style="margin:14px 0 0">
        ${[
          ['hepsi', 'Tümü'],
          ['yazi', '✍️ Yazı Kontrolü'],
          ['konusma', '🎙️ Sesli Konuşma'],
          ['kart', '🃏 Kelime Kartı'],
          ['olcum', '📏 Ölçüm (0/6/12)'],
        ].map(([id, ad]) => `<button type="button" class="hafta-hap${grupFiltre === id ? ' aktif' : ''}" data-pg="${id}" style="cursor:pointer">${ad}</button>`).join('')}
      </div>
    `;

    ust.querySelector('#prompt-hafta').addEventListener('change', (e) => {
      seciliHafta = Number(e.target.value);
      ciz();
    });
    ust.querySelectorAll('[data-pg]').forEach((b) => {
      b.addEventListener('click', () => {
        grupFiltre = b.dataset.pg;
        ciz();
      });
    });

    liste.innerHTML = '';
    const gorunen = promptlarVeri.promptlar.filter((pr) => {
      const r = PROMPT_REHBER[pr.id] || { grup: 'yazi' };
      return grupFiltre === 'hepsi' || r.grup === grupFiltre;
    });

    for (const pr of gorunen) {
      const r = PROMPT_REHBER[pr.id] || {
        ad: pr.baslik,
        ozet: pr.aciklama,
        neZaman: pr.neZaman,
        uygulama: { ad: pr.arac, url: 'https://gemini.google.com' },
      };
      const dolu = pr.metin
        .replaceAll('[HAFTANIN YAPISI]', h.yapi)
        .replaceAll('[SENARYO]', h.senaryo)
        .replaceAll('[ODAK HATA]', h.aktarim);

      const kart = document.createElement('article');
      kart.className = 'kart';
      kart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <div class="gorev-meta" style="margin:0 0 6px">
              <span class="hap mavi">${kacir(pr.arac)}</span>
              <span class="hap">${kacir(r.neZaman)}</span>
            </div>
            <h3>${kacir(r.ad)}</h3>
            <p class="alt-yazi" style="margin:4px 0 0">${kacir(r.ozet)}</p>
          </div>
        </div>
        <div class="satir-btn" style="margin-top:12px">
          <button type="button" class="btn birincil ince" data-pr>📋 Prompt’u Kopyala</button>
          <a href="${kacir(r.uygulama.url)}" target="_blank" rel="noopener noreferrer" class="btn ince">${kacir(r.uygulama.ad)} ↗</a>
        </div>
        <details class="gramer-detay" style="margin-top:12px">
          <summary>Kopyalanacak tam metni incele</summary>
          <div class="kod-kutu" style="margin-top:10px">
            <button type="button" class="kopyala-btn" data-kopyala>Kopyala</button>
            <pre><code>${kacir(dolu)}</code></pre>
          </div>
        </details>
      `;
      kart.querySelector('[data-pr]').addEventListener('click', () => {
        panoyaKopyala(dolu, `Kopyalandı: ${r.ad}`);
      });
      liste.appendChild(kart);
    }
  }

  ciz();
}

// ---- 3. Dizi ve Video Kaynakları (Sadeleştirilmiş) ----
export function kaynaklarCiz(kok, baglam) {
  const { haftalarVeri } = baglam;

  const disAraclar = [
    {
      ad: 'Netflix — The Good Place',
      neZaman: 'Çarşamba ve Cuma · Haftada 2 bölüm',
      aciklama: 'İngilizce ses + İngilizce altyazıyla izle. Bitince 3–5 cümle özet yaz ve hoşuna giden 3 kalıbı not al.',
      url: 'https://www.netflix.com/tr/title/80113701',
      btn: 'Diziyi Aç ↗',
    },
    {
      ad: 'VOA Learning English (Ücretsiz)',
      neZaman: 'Salı (Shadowing) ve Perşembe (Model ders)',
      aciklama: 'Reklamsız, tam metinli ve kamu malı İngilizce ders videoları. Aşağıdaki tabloda her haftanın doğrudan bağlantısı hazır.',
      url: 'https://learningenglish.voanews.com',
      btn: 'VOA’ya Git ↗',
    },
    {
      ad: 'Write & Improve (Cambridge)',
      neZaman: 'İstediğin zaman · Ücretsiz yazı puanlama',
      aciklama: 'Yazdığın İngilizce paragrafı yapıştır, saniyeler içinde ücretsiz CEFR seviye (A2/B1/B2) puanı ve ipucu al.',
      url: 'https://writeandimprove.com',
      btn: 'Write & Improve ↗',
    },
    {
      ad: 'EF SET 50 dk Seviye Testi',
      neZaman: '0., 6. ve 12. hafta ölçümlerinde',
      aciklama: 'Ücretsiz ve güvenilir okuma + dinleme seviye testi. Gelişimini net rakamla görmek için kullanılır.',
      url: 'https://efset.org/ef-set-50',
      btn: 'Testi Aç ↗',
    },
    {
      ad: 'Gemini & Claude',
      neZaman: 'Salı (Yazı kontrolü) ve Perşembe (Sesli konuşma)',
      aciklama: 'Yazılarını 2 turlu kontrol ettirmek için Gemini’yi, telefonunda sesli rol yapma pratiği için Claude’u kullan.',
      url: 'https://gemini.google.com',
      btn: 'Gemini’yi Aç ↗',
    },
  ];

  const ust = document.createElement('section');
  ust.className = 'kart';
  ust.innerHTML = `
    <h1 class="sayfa-baslik">🎬 Dizi, Video ve Dış Kaynaklar</h1>
    <p class="alt-yazi">İnternette "ne izlesem, nereden çalışsam" diye araman gerekmez. 12 hafta boyunca kullanacağın bütün dizi bölümleri, ücretsiz ders videoları ve yardımcı siteler burada tek yerde hazır.</p>
    <div class="hafta-ozet-izgara" style="margin-top:14px">
      ${disAraclar.map((a) => `
        <div class="hafta-ozet-kutu">
          <div class="ho-etiket">${kacir(a.neZaman)}</div>
          <div class="ho-deger">${kacir(a.ad)}</div>
          <div class="ho-alt">${kacir(a.aciklama)}</div>
          <div style="margin-top:8px">
            <a class="btn ince" href="${kacir(a.url)}" target="_blank" rel="noopener noreferrer">${kacir(a.btn)}</a>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  kok.appendChild(ust);

  const tabloKart = document.createElement('section');
  tabloKart.className = 'kart';
  tabloKart.innerHTML = `
    <h2>12 Haftalık Dizi ve Ders Programı</h2>
    <p class="kucuk-yazi" style="margin:3px 0 12px">Dizi her zaman kaldığın bölümden sırayla gider (Yedek dizi: Parks and Recreation). Model dersler Perşembe konuşması öncesi ~5 dk izlemek içindir.</p>
    <div class="tablo-sar">
      <table>
        <thead>
          <tr>
            <th>Hafta</th>
            <th>Dizi Bölümleri (Çar / Cum)</th>
            <th>Örnek Konuşma Dersi (Perşembe)</th>
            <th>Telaffuz &amp; Taklit (Salı Shadowing)</th>
          </tr>
        </thead>
        <tbody>
          ${haftalarVeri.haftalar.map((h) => `
            <tr>
              <td><a href="#hafta/${h.no}"><strong>Hafta ${String(h.no).padStart(2, '0')}</strong></a></td>
              <td>${kacir(h.dizi.gorev5)} · ${kacir(h.dizi.gorev11)}</td>
              <td>${h.model ? `<a href="${kacir(h.model.url)}" target="_blank" rel="noopener noreferrer">${kacir(h.model.baslik)} ↗</a>` : '<span class="kucuk-yazi">Ölçüm haftası (serbest)</span>'}</td>
              <td>${h.shadowing ? `<a href="${kacir(h.shadowing.url)}" target="_blank" rel="noopener noreferrer">${kacir(h.shadowing.baslik)} ↗</a>` : '—'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(tabloKart);
}

// ---- 4. Nasıl Çalışılır? ve Terim Sözlüğü (Sadeleştirilmiş) ----
export function rehberCiz(kok, baglam) {
  const { plan } = baglam;

  const nasil = document.createElement('section');
  nasil.className = 'kart';
  nasil.innerHTML = `
    <h1 class="sayfa-baslik">🧭 Nasıl Çalışılır?</h1>
    <p class="alt-yazi">Ulter, sadece kelime ezberletmek yerine <strong>okuma, dinleme, yazma ve konuşmayı</strong> birlikte geliştirir. Sistemin tüm mantığı aşağıdaki 4 basit kurala dayanır:</p>

    <div class="hafta-ozet-izgara" style="margin-top:14px">
      <div class="hafta-ozet-kutu">
        <div class="ho-etiket">1. Günlük Düzen</div>
        <div class="ho-deger">Her gün ~10 dk Kart + Günün Görevi</div>
        <div class="ho-alt">Sabah veya akşam fark etmez. Dashboard’ı aç, günlük kelime kartlarını bitir ve o günün görevlerini yap.</div>
      </div>
      <div class="hafta-ozet-kutu">
        <div class="ho-etiket">2. Kötü / Yoğun Gün</div>
        <div class="ho-deger">Sadece Taban Yeterli (~15 dk)</div>
        <div class="ho-alt">Çok yorgunsan <strong>Kötü gün</strong> düğmesine bas: yalnız Kelime Kartları + 10 dk İngilizce dinleme/okuma yap, gün kurtulur.</div>
      </div>
      <div class="hafta-ozet-kutu">
        <div class="ho-etiket">3. Kaçırılan Günler</div>
        <div class="ho-deger">Zincir Kırıldı Stresi Yok!</div>
        <div class="ho-alt">Bir günü kaçırırsan ertesi günün önüne eklenir (günde en fazla 2 günlük iş). Kalanı Cumartesi yetişme gününe gider, bitmezse affedilir.</div>
      </div>
      <div class="hafta-ozet-kutu">
        <div class="ho-etiket">4. Dört Beceriyi Parlat</div>
        <div class="ho-deger">Girdi + Çıktı + Dil + Akıcılık</div>
        <div class="ho-alt">Okuma için <strong>Okuma Parçaları</strong>, yazma için <strong>Yazma Stüdyosu</strong>, doğaçlama konuşma için <strong>Rastgele Konu</strong> modüllerini kullan.</div>
      </div>
    </div>

    <h2 style="margin-top:20px">Bir Aksama Olursa Ne Yapılır?</h2>
    <div class="tablo-sar" style="margin-top:8px">
      <table>
        <thead><tr><th>Durum</th><th>Sistemin Kuralı</th></tr></thead>
        <tbody>
          <tr><td><strong>Yoğun / kötü gün</strong></td><td>Sadece Kelime Kartları + 10 dk İngilizce temas yap. Gün tamam sayılır.</td></tr>
          <tr><td><strong>1 gün kaçırdın</strong></td><td>Kaçan gün ertesi günün önüne eklenir (bir günde en fazla 2 günlük iş).</td></tr>
          <tr><td><strong>2+ gün kaçırdın</strong></td><td>Sadece en eski 1 gün bugüne eklenir; kalanlar Cumartesi yetişme gününe bırakılır.</td></tr>
          <tr><td><strong>Hafta yarım kaldı (&lt; 6/12 görev)</strong></td><td>Sıkıştırma yapılmaz; plan 1 hafta kayar ve aynı haftayı rahatça tamamlarsın.</td></tr>
          <tr><td><strong>Ölçüm günü kaçtı</strong></td><td>Seviye ölçümleri (0., 6., 12. hafta) atlanmaz; sonraki 2 gün içinde tamamlanır.</td></tr>
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(nasil);

  const sozlukKart = document.createElement('section');
  sozlukKart.className = 'kart';
  sozlukKart.innerHTML = `
    <h2>Sade Terim Sözlüğü</h2>
    <p class="kucuk-yazi" style="margin:3px 0 10px">Sitede gördüğün yabancı veya teknik bir kavramı merak edersen buraya yaz:</p>
    <div class="alan">
      <input id="sozluk-ara" type="text" placeholder="Örn: shadowing, 4/3/2, NGSL, can-do, SRS…">
    </div>
    <div id="sozluk-liste" style="margin-top:12px"></div>
  `;

  const listeEl = sozlukKart.querySelector('#sozluk-liste');
  const araEl = sozlukKart.querySelector('#sozluk-ara');

  function filtrele() {
    const q = araEl.value.trim().toLocaleLowerCase('tr');
    const eslesen = plan.sozluk.filter(([terim, acik]) =>
      !q || terim.toLocaleLowerCase('tr').includes(q) || acik.toLocaleLowerCase('tr').includes(q)
    );
    if (!eslesen.length) {
      listeEl.innerHTML = '<div class="bos-durum">Eşleşen terim bulunamadı.</div>';
      return;
    }
    listeEl.innerHTML = `<div class="tablo-sar"><table><tbody>${eslesen.map(([t, a]) => `<tr><th style="width:170px;background:transparent;text-transform:none;color:var(--ink)">${kacir(t)}</th><td>${kacir(a)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  araEl.addEventListener('input', filtrele);
  filtrele();
  kok.appendChild(sozlukKart);
}

// ---- 5. İlerleme ve Ölçümler ----
export function ilerlemeCiz(kok, baglam) {
  const { plan, haftalarVeri, durum, durumDegistir } = baglam;

  const h0 = haftaDurumuAl(durum, 0);
  const bilinen1000 = (() => {
    const bilm = durum.tarama?.bilmediklerim || {};
    const hSay = Object.keys(bilm).filter((k) => Number(k) <= 1000 && bilm[k]).length;
    const taranan = Object.keys(durum.tarama?.tamamlananBloklar || {}).some((a) => a.startsWith('Blok'));
    return taranan || hSay > 0 ? `${1000 - hSay}/1000` : '';
  })();

  // Canlı çalışma istatistikleri
  const yaziSay = Object.values(durum.yazma?.taslaklar || {}).filter((t) => t?.ilkTur?.trim() || t?.ikinciTur?.trim()).length
    + (durum.yazma?.serbest?.length || 0);
  const konuSay = (durum.konular?.gecmis || []).length;
  const okumaSay = Object.keys(durum.okuma || {}).length;
  const gramerSay = Object.values(durum.gramer || {}).filter((g) => g?.okundu || g?.toplam > 0).length;
  const kartSay = (durum.kartlar?.liste || []).length;

  const canliKpi = document.createElement('section');
  canliKpi.className = 'kpi-izgara';
  canliKpi.innerHTML = `
    <div class="kpi-kart"><div class="kpi-etiket">Yazma üretimi</div><div class="kpi-deger" style="color:var(--accent-2)">${yaziSay}</div><div class="kpi-alt">Yazı &amp; serbest tur</div></div>
    <div class="kpi-kart"><div class="kpi-etiket">Doğaçlama konu</div><div class="kpi-deger" style="color:var(--ok)">${konuSay}</div><div class="kpi-alt">Konuşma &amp; hızlı yazı</div></div>
    <div class="kpi-kart"><div class="kpi-etiket">Okuma &amp; Gramer</div><div class="kpi-deger">${okumaSay} · ${gramerSay}</div><div class="kpi-alt">Çözülen parça · konu</div></div>
    <div class="kpi-kart"><div class="kpi-etiket">Kelime destesi</div><div class="kpi-deger">${kartSay}</div><div class="kpi-alt">Kayıtlı SRS kartı</div></div>
  `;
  kok.appendChild(canliKpi);

  const metrikler = [
    ['efset', 'EF SET puanı (Okuma + Dinleme)', h0.kayit.efToplam ? `${h0.kayit.efToplam} (${h0.kayit.efSeviye || '?'})` : ''],
    ['yazi', 'Yazma seviyesi (Write & Improve / Rubrik)', ''],
    ['konusma', 'Konuşma seviyesi (CEFR)', ''],
    ['hiz', '2 dk konuşmada kelime sayısı (Akıcılık)', ''],
    ['kelime', 'En sık 1.000 kelimeden bildiklerin', bilinen1000],
  ];

  const olcumKart = document.createElement('section');
  olcumKart.className = 'kart';
  olcumKart.innerHTML = `
    <h1 class="sayfa-baslik">📈 İlerleme ve Seviye Ölçümleri</h1>
    <p class="alt-yazi">Başlangıç (Hafta 0), ara kontrol (Hafta 6) ve final (Hafta 12) sonuçlarını burada yan yana görürsün. Testleri yaptıkça kutulara yazman yeterli; tarayıcında otomatik saklanır.</p>
    <div class="tablo-sar" style="margin-top:12px">
      <table>
        <thead><tr><th>Ölçüm</th><th>Hafta 0 (Başlangıç)</th><th>Hafta 6 (Ara)</th><th>Hafta 12 (Final)</th></tr></thead>
        <tbody id="olcum-govde"></tbody>
      </table>
    </div>
    <div class="uyari mavi" style="margin-top:12px">
      <strong>12. hafta hedefi:</strong> Aşağıdaki 4 gerçek hayat becerisinin hepsinde <strong>B1</strong> seviyesine ulaşmak.
    </div>
  `;

  const tb = olcumKart.querySelector('#olcum-govde');
  for (const [id, ad, h0Oto] of metrikler) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><strong>${kacir(ad)}</strong></td>`;
    for (const hf of [0, 6, 12]) {
      const anahtar = `${id}_h${hf}`;
      const deger = durum.olcumler?.[anahtar] ?? (hf === 0 ? h0Oto : '');
      const td = document.createElement('td');
      td.innerHTML = `<input type="text" value="${kacir(deger)}" placeholder="—" style="width:100%;min-width:84px;padding:7px 10px;border:1.5px solid var(--border);border-radius:9px;background:var(--bg)">`;
      td.querySelector('input').addEventListener('input', (e) => {
        durumDegistir((d) => {
          d.olcumler[anahtar] = e.target.value;
        }, false);
      });
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
  kok.appendChild(olcumKart);

  const cdKart = document.createElement('section');
  cdKart.className = 'kart';
  cdKart.innerHTML = `
    <h2>12 Haftanın Sonunda Neler Yapabileceksin? (B1 Hedefleri)</h2>
    <div class="tablo-sar" style="margin-top:10px">
      <table>
        <thead><tr><th>Hedef</th><th>Gerçek Hayat Becerisi</th><th>12. Hafta Sınavı</th></tr></thead>
        <tbody>
          ${haftalarVeri.cando.map((c) => `<tr><td><span class="hap mavi">${kacir(c.kod)}</span></td><td>${kacir(c.metin)}</td><td class="kucuk-yazi">${kacir(c.olcumGorevi)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(cdKart);

  const ozetKart = document.createElement('section');
  ozetKart.className = 'kart';
  ozetKart.innerHTML = `
    <h2>Haftalık Tamamlanma Özeti</h2>
    <div class="tablo-sar" style="margin-top:10px">
      <table>
        <thead><tr><th>Hafta</th><th>Tamamlanan Görev</th><th>Durum</th></tr></thead>
        <tbody>
          ${Array.from({ length: plan.pilot.sonHafta + 1 }, (_, p) => {
            const tk = planHaftasininTakvimi(plan, p);
            const b = bitmeDurumu(plan, p, haftaDurumuAl(durum, tk).yapilan);
            const durumEtiket = b.biten === 0 ? 'Başlanmadı' : b.karar === 'ilerler' ? '✓ Eşikte (İlerler)' : 'Devam ediyor';
            return `<tr><td><a href="#hafta/${p}"><strong>Hafta ${String(p).padStart(2, '0')}</strong></a></td><td>${b.biten} / ${b.toplam}</td><td>${durumEtiket}</td></tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(ozetKart);
}

// ---- 6. Ayarlar ve Yedek (Temel ayarlar üstte, teknik bulut eşitleme katlanır alanda) ----
export function ayarlarCiz(kok, baglam) {
  const { plan, durum, durumDegistir, durumYenile, bildir, panoyaKopyala, bulutEsitle } = baglam;
  const basTarih = durum.ayar.hafta0Pazartesi || plan.pilot.hafta0Pazartesi;
  const bulut = bulutAyarYukle();
  const bagli = !!(bulut.token && bulut.gistId);

  const kart = document.createElement('section');
  kart.className = 'kart';
  kart.innerHTML = `
    <h1 class="sayfa-baslik">⚙️ Ayarlar ve Yedek</h1>
    <p class="alt-yazi">Tüm işaretlerin, yazıların, kelime kartların ve ilerlemen bu cihazdaki tarayıcıda otomatik saklanır. Başka bir cihaza geçmek istersen aşağıdan tek tıkla yedek alabilirsin.</p>

    <div class="kayit-izgara" style="margin-top:16px">
      <div class="alan">
        <label for="bas-tarih">Program başlangıç tarihi (Pazartesi seçmen önerilir)</label>
        <input id="bas-tarih" type="date" value="${kacir(basTarih)}">
        <div class="kucuk-yazi" id="bas-uyari">Varsayılan: ${kacir(plan.pilot.hafta0Pazartesi)}</div>
      </div>

      <div class="alan">
        <label for="tema-sec">Görünüm teması</label>
        <select id="tema-sec">
          <option value="sistem"${durum.ayar.tema === 'sistem' ? ' selected' : ''}>Sistemle aynı (Otomatik)</option>
          <option value="acik"${durum.ayar.tema === 'acik' ? ' selected' : ''}>Açık tema</option>
          <option value="koyu"${durum.ayar.tema === 'koyu' ? ' selected' : ''}>Koyu tema</option>
        </select>
      </div>
    </div>

    <h2 style="margin-top:22px">💾 Yedekleme (Cihazlar Arası Taşıma)</h2>
    <p class="kucuk-yazi" style="margin:3px 0 10px">Verilerini dosya olarak bilgisayarına/telefonuna indirebilir, istediğin başka bir cihazda geri yükleyebilirsin.</p>
    <div class="satir-btn">
      <button type="button" class="btn birincil" id="yedek-indir">Yedeği indir (JSON)</button>
      <label class="btn" style="cursor:pointer">
        Yedek dosyası yükle
        <input type="file" id="yedek-yukle" accept="application/json,.json" hidden>
      </label>
    </div>
  `;

  const basEl = kart.querySelector('#bas-tarih');
  const basUyari = kart.querySelector('#bas-uyari');
  basEl.addEventListener('change', () => {
    const v = basEl.value;
    if (!v) return;
    if (haftaGunu(v) !== 1) {
      basUyari.textContent = `Not: ${v} bir ${plan.gunAdlari[haftaGunu(v)]}. Kaydedildi ama Pazartesi seçmen önerilir.`;
    } else {
      basUyari.textContent = `Kaydedildi: ${v} (Pazartesi)`;
    }
    durumDegistir((d) => {
      d.ayar.hafta0Pazartesi = v;
    }, false);
    bildir('Başlangıç tarihi güncellendi');
  });

  kart.querySelector('#tema-sec').addEventListener('change', (e) => {
    const yeni = e.target.value;
    durumYenile({ ...durum, ayar: { ...durum.ayar, tema: yeni } });
    bildir('Tema güncellendi');
  });

  kart.querySelector('#yedek-indir').addEventListener('click', () => {
    const metin = yedekDisaAktar(baglam.durum);
    const blob = new Blob([metin], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eng-study-yedek-${baglam.bugunTarih()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    bildir('Yedek indirildi');
  });

  kart.querySelector('#yedek-yukle').addEventListener('change', async (e) => {
    const dosya = e.target.files?.[0];
    if (!dosya) return;
    try {
      const metin = await dosya.text();
      const yeni = yedekIceAktar(metin);
      durumYenile(yeni);
      bildir('Yedek yüklendi');
    } catch (err) {
      bildir(`Hata: ${err.message}`);
    }
    e.target.value = '';
  });

  kok.appendChild(kart);

  // Gelişmiş: Bulut eşitleme (isteğe bağlı, katlanır kutu içinde)
  const bulutKart = document.createElement('section');
  bulutKart.className = 'kart';
  bulutKart.innerHTML = `
    <details class="gramer-detay" style="margin-top:0"${bagli ? ' open' : ''}>
      <summary>☁ Gelişmiş: Telefon ve Bilgisayar Arasında Otomatik Eşitleme (${bagli ? 'Bağlı' : 'İsteğe bağlı · Kapalı'})</summary>
      <p class="alt-yazi" style="margin-top:10px">Dosya taşımadan telefon ve bilgisayarı otomatik eşitlemek istersen kendi GitHub hesabında gizli bir Gist kullanabilirsin. Tek cihazdan çalışıyorsan bunu kurmana hiç gerek yok.</p>
      <ol class="gorev-adimlar" style="margin:10px 0 12px">
        <li><a href="https://github.com/settings/tokens/new?scopes=gist&description=eng-study-sync" target="_blank" rel="noopener noreferrer">GitHub Token sayfasını aç ↗</a>, yalnız <code>gist</code> kutusunu işaretleyip şifre üret.</li>
        <li>İlk cihazda yalnız token’ı yapıştırıp <strong>Bağla</strong>’ya bas; gizli eşitleme kodu otomatik oluşur.</li>
        <li>İkinci cihazda aynı token ve eşitleme kodunu gir.</li>
      </ol>
      <div class="kayit-izgara">
        <div class="alan">
          <label for="b-token">GitHub Token (yalnız <code>gist</code> izinli)</label>
          <input id="b-token" type="password" value="${kacir(bulut.token)}" placeholder="ghp_...">
        </div>
        <div class="alan">
          <label for="b-gist">Eşitleme Kodu (ilk cihazda boş bırak)</label>
          <input id="b-gist" type="text" value="${kacir(bulut.gistId)}" placeholder="İlk cihaz otomatik oluşturur">
        </div>
      </div>
      <div class="satir-btn" style="margin-top:14px">
        <button type="button" class="btn birincil ince" id="b-bagla">${bagli ? 'Güncelle ve eşitle' : 'Bağla ve eşitle'}</button>
        ${bagli ? '<button type="button" class="btn ince" id="b-esitle">Şimdi eşitle</button>' : ''}
        ${bulut.gistId ? '<button type="button" class="btn ince" id="b-kopyala">Eşitleme kodunu kopyala</button>' : ''}
        ${bagli ? '<button type="button" class="btn tehlike ince" id="b-kes">Bağlantıyı kes</button>' : ''}
      </div>
    </details>
  `;

  bulutKart.querySelector('#b-bagla').addEventListener('click', async () => {
    const token = bulutKart.querySelector('#b-token').value.trim();
    let gistId = bulutKart.querySelector('#b-gist').value.trim();
    if (!token) {
      bildir('Önce GitHub token’ını yapıştır');
      return;
    }
    try {
      if (!gistId) {
        bildir('Gizli eşitleme alanı oluşturuluyor…');
        gistId = await gistOlustur(token, baglam.durum);
      }
      bulutAyarKaydet({ token, gistId });
      await bulutEsitle(false);
      kok.innerHTML = '';
      ayarlarCiz(kok, baglam);
    } catch (err) {
      bildir(`Hata: ${err.message}`);
    }
  });
  bulutKart.querySelector('#b-esitle')?.addEventListener('click', () => bulutEsitle(false));
  bulutKart.querySelector('#b-kopyala')?.addEventListener('click', () => panoyaKopyala(bulut.gistId, 'Eşitleme kodu kopyalandı'));
  bulutKart.querySelector('#b-kes')?.addEventListener('click', () => {
    bulutAyarSil();
    bildir('Bulut bağlantısı kesildi (yerel verilerin duruyor)');
    kok.innerHTML = '';
    ayarlarCiz(kok, baglam);
  });
  kok.appendChild(bulutKart);

  const sifirKart = document.createElement('section');
  sifirKart.className = 'kart';
  sifirKart.innerHTML = `
    <h3>Verileri Sıfırla</h3>
    <p class="kucuk-yazi" style="margin:4px 0 10px">Önce yukarıdan JSON yedeği alman önerilir. Bu düğme yalnızca bu tarayıcıdaki işaret, yazı ve kartlarını siler.</p>
    <button type="button" class="btn tehlike ince" id="sifirla-btn">Tüm yerel veriyi sıfırla</button>
  `;
  sifirKart.querySelector('#sifirla-btn').addEventListener('click', () => {
    if (!confirm('Bu tarayıcıdaki bütün işaretler, yazılar ve tarama kayıtları silinecek. Emin misin?')) return;
    durumYenile(bosDurum());
    bildir('Yerel veriler sıfırlandı');
  });
  kok.appendChild(sifirKart);
}
