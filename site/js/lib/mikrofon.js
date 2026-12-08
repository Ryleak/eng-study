// Görev kutularına mikrofonla dikte: konuşma tarayıcının Web Speech özelliğiyle
// metne dönüştürülür ve kutunun sonuna eklenir. Ses kaydı tutulmaz.

const Ctor = () =>
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition || null : null;

let aktif = null;

export function mikrofonDestekli() {
  return Boolean(Ctor());
}

/**
 * Düğmeye basınca dikteyi başlatır, ikinci basışta durdurur.
 * @param {HTMLButtonElement} btn
 * @param {HTMLTextAreaElement} kutu
 * @param {(metin: string) => void} onDegis  Kutu değiştikçe çağrılır (kayıt için).
 * @param {(mesaj: string) => void} [onHata]
 */
export function dikteBagla(btn, kutu, onDegis, onHata = () => {}) {
  const etiket = btn.textContent;
  const bitir = () => {
    btn.textContent = etiket;
    btn.classList.remove('kayitta');
    btn.setAttribute('aria-pressed', 'false');
  };

  btn.addEventListener('click', () => {
    const C = Ctor();
    if (!C) {
      onHata('Bu tarayıcı mikrofonla yazmayı desteklemiyor. Chrome ya da Safari ile aç veya kutuya kendin yaz.');
      return;
    }
    if (aktif && aktif.btn === btn) {
      aktif.rec.stop();
      return;
    }
    if (aktif) aktif.rec.stop();

    const rec = new C();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = false;
    const bas = kutu.value.trim();
    let eklenen = '';

    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) eklenen += `${e.results[i][0].transcript.trim()} `;
      }
      kutu.value = `${bas}${bas ? ' ' : ''}${eklenen}`.trimEnd();
      onDegis(kutu.value);
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') onHata('Mikrofon izni verilmedi.');
      else if (e.error !== 'no-speech' && e.error !== 'aborted') onHata('Mikrofon durdu; tekrar bas.');
    };
    rec.onend = () => {
      if (aktif?.rec === rec) aktif = null;
      bitir();
    };

    try {
      rec.start();
    } catch {
      onHata('Mikrofon başlatılamadı.');
      return;
    }
    aktif = { rec, btn };
    btn.textContent = '■ Durdur';
    btn.classList.add('kayitta');
    btn.setAttribute('aria-pressed', 'true');
  });
}

export function kelimeSay(metin) {
  return String(metin || '').trim().split(/\s+/).filter(Boolean).length;
}
