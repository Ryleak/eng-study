// İlk kez gelen kullanıcının takılacağı yerler: kapanış formu eksik program, sitede olmayan
// "paket"e gönderen görev, bozuk gramer bağlantısı ve gerçeği tutmayan program süresi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aktifHaritaCoz } from '../site/js/lib/haritalar.js';
import { HEDEF_SECENEKLERI, KIM_SECENEKLERI, programSaati } from '../site/js/sayfalar/kurulum.js';

const VERI = join(fileURLToPath(import.meta.url), '..', '..', 'site', 'veri');
const oku = (ad) => JSON.parse(readFileSync(join(VERI, `${ad}.json`), 'utf8'));
const basePlan = oku('plan');
const baseHaftalarVeri = oku('haftalar');
const haritalarVeri = oku('haritalar');
const gramerIdler = new Set(oku('gramer').konular.map((k) => k.id));

const cozumler = haritalarVeri.haritalar.flatMap((h) => [true, false].map((gramerSifirdan) => ({
  h,
  c: aktifHaritaCoz({ basePlan, baseHaftalarVeri, haritalarVeri, ayar: { yolHaritasiId: h.id, gramerSifirdan } }),
})));

test('her programın hazırlık ve normal hafta kapanış formu var', () => {
  for (const { h, c } of cozumler) {
    assert.ok(c.plan.hafta0.kapanisFormu?.length, `${h.id}: hazırlık haftası formu yok`);
    assert.ok(c.plan.kapanisFormu?.length, `${h.id}: haftalık form yok`);
  }
});

test('görevler sitede olmayan bir pakete göndermez', () => {
  for (const { h, c } of cozumler) {
    const metin = JSON.stringify([c.plan.gorevler, c.plan.hafta0.gorevler, c.plan.taban]);
    assert.doesNotMatch(metin, /paket(teki|te|in|i)?\b/i, h.id);
  }
});

test('programların gramer konuları modülde var', () => {
  for (const { h, c } of cozumler) {
    for (const hafta of c.haftalarVeri.haftalar) {
      for (const g of c.haftaRehberi[hafta.no]?.gramerIds || []) assert.ok(gramerIdler.has(g.id), `${h.id} H${hafta.no}: ${g.id}`);
    }
  }
});

test('kurulum soruları var olan programlara bağlanır, yetişkin programlarının saati hesaplanır', () => {
  const idler = new Set(haritalarVeri.haritalar.map((h) => h.id));
  for (const s of [...KIM_SECENEKLERI, ...HEDEF_SECENEKLERI]) if (s.harita) assert.ok(idler.has(s.harita), s.harita);
  for (const h of haritalarVeri.haritalar) assert.ok(programSaati(h) > 0, h.id);
});
