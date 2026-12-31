// Carrega a arte listada em assets/manifest.json e cria sprites no tamanho "lógico"
// de cada arquivo (independente da resolução usada para rasterizar o SVG).
import { Assets, Sprite } from 'pixi.js';
import { EPOCA } from './epoca.js';

let manifest = {};
const textures = {};

// `maxSize`: maior imagem que a placa de vídeo aceita. Tablets costumam aceitar só 4096 px;
// acima disso a imagem fica PRETA. Os fundos largos (3400 de largura) são rasterizados
// numa resolução menor para caber.
// Prefixos de arte que pertencem a uma cena só (tv_ = Torre, pa_ = Pastelaria...).
const SCENE_ART = ['ap', 'pq', 'pa', 'es', 'tv', 'as', 'lg', 'am', 'ct', 'ar', 'pl', 'pc', 'ae', 'ai', 'au', 'af', 'el', 'ax', 'ag', 'td', 'eo', 'lb', 'ho', 'hp', 'co', 'cv', 'cc', 'cp', 'vl', 'nv', 'sj', 'ed'];
// Enfeites de época: só carregam na data (os do Natal ficam guardados para o ano que vem).
const EPOCA_ART = { nt: 'natal', an: 'anonovo' };
// `art`: prefixos (ou nomes completos, como 'eo_maca') que a cena atual usa; a arte das outras cenas não é carregada
// (abre bem mais rápido em tablet antigo). `maxRes`: limite de nitidez.
// `only` (opcional): função que diz exatamente quais artes carregar (os minijogos
// não precisam de tudo); também pode ser passada no lugar das opções.
export async function loadAll(base, onProgress, maxSize = 4096, opts = {}) {
  if (typeof opts === 'function') opts = { only: opts };
  const { art = [], maxRes = 3, only = null } = opts;
  manifest = await (await fetch(`${base}manifest.json`)).json();
  const queue = Object.keys(manifest).filter((k) => {
    if (only) return only(k);
    const pre = k.split('_')[0];
    if (EPOCA_ART[pre]) return EPOCA_ART[pre] === EPOCA;
    return !SCENE_ART.includes(pre) || art.includes(pre) || art.includes(k);
  });
  const total = queue.length;
  let done = 0;
  // Poucos downloads simultâneos e novas tentativas: servidores simples (e redes ruins) agradecem.
  const loadOne = async (name) => {
    for (let attempt = 1; ; attempt++) {
      try {
        return await Assets.load({ src: `${base}${name}.svg`, data: { resolution: Math.min(manifest[name].res || 2, maxRes, (maxSize - 2) / Math.max(manifest[name].w, manifest[name].h)) } });
      } catch (err) {
        if (attempt >= 4) throw err;
        await new Promise((r) => setTimeout(r, 250 * attempt));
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
