// Daha menüsü ve Araçlar alt sayfaları:
// Kelime taraması (NGSL), Dizi & video kaynakları,
// Nasıl çalışılır? (Rehber), İlerleme ve ölçümler, Ayarlar ve yedek.

import { katla, girisEkrani, geriSerit } from '../lib/ekran.js';
import { haftaDurumuAl, olcumlerAl, olcumKaydet, yedekDisaAktar, yedekIceAktar, bosDurum, durumOzeti } from '../lib/depo.js';
import { odakHataHesapla } from '../lib/srs.js';
import { bulutAyarYukle, bulutAyarKaydet, bulutAyarSil, bulutTabanKaydet, bulutTabanSil, gistOlustur, gistCek, gistSurumleri, surumleriSeyrelt, guvenliBirlestir, SURUM_SAYFA } from '../lib/bulut.js';
import { esitMi } from '../lib/birlestir.js';
import { bitmeDurumu, planHaftasininTakvimi, haftaGunu, konum } from '../lib/takvim.js';
import { sureKartiOlustur } from '../lib/sureKart.js';
import { kacir } from '../lib/md.js';
import { tumDiziler, aktifDiziBul, haftaDiziBilgisi } from '../lib/dizi.js';
import { ieltsOverallHesapla, hamPuandanBand, goNoGoKontrol } from '../lib/ieltsAnaliz.js';

