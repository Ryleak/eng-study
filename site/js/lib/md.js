// Hafif, bağımlılıksız, güvenli Markdown -> HTML çevirici.
// Haftalık paketler (site/icerik/hafta-NN.md) için.

export function kacir(metin) {
  return String(metin)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function guvenliUrl(url) {
  const u = String(url).trim();
  if (/^https?:\/\//i.test(u) || u.startsWith('#') || u.startsWith('/')) return kacir(u);
  return '#';
}

/** Satır içi biçimlendirme: kod, bağlantı, kalın, italik. */
export function satirIci(metin) {
  const kodlar = [];
  let s = kacir(metin).replace(/`([^`]+)`/g, (_, ic) => {
    const idx = kodlar.push(`<code>${ic}</code>`) - 1;
    return `\x00KOD${idx}\x00`;
  });
  // [metin](url)
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, ad, url) => `<a href="${guvenliUrl(url)}" target="_blank" rel="noopener noreferrer">${ad}</a>`);
  // <https://...>
  s = s.replace(/&lt;(https?:\/\/[^&\s]+)&gt;/g, (_, url) => `<a href="${guvenliUrl(url)}" target="_blank" rel="noopener noreferrer">${url}</a>`);
  // **kalın**
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // *italik*
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  // kodları geri koy
  s = s.replace(/\x00KOD(\d+)\x00/g, (_, i) => kodlar[Number(i)]);
  return s;
}

const AYIRICI = /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;

function tabloHucre(satir) {
  let s = satir.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map((h) => h.trim());
}

/**
 * Markdown metnini güvenli HTML'e çevirir.
 * Kod bloklarına kopyalama düğmesi ekler.
 */
export function mdToHtml(md) {
  const satirlar = String(md || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;

  while (i < satirlar.length) {
    const s = satirlar[i];

    // Boş satır
    if (!s.trim()) {
      i++;
      continue;
    }

    // Fenced code block
    if (/^```/.test(s.trim())) {
      const buf = [];
      i++;
      while (i < satirlar.length && !/^```/.test(satirlar[i].trim())) {
        buf.push(satirlar[i]);
        i++;
      }
      i++; // kapanış ```
      const ham = kacir(buf.join('\n'));
      out.push(`<div class="kod-kutu"><button type="button" class="kopyala-btn" data-kopyala>Kopyala</button><pre><code>${ham}</code></pre></div>`);
      continue;
    }

    // Yatay çizgi
    if (/^---+$/.test(s.trim())) {
      out.push('<hr>');
      i++;
      continue;
    }

    // Başlık
    const bm = /^(#{1,6})\s+(.*)$/.exec(s);
    if (bm) {
      const n = bm[1].length;
      out.push(`<h${n}>${satirIci(bm[2])}</h${n}>`);
      i++;
      continue;
    }

    // Alıntı
    if (s.trim().startsWith('>')) {
      const buf = [];
      while (i < satirlar.length && satirlar[i].trim().startsWith('>')) {
        buf.push(satirlar[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${buf.map(satirIci).join('<br>')}</blockquote>`);
      continue;
    }

    // Tablo
    if (s.trim().startsWith('|') && i + 1 < satirlar.length && AYIRICI.test(satirlar[i + 1].trim())) {
      const baslik = tabloHucre(s);
      i += 2;
      const govde = [];
      while (i < satirlar.length && satirlar[i].trim().startsWith('|')) {
        govde.push(tabloHucre(satirlar[i]));
        i++;
      }
      const th = baslik.map((h) => `<th>${satirIci(h)}</th>`).join('');
      const trs = govde.map((r) => `<tr>${r.map((h) => `<td>${satirIci(h)}</td>`).join('')}</tr>`).join('');
      out.push(`<div class="tablo-sar"><table><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table></div>`);
      continue;
    }

    // Sırasız liste
    if (/^\s*[-*]\s+/.test(s)) {
      const maddeler = [];
      while (i < satirlar.length && /^\s*[-*]\s+/.test(satirlar[i])) {
        maddeler.push(`<li>${satirIci(satirlar[i].replace(/^\s*[-*]\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ul>${maddeler.join('')}</ul>`);
      continue;
    }

    // Sıralı liste
    if (/^\s*\d+\.\s+/.test(s)) {
      const maddeler = [];
      while (i < satirlar.length && /^\s*\d+\.\s+/.test(satirlar[i])) {
        maddeler.push(`<li>${satirIci(satirlar[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ol>${maddeler.join('')}</ol>`);
      continue;
    }

    // Paragraf
    const pBuf = [];
    while (
      i < satirlar.length &&
      satirlar[i].trim() &&
      !/^(#{1,6}\s|```|---+$|>|\s*[-*]\s+|\s*\d+\.\s+|\|)/.test(satirlar[i])
    ) {
      pBuf.push(satirlar[i].trim());
      i++;
    }
    if (pBuf.length) out.push(`<p>${satirIci(pBuf.join(' '))}</p>`);
  }

  return out.join('\n');
}

/**
 * Haftalık paketten bir görevin bölümünü ayıklar: "### Görev 2 · …" başlığının altı,
 * aynı ya da üst düzey bir sonraki başlığa kadar. Bölüm birden çoksa birleştirilir.
 */
export function gorevBolumu(md, gorevNo) {
  const cikti = [];
  let duzey = 0; // 0: bölüm dışında
  for (const satir of String(md || '').replace(/\r\n?/g, '\n').split('\n')) {
    const baslik = /^(#{1,6})\s+(.*)$/.exec(satir);
    if (baslik && (!duzey || baslik[1].length <= duzey)) {
      const gorev = /^Görev\s+(\d+)(?!\d)/.exec(baslik[2]);
      duzey = gorev && Number(gorev[1]) === gorevNo ? baslik[1].length : 0;
      continue;
    }
    if (duzey) cikti.push(satir);
  }
  return cikti.join('\n').trim();
}
