// Gera o sw.js (service worker) com a lista de arquivos do jogo, para ele
// funcionar sem internet depois de instalado na tela de início.
// Rode de novo sempre que acrescentar arquivos: node tools/gen-sw.mjs
import { readdirSync, statSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const files = ['index.html', 'manifest.webmanifest', ...walk(join(ROOT, 'icons')), ...walk(join(ROOT, 'jogo'))]
  .map((p) => (p.startsWith('/') ? relative(ROOT, p) : p))
  .filter((p) => !/\.DS_Store$/.test(p))
  .map((p) => (p.endsWith('/index.html') ? p.replace(/index\.html$/, '') : p));
files.push('./');
// Avisa se alguma arte mudou e a WebP pronta (tools/gen-raster.mjs) ficou velha:
// o jogo usaria o desenho antigo.
const rIdx = join(ROOT, 'jogo/assets/r/index.json');
const prontas = existsSync(rIdx) ? JSON.parse(readFileSync(rIdx, 'utf8')) : {};
const man = JSON.parse(readFileSync(join(ROOT, 'jogo/assets/manifest.json'), 'utf8'));
const velhas = Object.keys(man).filter((n) => !prontas[n] || prontas[n].h !== createHash('sha1').update(readFileSync(join(ROOT, `jogo/assets/${n}.svg`))).digest('hex').slice(0, 12));
if (velhas.length) console.warn(`Atenção: ${velhas.length} arte(s) sem WebP atualizada (${velhas.slice(0, 5).join(', ')}…). Rode antes: node tools/gen-raster.mjs`);
const version = new Date().toISOString().replace(/\D/g, '').slice(0, 12);

writeFileSync(join(ROOT, 'sw.js'), `// Gerado por tools/gen-sw.mjs — não edite à mão.
// Estratégia: abre sempre da cópia guardada no aparelho (rápido, mesmo em tablet
// antigo ou internet ruim). Cada publicação gera um sw.js novo (CACHE muda); o
// navegador percebe, baixa tudo de novo em segundo plano e a versão nova vale
// na próxima vez que o jogo for aberto.
const CACHE = 'mundo-candango-${version}';
const FILES = ${JSON.stringify([...new Set(files)], null, 0)};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(e.request, { ignoreSearch: e.request.mode === 'navigate' || /\\.(svg|png|webp|js|mjs|css|json)$/.test(new URL(e.request.url).pathname) });
    if (hit) return hit;
    try {
      const r = await fetch(e.request);
      if (r && (r.ok || r.type === 'opaque')) cache.put(e.request, r.clone());
      return r;
    } catch {
      return Response.error();
    }
  })());
});
`);
console.log(`sw.js: ${files.length} arquivos, versão ${version}`);
