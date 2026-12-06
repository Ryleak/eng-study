// Takvim ve telafi mantığı (arayüzsüz, saf fonksiyonlar).
// Kaynak kurallar: docs/metot/01-oturum-ve-hafta.md §3, 06-takvim-telafi.md.

const GUN_MS = 86400000;

/** "YYYY-MM-DD" -> UTC gece yarısı ms */
export function ms(tarih) {
  const [y, a, g] = tarih.split('-').map(Number);
  return Date.UTC(y, a - 1, g);
}

/** UTC ms -> "YYYY-MM-DD" */
export function tarihStr(t) {
  return new Date(t).toISOString().slice(0, 10);
}

/** Yerel saatle bugünün tarihi. */
export function bugun(simdi = new Date()) {
  const y = simdi.getFullYear();
  const a = String(simdi.getMonth() + 1).padStart(2, '0');
  const g = String(simdi.getDate()).padStart(2, '0');
  return `${y}-${a}-${g}`;
}

export function gunEkle(tarih, n) {
  return tarihStr(ms(tarih) + n * GUN_MS);
}

export function gunFarki(a, b) {
  return Math.round((ms(b) - ms(a)) / GUN_MS);
}

/** 0 = Pazar … 6 = Cumartesi */
export function haftaGunu(tarih) {
  return new Date(ms(tarih)).getUTCDay();
}

/** Pazartesi=0 … Pazar=6 sıralaması (haftanın akışı). */
export function siraNo(gun) {
  return gun === 0 ? 6 : gun - 1;
}

/** Takvim haftası k için plan haftası (kaymalar dahil). Hafta 0 kaymaz. */
export function planHaftasi(plan, k) {
  if (k <= 0) return k;
  const kayma = plan.pilot.kaymalar.filter((x) => x.takvimHaftasi >= 1 && x.takvimHaftasi <= k).length;
  return k - kayma;
}

export function kaymaBilgisi(plan, k) {
  return plan.pilot.kaymalar.find((x) => x.takvimHaftasi === k) || null;
}

/** Başlangıç tarihi: yerel ayar varsa o, yoksa plan.json. */
export function baslangic(plan, ayar) {
  return (ayar && ayar.hafta0Pazartesi) || plan.pilot.hafta0Pazartesi;
}

/**
 * Bir tarihin pilottaki yeri.
 * durum: 'once' (pilot başlamadı) | 'aktif' | 'bitti'
 */
export function konum(plan, tarih, ayar) {
  const bas = baslangic(plan, ayar);
  const fark = gunFarki(bas, tarih);
  const gun = haftaGunu(tarih);
  if (fark < 0) {
    return { durum: 'once', kalanGun: -fark, gun, tarih, takvimHaftasi: -1, planHaftasi: -1 };
  }
  const k = Math.floor(fark / 7);
  const p = planHaftasi(plan, k);
  const durum = p > plan.pilot.sonHafta ? 'bitti' : 'aktif';
  return {
    durum,
    tarih,
    gun,
    takvimHaftasi: k,
    planHaftasi: p,
    kayma: kaymaBilgisi(plan, k),
    pazartesi: gunEkle(bas, k * 7),
  };
}

/** Takvim haftasının 7 günü, Pazartesiden Pazara. */
export function haftaGunleri(plan, k, ayar) {
  const pzt = gunEkle(baslangic(plan, ayar), k * 7);
  return Array.from({ length: 7 }, (_, i) => gunEkle(pzt, i));
}

/** Plan haftasının görev tanımları. */
export function haftaGorevleri(plan, p) {
  return p === 0 ? plan.hafta0.gorevler : plan.gorevler;
}

/** Görevin tanımı (hafta 0 kimlikleri metin, diğerleri sayı). */
export function gorevBul(plan, p, id) {
  return haftaGorevleri(plan, p).find((g) => String(g.id) === String(id));
}

/** O günün varsayılan görevleri (kimlik listesi). */
export function gunGorevleri(plan, p, gun) {
  if (p === 0) return plan.hafta0.gorevler.filter((g) => g.gun === gun).map((g) => g.id);
  return [...(plan.gunPlani[String(gun)] || [])];
}

/**
 * Görevin yapılıp yapılamayacağı (sıra kuralları, 01 §3 "Sıra").
 * yapilan: { [id]: 'YYYY-MM-DD' } — görevin bittiği gün
 * planlanan: bugün aynı listede önce gelen görevler (aynı gün sıra ile yapılabilir)
 */
