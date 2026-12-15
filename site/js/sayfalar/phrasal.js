// Phrasal Verbs & Günlük Kalıplar modülü (#phrasal).
// Yüksek sıklıklı konuşma phrasal verb'leri (PHaVE List yaklaşımı) + eşdizimler/günlük deyimler:
// kök fiil / tema / seviye filtresi, anlık TR+EN arama, sesli dinleme (TTS),
// ayrılabilir/ayrılmaz rozeti, tek tıkla Cloze SRS kart ekleme ve 10 soruluk bağlam quizi.

import { kacir } from '../lib/md.js';
import { filtreKutusu } from '../lib/filtreKutu.js';
import { girisEkrani, geriSerit } from '../lib/ekran.js';
import { kartOlustur } from '../lib/srs.js';
import { sayfalamaOlustur, srsKartKaldir } from '../lib/sayfalama.js';
import { haftaSeti } from '../lib/phrasalHafta.js';

const ttsDestekli = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

function sesiDurdur() {
  if (ttsDestekli()) {
    try {
      window.speechSynthesis.cancel();
    } catch { /* yoksay */ }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', sesiDurdur);
}

function ingilizceSesSec() {
  if (!ttsDestekli()) return null;
  const sesler = window.speechSynthesis.getVoices() || [];
  const en = sesler.filter((v) => /^en(-|_)/i.test(v.lang));
  return (
    en.find((v) => /natural|neural|google us english|samantha|aria|jenny/i.test(v.name)) ||
    en.find((v) => /en[-_]US/i.test(v.lang)) ||
    en[0] ||
    null
  );
}

function tekMetinOku(metin, hiz = 0.94) {
  if (!ttsDestekli()) return;
  sesiDurdur();
  const u = new SpeechSynthesisUtterance(metin);
  u.lang = 'en-US';
  u.rate = hiz;
  const ses = ingilizceSesSec();
  if (ses) u.voice = ses;
  window.speechSynthesis.speak(u);
}

const DUZENSIZ_FIIL = {
  get: ['get', 'gets', 'got', 'gotten', 'getting'],
  take: ['take', 'takes', 'took', 'taken', 'taking'],
  come: ['come', 'comes', 'came', 'coming'],
  run: ['run', 'runs', 'ran', 'running'],
  give: ['give', 'gives', 'gave', 'given', 'giving'],
  go: ['go', 'goes', 'went', 'gone', 'going'],
  put: ['put', 'puts', 'putting'],
  find: ['find', 'finds', 'found', 'finding'],
  break: ['break', 'breaks', 'broke', 'broken', 'breaking'],
  make: ['make', 'makes', 'made', 'making'],
  catch: ['catch', 'catches', 'caught', 'catching'],
  hold: ['hold', 'holds', 'held', 'holding'],
  speak: ['speak', 'speaks', 'spoke', 'spoken', 'speaking'],
  burn: ['burn', 'burns', 'burned', 'burnt', 'burning'],
  bring: ['bring', 'brings', 'brought', 'bringing'],
  keep: ['keep', 'keeps', 'kept', 'keeping'],
  set: ['set', 'sets', 'setting'],
  hang: ['hang', 'hangs', 'hung', 'hanging'],
  cut: ['cut', 'cuts', 'cutting'],
  drop: ['drop', 'drops', 'dropped', 'dropping'],
  stop: ['stop', 'stops', 'stopped', 'stopping'],
  slip: ['slip', 'slips', 'slipped', 'slipping'],
  try: ['try', 'tries', 'tried', 'trying'],
  carry: ['carry', 'carries', 'carried', 'carrying'],
  figure: ['figure', 'figures', 'figured', 'figuring'],
  settle: ['settle', 'settles', 'settled', 'settling'],
  move: ['move', 'moves', 'moved', 'moving'],
  use: ['use', 'uses', 'used', 'using'],
  wake: ['wake', 'wakes', 'woke', 'woken', 'waking'],
  sit: ['sit', 'sits', 'sat', 'sitting'],
  stand: ['stand', 'stands', 'stood', 'standing'],
  write: ['write', 'writes', 'wrote', 'written', 'writing'],
  throw: ['throw', 'throws', 'threw', 'thrown', 'throwing'],
  fall: ['fall', 'falls', 'fell', 'fallen', 'falling'],
  wear: ['wear', 'wears', 'wore', 'worn', 'wearing'],
  draw: ['draw', 'draws', 'drew', 'drawn', 'drawing'],
  see: ['see', 'sees', 'saw', 'seen', 'seeing'],
  bear: ['bear', 'bears', 'bore', 'borne', 'bearing'],
  lay: ['lay', 'lays', 'laid', 'laying'],
  lie: ['lie', 'lies', 'lay', 'lain', 'lying'],
  leave: ['leave', 'leaves', 'left', 'leaving'],
  sell: ['sell', 'sells', 'sold', 'selling'],
  pay: ['pay', 'pays', 'paid', 'paying'],
  think: ['think', 'thinks', 'thought', 'thinking'],
  read: ['read', 'reads', 'reading'],
  feel: ['feel', 'feels', 'felt', 'feeling'],
  win: ['win', 'wins', 'won', 'winning'],
  show: ['show', 'shows', 'showed', 'shown', 'showing'],
  fill: ['fill', 'fills', 'filled', 'filling'],
  grow: ['grow', 'grows', 'grew', 'grown', 'growing'],
  eat: ['eat', 'eats', 'ate', 'eaten', 'eating'],
  fit: ['fit', 'fits', 'fitted', 'fitting'],
  hit: ['hit', 'hits', 'hitting'],
  let: ['let', 'lets', 'letting'],
  lead: ['lead', 'leads', 'led', 'leading'],
  build: ['build', 'builds', 'built', 'building'],
  spend: ['spend', 'spends', 'spent', 'spending'],
  send: ['send', 'sends', 'sent', 'sending'],
  tell: ['tell', 'tells', 'told', 'telling'],
  begin: ['begin', 'begins', 'began', 'begun', 'beginning'],
  beat: ['beat', 'beats', 'beaten', 'beating'],
  drive: ['drive', 'drives', 'drove', 'driven', 'driving'],
  buy: ['buy', 'buys', 'bought', 'buying'],
  say: ['say', 'says', 'said', 'saying'],
  do: ['do', 'does', 'did', 'done', 'doing'],
  have: ['have', 'has', 'had', 'having'],
  mean: ['mean', 'means', 'meant', 'meaning'],
  stick: ['stick', 'sticks', 'stuck', 'sticking'],
  swing: ['swing', 'swings', 'swung', 'swinging'],
  rise: ['rise', 'rises', 'rose', 'risen', 'rising'],
  shut: ['shut', 'shuts', 'shutting'],
  sweep: ['sweep', 'sweeps', 'swept', 'sweeping'],
  wind: ['wind', 'winds', 'wound', 'winding'],
  strike: ['strike', 'strikes', 'struck', 'striking'],
  string: ['string', 'strings', 'strung', 'stringing'],
  wring: ['wring', 'wrings', 'wrung', 'wringing'],
  withdraw: ['withdraw', 'withdraws', 'withdrew', 'withdrawn', 'withdrawing'],
  undergo: ['undergo', 'undergoes', 'underwent', 'undergone', 'undergoing'],
  bog: ['bog', 'bogs', 'bogged', 'bogging'],
  lap: ['lap', 'laps', 'lapped', 'lapping'],
  tot: ['tot', 'tots', 'totted', 'totting'],
  step: ['step', 'steps', 'stepped', 'stepping'],
  plug: ['plug', 'plugs', 'plugged', 'plugging'],
  trim: ['trim', 'trims', 'trimmed', 'trimming'],
  pin: ['pin', 'pins', 'pinned', 'pinning'],
  whip: ['whip', 'whips', 'whipped', 'whipping'],
  drum: ['drum', 'drums', 'drummed', 'drumming'],
  hang: ['hang', 'hangs', 'hung', 'hanging'],
  swan: ['swan', 'swans', 'swanned', 'swanning'],
  tap: ['tap', 'taps', 'tapped', 'tapping'],
  cram: ['cram', 'crams', 'crammed', 'cramming'],
  weasel: ['weasel', 'weasels', 'weaselled', 'weaseled', 'weaselling'],
  level: ['level', 'levels', 'levelled', 'leveled', 'levelling'],
  log: ['log', 'logs', 'logged', 'logging'],
  crop: ['crop', 'crops', 'cropped', 'cropping'],
  stem: ['stem', 'stems', 'stemmed', 'stemming'],
  fob: ['fob', 'fobs', 'fobbed', 'fobbing'],
  rub: ['rub', 'rubs', 'rubbed', 'rubbing'],
  shrug: ['shrug', 'shrugs', 'shrugged', 'shrugging'],
  snap: ['snap', 'snaps', 'snapped', 'snapping'],
  spur: ['spur', 'spurs', 'spurred', 'spurring'],
  trot: ['trot', 'trots', 'trotted', 'trotting'],
  dwell: ['dwell', 'dwells', 'dwelt', 'dwelled', 'dwelling'],
  ride: ['ride', 'rides', 'rode', 'ridden', 'riding'],
  toe: ['toe', 'toes', 'toed', 'toeing'],
};

function fiilFormlari(fiil) {
  const f = fiil.toLowerCase();
  if (DUZENSIZ_FIIL[f]) return DUZENSIZ_FIIL[f];
  const sonE = f.endsWith('e') ? f.slice(0, -1) : f;
  const sonY = f.endsWith('y') ? f.slice(0, -1) : f;
  return [f, `${f}s`, `${f}es`, `${f}ed`, `${sonE}ed`, `${sonY}ied`, `${sonY}ies`, `${f}ing`, `${sonE}ing`];
}

function regexKacir(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Bir cümle içinde phrasal verb'ün (çekimli veya nesneyle ayrılmış) eşleşmesini bulur.
 * Döner: { bas, son, eslesen } veya null.
 */
function phrasalEslesmeBul(cumle, ifade) {
  const parcalar = String(ifade || '').trim().split(/\s+/);
  if (parcalar.length < 2) return null;
  const ilk = parcalar[0];
  const kalan = parcalar.slice(1).map(regexKacir).join('\\s+');
  const formlar = fiilFormlari(ilk).map(regexKacir).join('|');

  // Önce bitişik eşleşme dene (örn. "came up with", "looking forward to")
  const bitisikRe = new RegExp(`\\b(?:${formlar})\\s+${kalan}\\b`, 'i');
  const m1 = bitisikRe.exec(cumle);
  if (m1) return { bas: m1.index, son: m1.index + m1[0].length, eslesen: m1[0] };

  // Ayrılabilir eşleşme dene (arada en fazla 3 kelime: "turn the music down", "figure it out")
  const ayrikRe = new RegExp(`\\b(?:${formlar})\\s+(?:[A-Za-z']+\\s+){1,3}${kalan}\\b`, 'i');
  const m2 = ayrikRe.exec(cumle);
  if (m2) return { bas: m2.index, son: m2.index + m2[0].length, eslesen: m2[0] };

  return null;
}

function vurguluOrnekHtml(cumle, ifade) {
  const es = phrasalEslesmeBul(cumle, ifade);
  if (!es) return kacir(cumle);
  const once = kacir(cumle.slice(0, es.bas));
  const orta = kacir(es.eslesen);
  const sonra = kacir(cumle.slice(es.son));
  return `${once}<strong class="pv-vurgu">${orta}</strong>${sonra}`;
}

function clozeCumleOlustur(cumle, ifade) {
  const es = phrasalEslesmeBul(cumle, ifade);
  if (!es) return `{{c1::${ifade}}} — ${cumle}`;
  return `${cumle.slice(0, es.bas)}{{c1::${es.eslesen}}}${cumle.slice(es.son)}`;
}

function karistir(arr) {
  const k = [...arr];
  for (let i = k.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [k[i], k[j]] = [k[j], k[i]];
  }
  return k;
}

function mevcutKartSeti(durum) {
  return new Set((durum.kartlar?.liste || []).map((k) => String(k.ifade || '').trim().toLowerCase()));
}

export function phrasalCiz(kok, baglam, param) {
  sesiDurdur();
  const { phrasalVeri, durum, durumDegistir, bildir } = baglam;
  const pvListe = phrasalVeri?.phrasalVerbs || [];
  const kalipListe = phrasalVeri?.kaliplar || [];

  const haftaNo = /^hafta-\d+$/.test(param || '') ? Number(param.slice(6)) : null;
  if (!['fiiller', 'kaliplar', 'quiz'].includes(param) && haftaNo === null) {
    const ogrenilen = Object.keys(durum.phrasal?.ogrenilen || {}).length;
    const rekor = durum.phrasal?.quizSayi ? `Rekor %${durum.phrasal.enIyiSkor || 0}` : '';
    girisEkrani(kok, {
      baslik: 'Phrasal verbs ve kalıplar',
      aciklama: `${ogrenilen} / ${pvListe.length + kalipListe.length} öğrenildi işaretli.`,
      kartlar: [
        { href: '#phrasal/fiiller', ikon: '🔥', ad: 'Phrasal verbs', alt: 'Günlük konuşmanın fiil kalıpları', rozet: `${pvListe.length} fiil` },
        { href: '#phrasal/kaliplar', ikon: '💬', ad: 'Eşdizim ve deyimler', alt: 'Türkçe tuzak uyarılarıyla', rozet: `${kalipListe.length} kalıp` },
        { href: '#phrasal/quiz', ikon: '🎯', ad: 'Hızlı pratik', alt: '10 soruluk test', rozet: rekor },
      ],
    });
    return;
  }
  const sekme = param === 'fiiller' || haftaNo !== null ? 'phrasal' : param;
  let haftaSiniri = null;
  let haftaSeviye = '';
  if (haftaNo !== null) {
    const set = haftaSeti(phrasalVeri, baglam.harita, baglam.haftalarVeri, baglam.haftaRehberi, haftaNo);
    haftaSiniri = { pv: new Set(set.pv.map((p) => p.id)), kl: new Set(set.kl.map((k) => k.id)) };
    haftaSeviye = set.seviye;
  }

  // Phrasal filtreleri
  let pvAra = '';
  let pvKok = 'hepsi';
  let pvSeviye = 'hepsi';
  let pvTema = 'hepsi';
  let pvSadeceOgrenmedim = false;
  let pvSayfa = 1;
  const PV_SAYFA_BOYUTU = 8;

  // Kalıp filtreleri
  let klAra = '';
  let klTur = 'hepsi';
  let klSeviye = 'hepsi';
  let klSadeceOgrenmedim = false;
  let klSayfa = 1;
  const KL_SAYFA_BOYUTU = 8;

  // Quiz durumu
  let quizHavuz = 'hepsi'; // 'hepsi' | 'A2' | 'B1B2' | 'ogrenmedim'
  let quizSorular = [];
  let quizSecimler = {};
  let quizKontrol = false;

  const koklerSirali = ['get', 'take', 'look', 'come', 'turn', 'put', 'run', 'go', 'check', 'set', 'diğer'].filter((k) =>
    pvListe.some((p) => p.kok === k)
  );
  // Veri içinde listede olmayan kök varsa ekle
  for (const p of pvListe) {
    if (!koklerSirali.includes(p.kok)) koklerSirali.splice(koklerSirali.length - 1, 0, p.kok);
  }
  const temalar = [...new Set(pvListe.map((p) => p.tema))].sort((a, b) => a.localeCompare(b, 'tr'));
  const kalipTurleri = [...new Set(kalipListe.map((k) => k.tur))].sort((a, b) => a.localeCompare(b, 'tr'));

  const icerikKap = document.createElement('div');

  geriSerit(kok, haftaSiniri ? '#bugun' : '#phrasal', haftaSiniri ? 'Bugün' : 'Phrasal verbs');
  if (haftaSiniri) {
    const b = document.createElement('section');
    b.className = 'kart';
    b.innerHTML = `<h1 class="sayfa-baslik">Hafta ${haftaNo}: bu haftanın kalıpları</h1><p class="alt-yazi"><strong>${kacir(haftaSeviye)}</strong> seviyesinden ${haftaSiniri.pv.size} phrasal verb ve ${haftaSiniri.kl.size} eşdizim/deyim. Her birini yüksek sesle oku, kendi cümleni kur, işine yarayanları <strong>+ Kart</strong> ile desteye ekle. Tamamını görmek için <a href="#phrasal">Phrasal verbs modülü</a>.</p>`;
    kok.appendChild(b);
  }
  kok.appendChild(icerikKap);

  function ogrenilenMi(id) {
    return !!durum.phrasal?.ogrenilen?.[id];
  }

  function ogrenilenToggle(id) {
    durumDegistir((d) => {
      if (!d.phrasal) d.phrasal = { ogrenilen: {}, quizSayi: 0, enIyiSkor: 0 };
      if (!d.phrasal.ogrenilen) d.phrasal.ogrenilen = {};
      if (d.phrasal.ogrenilen[id]) delete d.phrasal.ogrenilen[id];
      else d.phrasal.ogrenilen[id] = true;
    }, false);
  }

  function pvKartaEkle(p) {
    const ornek = p.ornekler?.[0];
    durumDegistir((d) => {
      if (!d.kartlar) d.kartlar = { gunlukYeni: 5, liste: [], gecmis: {} };
      d.kartlar.liste.push(
        kartOlustur({
          ifade: p.ifade,
          tur: 'kalıp',
          seviye: p.seviye,
          tr: p.tr,
          not: `${p.ayrilabilir ? 'Ayrılabilir' : 'Ayrılmaz'} · Eş anlam: ${p.esAnlam}`,
          cumleler: ornek ? [{ en: clozeCumleOlustur(ornek.en, p.ifade), tr: ornek.tr }] : [],
        })
      );
    }, false);
    bildir(`"${p.ifade}" → Kelime Kartları (#kartlar) destene eklendi`);
  }

  function kalipKartaEkle(k) {
    durumDegistir((d) => {
      if (!d.kartlar) d.kartlar = { gunlukYeni: 5, liste: [], gecmis: {} };
      d.kartlar.liste.push(
        kartOlustur({
          ifade: k.ifade,
          tur: 'kalıp',
          seviye: k.seviye,
          tr: k.tr,
          not: k.tuzak || '',
          cumleler: k.ornek ? [{ en: k.ornek, tr: k.ornekTr || '' }] : [],
        })
      );
    }, false);
    bildir(`"${k.ifade}" → Kelime Kartları (#kartlar) destene eklendi`);
  }

  function icerigiCiz() {
    icerikKap.innerHTML = '';
    if (haftaSiniri) {
      phrasalSekmeCiz();
      kalipSekmeCiz();
    } else if (sekme === 'phrasal') phrasalSekmeCiz();
    else if (sekme === 'kaliplar') kalipSekmeCiz();
    else quizSekmeCiz();
  }

  // ==================== 1. PHRASAL VERBS SEKMESİ ====================
  function phrasalSekmeCiz() {
    const filtreKart = document.createElement('section');
    filtreKart.className = 'kart';
    const listeKap = document.createElement('div');
    listeKap.className = 'pv-izgara';
    const sayfaKap = document.createElement('div');
    icerikKap.appendChild(filtreKart);
    icerikKap.appendChild(listeKap);
    icerikKap.appendChild(sayfaKap);

    function filtreCiz() {
      const seviyeler = ['hepsi', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
      filtreKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h1 class="sayfa-baslik">Phrasal Verbs & Günlük Kalıplar</h1>
            <p class="alt-yazi">Ana dili İngilizce olanların günlük konuşmada en sık kullandığı fiil kalıpları. <strong>+ Kart</strong> ile eklediklerin <strong>Kelime Kartları</strong> destene gider; istediğini aynı düğmeden tekrar kaldırabilirsin.</p>
          </div>
          <a href="#kartlar" class="btn ince">🗂️ Kelime Kartlarım →</a>
        </div>

        <div class="alan" style="margin-bottom:10px">
          <label for="pv-ara">Ara (İngilizce veya Türkçe anlam)</label>
          <input type="text" id="pv-ara" value="${kacir(pvAra)}" placeholder="Örn: ertele, figure out, vazgeç, run out, check…">
        </div>
        ${filtreKutusu('phrasal', `
          <div class="alan">
            <label for="pv-tema">Tema</label>
            <select id="pv-tema">
              <option value="hepsi"${pvTema === 'hepsi' ? ' selected' : ''}>Tüm temalar (${temalar.length})</option>
              ${temalar.map((t) => `<option value="${kacir(t)}"${pvTema === t ? ' selected' : ''}>${kacir(t)}</option>`).join('')}
            </select>
          </div>

        <div class="alan" style="margin-bottom:10px">
          <label>Kök fiile göre süz</label>
          <div class="hafta-secici" style="margin-top:4px">
            <button type="button" class="hafta-hap${pvKok === 'hepsi' ? ' aktif' : ''}" data-kok="hepsi" style="cursor:pointer">Tümü <span style="opacity:.7">${pvListe.length}</span></button>
            ${koklerSirali
              .map((k) => {
                const n = pvListe.filter((p) => p.kok === k).length;
                return `<button type="button" class="hafta-hap${pvKok === k ? ' aktif' : ''}" data-kok="${kacir(k)}" style="cursor:pointer">${kacir(k)} <span style="opacity:.7">${n}</span></button>`;
              })
              .join('')}
          </div>
        </div>

        <div class="satir-btn" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:10px">
          <div class="hafta-secici">
            ${seviyeler
              .map((s) => {
                const n = s === 'hepsi' ? pvListe.length : pvListe.filter((p) => p.seviye === s).length;
                return `<button type="button" class="hafta-hap${pvSeviye === s ? ' aktif' : ''}" data-sev="${s}" style="cursor:pointer">${s === 'hepsi' ? 'Tüm seviyeler' : s} <span style="opacity:.7">${n}</span></button>`;
              })
              .join('')}
          </div>
          <button type="button" class="btn ince${pvSadeceOgrenmedim ? ' aktif-secim' : ''}" id="pv-eksik">
            ${pvSadeceOgrenmedim ? '✓ Sadece öğrenmediklerim' : 'Sadece öğrenmediklerimi göster'}
          </button>
        </div>
        `, (pvTema !== 'hepsi') + (pvKok !== 'hepsi') + (pvSeviye !== 'hepsi') + (pvSadeceOgrenmedim ? 1 : 0))}
      `;

      filtreKart.querySelector('#pv-ara').addEventListener('input', (e) => {
        pvAra = e.target.value;
        pvSayfa = 1;
        pvListeyiCiz();
      });
      filtreKart.querySelector('#pv-tema').addEventListener('change', (e) => {
        pvTema = e.target.value;
        pvSayfa = 1;
        pvListeyiCiz();
      });
      filtreKart.querySelectorAll('[data-kok]').forEach((b) => {
        b.addEventListener('click', () => {
          pvKok = b.dataset.kok;
          pvSayfa = 1;
          filtreCiz();
          pvListeyiCiz();
        });
      });
      filtreKart.querySelectorAll('[data-sev]').forEach((b) => {
        b.addEventListener('click', () => {
          pvSeviye = b.dataset.sev;
          pvSayfa = 1;
          filtreCiz();
          pvListeyiCiz();
        });
      });
      filtreKart.querySelector('#pv-eksik').addEventListener('click', () => {
        pvSadeceOgrenmedim = !pvSadeceOgrenmedim;
        pvSayfa = 1;
        filtreCiz();
        pvListeyiCiz();
      });
    }

    function pvListeyiCiz() {
      const q = pvAra.trim().toLowerCase();
      const mevcutlar = mevcutKartSeti(durum);
      const ttsVar = ttsDestekli();

      const suzulen = pvListe.filter((p) => {
        if (haftaSiniri && !haftaSiniri.pv.has(p.id)) return false;
        if (pvKok !== 'hepsi' && p.kok !== pvKok) return false;
        if (pvSeviye !== 'hepsi' && p.seviye !== pvSeviye) return false;
        if (pvTema !== 'hepsi' && p.tema !== pvTema) return false;
        if (pvSadeceOgrenmedim && ogrenilenMi(p.id)) return false;
        if (q) {
          const ornekMetin = (p.ornekler || []).map((o) => `${o.en} ${o.tr}`).join(' ');
          const hedef = `${p.ifade} ${p.tr} ${p.esAnlam} ${p.tema} ${p.kok} ${ornekMetin}`.toLowerCase();
          if (!hedef.includes(q)) return false;
        }
        return true;
      });

      const toplamSayfa = Math.max(1, Math.ceil(suzulen.length / PV_SAYFA_BOYUTU));
      if (pvSayfa > toplamSayfa) pvSayfa = toplamSayfa;
      const goster = suzulen.slice((pvSayfa - 1) * PV_SAYFA_BOYUTU, pvSayfa * PV_SAYFA_BOYUTU);

      listeKap.innerHTML = '';
      sayfaKap.innerHTML = '';
      if (!goster.length) {
        listeKap.innerHTML = '<div class="kart" style="grid-column:1/-1"><div class="bos-durum">Bu filtreyle eşleşen phrasal verb bulunamadı.</div></div>';
        return;
      }

      for (const p of goster) {
        const ogrendi = ogrenilenMi(p.id);
        const destede = mevcutlar.has(p.ifade.toLowerCase());
        const kart = document.createElement('article');
        kart.className = `kart pv-kart${ogrendi ? ' pv-tamam' : ''}`;
        kart.innerHTML = `
          <div class="pv-ust">
            <div class="satir-btn" style="gap:8px;align-items:center">
              <h3 class="pv-baslik">${kacir(p.ifade)}</h3>
              ${ttsVar ? `<button type="button" class="ses-mini-btn" data-ses="${kacir(p.ifade)}" title="Telaffuzu dinle" aria-label="Telaffuzu dinle">🔊</button>` : ''}
            </div>
            <div class="satir-btn" style="gap:6px">
              <span class="hap mavi">${kacir(p.seviye)}</span>
              <span class="hap${p.ayrilabilir ? ' ok' : ''}" title="${p.ayrilabilir ? 'Nesne ortaya gelebilir: turn it off' : 'Nesne sona gelir: look after him'}">
                ${p.ayrilabilir ? 'Ayrılabilir' : 'Ayrılmaz'}
              </span>
            </div>
          </div>
          <div class="pv-anlam">${kacir(p.tr)}</div>
          <div class="kucuk-yazi" style="margin-bottom:10px">
            <strong>Eş anlam:</strong> ${kacir(p.esAnlam)} · <span>${kacir(p.tema)}</span>
          </div>
          <div class="pv-ornekler">
            ${(p.ornekler || [])
              .map(
                (o, oi) => `<div class="pv-ornek">
                  <div class="pv-ornek-ust">
                    <span>${vurguluOrnekHtml(o.en, p.ifade)}</span>
                    ${ttsVar ? `<button type="button" class="ses-mini-btn" data-o-ses="${oi}" title="Örneği dinle" aria-label="Örneği dinle">🔊</button>` : ''}
                  </div>
                  <div class="kucuk-yazi">${kacir(o.tr)}</div>
                </div>`
              )
              .join('')}
          </div>
          <div class="satir-btn" style="margin-top:12px;justify-content:space-between">
            <button type="button" class="btn ince${ogrendi ? ' aktif-secim' : ''}" data-ogren="${p.id}">
              ${ogrendi ? '✓ Öğrendim' : 'Öğrendim işaretle'}
            </button>
            ${
              destede
                ? `<button type="button" class="btn ince srs-destede-btn" data-kaldir="${p.id}" title="Kelime Kartları (#kartlar) destenden çıkar">✓ Kartta · Kaldır</button>`
                : `<button type="button" class="btn ince" data-kart="${p.id}" title="Kelime Kartları (#kartlar) destene ekle">+ Kart</button>`
            }
          </div>
        `;

        kart.querySelector('[data-ses]')?.addEventListener('click', () => tekMetinOku(p.ifade, 0.9));
        kart.querySelectorAll('[data-o-ses]').forEach((b) => {
          b.addEventListener('click', () => {
            const ornek = p.ornekler?.[Number(b.dataset.oSes)];
            if (ornek) tekMetinOku(ornek.en, 0.94);
          });
        });
        kart.querySelector('[data-ogren]').addEventListener('click', () => {
          ogrenilenToggle(p.id);
          pvListeyiCiz();
        });
        kart.querySelector('[data-kart]')?.addEventListener('click', () => {
          pvKartaEkle(p);
          pvListeyiCiz();
        });
        kart.querySelector('[data-kaldir]')?.addEventListener('click', () => {
          srsKartKaldir(durumDegistir, p.ifade, bildir);
          pvListeyiCiz();
        });

        listeKap.appendChild(kart);
      }

      const bar = sayfalamaOlustur({
        toplamOge: suzulen.length,
        sayfa: pvSayfa,
        sayfaBoyutu: PV_SAYFA_BOYUTU,
        etiket: 'phrasal verb',
        hedefEl: filtreKart,
        degistir: (yeni) => {
          pvSayfa = yeni;
          pvListeyiCiz();
        },
      });
      if (bar) sayfaKap.appendChild(bar);
    }

    filtreCiz();
    pvListeyiCiz();
  }

  // ==================== 2. EŞDİZİM & GÜNLÜK DEYİMLER SEKMESİ ====================
  function kalipSekmeCiz() {
    const filtreKart = document.createElement('section');
    filtreKart.className = 'kart';
    const listeKap = document.createElement('div');
    listeKap.className = 'pv-izgara';
    const sayfaKap = document.createElement('div');
    icerikKap.appendChild(filtreKart);
    icerikKap.appendChild(listeKap);
    icerikKap.appendChild(sayfaKap);

    function filtreCiz() {
      const seviyeler = ['hepsi', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
      filtreKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h1 class="sayfa-baslik">Eşdizimler & Günlük Deyimler</h1>
            <p class="alt-yazi">Türkçeden birebir çevirince hata yapılan <strong>make / do / take / catch</strong> eşdizimleri ve doğal konuşma deyimleri.</p>
          </div>
          <a href="#kartlar" class="btn ince">🗂️ Kelime Kartlarım →</a>
        </div>
        <div class="kayit-izgara" style="margin-bottom:12px">
          <div class="alan">
            <label for="kl-ara">Ara (İngilizce, Türkçe veya tuzak)</label>
            <input type="text" id="kl-ara" value="${kacir(klAra)}" placeholder="Örn: make, karar, worth, same page, hata…">
          </div>
          <div class="alan">
            <label for="kl-tur">Tür</label>
            <select id="kl-tur">
              <option value="hepsi"${klTur === 'hepsi' ? ' selected' : ''}>Tüm türler (${kalipListe.length})</option>
              ${kalipTurleri.map((t) => `<option value="${kacir(t)}"${klTur === t ? ' selected' : ''}>${kacir(t)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="satir-btn" style="justify-content:space-between;flex-wrap:wrap;gap:8px">
          <div class="hafta-secici">
            ${seviyeler
              .map((s) => {
                const n = s === 'hepsi' ? kalipListe.length : kalipListe.filter((k) => k.seviye === s).length;
                return `<button type="button" class="hafta-hap${klSeviye === s ? ' aktif' : ''}" data-sev="${s}" style="cursor:pointer">${s === 'hepsi' ? 'Tüm seviyeler' : s} <span style="opacity:.7">${n}</span></button>`;
              })
              .join('')}
          </div>
          <button type="button" class="btn ince${klSadeceOgrenmedim ? ' aktif-secim' : ''}" id="kl-eksik">
            ${klSadeceOgrenmedim ? '✓ Sadece öğrenmediklerim' : 'Sadece öğrenmediklerimi göster'}
          </button>
        </div>
      `;

      filtreKart.querySelector('#kl-ara').addEventListener('input', (e) => {
        klAra = e.target.value;
        klSayfa = 1;
        kalipListeyiCiz();
      });
      filtreKart.querySelector('#kl-tur').addEventListener('change', (e) => {
        klTur = e.target.value;
        klSayfa = 1;
        kalipListeyiCiz();
      });
      filtreKart.querySelectorAll('[data-sev]').forEach((b) => {
        b.addEventListener('click', () => {
          klSeviye = b.dataset.sev;
          klSayfa = 1;
          filtreCiz();
          kalipListeyiCiz();
        });
      });
      filtreKart.querySelector('#kl-eksik').addEventListener('click', () => {
        klSadeceOgrenmedim = !klSadeceOgrenmedim;
        klSayfa = 1;
        filtreCiz();
        kalipListeyiCiz();
      });
    }

    function kalipListeyiCiz() {
      const q = klAra.trim().toLowerCase();
      const mevcutlar = mevcutKartSeti(durum);
      const ttsVar = ttsDestekli();

      const suzulen = kalipListe.filter((k) => {
        if (haftaSiniri && !haftaSiniri.kl.has(k.id)) return false;
        if (klTur !== 'hepsi' && k.tur !== klTur) return false;
        if (klSeviye !== 'hepsi' && k.seviye !== klSeviye) return false;
        if (klSadeceOgrenmedim && ogrenilenMi(k.id)) return false;
        if (q) {
          const hedef = `${k.ifade} ${k.tr} ${k.tuzak} ${k.ornek} ${k.ornekTr} ${k.tur}`.toLowerCase();
          if (!hedef.includes(q)) return false;
        }
        return true;
      });

      const toplamSayfa = Math.max(1, Math.ceil(suzulen.length / KL_SAYFA_BOYUTU));
      if (klSayfa > toplamSayfa) klSayfa = toplamSayfa;
      const goster = suzulen.slice((klSayfa - 1) * KL_SAYFA_BOYUTU, klSayfa * KL_SAYFA_BOYUTU);

      listeKap.innerHTML = '';
      sayfaKap.innerHTML = '';
      if (!goster.length) {
        listeKap.innerHTML = '<div class="kart" style="grid-column:1/-1"><div class="bos-durum">Bu filtreyle eşleşen kalıp bulunamadı.</div></div>';
        return;
      }

      for (const k of goster) {
        const ogrendi = ogrenilenMi(k.id);
        const destede = mevcutlar.has(k.ifade.toLowerCase());
        const kart = document.createElement('article');
        kart.className = `kart pv-kart${ogrendi ? ' pv-tamam' : ''}`;
        kart.innerHTML = `
          <div class="pv-ust">
            <div class="satir-btn" style="gap:8px;align-items:center">
              <h3 class="pv-baslik">${kacir(k.ifade)}</h3>
              ${ttsVar ? `<button type="button" class="ses-mini-btn" data-ses="1" title="Dinle" aria-label="Dinle">🔊</button>` : ''}
            </div>
            <div class="satir-btn" style="gap:6px">
              <span class="hap mavi">${kacir(k.seviye)}</span>
              <span class="hap">${kacir(k.tur)}</span>
            </div>
          </div>
          <div class="pv-anlam">${kacir(k.tr)}</div>
          ${k.tuzak ? `<div class="pv-tuzak">⚠️ ${kacir(k.tuzak)}</div>` : ''}
          <div class="pv-ornek" style="margin-top:10px">
            <div class="pv-ornek-ust">
              <span>${kacir(k.ornek)}</span>
              ${ttsVar ? `<button type="button" class="ses-mini-btn" data-o-ses="1" title="Örneği dinle" aria-label="Örneği dinle">🔊</button>` : ''}
            </div>
            <div class="kucuk-yazi">${kacir(k.ornekTr)}</div>
          </div>
          <div class="satir-btn" style="margin-top:12px;justify-content:space-between">
            <button type="button" class="btn ince${ogrendi ? ' aktif-secim' : ''}" data-ogren="1">
              ${ogrendi ? '✓ Öğrendim' : 'Öğrendim işaretle'}
            </button>
            ${
              destede
                ? '<button type="button" class="btn ince srs-destede-btn" data-kaldir="1" title="Kelime Kartları (#kartlar) destenden çıkar">✓ Kartta · Kaldır</button>'
                : '<button type="button" class="btn ince" data-kart="1" title="Kelime Kartları (#kartlar) destene ekle">+ Kart</button>'
            }
          </div>
        `;

        kart.querySelector('[data-ses]')?.addEventListener('click', () => tekMetinOku(k.ifade, 0.9));
        kart.querySelector('[data-o-ses]')?.addEventListener('click', () => tekMetinOku(k.ornek, 0.94));
        kart.querySelector('[data-ogren]').addEventListener('click', () => {
          ogrenilenToggle(k.id);
          kalipListeyiCiz();
        });
        kart.querySelector('[data-kart]')?.addEventListener('click', () => {
          kalipKartaEkle(k);
          kalipListeyiCiz();
        });
        kart.querySelector('[data-kaldir]')?.addEventListener('click', () => {
          srsKartKaldir(durumDegistir, k.ifade, bildir);
          kalipListeyiCiz();
        });

        listeKap.appendChild(kart);
      }

      const bar = sayfalamaOlustur({
        toplamOge: suzulen.length,
        sayfa: klSayfa,
        sayfaBoyutu: KL_SAYFA_BOYUTU,
        etiket: 'kalıp',
        hedefEl: filtreKart,
        degistir: (yeni) => {
          klSayfa = yeni;
          kalipListeyiCiz();
        },
      });
      if (bar) sayfaKap.appendChild(bar);
    }

    filtreCiz();
    kalipListeyiCiz();
  }

  // ==================== 3. HIZLI PRATİK QUİZİ SEKMESİ ====================
  function yeniQuizUret() {
    let adaylar = pvListe;
    if (quizHavuz === 'A1A2') adaylar = pvListe.filter((p) => p.seviye === 'A1' || p.seviye === 'A2');
    else if (quizHavuz === 'B1B2') adaylar = pvListe.filter((p) => p.seviye === 'B1' || p.seviye === 'B2');
    else if (quizHavuz === 'C1C2') adaylar = pvListe.filter((p) => p.seviye === 'C1' || p.seviye === 'C2');
    else if (quizHavuz === 'ogrenmedim') {
      const kalan = pvListe.filter((p) => !ogrenilenMi(p.id));
      adaylar = kalan.length >= 4 ? kalan : pvListe;
    }

    const secilen = karistir(adaylar).slice(0, Math.min(10, adaylar.length));
    quizSorular = secilen.map((p) => {
      const ornek = p.ornekler?.[0] || { en: '', tr: p.tr };
      const es = phrasalEslesmeBul(ornek.en, p.ifade);
      const bosluklu = es
        ? `${ornek.en.slice(0, es.bas)}________${ornek.en.slice(es.son)}`
        : null;

      // 3 farklı çeldirici seç
      const celdiriciler = karistir(pvListe.filter((x) => x.id !== p.id))
        .slice(0, 3)
        .map((x) => x.ifade);
      const secenekler = karistir([p.ifade, ...celdiriciler]);
      return {
        pv: p,
        bosluklu,
        ornekEn: ornek.en,
        ornekTr: ornek.tr,
        secenekler,
        dogru: secenekler.indexOf(p.ifade),
      };
    });
    quizSecimler = {};
    quizKontrol = false;
  }

  function quizSekmeCiz() {
    if (!quizSorular.length) yeniQuizUret();
    const mevcutlar = mevcutKartSeti(durum);

    const kart = document.createElement('section');
    kart.className = 'kart';
    const dogruSayi = quizSorular.filter((q, i) => quizSecimler[i] === q.dogru).length;

    kart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">Phrasal Verbs Hızlı Pratik Quizi</h1>
          ${
            quizKontrol
              ? `<p class="alt-yazi">Sonuç: <strong>${dogruSayi} / ${quizSorular.length}</strong> doğru (%${Math.round((dogruSayi / quizSorular.length) * 100)})</p>`
              : '<p class="alt-yazi">Cümledeki boşluğa (veya Türkçe anlama) en uygun phrasal verb\'ü seç. Her yeni testte sorular rastgele değişir.</p>'
          }
        </div>
      </div>

      <div class="satir-btn" style="margin-bottom:16px;flex-wrap:wrap;gap:8px;justify-content:space-between">
        <div class="hafta-secici">
          ${[
            ['hepsi', 'Karışık (Tümü)'],
            ['A1A2', 'A1–A2 Temel'],
            ['B1B2', 'B1–B2 Orta'],
            ['C1C2', 'C1–C2 İleri'],
            ['ogrenmedim', 'Öğrenmediklerimden'],
          ]
            .map(
              ([id, ad]) => `<button type="button" class="hafta-hap${quizHavuz === id ? ' aktif' : ''}" data-havuz="${id}" style="cursor:pointer">${ad}</button>`
            )
            .join('')}
        </div>
        <button type="button" class="btn ince" id="pv-quiz-yeni">🔀 Yeni 10 Soru Üret</button>
      </div>

      <div class="sutun-yigin" id="pv-quiz-liste"></div>

      <div class="satir-btn" style="margin-top:18px">
        ${
          quizKontrol
            ? '<button type="button" class="btn birincil" id="pv-quiz-tekrar">🔀 Yeni test başlat</button>'
            : '<button type="button" class="btn birincil" id="pv-quiz-kontrol">Cevapları kontrol et</button>'
        }
      </div>
    `;

    const listeEl = kart.querySelector('#pv-quiz-liste');
    quizSorular.forEach((q, i) => {
      const secili = quizSecimler[i];
      const kutu = document.createElement('div');
      kutu.className = 'soru-kutu';
      const destede = mevcutlar.has(q.pv.ifade.toLowerCase());
      kutu.innerHTML = `
        <div class="soru-metin">
          <strong>${i + 1}.</strong>
          ${
            q.bosluklu
              ? `${kacir(q.bosluklu)}<div class="kucuk-yazi" style="margin-top:4px">🇹🇷 ${kacir(q.ornekTr)}</div>`
              : `<strong>"${kacir(q.pv.tr)}"</strong> anlamı için hangi phrasal verb kullanılır?`
          }
        </div>
        <div class="secenek-liste">
          ${q.secenekler
            .map((sec, j) => {
              let sinif = 'secenek-btn';
              if (!quizKontrol && secili === j) sinif += ' secili';
              if (quizKontrol) {
                if (j === q.dogru) sinif += ' dogru';
                else if (secili === j) sinif += ' yanlis';
              }
              return `<button type="button" class="${sinif}" data-q="${i}" data-o="${j}"${quizKontrol ? ' disabled' : ''}>${kacir(sec)}</button>`;
            })
            .join('')}
        </div>
        ${
          quizKontrol
            ? `<div class="uyari ${secili === q.dogru ? 'yesil' : 'sari'}" style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
                <div>
                  ${secili === q.dogru ? '✓ Doğru!' : `Doğru cevap: <strong>${kacir(q.pv.ifade)}</strong>`}
                  — ${kacir(q.pv.tr)}
                  <div class="kucuk-yazi" style="margin-top:3px">${vurguluOrnekHtml(q.ornekEn, q.pv.ifade)}</div>
                </div>
                ${
                  secili !== q.dogru && !destede
                    ? `<button type="button" class="btn ince" data-q-kart="${i}">+ Karta Ekle</button>`
                    : ''
                }
              </div>`
            : ''
        }
      `;
      listeEl.appendChild(kutu);
    });

    kart.querySelectorAll('[data-havuz]').forEach((b) => {
      b.addEventListener('click', () => {
        quizHavuz = b.dataset.havuz;
        yeniQuizUret();
        icerigiCiz();
      });
    });

    kart.querySelector('#pv-quiz-yeni').addEventListener('click', () => {
      yeniQuizUret();
      icerigiCiz();
    });

    kart.querySelector('#pv-quiz-tekrar')?.addEventListener('click', () => {
      yeniQuizUret();
      icerigiCiz();
    });

    listeEl.querySelectorAll('[data-q]').forEach((b) => {
      b.addEventListener('click', () => {
        if (quizKontrol) return;
        quizSecimler[Number(b.dataset.q)] = Number(b.dataset.o);
        icerigiCiz();
      });
    });

    listeEl.querySelectorAll('[data-q-kart]').forEach((b) => {
      b.addEventListener('click', () => {
        const q = quizSorular[Number(b.dataset.qKart)];
        if (!q) return;
        pvKartaEkle(q.pv);
        icerigiCiz();
      });
    });

    kart.querySelector('#pv-quiz-kontrol')?.addEventListener('click', () => {
      const cevaplanan = Object.keys(quizSecimler).length;
      if (cevaplanan < quizSorular.length) {
        bildir(`Önce tüm soruları işaretle (${cevaplanan}/${quizSorular.length})`);
        return;
      }
      quizKontrol = true;
      const skor = quizSorular.filter((q, i) => quizSecimler[i] === q.dogru).length;
      const yuzde = Math.round((skor / quizSorular.length) * 100);
      durumDegistir((d) => {
        if (!d.phrasal) d.phrasal = { ogrenilen: {}, quizSayi: 0, enIyiSkor: 0 };
        d.phrasal.quizSayi = (d.phrasal.quizSayi || 0) + 1;
        d.phrasal.enIyiSkor = Math.max(d.phrasal.enIyiSkor || 0, yuzde);
      }, false);
      icerigiCiz();
      bildir(`Quiz bitti: ${skor}/${quizSorular.length} doğru (%${yuzde})`);
    });

    icerikKap.appendChild(kart);
  }

  icerigiCiz();
}
