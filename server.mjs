// Serves dist/ for Replit or a local check. No dependencies.
// build.mjs leaves smaller copies of the text files in packed/, and a code for
// every file. A browser gets the small copy. A file asked for with its own code
// (?v=...) never changes, so the browser may keep it for a year; anything else
// it asks about again on each visit, and gets a short "not changed" if so.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist'), PACKED = path.join(ROOT, 'packed');
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};
let files = {};
try { files = JSON.parse(fs.readFileSync(path.join(PACKED, 'files.json'), 'utf8')); } catch { /* no list: files still go out, at full size */ }

function send(req, res, status, file, version) {
  const u = '/' + path.relative(DIST, file).split(path.sep).join('/'), known = files[u];
  const head = {
    'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff',
    'Cache-Control': known && known.v && known.v === version ? 'public, max-age=31536000, immutable' : 'no-cache',
  };
  let from = file;
  const accepts = String(req.headers['accept-encoding'] || '').split(',').map((x) => x.trim().toLowerCase()).filter((x) => !/;\s*q=0(\.0*)?$/.test(x)).map((x) => x.split(';')[0]);
  if (known && fs.existsSync(path.join(PACKED, u + '.gz'))) {
    head.Vary = 'Accept-Encoding';
    const way = accepts.includes('br') ? 'br' : accepts.includes('gzip') ? 'gzip' : '';
    if (way) { head['Content-Encoding'] = way; from = path.join(PACKED, u + (way === 'br' ? '.br' : '.gz')); }
  }
  if (known && status === 200) {
    head.ETag = `W/"${known.tag}"`;
    if (String(req.headers['if-none-match'] || '').split(/\s*,\s*/).includes(head.ETag)) {
      delete head['Content-Encoding'];
      res.writeHead(304, head).end();
      return;
    }
  }
  head['Content-Length'] = fs.statSync(from).size;
  res.writeHead(status, head);
  if (req.method === 'HEAD') { res.end(); return; }
  fs.createReadStream(from).pipe(res);
}

http.createServer((req, res) => {
  let p, version;
  try { const u = new URL(req.url, 'http://x'); p = decodeURIComponent(u.pathname); version = u.searchParams.get('v'); } catch { res.writeHead(400).end(); return; }
  let file = path.normalize(path.join(DIST, p));
  if (file !== DIST && !file.startsWith(DIST + path.sep)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' }).end(); return; }
    file = path.join(file, 'index.html');
  }
  if (!fs.existsSync(file)) { send(req, res, 404, path.join(DIST, '404.html')); return; }
  send(req, res, 200, file, version);
}).listen(PORT, '0.0.0.0', () => console.log(`Serving dist on port ${PORT}`));
