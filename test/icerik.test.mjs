// ADR-0015: çalışma sitenin içinde yürür. Öğrenciye giden içerikte yapay zekâ
// ürün adı, ürün bağlantısı ve "oradan kopyala, buraya yapıştır" akışı olmaz.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(fileURLToPath(import.meta.url), '..', '..');
const SITE = join(KOK, 'site');

function dosyalar(dizin) {
  return readdirSync(dizin).flatMap((ad) => {
    const yol = join(dizin, ad);
    if (statSync(yol).isDirectory()) return dosyalar(yol);
    return /\.(js|json|md|html|css)$/.test(ad) ? [yol] : [];
  });
}

const URUN = /\b(claude|gemini|chatgpt|antigravity|copilot|perplexity)\b/i;
const URUN_ADRES = /(claude\.ai|gemini\.google|chatgpt\.com|chat\.openai|writeandimprove\.com)/i;
const YAPISTIR = /(buraya|aşağıya|kutuya|sohbete|oraya|içine)\s+(\S+\s+)?yapıştır/i;
const BELIRSIZ = /(promptu(nu)?|prompt['’]u(nu)?)\s+(kopyala|yapıştır)|prompt\s*\d+[a-z]?\b/i;

test('site içeriğinde yapay zekâ ürün adı, bağlantısı ve yapıştırma akışı yok (ADR-0015)', () => {
  const ihlaller = [];
  for (const yol of dosyalar(SITE)) {
    const satirlar = readFileSync(yol, 'utf8').split('\n');
    satirlar.forEach((s, i) => {
      for (const [ad, re] of [['ürün adı', URUN], ['ürün adresi', URUN_ADRES], ['yapıştırma akışı', YAPISTIR], ['prompt akışı', BELIRSIZ]]) {
        const m = re.exec(s);
        if (m) ihlaller.push(`${relative(KOK, yol)}:${i + 1} ${ad}: "${m[0]}"`);
      }
    });
  }
  assert.deepEqual(ihlaller, [], `ADR-0015 ihlali:\n${ihlaller.join('\n')}`);
});

test('Hafta 0 ölçüm konusu sitede verilir (ADR-0015)', () => {
  const plan = JSON.parse(readFileSync(join(SITE, 'veri', 'plan.json'), 'utf8'));
  assert.ok(plan.hafta0.olcumKonulari.length >= 6, 'en az 6 ölçüm konusu olmalı');
  const alan = plan.hafta0.kayitlar['h0-anlati'].find((a) => a.id === 'anlatiKonu');
  assert.equal(alan.tur, 'konu');
});
