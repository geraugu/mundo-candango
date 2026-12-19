// Carrega a arte listada em assets/manifest.json e cria sprites no tamanho "lógico"
// de cada arquivo (independente da resolução usada para rasterizar o SVG).
import { Assets, Sprite } from 'pixi.js';

let manifest = {};
let prontas = {}; // arte já desenhada em WebP (tools/gen-raster.mjs): nome → { res }
const textures = {};
// WebP com transparência: todo Android/Chrome atual tem; se não tiver, fica no SVG.
const WEBP = (() => { try { return document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp'); } catch { return false; } })();

// `maxSize`: maior imagem que a placa de vídeo aceita. Tablets costumam aceitar só 4096 px;
// acima disso a imagem fica PRETA. Os fundos largos (3400 de largura) são rasterizados
// numa resolução menor para caber.
// Prefixos de arte que pertencem a uma cena só (tv_ = Torre, pa_ = Pastelaria...).
const SCENE_ART = ['ap', 'pq', 'pa', 'es', 'tv', 'as', 'lg', 'am', 'ct', 'ar', 'pl', 'pc', 'ae', 'ai', 'au', 'af', 'el', 'ax', 'ag', 'td'];
// `art`: prefixos que a cena atual usa; a arte das outras cenas não é carregada
// (abre bem mais rápido em tablet antigo). `maxRes`: limite de nitidez.
// `only` (opcional): função que diz exatamente quais artes carregar (os minijogos
// não precisam de tudo); também pode ser passada no lugar das opções.
export async function loadAll(base, onProgress, maxSize = 4096, opts = {}) {
  if (typeof opts === 'function') opts = { only: opts };
  const { art = [], maxRes = 3, only = null } = opts;
  const [man, idx] = await Promise.all([
    fetch(`${base}manifest.json`).then((r) => r.json()),
    WEBP && !/[?&]svg\b/.test(location.search) ? fetch(`${base}r/index.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})) : {},
  ]);
  manifest = man;
  prontas = idx;
  const queue = Object.keys(manifest).filter((k) => {
    if (only) return only(k);
    const pre = k.split('_')[0];
    return !SCENE_ART.includes(pre) || art.includes(pre);
  });
  const total = queue.length;
  let done = 0;
  // Poucos downloads simultâneos e novas tentativas: servidores simples (e redes ruins) agradecem.
  // Prefere a WebP pronta: desenhar SVG é o que mais pesa no tablet; a WebP só é
  // descompactada (e fora da tela principal). Se a WebP falhar, usa o SVG.
  const loadOne = async (name) => {
    const m = manifest[name];
    const r = prontas[name];
    let webp = !!r && Math.max(m.w, m.h) * r.res <= maxSize;
    for (let attempt = 1; ; attempt++) {
      try {
        if (webp) return await Assets.load({ src: `${base}r/${name}.webp`, data: { resolution: r.res } });
        return await Assets.load({ src: `${base}${name}.svg`, data: { resolution: Math.min(m.res || 2, maxRes, (maxSize - 2) / Math.max(m.w, m.h)) } });
      } catch (err) {
        if (webp) { webp = false; continue; }
        if (attempt >= 4) throw err;
        await new Promise((res) => setTimeout(res, 250 * attempt));
      }
    }
  };
  const worker = async () => {
    while (queue.length) {
      const name = queue.shift();
      textures[name] = await loadOne(name);
      onProgress?.(++done / total);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}

export const size = (name) => manifest[name];

/** Sprite com âncora em fração (0..1). */
export function sprite(name, ax = 0, ay = 0) {
  const m = manifest[name];
  if (!m) throw new Error(`Arte não encontrada: ${name}`);
  if (!textures[name]) throw new Error(`Arte de outra cena (falta o prefixo em "art" da cena): ${name}`);
  const s = new Sprite(textures[name]);
  s.anchor.set(ax, ay);
  s.width = m.w;
  s.height = m.h;
  return s;
}

/** Sprite com âncora em pixels do arquivo (ponto de pivô). */
export function spriteAt(name, px, py) {
  const m = manifest[name];
  return sprite(name, px / m.w, py / m.h);
}
