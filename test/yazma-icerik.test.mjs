import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { yazmaHaftaSeti, anaSeviye, HAFTA_EK, HAFTA_CG, HAFTA_CB } from '../site/js/lib/yazmaHafta.js';

const yazma = JSON.parse(readFileSync(new URL('../site/veri/yazma.json', import.meta.url), 'utf8'));
const SEVIYELER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const kelime = (s) => s.trim().split(/\s+/).length;
const say = (liste, sev) => liste.filter((x) => anaSeviye(x.seviye) === sev).length;

test('yazma içeriği: her seviyede yeterli konu ve cümle alıştırması var', () => {
  assert.ok(yazma.ekKonular.length >= 61);
  assert.ok(yazma.cumleGelistirme.length >= 40);
  assert.ok(yazma.cumleBirlestirme.length >= 48);
  assert.ok(yazma.baglacBankasi.length >= 14);
  for (const s of SEVIYELER) {
    assert.ok(say(yazma.ekKonular, s) >= 7, `${s}: ek konu az`);
    assert.ok(say(yazma.cumleGelistirme, s) >= 5, `${s}: cümle geliştirme az`);
    assert.ok(say(yazma.cumleBirlestirme, s) >= 5, `${s}: cümle birleştirme az`);
  }
});

test('yazma içeriği: kimlikler, başlıklar ve cümleler benzersiz', () => {
  const benzersiz = (dizi, ad) => assert.equal(new Set(dizi).size, dizi.length, `${ad} tekrarlanıyor`);
  benzersiz([...yazma.haftalik, ...yazma.ekKonular, ...yazma.cumleGelistirme, ...yazma.cumleBirlestirme].map((x) => x.id), 'id');
  benzersiz([...yazma.haftalik, ...yazma.ekKonular].map((x) => x.baslik), 'başlık');
  benzersiz(yazma.cumleGelistirme.map((x) => x.zayif), 'zayıf cümle');
  benzersiz(yazma.cumleBirlestirme.map((x) => x.ornek), 'örnek');
  benzersiz(yazma.baglacBankasi.map((x) => x.kategori), 'kategori');
});

test('ek konular: iskelet, başlangıç, kalıp dolu; tuzaklı konularda model kelime aralığında', () => {
  for (const k of yazma.ekKonular) {
    assert.ok(SEVIYELER.includes(anaSeviye(k.seviye)), `${k.id}: seviye`);
    assert.ok(k.iskelet.length >= 3 && k.baslangiclar.length >= 3 && k.kaliplar.length >= 3, `${k.id}: eksik destek`);
    if (!k.tuzaklar) continue;
    assert.ok(k.tuzaklar.length >= 3, `${k.id}: tuzak notu az`);
    const n = kelime(k.model);
    assert.ok(n >= k.kelimeMin && n <= k.kelimeMax, `${k.id}: model ${n} kelime`);
  }
  for (const k of yazma.ekKonular.filter((x) => /Özet|Sentez|Çözümleme|Literatür|Uyarlama/.test(x.tur))) {
    assert.ok(kelime(k.kaynak || '') >= 50, `${k.id}: kaynak metin sitede verilmeli`);
  }
});

test('cümle alıştırmaları: alanlar dolu, örnek çözüm hedef bağlacı içeriyor', () => {
  for (const c of yazma.cumleGelistirme) {
    assert.ok(c.seviye && c.zayif !== c.guclu, `${c.id}`);
  }
  for (const c of yazma.cumleBirlestirme) {
    assert.ok(c.seviye && c.cumleler.length >= 2 && c.ornek && c.not, `${c.id}: eksik alan`);
    if (c.hafta) continue;
    const ornek = c.ornek.toLowerCase();
    const var_ = c.hedef.split('/').some((h) => h.trim().split('...').every((p) => ornek.includes(p.trim())));
    assert.ok(var_, `${c.id}: örnek hedefi (${c.hedef}) içermiyor`);
  }
});

test('yazmaHaftaSeti: deterministik, seviyeye uygun, komşu haftalarda farklı', () => {
  for (const s of SEVIYELER) {
    const haftalar = { haftalar: Array.from({ length: 12 }, (_, i) => ({ no: i + 1 })) };
    const rehber = Object.fromEntries(haftalar.haftalar.map((h) => [h.no, { okumaSeviye: s }]));
    const al = (no) => yazmaHaftaSeti(yazma, { id: 'x' }, haftalar, rehber, no);
    for (let no = 1; no <= 12; no++) {
      const set = al(no);
      assert.deepEqual(set, al(no));
      assert.equal(set.seviye, s);
      assert.equal(set.konular.length, HAFTA_EK);
      assert.equal(set.gelistirme.length, HAFTA_CG);
      assert.equal(set.birlestirme.length, HAFTA_CB);
      for (const x of [...set.konular, ...set.gelistirme, ...set.birlestirme]) assert.equal(anaSeviye(x.seviye), s);
    }
    assert.notDeepEqual(al(1).konular, al(2).konular);
  }
});

test('yazmaHaftaSeti: b2-c2 haritasının ikinci yarısı C2, veri yoksa boş set', () => {
  const haftalar = { haftalar: [{ no: 1 }, { no: 2 }, { no: 3 }, { no: 4 }] };
  const rehber = { 1: { okumaSeviye: 'B2' }, 2: { okumaSeviye: 'C1' }, 3: { okumaSeviye: 'C1' }, 4: { okumaSeviye: 'C1' } };
  assert.deepEqual([1, 2, 3, 4].map((n) => yazmaHaftaSeti(yazma, { id: 'b2-c2' }, haftalar, rehber, n).seviye), ['B2', 'C1', 'C2', 'C2']);
  assert.deepEqual(yazmaHaftaSeti(null, null, null, null, 1), { seviye: 'B1', konular: [], gelistirme: [], birlestirme: [] });
});
