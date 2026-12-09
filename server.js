// PatiKozmos üretim sunucusu: dist/ klasörünü sunar. Bağımlılık yok.
// '::' adresi Linux'ta hem IPv6 hem IPv4 bağlantılarını kabul eder (Railway yönlendiricisi için gerekli).
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), 'dist');
const PORT = Number(process.env.PORT) || 4173;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

async function resolveFile(urlPath) {
  let rel;
  try {
    rel = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }
  const full = normalize(join(ROOT, rel));
  if (full !== ROOT && !full.startsWith(ROOT + sep)) return null; // dizin dışına çıkmayı engelle
  try {
    const s = await stat(full);
    if (s.isDirectory()) {
      const idx = join(full, 'index.html');
      return { path: idx, size: (await stat(idx)).size, dir: true };
    }
    return { path: full, size: s.size };
  } catch {
    return null;
  }
}

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const file = (await resolveFile(req.url || '/')) || (await resolveFile('/index.html'));
  if (!file) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bulunamadı');
    return;
  }
  // /panel → /panel/ (göreli bağlantılar ve hizmet çalışanı kapsamı tutarlı olsun)
  const [pathPart, query = ''] = (req.url || '/').split('?');
  if (file.dir && !pathPart.endsWith('/')) {
    res.writeHead(301, { Location: `${pathPart}/${query ? `?${query}` : ''}` }).end();
    return;
  }
  const ext = extname(file.path);
  const hashed = req.url.startsWith('/assets/');
  // hizmet çalışanı ve manifest her zaman tazelensin
  const fresh = ext === '.html' || /\/(sw\.js|manifest\.webmanifest)$/.test(pathPart);
  res.writeHead(200, {
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Content-Length': file.size,
    'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : fresh ? 'no-cache' : 'public, max-age=604800',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  if (req.method === 'HEAD') return res.end();
  createReadStream(file.path).pipe(res);
});

function listen(host) {
  server.once('error', (err) => {
    // IPv6 olmayan ortamlarda IPv4'e düş
    if (host === '::' && (err.code === 'EAFNOSUPPORT' || err.code === 'EADDRNOTAVAIL')) return listen('0.0.0.0');
    throw err;
  });
  server.listen(PORT, host);
}
server.once('listening', () => {
  const a = server.address();
  console.log(`PatiKozmos ${a.address}:${a.port} adresinde yayında`);
});
listen('::');
