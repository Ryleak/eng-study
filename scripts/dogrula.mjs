// CI ve yerel doğrulama betiği:
//   1. Üretilen JSON dosyaları md kaynaklarıyla güncel mi?
//   2. Tüm birim testleri geçiyor mu?
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');

function calistir(ad, args) {
  console.log(`\n▶ ${ad}`);
  const r = spawnSync(process.execPath, args, { cwd: KOK, stdio: 'inherit' });
  if (r.status !== 0) {
    console.error(`✖ ${ad} başarısız (kod ${r.status})`);
    process.exit(r.status || 1);
  }
}

const testDosyalari = readdirSync(join(KOK, 'test'))
  .filter((f) => f.endsWith('.test.mjs'))
  .sort()
  .map((f) => join('test', f));

calistir('Veri güncelliği kontrolü', ['scripts/plan-uret.mjs', '--kontrol']);
calistir('Birim ve gizlilik testleri', ['--test', ...testDosyalari]);
console.log('\n✔ Tüm doğrulamalar geçti.');
