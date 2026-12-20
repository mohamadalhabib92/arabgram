// Sert dist/ en local sous le baseUrl de app.json (ex. http://localhost:8080/arabgram/).
// Les dossiers avec index.html (site, privacy, support, terms, locales) sont servis tels quels.
// Le repli SPA ne s'applique qu'aux routes de l'app.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(root, 'dist');
const base = (JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo.experiments?.baseUrl || '').replace(/\/$/, '');
const port = Number(process.env.PORT || 8080);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
};

function safeFile(urlPath) {
  const file = path.normalize(path.join(dist, urlPath));
  if (!file.startsWith(dist)) return null;
  return file;
}

http
  .createServer((req, res) => {
    let p = decodeURIComponent((req.url || '/').split('?')[0]);
    if (base && !p.startsWith(base)) {
      res.writeHead(302, { Location: `${base}/` });
      return res.end();
    }
    p = p.slice(base.length) || '/';
    let file = safeFile(p);
    if (file && fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      const index = path.join(file, 'index.html');
      file = fs.existsSync(index) ? index : null;
    }
    if (!file || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      file = path.join(dist, 'index.html');
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`PWA servie sur http://localhost:${port}${base}/`));
