// Transforma cada SVG da arte (jogo/assets/*.svg) numa imagem WebP já desenhada,
// em jogo/assets/r/. Por quê: desenhar um SVG custa caro no processador do tablet
// (cada cena tem ~150 desenhos e isso levava quase 10 s); uma WebP pronta é só
// descompactada, e o navegador faz isso em segundo plano. O jogo usa a WebP quando
// ela existe e cai de volta no SVG quando não existe (arte nova ainda sem WebP).
//
// Rode de novo sempre que mudar ou acrescentar arte (depois de gen-poc-assets.mjs
// e antes de gen-sw.mjs):   node tools/gen-raster.mjs
// Só refaz o que mudou (compara um resumo do SVG). Precisa do Playwright com o
// Chromium (npx playwright install chromium, se ainda não tiver).
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const ROOT = new URL('../jogo/assets/', import.meta.url).pathname;
const OUT = `${ROOT}r/`;
const MAX_RES = 2;      // nitidez máxima (o jogo desenha a tela em no máximo 2x)
const MAX_SIDE = 4094;  // placa de vídeo de tablet aceita até 4096 px
const QUALITY = 0.92;

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('playwright')); }

const manifest = JSON.parse(readFileSync(`${ROOT}manifest.json`, 'utf8'));
mkdirSync(OUT, { recursive: true });
const indexPath = `${OUT}index.json`;
const old = existsSync(indexPath) ? JSON.parse(readFileSync(indexPath, 'utf8')) : {};
const index = {};

const browser = await chromium.launch();
const page = await browser.newPage();
let made = 0;
for (const [name, m] of Object.entries(manifest)) {
  const svg = readFileSync(`${ROOT}${name}.svg`);
  const hash = createHash('sha1').update(svg).digest('hex').slice(0, 12);
  const res = Math.min(m.res || 2, MAX_RES, MAX_SIDE / Math.max(m.w, m.h));
  const file = `${OUT}${name}.webp`;
  if (old[name]?.h === hash && old[name]?.res === res && existsSync(file)) { index[name] = old[name]; continue; }
  const url = await page.evaluate(async ([src, w, h, q]) => {
    const im = new Image();
    im.src = src;
    await im.decode();
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(im, 0, 0, w, h);
    return c.toDataURL('image/webp', q);
  }, [`data:image/svg+xml;base64,${svg.toString('base64')}`, Math.round(m.w * res), Math.round(m.h * res), QUALITY]);
  writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  index[name] = { h: hash, res };
  made++;
}
await browser.close();

// tira as WebP de arte que não existe mais
for (const f of readdirSync(OUT)) {
  if (f.endsWith('.webp') && !index[f.slice(0, -5)]) rmSync(`${OUT}${f}`);
}
writeFileSync(indexPath, `${JSON.stringify(index)}\n`);
console.log(`WebP: ${made} refeitas, ${Object.keys(index).length} no total.`);
