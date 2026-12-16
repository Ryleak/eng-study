import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { haftaOkumaSeti, HAFTA_OKUMA } from '../site/js/lib/okumaHafta.js';

const veri = JSON.parse(readFileSync(new URL('../site/veri/okuma.json', import.meta.url), 'utf8'));
const EN_AZ = { A1: 28, A2: 35, B1: 52, B2: 53, C1: 43, C2: 20 };
const kelimeSay = (p) => p.metin.join(' ').trim().split(/\s+/).length;

test('okuma: her seviyede yeterli parça, id ve başlıklar benzersiz', () => {
  for (const [s, n] of Object.entries(EN_AZ)) {
    const adet = veri.parcalar.filter((p) => p.seviye === s).length;
    assert.ok(adet >= n, `${s}: ${adet} < ${n}`);
  }
  assert.equal(new Set(veri.parcalar.map((p) => p.id)).size, veri.parcalar.length, 'id tekrarı');
  for (const p of veri.parcalar) {
    assert.ok(EN_AZ[p.seviye], `${p.id}: bilinmeyen seviye ${p.seviye}`);
    assert.ok(p.id.startsWith(`${p.seviye.toLowerCase()}-`) || /^[abc][12]-/.test(p.id), p.id);
  }
});

test('okuma: şema, soru türleri ve cevap anahtarları geçerli', () => {
  for (const p of veri.parcalar) {
    assert.ok(p.konu && p.baslik && p.metin.length >= 2, `${p.id}: temel alan`);
    assert.ok(p.kelimeler.every((k) => k.en && k.tr), `${p.id}: kelime karşılığı`);
    const turler = new Set(p.sorular.map((s) => s.tur));
    for (const t of ['referans', 'kelime_bul', 'dy', 'coktan']) assert.ok(turler.has(t), `${p.id}: ${t} sorusu yok`);
    for (const s of p.sorular) {
      assert.ok(s.soru && s.aciklama, `${p.id}: soru/açıklama`);
      if (s.tur === 'kelime_bul') {
        const no = Number(/paragraph (\d+)/.exec(s.soru)?.[1]);
        const cevap = [].concat(s.cevap)[0].toLowerCase();
        assert.ok((no ? p.metin[no - 1] : p.metin.join(' ')).toLowerCase().includes(cevap), `${p.id}: "${cevap}" paragrafta yok`);
      } else {
        assert.equal(s.secenekler.length, s.tur === 'dy' ? 3 : 4, `${p.id}: seçenek sayısı`);
        assert.equal(new Set(s.secenekler).size, s.secenekler.length, `${p.id}: yinelenen seçenek`);
        assert.ok(Number.isInteger(s.dogru) && s.dogru >= 0 && s.dogru < s.secenekler.length, `${p.id}: doğru indeks`);
      }
    }
  }
});

test('okuma: metin uzunluğu seviyeyle uyumlu (A1 kısa, C2 uzun)', () => {
  for (const p of veri.parcalar) {
    const n = kelimeSay(p);
    if (p.uzun) {
      const [az, cok] = { A1: [280, 400], A2: [400, 560], B1: [580, 720], B2: [700, 850], C1: [820, 1100] }[p.seviye];
      assert.ok(n >= az && n <= cok, `${p.id}: ${n}`);
      continue;
    }
    if (p.seviye === 'A1') assert.ok(n <= 180, `${p.id}: ${n}`);
    if (p.seviye === 'C2') assert.ok(n >= 450, `${p.id}: ${n}`);
  }
});

test('okumaHafta: seviyeye uygun, deterministik, ardışık haftalar çakışmaz', () => {
  const hv = { haftalar: Array.from({ length: 24 }, (_, i) => ({ no: i + 1 })) };
  const sevOf = (n) => ['A1', 'A2', 'B1', 'B2', 'C1'][Math.min(4, Math.floor((n - 1) / 5))];
  const rehber = Object.fromEntries(hv.haftalar.map((h) => [h.no, { okumaSeviye: sevOf(h.no) }]));
  let onceki = null;
  for (const { no } of hv.haftalar) {
    const set = haftaOkumaSeti(veri, { id: 'x' }, hv, rehber, no);
    assert.equal(set.seviye, sevOf(no));
    assert.equal(set.parcalar.length, HAFTA_OKUMA);
    assert.ok(set.parcalar.every((p) => p.seviye === set.seviye && !p.uzun));
    assert.deepEqual(set, haftaOkumaSeti(veri, { id: 'x' }, hv, rehber, no));
    if (onceki) assert.ok(!set.parcalar.some((p) => onceki.parcalar.includes(p)), `H${no} önceki haftayla çakışıyor`);
    onceki = set;
  }
});

test('okumaHafta: b2-c2 haritasının ikinci yarısı C2 parçası alır; veri yoksa boş döner', () => {
  const hv = { haftalar: Array.from({ length: 16 }, (_, i) => ({ no: i + 1 })) };
  const rehber = Object.fromEntries(hv.haftalar.map((h) => [h.no, { okumaSeviye: 'C1' }]));
  assert.equal(haftaOkumaSeti(veri, { id: 'b2-c2' }, hv, rehber, 12).parcalar[0].seviye, 'C2');
  assert.equal(haftaOkumaSeti(veri, { id: 'b2-c2' }, hv, rehber, 3).parcalar[0].seviye, 'C1');
  assert.deepEqual(haftaOkumaSeti(null, null, null, null, 1).parcalar, []);
});