export function dahaCiz(kok, baglam) {
  const ieltsMod = baglam?.harita?.ozelMod === 'ielts';
  const bas = document.createElement('section');
  bas.className = 'kart';
  bas.innerHTML = ieltsMod
    ? `
      <h1 class="sayfa-baslik">IELTS Academic Bölümleri</h1>
      <p class="alt-yazi">IELTS Academic çalışma alanları ile gramer, yazma, konuşma ve okuma modüllerine tek tıkla geç.</p>
    `
    : `
      <h1 class="sayfa-baslik">Tüm bölümler</h1>
      <p class="alt-yazi">Programındaki görevler Bugün sayfasında. Canın başka bir şey çalışmak isterse buradan seç.</p>
    `;
  kok.appendChild(bas);

  if (ieltsMod) {
    const ieltsBolumler = [
      ['#ielts/writing', 'Writing pratiği', 'Süreli yaz, bitince tara, kaydet.'],
      ['#ielts/speaking', 'Speaking pratiği', 'Part 1–2–3 süresi tut, mikrofonla konuş.'],
      ['#ielts/taktik', 'Beceri taktikleri', 'Writing, Speaking, Listening ve Reading için puanı getiren kurallar.'],
      ['#ielts/plan', 'Hedef ve program', 'Puan hedefi, takvim, haftalık düzen ve dayanaklar.'],
      ['#ielts/kaynaklar', 'Kaynaklar', 'Deneme siteleri, kitaplar, bütçe ve konuşma kulüpleri.'],
      ['#ielts/sinav', 'Sınav günü', 'Kontrol listesi ve örnek giriş şartları.'],
      ['#kartlar', 'Kolokasyon & Hata Defteri', '1–6 gün aralıklı derinlik kartları ve kişisel hata defteri.'],
    ];
    const ieltsAraclar = [
      ['#ilerleme', 'Band Takibi & Karar Kapıları', 'L / R / W / S deneme kayıtları, resmî Overall yuvarlama ve kademeli GO durumu (H22 · H29).'],
      ['#secim', 'Yol Haritası Değiştir', 'İstersen başka bir programa geç; IELTS ilerlemen ayrı korunur.'],
      ['#ayarlar', 'Ayarlar ve Yedek', 'Başlangıç tarihi, açık/koyu tema, JSON yedek ve GitHub Gist eşitleme.'],
    ];
    const ekle = (baslik, ogeler) => {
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
    const ieltsGenel = [
      ['#gramer', 'Gramer (A1–C2)', 'Haftanın gramer konusu buradan çalışılır; 82 konu, tablolar ve testler.'],
      ['#yazma', 'Yazma Stüdyosu', 'Cümle birleştirme alıştırmaları, paragraf iskeleti ve yeniden yazma.'],
      ['#konusma', 'Konuşma Stüdyosu', 'Shadowing, telaffuz grupları ve 4/3/2 akıcılık.'],
      ['#konu', 'Rastgele Konu & Doğaçlama', 'Hazırlıksız konuşma ve hızlı paragraf için rastgele konu.'],
      ['#okuma', 'Okuma Parçaları (A1–C2)', 'Seviyeli metinler ve hız ölçer; akademik okuma ısınması.'],
      ['#phrasal', 'Phrasal Verbs & Kalıplar', 'Speaking için doğal kalıplar ve eşdizimler.'],
      ['#rehber', 'Nasıl Çalışılır? & Sözlük', 'Terimlerin sade Türkçe açıklamaları.'],
    ];
    ekle('IELTS Academic Çalışma Alanları', ieltsBolumler);
    ekle('Gramer, Yazma, Konuşma ve Okuma Modülleri', ieltsGenel);
    ekle('Takip ve Ayarlar', ieltsAraclar);
    return;
  }

  const bolumler = [
    ['Konuş', [
      ['#konusma', '🎙️ Konuşma stüdyosu', 'Gölgeleme (Shadowing, 4 adım ve ses kıyası), refleks ve sözlü çeviri, Türkçe konuşanlara özel telaffuz, 4/3/2 akıcılık ve konuşma analizi.'],
      ['#gunluk', '💬 Günlük konuşma', '67 senaryo, A1–C2: alışveriş, sağlık, banka ve resmî işler, teknik destek, komşuluk, iş yeri, seyahat. Kalıp ara, sesli rol yap.'],
      ['#is', '💼 İş İngilizcesi', 'Toplantı, sunum, mülakat (STAR), pazarlık; 12 e-posta/mesaj şablonu, diplomatik dil ve 36 iş terimi.'],
      ['#konu', '🎲 Rastgele konu', 'Konu çek, 30 sn düşün; zamanlayıcıyla konuş (1-2-2 / 4-3-2) ya da 5 dk hızlı paragraf yaz.'],
    ]],
    ['Yaz', [
      ['#yazma', '✍️ Yazma stüdyosu', 'Haftalık yazılar, konu önerileri, paragraf iskeleti, 5 dk serbest yazma, öz-kontrol ve yeniden yazma.'],
    ]],
    ['Oku ve dinle', [
      ['#okuma', '📖 Okuma parçaları', '267 özgün metin, A1–C2 (36’sı uzun öykü ve makale); sesli dinleme, okuma hızı ölçümü ve 4 tip anlama sorusu.'],
      ['#kaynaklar', '🎬 Dizi ve video kaynakları', 'Hangi hafta hangi dizi bölümü ve hangi ücretsiz VOA konuşma dersi izlenecek.'],
    ]],
    ['Kelime ve gramer', [
      ['#kartlar', '🗂️ Kelime kartları', 'Unutmak üzere olduğun kelimeleri hatırlatan kartlar, A1–C2 kelime havuzu ve hata defterin.'],
      ['#phrasal', '⚡ Phrasal verbs ve kalıplar', 'A1–C2 phrasal verb, eşdizim ve deyimler; Türkçe tuzak uyarıları, tek dokunuşla kart ve kısa test.'],
      ['#gramer', '📘 Gramer', '82 konu, A1–C2: sade Türkçe mantık, tablolar, sık yapılan hatalar ve testler.'],
      ['#tarama', '📋 Kelime taraması', 'En sık 1.200 İngilizce kelimeden hangilerini bildiğini ölç; bilmediklerini karta çevir.'],
    ]],
    ['Takip ve yardım', [
      ['#rehber', '🧭 Nasıl çalışılır?', 'Günlük düzen, bir gün kaçırırsan ne yapacağın ve terimlerin sade Türkçe açıklaması.'],
      ['#ilerleme', '📈 İlerleme ve ölçümler', 'Bütün bölümlerdeki çalışman ve program başı, ortası, sonu seviye karşılaştırması.'],
      ['#secim', '🔁 Programı değiştir', 'Başka bir programa geç; bu programdaki ilerlemen silinmez.'],
      ['#ayarlar', '⚙️ Ayarlar ve yedek', 'Başlangıç tarihi, açık/koyu tema, yedek indir/yükle ve isteğe bağlı bulut eşitleme.'],
    ]],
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

  for (const [baslik, ogeler] of bolumler) bolumEkle(baslik, ogeler);
}

// ---- 1. Etkileşimli NGSL Kelime Taraması (yazarak cevaplama + hızlı Enter akışı) ----
export function taramaCiz(kok, baglam, param) {
  const { taramaVeri, durum, durumDegistir, panoyaKopyala, bildir } = baglam;
  const bloklar = taramaVeri.bloklar;
  const GRUPLAR = { ana: [0, 10], ornek: [10, 20] };
  if (!GRUPLAR[param]) {
    girisEkrani(kok, {
      baslik: 'NGSL kelime taraması',
      aciklama: 'Kelimeleri tek tek yazarak tara. Önce ana 1.000 kelime, sonra örneklem.',
      kartlar: [
        { href: '#tarama/ana', ikon: '🔤', ad: 'Ana 1.000 kelime', alt: 'Blok 1–10 (1–1.000), tam tarama', rozet: '10 blok' },
        { href: '#tarama/ornek', ikon: '🎯', ad: 'Örneklem', alt: 'Blok 1–10 (1.001–2.000), örnekleme', rozet: '10 blok' },
      ],
    });
    return;
  }
  const [g0, g1] = GRUPLAR[param];
  geriSerit(kok, '#tarama', 'Modül girişi');
  let seciliIdx = g0;
  let cevapAcik = false;
  let kontrolEdildi = false;
  let parcaNo = 0; // blok içinde 20'lik ekran
  const PARCA = 20;

  const ust = document.createElement('section');
  ust.className = 'kart';
  const govde = document.createElement('section');
  govde.className = 'kart';
  kok.appendChild(ust);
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
          ${bloklar.slice(g0, g1).map((b, j) => {
            const i = g0 + j;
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

    ust.querySelector('#blok-sec').addEventListener('change', (e) => {
      seciliIdx = Number(e.target.value);
      parcaNo = 0;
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
      <div class="geri-serit" style="margin:14px 0 0">
        <button type="button" class="btn ince" id="parca-geri"${parcaNo === 0 ? ' disabled' : ''}>← Önceki ${PARCA}</button>
        <span class="kucuk-yazi">Ekran ${parcaNo + 1} / ${Math.ceil(blok.maddeler.length / PARCA)}</span>
        <button type="button" class="btn ince birincil" id="parca-ileri"${(parcaNo + 1) * PARCA >= blok.maddeler.length ? ' disabled' : ''}>Sonraki ${PARCA} →</button>
      </div>
    `;
    const parcaGit = (adim) => {
      parcaNo += adim;
      ciz();
      govde.querySelector('.kelime-input')?.focus();
      govde.scrollIntoView({ block: 'start' });
    };
    govde.querySelector('#parca-geri').addEventListener('click', () => parcaGit(-1));
    govde.querySelector('#parca-ileri').addEventListener('click', () => parcaGit(1));

    const iz = govde.querySelector('.tarama-izgara');
    blok.maddeler.slice(parcaNo * PARCA, (parcaNo + 1) * PARCA).forEach((m, idx) => {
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
        if (!sonraki && (parcaNo + 1) * PARCA < blok.maddeler.length) parcaGit(1);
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

export function kaynaklarCiz(kok, baglam, param) {
  const { haftalarVeri, durum, durumDegistir, bildir } = baglam;
  const bugunTarih = baglam.bugunTarih();

  const garantiDizi = (d) => {
    if (!d.diziler || typeof d.diziler !== 'object') {
      d.diziler = { aktifDiziId: 'the-good-place', ozelDiziler: [], haftalikSecim: {}, izlenenler: [] };
    }
    if (!Array.isArray(d.diziler.ozelDiziler)) d.diziler.ozelDiziler = [];
    if (!d.diziler.haftalikSecim || typeof d.diziler.haftalikSecim !== 'object') d.diziler.haftalikSecim = {};
    if (!Array.isArray(d.diziler.izlenenler)) d.diziler.izlenenler = [];
    return d.diziler;
  };

  let yeniDiziAcik = false;

  const disAraclar = [
    {
      ad: 'VOA Learning English (Ücretsiz)',
      neZaman: 'Salı (Shadowing) ve Perşembe (Model ders)',
      aciklama: 'Reklamsız, tam metinli ve kamu malı İngilizce ders videoları. Aşağıdaki tabloda her haftanın doğrudan bağlantısı hazır.',
      url: 'https://learningenglish.voanews.com',
      btn: 'VOA’ya Git ↗',
    },
    {
      ad: 'EF SET 50 dk Seviye Testi',
      neZaman: '0., 6. ve 12. hafta ölçümlerinde',
      aciklama: 'Ücretsiz ve güvenilir okuma + dinleme seviye testi. Gelişimini net rakamla görmek için kullanılır.',
      url: 'https://efset.org/ef-set-50',
      btn: 'Testi Aç ↗',
    },
  ];

  const diziSecimKart = document.createElement('section');
  diziSecimKart.className = 'kart';
  const tabloKart = document.createElement('section');
  tabloKart.className = 'kart';
  const gunlukIzlemeKart = document.createElement('section');
  gunlukIzlemeKart.className = 'kart';
  const ust = document.createElement('section');
  ust.className = 'kart';

  const BOLUMLER = { dizi: diziSecimKart, tablo: tabloKart, izleme: gunlukIzlemeKart, dis: ust };
  if (!BOLUMLER[param]) {
    girisEkrani(kok, {
      baslik: 'Dizi ve video kaynakları',
      aciklama: 'Dizini seç, haftalık ders programına bak, izlediklerini kaydet ya da dış kaynaklara git.',
      kartlar: [
        { href: '#kaynaklar/dizi', ikon: '🎬', ad: 'Dizi seçimi', alt: 'Dizini seç, kendi dizini ekle' },
        { href: '#kaynaklar/tablo', ikon: '📅', ad: 'Haftalık ders programı', alt: 'Hangi hafta hangi bölüm' },
        { href: '#kaynaklar/izleme', ikon: '📺', ad: 'İzleme günlüğü', alt: 'İzlediğin bölümleri kaydet' },
        { href: '#kaynaklar/dis', ikon: '🌐', ad: 'Dış kaynaklar', alt: 'Ders videoları, yazı puanlama, seviye testi' },
      ],
    });
    return;
  }
  geriSerit(kok, '#kaynaklar', 'Modül girişi');
  kok.appendChild(BOLUMLER[param]);

  function diziSecimiCiz() {
    const diziler = tumDiziler(durum);
    const aktif = aktifDiziBul(durum);

    diziSecimKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">🎬 Dizi Seçimi &amp; Kendi Dizini Ekle</h1>
          <p class="alt-yazi">Tek bir diziye bağlı kalmak zorunda değilsin! Aşağıdan sevdiğin diziyi seç, kendi izlediğin diziyi ekle ya da her haftaya farklı bir dizi &amp; bölüm ata. Seçimin <strong>Bugün</strong> ve <strong>Haftalar</strong> sayfalarına otomatik yansır.</p>
        </div>
        <button type="button" class="btn ${yeniDiziAcik ? 'ince' : 'birincil'}" id="yeni-dizi-ac">
          ${yeniDiziAcik ? 'Formu kapat' : '+ Yeni Dizi Ekle'}
        </button>
      </div>

      <div class="uyari mavi" style="margin:12px 0">
        <strong>Aktif ana dizin:</strong> ${kacir(aktif.ad)} (${kacir(aktif.seviye)} · ${kacir(aktif.aksan)} · ~${aktif.sureDk} dk${aktif.platform ? ` · ${kacir(aktif.platform)}` : ''})
      </div>

      ${
        yeniDiziAcik
          ? `<form id="yeni-dizi-form" class="soru-kutu" style="margin-bottom:14px">
              <div style="font-weight:700;margin-bottom:10px">Kendi Dizini Ekle</div>
              <div class="kayit-izgara">
                <div class="alan">
                  <label for="yd-ad">Dizi adı *</label>
                  <input id="yd-ad" type="text" required placeholder="Örn: Suits, Seinfeld, Abbott Elementary…">
                </div>
                <div class="alan">
                  <label for="yd-seviye">Seviye</label>
                  <select id="yd-seviye">
                    <option value="A1–A2">A1–A2 (Başlangıç)</option>
                    <option value="A2–B1" selected>A2–B1 (Orta-altı)</option>
                    <option value="B1">B1 (Orta)</option>
                    <option value="B1–B2">B1–B2 (Orta-üstü)</option>
                    <option value="B2–C1">B2–C1 (İleri)</option>
                  </select>
                </div>
                <div class="alan">
                  <label for="yd-aksan">Aksan / Bölge</label>
                  <input id="yd-aksan" type="text" value="ABD" placeholder="ABD / Birleşik Krallık / Kanada">
                </div>
                <div class="alan">
                  <label for="yd-sure">Bölüm süresi (dk)</label>
                  <input id="yd-sure" type="number" min="5" max="120" value="25">
                </div>
                <div class="alan">
                  <label for="yd-platform">Platform / Nerede izliyorsun?</label>
                  <input id="yd-platform" type="text" placeholder="Netflix, Prime, Disney+, YouTube…">
                </div>
                <div class="alan">
                  <label for="yd-url">İsteğe bağlı bağlantı (https://…)</label>
                  <input id="yd-url" type="url" placeholder="https://…">
                </div>
              </div>
              <div class="alan" style="margin-top:8px">
                <label for="yd-not">Kısa not (neden bu dizi?)</label>
                <input id="yd-not" type="text" placeholder="Örn: Günlük diyalogları çok doğal ve takip etmesi keyifli.">
              </div>
              <div class="satir-btn" style="margin-top:12px">
                <button type="submit" class="btn birincil">Kaydet ve Aktif Dizi Yap</button>
                <button type="button" class="btn ince" id="yd-iptal">İptal</button>
              </div>
            </form>`
          : ''
      }

      <div class="dizi-izgara">
        ${diziler
          .map((d) => {
            const secili = d.id === aktif.id;
            const ozelMi = (durum.diziler?.ozelDiziler || []).some((x) => x.id === d.id);
            return `<div class="dizi-kart${secili ? ' secili' : ''}">
              <div class="satir-btn" style="justify-content:space-between;gap:6px;margin-bottom:6px">
                <span class="hap mavi">${kacir(d.seviye)}</span>
                <span class="kucuk-yazi">${kacir(d.aksan)} · ~${d.sureDk} dk</span>
              </div>
              <div class="dizi-ad">${secili ? '✅ ' : ''}${kacir(d.ad)}</div>
              <div class="kucuk-yazi" style="margin:4px 0 10px;line-height:1.45">${kacir(d.aciklama || 'Kişisel eklenen dizi.')}</div>
              <div class="satir-btn" style="margin-top:auto;justify-content:space-between;gap:6px">
                ${
                  secili
                    ? '<span class="hap ok">✓ Aktif Dizi</span>'
                    : `<button type="button" class="btn ince" data-dizi-sec="${kacir(d.id)}">Bu Diziyi Seç</button>`
                }
                <div class="satir-btn" style="gap:6px">
                  ${d.url ? `<a class="btn ince" href="${kacir(d.url)}" target="_blank" rel="noopener noreferrer">Aç ↗</a>` : ''}
                  ${ozelMi ? `<button type="button" class="btn ince" data-dizi-sil="${kacir(d.id)}" title="Bu özel diziyi sil">Sil</button>` : ''}
                </div>
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `;

    diziSecimKart.querySelector('#yeni-dizi-ac').addEventListener('click', () => {
      yeniDiziAcik = !yeniDiziAcik;
      diziSecimiCiz();
    });
    diziSecimKart.querySelector('#yd-iptal')?.addEventListener('click', () => {
      yeniDiziAcik = false;
      diziSecimiCiz();
    });
    diziSecimKart.querySelector('#yeni-dizi-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const ad = diziSecimKart.querySelector('#yd-ad').value.trim();
      if (!ad) return;
      const yeni = {
        id: `ozel-${Date.now().toString(36)}`,
        ad,
        seviye: diziSecimKart.querySelector('#yd-seviye').value,
        aksan: diziSecimKart.querySelector('#yd-aksan').value.trim() || 'ABD',
        sureDk: Number(diziSecimKart.querySelector('#yd-sure').value) || 25,
        platform: diziSecimKart.querySelector('#yd-platform').value.trim(),
        url: diziSecimKart.querySelector('#yd-url').value.trim(),
        aciklama: diziSecimKart.querySelector('#yd-not').value.trim() || 'Kendi eklediğim dizi.',
      };
      durumDegistir((d) => {
        const dz = garantiDizi(d);
        dz.ozelDiziler.push(yeni);
        dz.aktifDiziId = yeni.id;
      }, false);
      yeniDiziAcik = false;
      bildir(`"${ad}" eklendi ve aktif dizi yapıldı!`);
      diziSecimiCiz();
      tabloCiz();
      gunlukIzlemeCiz();
    });
    diziSecimKart.querySelectorAll('[data-dizi-sec]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.diziSec;
        durumDegistir((d) => {
          garantiDizi(d).aktifDiziId = id;
        }, false);
        const secilen = aktifDiziBul(durum);
        bildir(`Aktif dizi "${secilen.ad}" olarak güncellendi`);
        diziSecimiCiz();
        tabloCiz();
        gunlukIzlemeCiz();
      });
    });
    diziSecimKart.querySelectorAll('[data-dizi-sil]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.diziSil;
        durumDegistir((d) => {
          const dz = garantiDizi(d);
          dz.ozelDiziler = dz.ozelDiziler.filter((x) => x.id !== id);
          if (dz.aktifDiziId === id) dz.aktifDiziId = 'the-good-place';
        }, false);
        bildir('Özel dizi kaldırıldı');
        diziSecimiCiz();
        tabloCiz();
        gunlukIzlemeCiz();
      });
    });
  }

  function tabloCiz() {
    const aktif = aktifDiziBul(durum);
    const ozelSayi = Object.keys(durum.diziler?.haftalikSecim || {}).length;

    tabloKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>📅 ${haftalarVeri.haftalar.length} Haftalık Dizi &amp; Ders Programı (Düzenlenebilir)</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">İstediğin haftaya farklı bir dizi ve istediğin bölüm numarasını (örn. <code>S02E05</code>) doğrudan yaz; değişiklik anında kaydedilir.</p>
        </div>
        <div class="satir-btn" style="gap:6px">
          ${ozelSayi ? '<button type="button" class="btn ince" id="dizi-hepsi-sifirla">↺ Tümünü aktif diziye sıfırla</button>' : ''}
        </div>
      </div>

      <div class="tablo-sar" style="margin-top:12px">
        <table>
          <thead>
            <tr>
              <th>Hafta</th>
              <th>Dizi Adı</th>
              <th>Çarşamba (Görev 5)</th>
              <th>Cuma (Görev 11)</th>
              <th>Model &amp; Shadowing</th>
            </tr>
          </thead>
          <tbody>
            ${haftalarVeri.haftalar
              .map((h) => {
                const db = haftaDiziBilgisi(durum, h);
                const haftaOzel = !!durum.diziler?.haftalikSecim?.[String(h.no)];
                return `<tr>
                  <td>
                    <a href="#hafta/${h.no}"><strong>H${String(h.no).padStart(2, '0')}</strong></a>
                    ${haftaOzel ? `<button type="button" class="btn ince" data-h-sifirla="${h.no}" style="padding:2px 6px;font-size:11px;margin-left:4px" title="Aktif diziye sıfırla">↺</button>` : ''}
                  </td>
                  <td>
                    <input type="text" class="tablo-mini-in" data-h="${h.no}" data-alan="diziAd" value="${kacir(db.diziAd)}" aria-label="Hafta ${h.no} dizi adı" placeholder="${kacir(aktif.ad)}">
                  </td>
                  <td>
                    <div class="satir-btn" style="gap:5px;flex-wrap:nowrap">
                      <input type="text" class="tablo-mini-in kisa" data-h="${h.no}" data-alan="gorev5" value="${kacir(db.gorev5)}" aria-label="Hafta ${h.no} Çarşamba bölümü">
                      <button type="button" class="btn ince${db.izlendi5 ? ' aktif-secim' : ''}" data-h-tik="${h.no}" data-alan="izlendi5" title="İzlendi işaretle" style="padding:4px 7px">${db.izlendi5 ? '✓' : '○'}</button>
                    </div>
                  </td>
                  <td>
                    <div class="satir-btn" style="gap:5px;flex-wrap:nowrap">
                      <input type="text" class="tablo-mini-in kisa" data-h="${h.no}" data-alan="gorev11" value="${kacir(db.gorev11)}" aria-label="Hafta ${h.no} Cuma bölümü">
                      <button type="button" class="btn ince${db.izlendi11 ? ' aktif-secim' : ''}" data-h-tik="${h.no}" data-alan="izlendi11" title="İzlendi işaretle" style="padding:4px 7px">${db.izlendi11 ? '✓' : '○'}</button>
                    </div>
                  </td>
                  <td class="kucuk-yazi">
                    ${h.model ? `<a href="${kacir(h.model.url)}" target="_blank" rel="noopener noreferrer">Model ↗</a>` : 'Ölçüm'}
                    ${h.shadowing ? ` · <a href="${kacir(h.shadowing.url)}" target="_blank" rel="noopener noreferrer">Shadowing ↗</a>` : ''}
                  </td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    tabloKart.querySelector('#dizi-hepsi-sifirla')?.addEventListener('click', () => {
      durumDegistir((d) => {
        garantiDizi(d).haftalikSecim = {};
      }, false);
      bildir(`Bütün haftalar "${aktif.ad}" varsayılan sırasına döndürüldü`);
      tabloCiz();
    });

    tabloKart.querySelectorAll('[data-h-sifirla]').forEach((b) => {
      b.addEventListener('click', () => {
        const no = b.dataset.hSifirla;
        durumDegistir((d) => {
          delete garantiDizi(d).haftalikSecim[no];
        }, false);
        tabloCiz();
      });
    });

    tabloKart.querySelectorAll('[data-h]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const no = inp.dataset.h;
        const alan = inp.dataset.alan;
        const hVeri = haftalarVeri.haftalar.find((x) => String(x.no) === no);
        const mevcut = haftaDiziBilgisi(durum, hVeri);
        durumDegistir((d) => {
          const dz = garantiDizi(d);
          dz.haftalikSecim[no] = {
            diziAd: mevcut.diziAd,
            gorev5: mevcut.gorev5,
            gorev11: mevcut.gorev11,
            izlendi5: mevcut.izlendi5,
            izlendi11: mevcut.izlendi11,
            ...(dz.haftalikSecim[no] || {}),
            [alan]: inp.value.trim(),
          };
        }, false);
        bildir(`Hafta ${no} dizi planı güncellendi`);
        tabloCiz();
      });
    });

    tabloKart.querySelectorAll('[data-h-tik]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const no = btn.dataset.hTik;
        const alan = btn.dataset.alan;
        const hVeri = haftalarVeri.haftalar.find((x) => String(x.no) === no);
        const mevcut = haftaDiziBilgisi(durum, hVeri);
        durumDegistir((d) => {
          const dz = garantiDizi(d);
          const eski = dz.haftalikSecim[no] || {
            diziAd: mevcut.diziAd,
            gorev5: mevcut.gorev5,
            gorev11: mevcut.gorev11,
            izlendi5: false,
            izlendi11: false,
          };
          eski[alan] = !eski[alan];
          dz.haftalikSecim[no] = eski;
        }, false);
        tabloCiz();
      });
    });
  }

  function gunlukIzlemeCiz() {
    const diziler = tumDiziler(durum);
    const aktif = aktifDiziBul(durum);
    const izlenenler = durum.diziler?.izlenenler || [];

    gunlukIzlemeKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>📺 Serbest İzleme Günlüğü (İstediğin Bölümü Kaydet)</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Haftalık plandan bağımsız izlediğin herhangi bir dizi bölümünü ve oradan kaptığın 1 ifadeyi buraya not et — Pazar kapanış raporuna otomatik girer.</p>
        </div>
        <span class="hap mavi">${izlenenler.length} bölüm</span>
      </div>

      <form id="serbest-izle-form" class="kayit-izgara" style="margin-top:12px">
        <div class="alan">
          <label for="si-dizi">Dizi adı</label>
          <input id="si-dizi" type="text" list="dizi-oneri-list" value="${kacir(aktif.ad)}" placeholder="Dizi adı yaz veya seç…">
          <datalist id="dizi-oneri-list">
            ${diziler.map((d) => `<option value="${kacir(d.ad)}"></option>`).join('')}
          </datalist>
        </div>
        <div class="alan">
          <label for="si-bolum">Bölüm (örn. S02E04)</label>
          <input id="si-bolum" type="text" placeholder="S01E03" required>
        </div>
        <div class="alan tam">
          <label for="si-not">Kaptığın 1–2 kalıp veya kısa not (isteğe bağlı)</label>
          <input id="si-not" type="text" placeholder="Örn: 'That makes total sense!' — İngilizce altyazısız %75 anladım.">
        </div>
        <div class="satir-btn">
          <button type="submit" class="btn birincil ince">+ İzledim Olarak Kaydet</button>
        </div>
      </form>

      ${
        izlenenler.length
          ? `<div class="gunluk-kalip-liste" style="margin-top:14px">
              ${izlenenler
                .slice(0, 10)
                .map(
                  (x) => `<div class="gunluk-kalip-satir">
                    <div class="gunluk-kalip-metin">
                      <div class="gunluk-kalip-en">🎬 ${kacir(x.diziAd)} · ${kacir(x.bolum)}</div>
                      ${x.not ? `<div class="gunluk-kalip-tr">${kacir(x.not)}</div>` : ''}
                      <div class="kucuk-yazi">${kacir(x.tarih || '')}</div>
                    </div>
                    <button type="button" class="btn ince" data-si-sil="${kacir(x.id)}">Sil</button>
                  </div>`
                )
                .join('')}
            </div>`
          : ''
      }
    `;

    gunlukIzlemeKart.querySelector('#serbest-izle-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const diziAd = gunlukIzlemeKart.querySelector('#si-dizi').value.trim();
      const bolum = gunlukIzlemeKart.querySelector('#si-bolum').value.trim();
      const not = gunlukIzlemeKart.querySelector('#si-not').value.trim();
      if (!diziAd || !bolum) return;
      durumDegistir((d) => {
        garantiDizi(d).izlenenler.unshift({
          id: `iz-${Date.now().toString(36)}`,
          diziAd,
          bolum,
          not,
          tarih: bugunTarih,
        });
      }, false);
      bildir(`${diziAd} (${bolum}) izleme günlüğüne kaydedildi`);
      gunlukIzlemeCiz();
    });

    gunlukIzlemeKart.querySelectorAll('[data-si-sil]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.siSil;
        durumDegistir((d) => {
          const dz = garantiDizi(d);
          dz.izlenenler = dz.izlenenler.filter((x) => x.id !== id);
        }, false);
        gunlukIzlemeCiz();
      });
    });
  }

  ust.innerHTML = `
    <h2>🌐 Yardımcı Dış Kaynaklar</h2>
    <p class="alt-yazi">Ücretsiz ders videoları, anlık yazı puanlama ve seviye testi bağlantıları:</p>
    <div class="hafta-ozet-izgara" style="margin-top:12px">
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

  diziSecimiCiz();
  tabloCiz();
  gunlukIzlemeCiz();
}

// ---- 4. Nasıl Çalışılır? ve Terim Sözlüğü (Sadeleştirilmiş) ----
export function rehberCiz(kok, baglam) {
  const { plan } = baglam;

  const nasil = document.createElement('section');
  nasil.className = 'kart';
  nasil.innerHTML = `
    <h1 class="sayfa-baslik">Nasıl çalışılır?</h1>
    <p class="alt-yazi">Ulter, sadece kelime ezberletmek yerine <strong>okuma, dinleme, yazma ve konuşmayı</strong> birlikte geliştirir. Ücretsizdir, üyelik istemez; kayıtların kendi tarayıcında durur.</p>

    <h2 style="margin-top:18px">İlk günün: 3 adım</h2>
    <ol class="gorev-adimlar">
      <li><strong>Bugün</strong> sayfasını aç. En üstteki görev sıradaki işindir.</li>
      <li><strong>Başla</strong>’ya bas, çalışmayı yap, sonra görevin solundaki kutuya dokun.</li>
      <li>Hepsi bu. Yarın yine <strong>Bugün</strong>’ü aç; ne yapacağını site söyler.</li>
    </ol>
    <p style="margin:12px 0 0"><a href="#bugun" class="btn birincil">Bugün sayfasına git →</a></p>

    <h2 style="margin-top:22px">Dört basit kural</h2>

    <div class="hafta-ozet-izgara" style="margin-top:14px">
      <div class="hafta-ozet-kutu">
        <div class="ho-etiket">1. Günlük Düzen</div>
        <div class="ho-deger">Her gün ~10 dk Kart + Günün Görevi</div>
        <div class="ho-alt">Sabah veya akşam fark etmez. Bugün sayfasını aç, günlük kelime kartlarını bitir ve o günün görevlerini yap.</div>
      </div>
      <div class="hafta-ozet-kutu">
        <div class="ho-etiket">2. Kötü / Yoğun Gün</div>
        <div class="ho-deger">Yalnız küçük iş yeter (~15 dk)</div>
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

  `;
  kok.appendChild(nasil);

  const aksama = document.createElement('section');
  aksama.className = 'kart';
  aksama.innerHTML = `
    <h2>Bir aksama olursa ne yapılır?</h2>
    <div class="tablo-sar" style="margin-top:8px">
      <table>
        <thead><tr><th>Durum</th><th>Sistemin Kuralı</th></tr></thead>
        <tbody>
          <tr><td><strong>Yoğun / kötü gün</strong></td><td>Sadece Kelime Kartları + 10 dk İngilizce temas yap. Gün tamam sayılır.</td></tr>
          <tr><td><strong>1 gün kaçırdın</strong></td><td>Kaçan gün ertesi günün önüne eklenir (bir günde en fazla 2 günlük iş).</td></tr>
          <tr><td><strong>2+ gün kaçırdın</strong></td><td>Sadece en eski 1 gün bugüne eklenir; kalanlar Cumartesi yetişme gününe bırakılır.</td></tr>
          <tr><td><strong>Hafta yarım kaldı (görevlerin yarısı bitmedi)</strong></td><td>Sıkıştırma yapılmaz. <a href="#ayarlar">Ayarlar</a>’dan başlangıç tarihini 1 hafta ileri al, aynı haftayı rahatça tamamla.</td></tr>
          <tr><td><strong>Ölçüm günü kaçtı</strong></td><td>Seviye ölçümleri (program başı, ortası, sonu) atlanmaz; sonraki 2 gün içinde tamamlanır.</td></tr>
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(aksama);

  const sozlukKart = document.createElement('section');
  sozlukKart.className = 'kart';
  sozlukKart.innerHTML = `
    <h2>Terim sözlüğü</h2>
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
  katla(kok, [aksama, sozlukKart]);
}

// ---- 5. İlerleme ve Ölçümler ----
export function ilerlemeCiz(kok, baglam) {
  if (baglam?.harita?.ozelMod === 'ielts') {
    ieltsIlerlemeCiz(kok, baglam);
    return;
  }
  const { plan, haftalarVeri, durum, durumDegistir, harita } = baglam;
  const konumu = konum(plan, baglam.bugunTarih(), durum.ayar);
  const sureKarti = sureKartiOlustur(baglam, { planHaftasi: konumu.durum === 'aktif' ? konumu.planHaftasi : 0 });
  if (sureKarti) kok.appendChild(sureKarti);
  const olcumHaftalari = Array.isArray(harita?.olcumHaftalari) && harita.olcumHaftalari.length >= 3
    ? harita.olcumHaftalari
    : [0, Math.round(plan.pilot.sonHafta / 2), plan.pilot.sonHafta];
  const olcumVeri = olcumlerAl(durum);

  const h0 = haftaDurumuAl(durum, 0);
  const bilinen1000 = (() => {
    const bilm = durum.tarama?.bilmediklerim || {};
    const hSay = Object.keys(bilm).filter((k) => Number(k) <= 1000 && bilm[k]).length;
    const taranan = Object.keys(durum.tarama?.tamamlananBloklar || {}).some((a) => a.startsWith('Blok'));
    return taranan || hSay > 0 ? `${1000 - hSay}/1000` : '';
  })();

  // Canlı çalışma istatistikleri (tüm modüller)
  const yaziSay = Object.values(durum.yazma?.taslaklar || {}).filter((t) => t?.ilkTur?.trim() || t?.ikinciTur?.trim()).length
    + (durum.yazma?.serbest?.length || 0);
  const birlestirmeSay = Object.values(durum.yazma?.birlestirme || {}).filter((v) => String(v || '').trim().length >= 8).length;
  const konuSay = (durum.konular?.gecmis || []).length;
  const konusmaStSay = Object.values(durum.konusma?.shadowing || {}).filter((x) => x?.tamam).length
    + (durum.konusma?.akicilik?.length || 0)
    + (durum.konusma?.analizler?.length || 0)
    + (durum.konusma?.refleks?.soruSayi || 0);
  const gunlukSay = Object.values(durum.gunluk || {}).filter((x) => x?.tamam).length;
  const isSay = Object.values(durum.is?.senaryolar || {}).filter((x) => x?.tamam).length;
  const pvSay = Object.keys(durum.phrasal?.ogrenilen || {}).length + Object.keys(durum.is?.ogrenilen || {}).length;
  const okumaSay = Object.keys(durum.okuma || {}).length;
  const gramerSay = Object.values(durum.gramer || {}).filter((g) => g?.okundu || g?.toplam > 0).length;
  const kartSay = (durum.kartlar?.liste || []).length;
  const izlenenDiziSay = (durum.diziler?.izlenenler || []).length
    + Object.values(durum.diziler?.haftalikSecim || {}).reduce((a, x) => a + (x?.izlendi5 ? 1 : 0) + (x?.izlendi11 ? 1 : 0), 0);

  const canliKpi = document.createElement('section');
  canliKpi.className = 'kpi-izgara';
  canliKpi.innerHTML = `
    <div class="kpi-kart"><div class="kpi-etiket">Yazma &amp; Birleştirme</div><div class="kpi-deger" style="color:var(--accent-2)">${yaziSay + birlestirmeSay}</div><div class="kpi-alt">${yaziSay} yazı · ${birlestirmeSay} cümle birleştirme</div></div>
    <div class="kpi-kart"><div class="kpi-etiket">Konuşma &amp; Senaryolar</div><div class="kpi-deger" style="color:var(--ok)">${konusmaStSay + gunlukSay + isSay + konuSay}</div><div class="kpi-alt">Stüdyo ${konusmaStSay} · Günlük ${gunlukSay} · İş ${isSay} · Konu ${konuSay}</div></div>
    <div class="kpi-kart"><div class="kpi-etiket">Okuma · Gramer · Dizi</div><div class="kpi-deger">${okumaSay + gramerSay + izlenenDiziSay}</div><div class="kpi-alt">${okumaSay} parça · ${gramerSay} gramer konusu · ${izlenenDiziSay} dizi bölümü</div></div>
    <div class="kpi-kart"><div class="kpi-etiket">Kelime &amp; Kalıplar</div><div class="kpi-deger">${kartSay}</div><div class="kpi-alt">kelime kartı · ${pvSay} öğrenilen kalıp</div></div>
  `;
  kok.appendChild(canliKpi);

  // Kişisel Hata Profili & Odak Hata Özeti (İ10)
  const hataOzet = odakHataHesapla(durum.hataDefteri || []);
  const hataProfilKart = document.createElement('section');
  hataProfilKart.className = 'kart';
  hataProfilKart.innerHTML = `
    <div class="kart-baslik" style="margin-bottom:8px">
      <div>
        <h2>📓 Kişisel Hata Profili &amp; Odak Hata</h2>
        <p class="kucuk-yazi" style="margin:3px 0 0">Yazma ve Konuşma düzeltmelerinden biriken hataların dağılımı ve bu haftaki öncelikli odak hatan.</p>
      </div>
      <a class="btn ince" href="#kartlar/hatalar">📓 Hata Defterini Aç →</a>
    </div>
    ${
      !hataOzet.toplam
        ? '<p class="kucuk-yazi" style="margin:0">Henüz hata kaydı eklenmedi. Yazma ve konuşma düzeltme turunda bulduğun hataları <a href="#kartlar/hatalar">Hata defteri</a>ne kaydettikçe odak hatan burada görünür.</p>'
        : `<div class="satir-btn" style="gap:8px;margin-top:6px">
            <span class="hap warn">🎯 Odak Hata: ${kacir(hataOzet.odak.kod)} — ${kacir(hataOzet.odak.ad)} (×${hataOzet.odak.sayi})</span>
            ${hataOzet.dagilim.map((d) => `<span class="hap">${kacir(d.kod)}: ${d.sayi}</span>`).join('')}
          </div>`
    }
  `;
  kok.appendChild(hataProfilKart);

  const metrikler = [
    ['efset', 'EF SET puanı (Okuma + Dinleme)', h0.kayit.efToplam ? `${h0.kayit.efToplam} (${h0.kayit.efSeviye || '?'})` : ''],
    ['yazi', 'Yazma seviyesi (rubrikle öz-puan)', ''],
    ['konusma', 'Konuşma seviyesi (CEFR)', ''],
    ['hiz', '2 dk konuşmada kelime sayısı (Akıcılık)', ''],
    ['kelime', 'En sık 1.000 kelimeden bildiklerin', bilinen1000],
  ];

  const olcumKart = document.createElement('section');
  olcumKart.className = 'kart';
  olcumKart.innerHTML = `
    <div class="kart-baslik">
      <div>
        <span class="hap mavi">${kacir(harita.ad)} · ${kacir(harita.seviyeAraligi)}</span>
        <h1 class="sayfa-baslik" style="margin-top:6px">📈 İlerleme ve Seviye Ölçümleri</h1>
        <p class="alt-yazi">Başlangıç (Hafta ${olcumHaftalari[0]}), ara kontrol (Hafta ${olcumHaftalari.slice(1, -1).join(', ')}) ve final (Hafta ${olcumHaftalari.at(-1)}) sonuçlarını burada yan yana görürsün. Testleri yaptıkça kutulara yazman yeterli; tarayıcında otomatik saklanır.</p>
      </div>
    </div>
    <div class="tablo-sar" style="margin-top:12px">
      <table>
        <thead><tr><th>Ölçüm</th>${olcumHaftalari.map((h, i) => `<th>Hafta ${h} (${i === 0 ? 'Başlangıç' : i === olcumHaftalari.length - 1 ? 'Final' : 'Ara'})</th>`).join('')}</tr></thead>
        <tbody id="olcum-govde"></tbody>
      </table>
    </div>
    <div class="uyari mavi" style="margin-top:12px">
      <strong>${plan.pilot.sonHafta}. hafta hedefi:</strong> Aşağıdaki 4 gerçek hayat becerisinin hepsinde <strong>${kacir(harita.hedefSeviye)}</strong> seviyesine ulaşmak.
    </div>
  `;

  const tb = olcumKart.querySelector('#olcum-govde');
  for (const [id, ad, h0Oto] of metrikler) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><strong>${kacir(ad)}</strong></td>`;
    for (const hf of olcumHaftalari) {
      const anahtar = `${id}_h${hf}`;
      const deger = olcumVeri?.[anahtar] ?? (hf === 0 ? h0Oto : '');
      const td = document.createElement('td');
      td.innerHTML = `<input type="text" value="${kacir(deger)}" placeholder="—" style="width:100%;min-width:84px;padding:7px 10px;border:1.5px solid var(--border);border-radius:9px;background:var(--bg)">`;
      td.querySelector('input').addEventListener('input', (e) => {
        durumDegistir((d) => {
          olcumKaydet(d, anahtar, e.target.value);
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
    <h2>${plan.pilot.sonHafta} Haftanın Sonunda Neler Yapabileceksin? (${kacir(harita.hedefSeviye)} Hedefleri)</h2>
    <div class="tablo-sar" style="margin-top:10px">
      <table>
        <thead><tr><th>Hedef</th><th>Gerçek Hayat Becerisi</th><th>${plan.pilot.sonHafta}. Hafta Sınavı</th></tr></thead>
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
            return `<tr><td><a href="#hafta/${p}"><strong>Hafta ${p}</strong></a></td><td>${b.biten} / ${b.toplam}</td><td>${durumEtiket}</td></tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(ozetKart);
  katla(kok, [cdKart, ozetKart]);
}

function ieltsIlerlemeCiz(kok, baglam) {
  const { plan, durum, durumDegistir, bildir, ieltsVeri } = baglam;
  const bugunStr = baglam.bugunTarih();

  let bitenGorev = 0;
  let toplamGorev = 0;
  for (let p = 0; p <= plan.pilot.sonHafta; p++) {
    const tk = planHaftasininTakvimi(plan, p);
    const b = bitmeDurumu(plan, p, haftaDurumuAl(durum, tk).yapilan);
    bitenGorev += b.biten;
    toplamGorev += b.toplam;
  }

  const denemeler = durum.ielts?.denemeler || [];
  const son = denemeler[0] || null;
  const go = goNoGoKontrol(denemeler);
  const chkBiten = Object.values(durum.ielts?.sinavKontrol || {}).filter(Boolean).length;
  const chkToplam = ieltsVeri?.sinavKontrol?.length || 13;

  const ust = document.createElement('section');
  ust.className = 'kart hero';
  ust.innerHTML = `
    <div class="kart-baslik">
      <div>
        <span class="hap mavi">IELTS Academic · Band Takibi</span>
        <h1 class="sayfa-baslik" style="margin-top:6px">Band İlerlemesi &amp; Karar Kapıları (H22 · H29)</h1>
        <p class="alt-yazi">Deneme ve insan kontrol sonuçlarını kaydet; resmî IELTS yuvarlaması (.25→.5, .75→+1.0) ve kademe/GO durumu otomatik hesaplanır.</p>
      </div>
      <a href="#ielts/sinav" class="btn ince">Sınav Kontrol (${chkBiten}/${chkToplam}) →</a>
    </div>
    <div class="ielts-stat-izgara" style="margin-top:12px">
      <div class="ielts-stat"><div class="kucuk-yazi">Son Overall Band</div><div class="ielts-stat-val" style="color:var(--accent-2)">${son?.overall != null ? Number(son.overall).toFixed(1) : '—'}</div><div class="kucuk-yazi">${son ? `L ${son.l} · R ${son.r} · W ${son.w} · S ${son.s}` : 'Henüz deneme girilmedi'}</div></div>
      <div class="ielts-stat"><div class="kucuk-yazi">Program Görevleri</div><div class="ielts-stat-val">${bitenGorev} / ${toplamGorev}</div><div class="kucuk-yazi">%${toplamGorev ? Math.round((bitenGorev / toplamGorev) * 100) : 0} tamamlandı</div></div>
      <div class="ielts-stat"><div class="kucuk-yazi">Kaydedilen Taslaklar</div><div class="ielts-stat-val">${(durum.ielts?.taslaklar || []).length}</div><div class="kucuk-yazi">Kayıtlı IELTS yazıları</div></div>
      <div class="ielts-stat"><div class="kucuk-yazi">Sınav Günü Hazırlığı</div><div class="ielts-stat-val">${chkBiten} / ${chkToplam}</div><div class="kucuk-yazi">Sınav günü listesi</div></div>
    </div>
    <div class="uyari ${go.hazir ? 'yesil' : go.durum === 'devam' ? 'sari' : 'mavi'}" style="margin-top:14px">
      <strong>Kapı Durumu:</strong> ${kacir(go.mesaj)}
    </div>
  `;
  kok.appendChild(ust);

  // Yeni Deneme / Kontrol Noktası Ekleme + Ham Doğru Dönüştürücü
  const formKart = document.createElement('section');
  formKart.className = 'kart';
  const bandSec = (id, ad) => `
    <div class="alan">
      <label for="${id}">${ad}</label>
      <select id="${id}">
        <option value="">Seç…</option>
        ${[4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0].map((v) => `<option value="${v}">${v.toFixed(1)}</option>`).join('')}
      </select>
    </div>
  `;
  formKart.innerHTML = `
    <h2>Yeni Deneme / Kontrol Noktası Ekle</h2>
    <p class="kucuk-yazi" style="margin:3px 0 10px">Ham doğrunu (/40) biliyorsan yan kutudan Band’e anında çevirip kaydedebilirsin.</p>
    <div class="kayit-izgara">
      <div class="alan">
        <label for="id-tur">Ölçüm Türü</label>
        <select id="id-tur">
          <option value="Haftalık Deneme">Haftalık deneme (Cumartesi)</option>
          <option value="H13 1. Kontrol">H13 · 1. insan kontrolü</option>
          <option value="H18 2. Kontrol">H18 · 2. insan kontrolü</option>
          <option value="H22 Kapı 1">H22 · Kapı 1</option>
          <option value="H26 3. Kontrol">H26 · 3. insan kontrolü</option>
          <option value="H29 Kapı 2 (4. Kontrol)">H29 · Kapı 2 (4. insan kontrolü)</option>
          <option value="Resmî IELTS Academic">Resmî IELTS Academic</option>
        </select>
      </div>
      <div class="alan">
        <label for="id-tarih">Tarih</label>
        <input id="id-tarih" type="date" value="${kacir(bugunStr)}">
      </div>
      ${bandSec('id-l', 'Listening Band')}
      ${bandSec('id-r', 'Reading Band')}
      ${bandSec('id-w', 'Writing Band')}
      ${bandSec('id-s', 'Speaking Band')}
      <div class="alan">
        <label for="id-ham-l">Hızlı Çevir: Listening Ham (/40)</label>
        <input id="id-ham-l" type="number" min="0" max="40" placeholder="Örn: 36 → 8.0">
      </div>
      <div class="alan">
        <label for="id-ham-r">Hızlı Çevir: Reading Ham (/40)</label>
        <input id="id-ham-r" type="number" min="0" max="40" placeholder="Örn: 37 → 8.5">
      </div>
      <div class="alan tam">
        <label for="id-not">Kısa Not / Zayıf Kriter</label>
        <input id="id-not" type="text" placeholder="Örn: BC IELTS Ready Test 1 · Task 2 GRA 7.0, TR 6.5">
      </div>
    </div>
    <div class="satir-btn" style="margin-top:14px;align-items:center">
      <button type="button" class="btn birincil" id="id-ekle">Denemeyi Kaydet</button>
      <span class="hap mavi" id="id-onizle">Overall: —</span>
    </div>
  `;
  kok.appendChild(formKart);

  const lEl = formKart.querySelector('#id-l');
  const rEl = formKart.querySelector('#id-r');
  const wEl = formKart.querySelector('#id-w');
  const sEl = formKart.querySelector('#id-s');
  const onizleEl = formKart.querySelector('#id-onizle');
  const onizleGuncelle = () => {
    const ov = ieltsOverallHesapla(lEl.value, rEl.value, wEl.value, sEl.value);
    onizleEl.textContent = ov !== null ? `Resmî Overall: ${ov.toFixed(1)}` : 'Overall: —';
  };
  [lEl, rEl, wEl, sEl].forEach((el) => el.addEventListener('change', onizleGuncelle));

  formKart.querySelector('#id-ham-l').addEventListener('input', (e) => {
    const b = hamPuandanBand(e.target.value, 'listening');
    if (b !== null) { lEl.value = String(b); onizleGuncelle(); }
  });
  formKart.querySelector('#id-ham-r').addEventListener('input', (e) => {
    const b = hamPuandanBand(e.target.value, 'reading');
    if (b !== null) { rEl.value = String(b); onizleGuncelle(); }
  });

  formKart.querySelector('#id-ekle').addEventListener('click', () => {
    const ov = ieltsOverallHesapla(lEl.value, rEl.value, wEl.value, sEl.value);
    if (ov === null) { bildir('Lütfen 4 becerinin de band puanını seç.'); return; }
    durumDegistir((d) => {
      if (!d.ielts) d.ielts = { buddy: false, sinavKontrol: {}, denemeler: [], taslaklar: [] };
      d.ielts.denemeler.unshift({
        id: `dn-${Date.now().toString(36)}`,
        tarih: formKart.querySelector('#id-tarih').value || bugunStr,
        tur: formKart.querySelector('#id-tur').value,
        l: Number(lEl.value),
        r: Number(rEl.value),
        w: Number(wEl.value),
        s: Number(sEl.value),
        overall: ov,
        not: formKart.querySelector('#id-not').value.trim(),
      });
    }, true);
    bildir(`Deneme kaydedildi (Overall ${ov.toFixed(1)})!`);
  });

  // Geçmiş Denemeler Tablosu
  const gecmisKart = document.createElement('section');
  gecmisKart.className = 'kart';
  gecmisKart.innerHTML = `
    <h2>Kayıtlı Denemeler &amp; Kontrol Noktaları (${denemeler.length})</h2>
    ${!denemeler.length
      ? '<p class="kucuk-yazi" style="margin:8px 0 0">Henüz kayıt yok. Yukarıdan Hafta 0 teşhisini veya ilk denemeni ekle.</p>'
      : `<div class="tablo-sar" style="margin-top:10px">
          <table>
            <thead><tr><th>Tarih</th><th>Tür</th><th>L</th><th>R</th><th>W</th><th>S</th><th>Overall</th><th>Not</th><th></th></tr></thead>
            <tbody>
              ${denemeler.map((d) => `
                <tr>
                  <td>${kacir(d.tarih)}</td>
                  <td><strong>${kacir(d.tur)}</strong></td>
                  <td>${Number(d.l).toFixed(1)}</td>
                  <td>${Number(d.r).toFixed(1)}</td>
                  <td><strong>${Number(d.w).toFixed(1)}</strong></td>
                  <td><strong>${Number(d.s).toFixed(1)}</strong></td>
                  <td><span class="hap ${d.overall >= 7.5 && Math.min(d.l, d.r, d.w, d.s) >= 7.0 ? 'ok' : 'mavi'}">${Number(d.overall).toFixed(1)}</span></td>
                  <td class="kucuk-yazi">${kacir(d.not || '—')}</td>
                  <td><button type="button" class="btn ince tehlike" data-dsil="${kacir(d.id)}">Sil</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`}
  `;
  gecmisKart.querySelectorAll('[data-dsil]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.dsil;
      durumDegistir((d) => {
        if (d.ielts?.denemeler) d.ielts.denemeler = d.ielts.denemeler.filter((x) => x.id !== id);
      }, true);
    });
  });
  kok.appendChild(gecmisKart);
}

// Bulut geçmişinden geri dönüş: sürüm seç, bugünle karşılaştır, sonra eksikleri ekle ya da tamamen dön.
function gecmisKartiOlustur(baglam, { token, gistId }) {
  const { bildir } = baglam;
  const kart = document.createElement('section');
  kart.className = 'kart';
  kart.innerHTML = `
    <h3>🕘 Önceki sürüme dön</h3>
    <p class="kucuk-yazi" style="margin:4px 0 10px">Bulut her kaydın eski hâlini saklar. Bir şey yanlışlıkla silindiyse buradan geri alabilirsin. Bir sürüme bakmak hiçbir şeyi değiştirmez.</p>
    <div class="satir-btn"><button type="button" class="btn ince" data-gecmis-ac>Geçmişi göster</button></div>
    <div data-onizleme aria-live="polite"></div>
    <div class="surum-liste" data-liste></div>
    <div class="satir-btn" data-devam hidden>
      <button type="button" class="btn ince" data-ayrinti>Aradaki kayıtları da göster</button>
      <button type="button" class="btn ince" data-eski>Daha eskileri göster</button>
    </div>
  `;
  const acBtn = kart.querySelector('[data-gecmis-ac]');
  const devamEl = kart.querySelector('[data-devam]');
  const devamBtn = devamEl.querySelector('[data-eski]');
  const ayrintiBtn = devamEl.querySelector('[data-ayrinti]');
  const listeEl = kart.querySelector('[data-liste]');
  const onizlemeEl = kart.querySelector('[data-onizleme]');
  const tarihYaz = (t) => new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', weekday: 'short', hour: '2-digit', minute: '2-digit', ...(ayrintili ? { second: '2-digit' } : {}) });
  const hepsi = [];
  let sayfa = 0;
  let ayrintili = false; // kapalıyken 15 dakikada bir kayıt; az önceki bir hatanın öncesi için açılır

  function listeCiz() {
    const eskiler = hepsi.slice(1); // ilk kayıt buluttaki bugünkü hâldir
    const seyrek = surumleriSeyrelt(eskiler);
    const satirlar = ayrintili ? eskiler : seyrek;
    listeEl.innerHTML = satirlar.length
      ? satirlar.map((s) => `<button type="button" class="btn ince" aria-pressed="false" data-surum="${kacir(s.surum)}" data-tarih="${kacir(s.tarih)}">${kacir(tarihYaz(s.tarih))}</button>`).join('')
      : '<p class="kucuk-yazi">Henüz eski bir sürüm yok.</p>';
    ayrintiBtn.hidden = ayrintili || seyrek.length === eskiler.length;
    devamEl.hidden = ayrintiBtn.hidden && devamBtn.hidden;
  }
  ayrintiBtn.addEventListener('click', () => {
    ayrintili = true;
    listeCiz();
  });

  async function sayfaYukle(btn) {
    btn.disabled = true;
    try {
      const yeni = await gistSurumleri(token, gistId, sayfa + 1);
      sayfa += 1;
      hepsi.push(...yeni);
      acBtn.parentElement.hidden = true;
      devamBtn.hidden = yeni.length < SURUM_SAYFA;
      listeCiz();
    } catch (err) {
      bildir(`Hata: ${err.message}`, 6000);
    } finally {
      btn.disabled = false;
    }
  }
  acBtn.addEventListener('click', () => sayfaYukle(acBtn));
  devamBtn.addEventListener('click', () => sayfaYukle(devamBtn));

  let istek = 0;
  listeEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-surum]');
    if (!btn) return;
    const buIstek = ++istek;
    listeEl.querySelectorAll('[data-surum]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    onizlemeEl.innerHTML = '<p class="kucuk-yazi">Sürüm açılıyor…</p>';
    try {
      const eski = await gistCek(token, gistId, undefined, btn.dataset.surum);
      if (buIstek === istek) onizle(eski, tarihYaz(btn.dataset.tarih));
    } catch (err) {
      if (buIstek === istek) onizlemeEl.innerHTML = `<div class="uyari err">${kacir(err.message)}</div>`;
    }
  });

  function onizle(eski, tarih) {
    const simdi = durumOzeti(baglam.durum);
    const eskiOzet = durumOzeti(eski.veri);
    const eksikVar = !esitMi(guvenliBirlestir(null, baglam.durum, eski.ham), baglam.durum);
    onizlemeEl.innerHTML = `
      <div class="tablo-sar"><table>
        <thead><tr><th>Kayıt</th><th>${kacir(tarih)}</th><th>Şimdi</th></tr></thead>
        <tbody>${eskiOzet.map(([ad, n], i) => `<tr><td>${kacir(ad)}</td><td>${n > simdi[i][1] ? `<strong>${n}</strong>` : n}</td><td>${simdi[i][1]}</td></tr>`).join('')}</tbody>
      </table></div>
      <p class="kucuk-yazi"><strong>Eksikleri geri getir:</strong> ${eksikVar
        ? 'bugünkü verin kalır, yalnız o sürümde olup şimdi olmayanlar eklenir. O günden sonra bilerek sildiklerin de geri gelir.'
        : 'bu sürümde şimdi eksik olan bir şey yok.'}<br>
      <strong>Tamamen bu sürüme dön:</strong> o günden sonra yaptıkların bütün cihazlardan kalkar. Bugünkü hâlin de geçmişte kalır, vazgeçersen geri dönebilirsin.</p>
      <div class="satir-btn" style="margin:10px 0 16px">
        <button type="button" class="btn birincil ince" data-mod="eksik"${eksikVar ? '' : ' disabled'}>Eksikleri geri getir</button>
        <button type="button" class="btn tehlike ince" data-mod="tam">Tamamen bu sürüme dön</button>
      </div>
    `;
    onizlemeEl.querySelectorAll('[data-mod]').forEach((b) => b.addEventListener('click', async () => {
      const yalnizEksik = b.dataset.mod === 'eksik';
      if (!yalnizEksik && !confirm(`${tarih} sürümüne dönülecek; sonrasında yaptıkların bütün cihazlardan kalkacak. Emin misin?`)) return;
      b.disabled = true;
      try {
        await baglam.surumeDon(eski.ham, yalnizEksik);
        bildir(yalnizEksik ? 'Eksik kayıtlar geri geldi' : 'Seçtiğin sürüme dönüldü', 4000);
      } catch (err) {
        b.disabled = false;
        bildir(`Dönülemedi, bu cihazdaki verilerin duruyor: ${err.message}`, 6000);
      }
    }));
    onizlemeEl.scrollIntoView({ block: 'nearest' });
  }
  return kart;
}

// ---- 6. Ayarlar ve Yedek (Temel ayarlar üstte, teknik bulut eşitleme katlanır alanda) ----
export function ayarlarCiz(kok, baglam) {
  const { plan, durum, durumDegistir, durumYenile, bildir, panoyaKopyala, bulutEsitle, harita, gramerSifirdanAktif } = baglam;
  const basTarih = durum.ayar.hafta0Pazartesi || plan.pilot.hafta0Pazartesi;
  const bulut = bulutAyarYukle();
  const bagli = !!(bulut.token && bulut.gistId);

  // 0. Aktif Yol Haritası & Gramer Modu Kartı
  const haritaKart = document.createElement('section');
  haritaKart.className = 'kart hero';
  haritaKart.innerHTML = `
    <div class="kart-baslik">
      <div>
        <div class="gorev-meta" style="margin-top:0;margin-bottom:6px">
          <span class="hap mavi">${kacir(harita.seviyeAraligi)}</span>
          <span class="hap">${kacir(harita.sureEtiket)}</span>
          <span class="hap">⏱ ${kacir(harita.gunlukTempo)}</span>
          ${gramerSifirdanAktif ? `<span class="hap ok">📘 Gramer: Sıfırdan A1 → ${kacir(harita.hedefSeviye)}</span>` : ''}
        </div>
        <h2 style="margin-top:4px">🗺️ Aktif Yol Haritası: ${kacir(harita.ad)}</h2>
        <p class="alt-yazi" style="margin-top:4px">${kacir(harita.ozet)}</p>
      </div>
    </div>
    ${harita.gramerSifirdanDestek ? `
      <div style="margin-top:14px">
        <button type="button" role="switch" aria-checked="${gramerSifirdanAktif}" id="ayar-gramer-sifirdan" class="gramer-mod-secenek${gramerSifirdanAktif ? ' aktif' : ''}">
          <span class="harita-secim-isaret" aria-hidden="true">${gramerSifirdanAktif ? '✓' : ''}</span>
          <div class="gramer-mod-metin">
            <div class="gramer-mod-baslik">Grameri sıfırdan başlat (A1 → ${kacir(harita.hedefSeviye)}) — ${gramerSifirdanAktif ? 'Açık' : 'Kapalı'}</div>
            <div class="kucuk-yazi">Açık olduğunda beceri görevlerin seviyenden başlarken gramer dersleri A1’den başlayıp tüm temel boşlukları kapatır.</div>
          </div>
        </button>
      </div>
    ` : ''}
  `;
  haritaKart.querySelector('#ayar-gramer-sifirdan')?.addEventListener('click', () => {
    const yeni = !gramerSifirdanAktif;
    durumDegistir((d) => {
      d.ayar.gramerSifirdan = yeni;
      if (!d.ayar.yolHaritasiId) d.ayar.yolHaritasiId = harita.id;
    }, true);
    bildir(yeni ? 'Gramer: Sıfırdan (A1→Hedef) aktif edildi' : 'Gramer: Seviyemden başlat moduna geçildi');
  });
  kok.appendChild(haritaKart);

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
    <p class="kucuk-yazi" id="kalici-durum" style="margin:10px 0 0" hidden></p>
  `;

  navigator.storage?.persisted?.().then((kalici) => {
    const el = kart.querySelector('#kalici-durum');
    el.innerHTML = kalici
      ? '<strong>Bu cihazdaki kayıt:</strong> kalıcı. Tarayıcı yer açmak için silmez.'
      : `<strong>Bu cihazdaki kayıt:</strong> tarayıcı yer açmak gerekirse silebilir. ${bagli
        ? 'Bulut bağlı: ilerlemen oradan geri gelir, yalnız token’ı ve eşitleme kodunu yeniden girmen gerekebilir.'
        : 'Aşağıdan bulut eşitlemeyi bağla ya da haftada bir yedek indir. Siteyi ana ekrana eklemek de yardımcı olabilir.'}`;
    el.hidden = false;
  }).catch(() => {});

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
      // Önceki bağlantının tabanı yeni Gist için geçersiz: ilk eşitleme iki taraflı birleşimle yapılır.
      bulutTabanSil();
      if (!gistId) {
        bildir('Gizli eşitleme alanı oluşturuluyor…');
        gistId = await gistOlustur(token, baglam.durum);
        bulutTabanKaydet(baglam.durum);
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
  if (bagli) kok.appendChild(gecmisKartiOlustur(baglam, bulut));

  const sifirKart = document.createElement('section');
  sifirKart.className = 'kart';
  sifirKart.innerHTML = `
    <h3>Verileri Sıfırla</h3>
    <p class="kucuk-yazi" style="margin:4px 0 10px">Önce yukarıdan JSON yedeği alman önerilir. ${bagli
      ? '<strong>Yalnız bu cihaz:</strong> buradaki veriler silinir ve bulut bağlantısı kesilir; buluttaki ve diğer cihazlardaki verilerin durur. <strong>Her yer:</strong> bulut ve bağlı bütün cihazlar da boşalır.'
      : 'Bu düğme yalnızca bu tarayıcıdaki işaret, yazı ve kartlarını siler.'}</p>
    <div class="satir-btn">
      <button type="button" class="btn tehlike ince" id="sifirla-btn">${bagli ? 'Yalnız bu cihazı sıfırla' : 'Tüm yerel veriyi sıfırla'}</button>
      ${bagli ? '<button type="button" class="btn tehlike ince" id="sifirla-her-yer">Her yerden sil</button>' : ''}
    </div>
  `;
  sifirKart.querySelector('#sifirla-btn').addEventListener('click', () => {
    if (!confirm('Bu tarayıcıdaki bütün işaretler, yazılar ve tarama kayıtları silinecek. Emin misin?')) return;
    // Bağlantı önce kesilir: yoksa boş kayıt buluta "silindi" diye gider.
    bulutAyarSil();
    durumYenile(bosDurum());
    bulutEsitle(true); // bağlantı yok: yalnız üstteki bulut rozetini kaldırır
    bildir('Bu cihazdaki veriler sıfırlandı');
  });
  sifirKart.querySelector('#sifirla-her-yer')?.addEventListener('click', async (e) => {
    if (!confirm('Bu cihazdaki, buluttaki ve bağlı diğer cihazlardaki BÜTÜN ilerlemen silinecek. Emin misin?')) return;
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      await baglam.herYeriSifirla();
      bildir('Bütün veriler sıfırlandı');
    } catch (err) {
      btn.disabled = false;
      bildir(`Silinemedi, verilerin duruyor: ${err.message}`, 6000);
    }
  });
  kok.appendChild(sifirKart);
}