export function siraEngeli(plan, p, id, tarih, yapilan, planlanan = []) {
  const g = gorevBul(plan, p, id);
  if (!g || !g.sira || !g.sira.sonra) return null;
  for (const onceki of g.sira.sonra) {
    const bitis = yapilan[onceki];
    const araGun = g.sira.araGun || 0;
    if (bitis) {
      if (gunFarki(bitis, tarih) < araGun) {
        return { onceki, araGun, neden: `${onceki}. görevden en az ${araGun} gün sonra` };
      }
      continue;
    }
    if (araGun === 0 && planlanan.map(String).includes(String(onceki))) continue;
    return { onceki, araGun, neden: araGun ? `${onceki}. görevden en az ${araGun} gün sonra` : `önce ${onceki}. görev` };
  }
  return null;
}

/** Bir günün tabanı yapıldı mı? Görev yapılan gün temas sayılır (06 §2). */
export function tabanYapildi(gunKaydi, gorevYapildiMi, ankiAktif) {
  const temas = !!(gunKaydi && gunKaydi.temas) || gorevYapildiMi;
  const anki = !ankiAktif || !!(gunKaydi && gunKaydi.anki);
  return temas && anki;
}

/** Hiç dokunuş yok mu (ne Anki ne temas)? 06 §4'teki "kaçırılmış gün". */
export function bosGun(gunKaydi, gorevYapildiMi) {
  return !gorevYapildiMi && !(gunKaydi && (gunKaydi.anki || gunKaydi.temas));
}

const KAPASITE_DK = 100; // bir günde en çok 2 günlük iş (~100 dk çekirdek)
const TELAFI_DK = 60;
const KOL_ONCELIK = { 'Ç': 0, G: 1, A: 2, D: 3, '-': 4 };

/**
 * Bugünün önerisi: birleştirme kuralı (01 §3, 06 §3–4).
 * girdi:
 *   plan, p (plan haftası), gunler (haftanın 7 tarihi), tarih (bugün)
 *   yapilan: { [id]: tarih }, gunKayit: { [tarih]: { anki, temas, kotuGun } }
 * çıktı: { liste: [{id, kaynak:'bugun'|'geride'|'yetisme', engel}], cumartesiye: [id], telafi: [id], affedilen: [id], askida: bool, gerideGunler: [tarih] }
 */
export function bugunOnerisi({ plan, p, gunler, tarih, yapilan = {}, gunKayit = {}, ankiAktif = true }) {
  const gun = haftaGunu(tarih);
  const bugunIdx = gunler.indexOf(tarih);
  const yapildi = (id) => !!yapilan[id];
  const gorevGunu = (t) => Object.values(yapilan).includes(t);

  // Geride kalan günler: bugünden önceki, bitmemiş görevi olan günler (en eskiden yeniye)
  const gerideGunler = [];
  const gerideIsler = {};
  for (let i = 0; i < bugunIdx; i++) {
    const t = gunler[i];
    const kalan = gunGorevleri(plan, p, haftaGunu(t)).filter((id) => !yapildi(id));
    if (kalan.length) {
      gerideGunler.push(t);
      gerideIsler[t] = kalan;
    }
  }

  // Taban 2 gün üst üste boş mu? (dün ve önceki gün)
  const dun = gunEkle(tarih, -1);
  const evvelsi = gunEkle(tarih, -2);
  const pilotGunu = (t) => gunler.includes(t);
  const askida =
    pilotGunu(dun) && pilotGunu(evvelsi) &&
    bosGun(gunKayit[dun], gorevGunu(dun)) && bosGun(gunKayit[evvelsi], gorevGunu(evvelsi));

  const bugunun = gunGorevleri(plan, p, gun).filter((id) => !yapildi(id));
  let liste = [];
  let cumartesiye = [];

  if (gun === 0) {
    // Pazar: kapanış. Geride kalan her şey telafi adayıdır.
    const aday = gerideGunler.flatMap((t) => gerideIsler[t]);
    const { telafi, affedilen } = telafiSec(plan, p, aday);
    return { liste: [], cumartesiye: [], telafi, affedilen, askida, gerideGunler, kapanis: true };
  }

  if (gun === 6) {
    // Cumartesi: yetişme günü. Bugünün işi + geride kalanlar, kapasiteye kadar.
    const aday = [...gerideGunler.flatMap((t) => gerideIsler[t])];
    liste = bugunun.map((id) => ({ id, kaynak: 'bugun' }));
    let dk = toplamDk(plan, p, bugunun);
    const sirali = siralaOncelik(plan, p, aday);
    const tasan = [];
    for (const id of sirali) {
      const g = gorevBul(plan, p, id);
      if (dk + g.dk <= KAPASITE_DK + 20) {
        liste.push({ id, kaynak: 'yetisme' });
        dk += g.dk;
      } else tasan.push(id);
    }
    // Görev sırası: bağımlılıklar önce gelsin
    liste = bagimlilikSirala(plan, p, liste);
    return {
      liste: engelleriIsle(plan, p, liste, tarih, yapilan),
      cumartesiye: [],
      telafi: tasan,
      affedilen: [],
      askida,
      gerideGunler,
    };
  }

  if (askida) {
    // 06 §4: üçüncü gün yalnız bugünün satırı; geride kalan iş Cumartesiye.
    liste = bugunun.map((id) => ({ id, kaynak: 'bugun' }));
    cumartesiye = gerideGunler.flatMap((t) => gerideIsler[t]);
  } else if (gerideGunler.length) {
    const enEski = gerideGunler[0];
    liste = [
      ...gerideIsler[enEski].map((id) => ({ id, kaynak: 'geride', gun: enEski })),
      ...bugunun.map((id) => ({ id, kaynak: 'bugun' })),
    ];
    cumartesiye = gerideGunler.slice(1).flatMap((t) => gerideIsler[t]);
  } else {
    liste = bugunun.map((id) => ({ id, kaynak: 'bugun' }));
  }

  liste = engelleriIsle(plan, p, liste, tarih, yapilan);
  // Sıra kuralına takılan görev bugün yapılamaz: Cumartesiye gider
  const engelli = liste.filter((x) => x.engel && x.engel.araGun);
  cumartesiye = [...engelli.map((x) => x.id), ...cumartesiye];
  liste = liste.filter((x) => !(x.engel && x.engel.araGun));

  return { liste, cumartesiye, telafi: [], affedilen: [], askida, gerideGunler };
}

