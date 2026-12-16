// Ana uygulama kabuğu: veri yükleme, yönlendirme, durum yönetimi, tema ve kopyalama.

import { bugun, konum } from './lib/takvim.js';
import { DEPO_ANAHTARI, BOZUK_ANAHTARI, bosDurum, durumOku, durumKaydet, haftaKaydiGaranti, gocEt } from './lib/depo.js';
import { aktifHaritaCoz, etkinHaritaId, haritaSecimiGerekliMi } from './lib/haritalar.js';
import {
  bulutAyarYukle,
  bulutTabanYukle,
  bulutTabanKaydet,
  bulutTabanSil,
  gistCek,
  gistGonder,
  guvenliBirlestir,
  BOYUT_UYARI_BAYT,
} from './lib/bulut.js';
import { esitMi } from './lib/birlestir.js';
import { bugunCiz } from './sayfalar/bugun.js';
import { haftaCiz } from './sayfalar/hafta.js';
import { yolCiz } from './sayfalar/yol.js';
import { kurulumCiz } from './sayfalar/kurulum.js';
import { kartlarCiz } from './sayfalar/kartlar.js';
import { okumaCiz } from './sayfalar/okuma.js';
import { gramerCiz } from './sayfalar/gramer.js';
import { yazmaCiz } from './sayfalar/yazma.js';
import { konusmaCiz } from './sayfalar/konusma.js';
import { konuCiz } from './sayfalar/konu.js';
import { gunlukCiz } from './sayfalar/gunluk.js';
import { phrasalCiz } from './sayfalar/phrasal.js';
import { isCiz } from './sayfalar/is.js';
import { ieltsCiz } from './sayfalar/ielts.js';
import {
  dahaCiz,
  taramaCiz,
  kaynaklarCiz,
  rehberCiz,
  ilerlemeCiz,
  ayarlarCiz,
} from './sayfalar/daha.js';

const icerikEl = document.getElementById('icerik');
const ustBaslikEl = document.getElementById('ust-baslik');
const ustHaftaEl = document.getElementById('ust-hafta-hap');
const bulutDurumEl = document.getElementById('bulut-durum');
const yanDurumEl = document.getElementById('yan-durum');
const bildirimEl = document.getElementById('bildirim');
const kayitUyariEl = document.getElementById('kayit-uyari');

const TEMA_SIRA = ['sistem', 'acik', 'koyu'];
const TEMA_AD = { sistem: 'Sistem', acik: 'Açık', koyu: 'Koyu' };

let bildirimZamanlayici = null;

export function bildir(mesaj, sure = 2400) {
  bildirimEl.textContent = mesaj;
  bildirimEl.hidden = false;
  clearTimeout(bildirimZamanlayici);
  bildirimZamanlayici = setTimeout(() => {
    bildirimEl.hidden = true;
  }, sure);
}

export async function panoyaKopyala(metin, mesaj = 'Kopyalandı') {
  try {
    await navigator.clipboard.writeText(metin);
    bildir(mesaj);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = metin;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    bildir(mesaj);
  }
}

const paketOnbellek = new Map();

export async function paketGetir(planHaftasi) {
  const anahtar = String(planHaftasi).padStart(2, '0');
  if (paketOnbellek.has(anahtar)) return paketOnbellek.get(anahtar);
  try {
    const r = await fetch(`./icerik/hafta-${anahtar}.md`);
    if (!r.ok) {
      paketOnbellek.set(anahtar, null);
      return null;
    }
    const metin = await r.text();
    paketOnbellek.set(anahtar, metin);
    return metin;
  } catch {
    return null;
  }
}

function temaUygula(tema) {
  const root = document.documentElement;
  if (tema === 'sistem') root.removeAttribute('data-tema');
  else root.setAttribute('data-tema', tema);
  const btnYan = document.getElementById('tema-btn-yan');
  if (btnYan) btnYan.textContent = `Tema: ${TEMA_AD[tema] || 'Sistem'}`;
}

