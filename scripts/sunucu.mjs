// Yerel önizleme sunucusu (bağımlılıksız, yalnız site/ klasörünü sunar).
// Kullanım: node scripts/sunucu.mjs [port]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const PORT = Number(process.argv[2] || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};

const srv = createServer((req, res) => {
  const urlYol = decodeURIComponent((req.url || '/').split('?')[0]);
  let dosya = join(KOK, urlYol === '/' ? 'index.html' : urlYol);
  if (!dosya.startsWith(KOK)) {
    res.writeHead(403);
    res.end('Yasak');
    return;
  }
  if (existsSync(dosya) && statSync(dosya).isDirectory()) dosya = join(dosya, 'index.html');
  if (!existsSync(dosya)) {
    res.writeHead(404);
    res.end('Bulunamadı');
    return;
  }
  const tur = MIME[extname(dosya)] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': tur, 'Cache-Control': 'no-cache' });
  res.end(readFileSync(dosya));
});

srv.listen(PORT, '127.0.0.1', () => {
  console.log(`eng-study yerel sunucu: http://127.0.0.1:${PORT}`);
});
