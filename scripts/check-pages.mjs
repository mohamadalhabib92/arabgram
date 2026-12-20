// Vérifie que le build Pages contient la PWA, le site produit et les pages légales,
// et que les liens relatifs internes pointent vers des fichiers existants.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(root, 'dist');

const required = [
  'index.html',
  '404.html',
  'sw.js',
  'manifest.webmanifest',
  'privacy/index.html',
  'support/index.html',
  'terms/index.html',
  'site/index.html',
  'site/en/index.html',
  'site/ar/index.html',
  'en/privacy/index.html',
  'en/support/index.html',
  'en/terms/index.html',
  'ar/privacy/index.html',
  'ar/support/index.html',
  'ar/terms/index.html',
  'de/privacy/index.html',
  'de/support/index.html',
  'de/terms/index.html',
  'legal.css',
  'site/site.css',
  'fonts/NotoNaskhArabic.ttf',
];

const missing = required.filter((rel) => !fs.existsSync(path.join(dist, rel)));
if (missing.length) {
  console.error('Fichiers manquants dans dist/ :\n- ' + missing.join('\n- '));
  process.exit(1);
}

const htmlFiles = [];
(function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html') && name !== '404.html' && name !== 'index.html') htmlFiles.push(p);
    else if (name === 'index.html' && path.relative(dist, dir) !== '') htmlFiles.push(p);
  }
})(dist);

const broken = [];
const hrefRe = /\s(?:href|src)="([^"]+)"/g;

function resolveLocal(fromFile, href) {
  if (!href || href.startsWith('mailto:') || href.startsWith('https://') || href.startsWith('http://') || href.startsWith('#')) return null;
  const clean = href.split('#')[0].split('?')[0];
  if (!clean) return null;
  const abs = path.normalize(path.join(path.dirname(fromFile), clean));
  if (!abs.startsWith(dist)) return abs;
  if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) return path.join(abs, 'index.html');
  if (clean.endsWith('/')) return path.join(abs, 'index.html');
  return abs;
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = hrefRe.exec(html))) {
    const target = resolveLocal(file, m[1]);
    if (!target) continue;
    if (!fs.existsSync(target)) broken.push(`${path.relative(dist, file)} → ${m[1]}`);
  }
}

const sw = fs.readFileSync(path.join(dist, 'sw.js'), 'utf8');
if (!sw.includes('isStaticPath')) {
  console.error('sw.js ne protège pas les pages statiques.');
  process.exit(1);
}

const pwa = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (!pwa.includes('serviceWorker') || !pwa.includes('/arabgram/')) {
  console.error('index.html PWA incomplet (SW ou baseUrl).');
  process.exit(1);
}

const ar = fs.readFileSync(path.join(dist, 'site/ar/index.html'), 'utf8');
if (!ar.includes('dir="rtl"') || !ar.includes('lang="ar"')) {
  console.error('La page arabe du site doit avoir lang=ar et dir=rtl.');
  process.exit(1);
}

if (broken.length) {
  console.error('Liens relatifs cassés :\n- ' + broken.join('\n- '));
  process.exit(1);
}

console.log(`Pages OK : ${required.length} fichiers requis, ${htmlFiles.length} pages HTML vérifiées, 0 lien relatif cassé.`);