async function baslat() {
  const veriAl = (ad) => fetch(`./veri/${ad}.json`).then((r) => {
    if (!r.ok) throw new Error(`${ad} verisi yüklenemedi`);
    return r.json();
  });
  // Önce yalnız program verisi iner (ilk ekran hızlı açılsın); modül içerikleri arkada gelir.
  const [basePlan, baseHaftalarVeri, haritalarVeri, ieltsVeri] = await Promise.all(
    ['plan', 'haftalar', 'haritalar', 'ielts'].map(veriAl)
  );
  const MODUL_VERI = ['tarama', 'havuz', 'okuma', 'gramer', 'yazma', 'konusma', 'konular', 'gunluk', 'phrasal', 'is'];
  const modulVeri = {};
  let modulHazir = false;
  let modulYukleniyor = null;
  function modulVerisiYukle() {
    modulYukleniyor ||= Promise.all(MODUL_VERI.map(async (ad) => { modulVeri[ad] = await veriAl(ad); }))
      .then(() => { modulHazir = true; })
      .catch((err) => { modulYukleniyor = null; throw err; });
    return modulYukleniyor;
  }

  const okunan = durumOku();
  let durum = okunan.durum;
  // Bu sekmenin yerel depoda en son gördüğü kayıt; farklıysa başka bir sekme yazmıştır.
  let sonHam = okunan.sorun ? null : okunan.ham;
  let yerelKayitli = true;
  if (okunan.sorun) {
    // Boş başlangıç "her şey silindi" sayılmasın: taban kalkınca eşitleme buluttaki veriyi geri getirir.
    bulutTabanSil();
    if (okunan.sorun === 'bozuk' && okunan.ham) {
      try {
        localStorage.setItem(BOZUK_ANAHTARI, okunan.ham);
      } catch {}
      bildir('Bu cihazdaki kayıt okunamadı. Bulut bağlıysa verin oradan geri gelir; değilse yedeğini yükle.', 9000);
    }
  }
  temaUygula(durum.ayar.tema);

  let _cozulmusAnahtar = '';
  let _cozulmusCache = null;
  function aktifCoz() {
    const yolId = etkinHaritaId(durum);
    const anahtar = `${yolId}|${!!durum.ayar.gramerSifirdan}`;
    if (_cozulmusCache && _cozulmusAnahtar === anahtar) return _cozulmusCache;
    _cozulmusAnahtar = anahtar;
    _cozulmusCache = aktifHaritaCoz({
      basePlan,
      baseHaftalarVeri,
      haritalarVeri,
      ayar: { ...durum.ayar, yolHaritasiId: yolId },
    });
    return _cozulmusCache;
  }

  let bulutZamanlayici = null;
  let bulutMesgul = false;
  let tekrarGonder = false;
  let sonEsitleme = 0;
  let bulutHata = null; // son eşitleme hatasının türü; başarıda null
  let yenidenDene = null;
  let denemeArasi = 60000;

  const BULUT_HATA_ROZET = {
    ag: ['☁ Çevrimdışı', 'warn'],
    sinir: ['☁ Birazdan denenecek', 'warn'],
    sunucu: ['☁ Birazdan denenecek', 'warn'],
    token: ['☁ Token’ı yenile', 'err'],
    kod: ['☁ Kodu kontrol et', 'err'],
  };

  function bulutHatasi(err, sessiz) {
    const [metin, sinif] = BULUT_HATA_ROZET[err.tur] || ['☁ Hata', 'err'];
    bulutRozet(metin, sinif);
    const elleCozulur = err.tur === 'token' || err.tur === 'kod';
    // Kullanıcının düzeltmesi gereken hata arka planda da bir kez söylenir.
    if (!sessiz || (elleCozulur && bulutHata !== err.tur)) bildir(err.message, 8000);
    bulutHata = err.tur || 'diger';
    clearTimeout(yenidenDene);
    if (['ag', 'sinir', 'sunucu'].includes(err.tur)) {
      yenidenDene = setTimeout(() => esitle(true), denemeArasi);
      denemeArasi = Math.min(denemeArasi * 2, 15 * 60000);
    }
  }

  function bulutRozet(metin, sinif = '') {
    if (!bulutDurumEl) return;
    const ayar = bulutAyarYukle();
    if (!ayar.token || !ayar.gistId) {
      bulutDurumEl.hidden = true;
      return;
    }
    bulutDurumEl.hidden = false;
    bulutDurumEl.textContent = metin;
    bulutDurumEl.className = `hap${sinif ? ' ' + sinif : ''}`;
  }

  let boyutUyarildi = false;

  // Eşitleme başarılı; veri 800 KB'ı geçtiyse rozeti uyarıya çevir ve oturumda bir kez bildir.
  function bulutTamam(bayt) {
    if (bayt > BOYUT_UYARI_BAYT) {
      const kb = Math.round(bayt / 1024);
      bulutRozet(`☁ Eşitlendi · ${kb} KB`, 'warn');
      if (!boyutUyarildi) {
        boyutUyarildi = true;
        bildir(`Bulut verisi büyüdü (${kb} KB). Ayarlar ve Yedek sayfasından yedek indirmeni öneririm.`);
      }
      return;
    }
    bulutRozet('☁ Eşitlendi', 'ok');
  }

  function duzenlemeSurerMi() {
    const el = document.activeElement;
    if (!el) return false;
    return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
  }

  function durumDoldur(yeni) {
    for (const k of Object.keys(durum)) delete durum[k];
    Object.assign(durum, yeni);
    _cozulmusCache = null;
  }

  // Yerel kayıt yazılamazsa taban da tutulmaz: yoksa sonraki açılışta eksik kayıt "silinmiş" sanılır.
  function yereleYaz() {
    yerelKayitli = durumKaydet(durum);
    if (!yerelKayitli) {
      bulutTabanSil(); // taban yer kaplıyor; bırakılınca kayıt sığabilir
      yerelKayitli = durumKaydet(durum);
    }
    if (yerelKayitli) sonHam = localStorage.getItem(DEPO_ANAHTARI);
    kayitUyariEl.hidden = yerelKayitli;
  }

  // Başka sekmenin yazdıklarını bu sekmenin durumuna katar. Değişiklik olduysa true döner.
  function depodanTazele() {
    let ham;
    let diger;
    try {
      ham = localStorage.getItem(DEPO_ANAHTARI);
      if (!ham || ham === sonHam) return false;
      diger = JSON.parse(ham);
    } catch {
      return false;
    }
    if (!diger || typeof diger.surum !== 'number') return false;
    const birlesik = guvenliBirlestir(sonHam ? gocEt(JSON.parse(sonHam)) : null, durum, diger);
    sonHam = ham;
    if (esitMi(birlesik, durum)) return false;
    durumDoldur(birlesik);
    return true;
  }

  window.addEventListener('storage', (e) => {
    if (e.key !== DEPO_ANAHTARI || !depodanTazele()) return;
    temaUygula(durum.ayar.tema);
    if (!duzenlemeSurerMi()) rotaCiz();
  });

  // Aynı tarayıcıdaki sekmeler sırayla eşitlensin; biri öbürünün yazdığını bayat veriyle ezmesin.
  const sirayla = (fn) => (navigator.locks ? navigator.locks.request('eng-study-esitle', fn) : fn());
  const sureliFetch = (url, secenek) => fetch(url, { ...secenek, signal: AbortSignal.timeout?.(60000) });

  // Bulutu çek, son ortak tabana göre üç yönlü birleştir, gerekirse yereli güncelle ve bulutu yaz.
  // Hiçbir yol buluta körlemesine yazmaz: iki cihazdaki değişiklikler birbirini silmez.
  async function esitle(sessiz = true) {
    const { token, gistId } = bulutAyarYukle();
    if (!token || !gistId) {
      bulutRozet('');
      return;
    }
    if (bulutMesgul) {
      tekrarGonder = true;
      return;
    }
    bulutMesgul = true;
    if (!sessiz) bulutRozet('☁ Eşitleniyor…', 'mavi');
    const baglantiAyni = () => {
      const a = bulutAyarYukle();
      return a.token === token && a.gistId === gistId;
    };
    try {
      await sirayla(async () => {
        if (!baglantiAyni()) return;
        const bulut = await gistCek(token, gistId, sureliFetch);
        if (!baglantiAyni()) return; // beklerken bağlantı kesildi ya da cihaz sıfırlandı
        // Bekleme sırasında yapılan yerel değişiklikler kaybolmasın: birleştirme güncel `durum` ile, eşzamanlı yapılır.
        const sekmeDegisti = depodanTazele();
        const birlesik = guvenliBirlestir(bulutTabanYukle(), durum, bulut.ham);
        const yerelDegisti = !esitMi(birlesik, durum);
        const bulutDegisti = !esitMi(birlesik, bulut.veri);
        if (yerelDegisti) durumDoldur(birlesik);
        if (yerelDegisti || !yerelKayitli) yereleYaz();
        if (yerelDegisti || sekmeDegisti) {
          temaUygula(durum.ayar.tema);
          if (!duzenlemeSurerMi()) rotaCiz();
        }
        const taban = JSON.parse(JSON.stringify(birlesik));
        let bayt = bulut.bayt;
        if (bulutDegisti) ({ bayt } = await gistGonder(token, gistId, taban, sureliFetch));
        if (!baglantiAyni()) return;
        if (yerelKayitli) bulutTabanKaydet(taban);
        bulutTamam(bayt);
        sonEsitleme = Date.now();
        bulutHata = null;
        denemeArasi = 60000;
        clearTimeout(yenidenDene);
        if (!sessiz) {
          bildir(yerelDegisti ? 'Diğer cihazdaki değişiklikler birleştirildi' : 'Bulutla eşitlendi');
        }
      });
    } catch (err) {
      bulutHatasi(err, sessiz);
    } finally {
      bulutMesgul = false;
      if (tekrarGonder) {
        tekrarGonder = false;
        esitle(true);
      }
    }
  }

  const bulutEsitle = (sessiz = false) => esitle(sessiz);

  // Önce bulut boşaltılır; başarısız olursa hiçbir yerde veri silinmez. Diğer cihazlar sonraki eşitlemede boşalır.
  async function herYeriSifirla() {
    const { token, gistId } = bulutAyarYukle();
    await sirayla(async () => {
      const bos = { ...bosDurum(), sonGuncelleme: new Date().toISOString() };
      await gistGonder(token, gistId, bos, sureliFetch);
      bulutTabanKaydet(bos);
      baglam.durumYenile(structuredClone(bos));
    });
  }

  // Geçmişteki bir kayda döner. yalnizEksik: bugünkü veri kalır, yalnız eksik olanlar eklenir.
  async function surumeDon(eskiHam, yalnizEksik) {
    if (yalnizEksik) {
      depodanTazele();
      baglam.durumYenile(guvenliBirlestir(null, durum, eskiHam));
      return;
    }
    const { token, gistId } = bulutAyarYukle();
    await sirayla(async () => {
      // Önce bugünkü hâl buluta yazılır: dönüşten vazgeçilirse o da geçmişte bulunur.
      const bulut = await gistCek(token, gistId, sureliFetch);
      depodanTazele();
      const simdiki = guvenliBirlestir(bulutTabanYukle(), durum, bulut.ham);
      if (!esitMi(simdiki, bulut.veri)) await gistGonder(token, gistId, simdiki, sureliFetch);
      const yeni = { ...gocEt(eskiHam), sonGuncelleme: new Date().toISOString() };
      await gistGonder(token, gistId, yeni, sureliFetch);
      bulutTabanKaydet(yeni);
      baglam.durumYenile(structuredClone(yeni));
    });
  }

  let bulutBekleyen = false;

  function bulutPlanla() {
    const { token, gistId } = bulutAyarYukle();
    if (!token || !gistId) return;
    bulutBekleyen = true;
    bulutRozet('☁ Kaydediliyor…', 'warn');
    clearTimeout(bulutZamanlayici);
    bulutZamanlayici = setTimeout(() => {
      bulutBekleyen = false;
      esitle(true);
    }, 1800);
  }

  // Sekme kapanırken veya arka plana atılırken bekleyen Gist kaydını anında gönder
  function bulutHemenGonder() {
    if (!bulutBekleyen) return;
    const { token, gistId } = bulutAyarYukle();
    if (!token || !gistId) return;
    clearTimeout(bulutZamanlayici);
    bulutBekleyen = false;
    esitle(true);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') bulutHemenGonder();
    // Uygulamaya dönünce diğer cihazda yapılanlar gelsin (en çok dakikada bir).
    else if (Date.now() - sonEsitleme > 60000) esitle(true);
  });
  window.addEventListener('online', () => esitle(true));
  window.addEventListener('pagehide', bulutHemenGonder);

  // Tarayıcı yer açmak için kayıtları kendiliğinden silmesin. Saklanacak bir şey oluşunca bir kez istenir.
  let kaliciIstendi = false;
  function kaliciDepolamaIste() {
    if (kaliciIstendi) return;
    kaliciIstendi = true;
    navigator.storage?.persist?.().catch(() => {});
  }

  const kaydet = () => {
    kaliciDepolamaIste();
    durum.sonGuncelleme = new Date().toISOString();
    depodanTazele();
    yereleYaz();
    bulutPlanla();
  };

  bulutDurumEl?.addEventListener('click', () => {
    if (bulutHata === 'token' || bulutHata === 'kod') location.hash = 'ayarlar';
    bulutEsitle(false);
  });

  const durumDegistir = (fn, yenidenCiz = true) => {
    fn(durum);
    kaydet();
    if (yenidenCiz) rotaCiz();
  };

  const haftaYaz = (takvimHaftasi, fn, yenidenCiz = true) => {
    durumDegistir((d) => {
      const hedef = haftaKaydiGaranti(d, takvimHaftasi, etkinHaritaId(d));
      fn(hedef);
    }, yenidenCiz);
  };

  const baglam = {
    basePlan,
    haritalarVeri,
    ieltsVeri,
    get taramaVeri() { return modulVeri.tarama; },
    get havuzVeri() { return modulVeri.havuz; },
    get okumaVeri() { return modulVeri.okuma; },
    get gramerVeri() { return modulVeri.gramer; },
    get yazmaVeri() { return modulVeri.yazma; },
    get konusmaVeri() { return modulVeri.konusma; },
    get konularVeri() { return modulVeri.konular; },
    get gunlukVeri() { return modulVeri.gunluk; },
    get phrasalVeri() { return modulVeri.phrasal; },
    get isVeri() { return modulVeri.is; },
    get plan() {
      return aktifCoz().plan;
    },
    get haftalarVeri() {
      return aktifCoz().haftalarVeri;
    },
    get harita() {
      return aktifCoz().meta;
    },
    get modulRehberi() {
      return aktifCoz().modulRehberi;
    },
    get haftaRehberi() {
      return aktifCoz().haftaRehberi;
    },
    get sonrakiDonem() {
      return aktifCoz().sonrakiDonem;
    },
    get gramerSifirdanAktif() {
      return aktifCoz().gramerSifirdanAktif;
    },
    get durum() {
      return durum;
    },
    durumYenile(yeni) {
      durum = yeni;
      _cozulmusCache = null;
      temaUygula(durum.ayar.tema);
      kaydet();
      rotaCiz();
    },
    durumDegistir,
    haftaYaz,
    paketGetir,
    bildir,
    panoyaKopyala,
    bulutEsitle,
    herYeriSifirla,
    surumeDon,
    yenidenCiz: () => rotaCiz(),
    bugunTarih: () => bugun(),
  };

  function temaCevir() {
    const idx = TEMA_SIRA.indexOf(durum.ayar.tema);
    const sonraki = TEMA_SIRA[(idx + 1) % TEMA_SIRA.length];
    durumDegistir((d) => {
      d.ayar.tema = sonraki;
    }, false);
    temaUygula(sonraki);
    bildir(`Tema: ${TEMA_AD[sonraki]}`);
  }

  const kabukEl = document.getElementById('kabuk');
  const perdeEl = document.getElementById('menu-perde');
  const mobilMi = () => window.innerWidth < 900;

  function menuKapatMobil() {
    kabukEl.classList.remove('menu-acik');
    perdeEl.hidden = true;
  }

  document.getElementById('menu-ac')?.addEventListener('click', () => {
    if (mobilMi()) {
      const ac = !kabukEl.classList.contains('menu-acik');
      kabukEl.classList.toggle('menu-acik', ac);
      perdeEl.hidden = !ac;
    } else {
      kabukEl.classList.toggle('menu-kapali');
    }
  });
  document.getElementById('menu-kapat')?.addEventListener('click', menuKapatMobil);
  perdeEl?.addEventListener('click', menuKapatMobil);
  document.getElementById('yan-menu')?.addEventListener('click', (e) => {
    if (e.target.closest('a') && mobilMi()) menuKapatMobil();
  });

  document.getElementById('tema-btn-ust')?.addEventListener('click', temaCevir);
  document.getElementById('tema-btn-yan')?.addEventListener('click', temaCevir);

  // Kod kutularındaki kopyala düğmeleri için tek genel dinleyici
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-kopyala]');
    if (!btn) return;
    const pre = btn.closest('.kod-kutu')?.querySelector('pre');
    if (pre) panoyaKopyala(pre.textContent, 'Kod kopyalandı');
  });

  const SAYFA_BASLIK = {
    bugun: 'Bugün',
    hafta: 'Haftalar',
    yol: 'Yol haritası',
    secim: 'Program seç',
    ielts: 'IELTS',
    daha: 'Daha',
    tarama: 'Kelime taraması',
    kartlar: 'Kartlar',
    okuma: 'Okuma',
    yazma: 'Yazma',
    konusma: 'Konuşma',
    konu: 'Rastgele konu',
    gunluk: 'Günlük konuşma',
    is: 'İş İngilizcesi',
    phrasal: 'Phrasal verbs',
    gramer: 'Gramer',
    kaynaklar: 'Kaynaklar',
    rehber: 'Nasıl çalışılır?',
    ilerleme: 'İlerleme',
    ayarlar: 'Ayarlar',
  };

  const DAHA_ALT = new Set(['ielts', 'tarama', 'kartlar', 'okuma', 'yazma', 'konusma', 'konu', 'gunluk', 'is', 'phrasal', 'gramer', 'kaynaklar', 'rehber', 'ilerleme', 'ayarlar']);

  function ustBilgiGuncelle(sayfa, altParam = '') {
    const aktif = aktifCoz();
    const ieltsMod = aktif.meta?.ozelMod === 'ielts';
    kabukEl.dataset.mod = ieltsMod ? 'ielts' : 'genel';
    document.querySelectorAll('[data-mod="ielts"]').forEach((el) => { el.hidden = !ieltsMod; });
    document.querySelectorAll('[data-mod="genel"]').forEach((el) => { el.hidden = ieltsMod; });

    const k = konum(aktif.plan, baglam.bugunTarih(), durum.ayar);
    const hapMetin = haritaSecimiGerekliMi(durum)
      ? 'Program seç'
      : k.durum === 'once'
        ? `${k.kalanGun} gün kaldı`
        : k.durum === 'bitti'
          ? 'Program bitti'
          : `Hafta ${k.planHaftasi}`;
    ustHaftaEl.textContent = hapMetin;
    ustHaftaEl.href = haritaSecimiGerekliMi(durum) ? '#secim' : '#hafta';
    yanDurumEl.textContent = haritaSecimiGerekliMi(durum)
      ? 'Program seçilmedi'
      : `${aktif.meta.kisaAd || aktif.meta.ad} · ${k.durum === 'aktif' ? `Hafta ${k.planHaftasi}` : hapMetin}`;
    ustBaslikEl.textContent = SAYFA_BASLIK[sayfa] || 'Ulter';

    const etkinIeltsAlt = ({ writing: 'writing', lab: 'writing', speaking: 'speaking' })[altParam] || 'merkez';
    document.querySelectorAll('[data-sekme]').forEach((el) => {
      const s = el.dataset.sekme;
      let aktifSekme = s === sayfa || (s === 'daha' && DAHA_ALT.has(sayfa) && el.classList.contains('alt-oge'));
      if (s === 'ielts' && el.dataset.ieltsAlt) {
        aktifSekme = sayfa === 'ielts' && el.dataset.ieltsAlt === etkinIeltsAlt;
      }
      el.classList.toggle('aktif', aktifSekme);
      if (aktifSekme) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
    menuGruplariniGuncelle(sayfa);
  }

  // Yan menü grupları (akordeon): aynı anda yalnız bir grup açık kalır.
  // Sayfa değişince yalnız açık sayfanın grubu açılır, diğerleri kapanır;
  // bir grup elle açılınca öbürleri kapanır.
  const navGruplari = [...document.querySelectorAll('.nav-grup')];
  function menuGruplariniGuncelle(sayfa) {
    navGruplari.forEach((g) => {
      const icerir = (g.dataset.sekmeler || '').split(' ').includes(sayfa);
      g.classList.toggle('icerir', icerir);
      if (g.open !== icerir) g.open = icerir;
    });
  }
  navGruplari.forEach((g) => {
    g.addEventListener('toggle', () => {
      if (!g.open) return;
      navGruplari.forEach((o) => { if (o !== g && o.open) o.open = false; });
    });
  });

  // Modül sayfalarında sayaçlar tek satırlık şeride iner (CSS); gizlenen
  // alt açıklama kaybolmasın diye sayacın üzerine gelince ipucu olarak gösterilir.
  new MutationObserver(() => {
    icerikEl.querySelectorAll('.kpi-kart:not([title])').forEach((k) => {
      const alt = k.querySelector('.kpi-alt')?.textContent.trim();
      k.title = alt || '';
    });
  }).observe(icerikEl, { childList: true, subtree: true });

  // Modül içeriği inmeden de açılabilen sayfalar
  const VERISIZ_SAYFA = new Set(['secim', 'bugun', 'hafta', 'yol', 'daha', 'rehber', 'ayarlar']);

  function rotaCiz() {
    const ham = (location.hash || '#bugun').replace(/^#/, '');
    const [sayfaRaw, param, altParam] = ham.split('/');
    const ilkKurulum = haritaSecimiGerekliMi(durum);
    const kurulumYonlendir = ilkKurulum && (!sayfaRaw || sayfaRaw === 'bugun' || sayfaRaw === 'hafta' || sayfaRaw === 'yol');
    let sayfa = kurulumYonlendir ? 'secim' : (SAYFA_BASLIK[sayfaRaw] ? sayfaRaw : 'bugun');
    // IELTS modunda da gramer, yazma, konuşma ve okuma modülleri açıktır (ADR-0016).
    ustBilgiGuncelle(sayfa, sayfa === 'ielts' ? param : '');

    icerikEl.innerHTML = '';
    icerikEl.dataset.sayfa = sayfa;
    kabukEl.classList.toggle('ilk-kurulum', ilkKurulum && sayfa === 'secim');
    if (!modulHazir && !VERISIZ_SAYFA.has(sayfa)) {
      icerikEl.innerHTML = '<div class="yukleniyor">İçerik hazırlanıyor…</div>';
      modulVerisiYukle().then(rotaCiz, () => {
        if (icerikEl.dataset.sayfa !== sayfa) return;
        icerikEl.innerHTML = '<div class="kart"><h2>İçerik yüklenemedi</h2><p class="alt-yazi">İnternet bağlantını kontrol edip tekrar dene.</p><button type="button" class="btn birincil" id="veri-tekrar">Tekrar dene</button></div>';
        document.getElementById('veri-tekrar').addEventListener('click', rotaCiz);
      });
      return;
    }
    if (sayfa === 'secim') kurulumCiz(icerikEl, baglam, { ilkAcilis: ilkKurulum });
    else if (sayfa === 'bugun') bugunCiz(icerikEl, baglam, param);
    else if (sayfa === 'hafta') haftaCiz(icerikEl, baglam, param);
    else if (sayfa === 'yol') yolCiz(icerikEl, baglam);
    else if (sayfa === 'ielts') ieltsCiz(icerikEl, baglam, param, altParam);
    else if (sayfa === 'daha') dahaCiz(icerikEl, baglam);
    else if (sayfa === 'tarama') taramaCiz(icerikEl, baglam, param);
    else if (sayfa === 'kartlar') kartlarCiz(icerikEl, baglam, param);
    else if (sayfa === 'okuma') okumaCiz(icerikEl, baglam, param);
    else if (sayfa === 'yazma') yazmaCiz(icerikEl, baglam, param);
    else if (sayfa === 'konusma') konusmaCiz(icerikEl, baglam, param, altParam);
    else if (sayfa === 'konu') konuCiz(icerikEl, baglam, param);
    else if (sayfa === 'gunluk') gunlukCiz(icerikEl, baglam, param);
    else if (sayfa === 'is') isCiz(icerikEl, baglam, param);
    else if (sayfa === 'phrasal') phrasalCiz(icerikEl, baglam, param);
    else if (sayfa === 'gramer') gramerCiz(icerikEl, baglam, param);
    else if (sayfa === 'kaynaklar') kaynaklarCiz(icerikEl, baglam, param);
    else if (sayfa === 'rehber') rehberCiz(icerikEl, baglam);
    else if (sayfa === 'ilerleme') ilerlemeCiz(icerikEl, baglam);
    else if (sayfa === 'ayarlar') ayarlarCiz(icerikEl, baglam);
  }

  window.addEventListener('hashchange', () => {
    rotaCiz();
    window.scrollTo(0, 0);
  });
  rotaCiz();
  // Program bittiyse Bugün sayfası modül istatistiklerini gösterir; veri inince tazelenir.
  modulVerisiYukle().then(() => {
    if (icerikEl.dataset.sayfa === 'bugun' && konum(aktifCoz().plan, bugun(), durum.ayar).durum === 'bitti') rotaCiz();
  }, () => {});

  // Bulut senkronizasyonu ayarlıysa açılışta sessizce eşitle
  bulutEsitle(true);

  // PWA Service Worker kaydı
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

baslat().catch((err) => {
  icerikEl.innerHTML = `<div class="kart"><h2>Yükleme hatası</h2><p class="alt-yazi">${err.message}</p></div>`;
});