function toplamDk(plan, p, ids) {
  return ids.reduce((a, id) => a + (gorevBul(plan, p, id)?.dk || 0), 0);
}

function siralaOncelik(plan, p, ids) {
  return [...ids].sort((a, b) => {
    const ka = KOL_ONCELIK[gorevBul(plan, p, a).kol] ?? 9;
    const kb = KOL_ONCELIK[gorevBul(plan, p, b).kol] ?? 9;
    return ka - kb || Number(a) - Number(b);
  });
}

/** Aynı listede bağımlı görev, bağlı olduğu görevden sonra gelsin (görev 1 hep ilk). */
function bagimlilikSirala(plan, p, liste) {
  const sonuc = [];
  const kalan = [...liste];
  const idler = new Set(kalan.map((x) => String(x.id)));
  let guvenlik = 0;
  while (kalan.length && guvenlik++ < 100) {
    const i = kalan.findIndex((x) => {
      const g = gorevBul(plan, p, x.id);
      const once = (g.sira && g.sira.sonra) || [];
      return once.every((o) => !idler.has(String(o)) || sonuc.some((s) => String(s.id) === String(o)));
    });
    const [x] = kalan.splice(i === -1 ? 0 : i, 1);
    sonuc.push(x);
  }
  const ilk = sonuc.findIndex((x) => gorevBul(plan, p, x.id).sira?.ilk);
  if (ilk > 0) sonuc.unshift(...sonuc.splice(ilk, 1));
  return sonuc;
}

function engelleriIsle(plan, p, liste, tarih, yapilan) {
  const sirali = bagimlilikSirala(plan, p, liste);
  return sirali.map((x, i) => {
    const onceki = sirali.slice(0, i).map((y) => y.id);
    const engel = siraEngeli(plan, p, x.id, tarih, yapilan, onceki);
    return engel ? { ...x, engel } : x;
  });
}

/** Pazar telafisi: ≤ 60 dk, öncelik Ç → G → A (06 §3). Kalan affedilir. */
export function telafiSec(plan, p, adaylar) {
  const telafi = [];
  const affedilen = [];
  let dk = 0;
  for (const id of siralaOncelik(plan, p, adaylar)) {
    const g = gorevBul(plan, p, id);
    if (dk + g.dk <= TELAFI_DK) {
      telafi.push(id);
      dk += g.dk;
    } else affedilen.push(id);
  }
  return { telafi, affedilen };
}

/** Bitme oranı ve iskelet kararı (06 §6). */
export function bitmeDurumu(plan, p, yapilan) {
  const gorevler = haftaGorevleri(plan, p);
  const biten = gorevler.filter((g) => yapilan[g.id]).length;
  const toplam = gorevler.length;
  const esik = Math.ceil(toplam / 2);
  return { biten, toplam, karar: biten >= esik ? 'ilerler' : 'kayar', esik };
}

/** Bir hafta için durum etiketi (yol haritası). */
export function haftaDurumu(k, aktifK) {
  if (k < aktifK) return 'bitti';
  if (k === aktifK) return 'simdi';
  return 'sirada';
}

/** Plan haftasının takvimde düştüğü ilk takvim haftası. */
export function planHaftasininTakvimi(plan, p) {
  for (let k = 0; k < p + 60; k++) if (planHaftasi(plan, k) === p) return k;
  return p;
}
