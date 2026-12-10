// Carrega a arte listada em assets/manifest.json e cria sprites no tamanho "lógico"
// de cada arquivo (independente da resolução usada para rasterizar o SVG).
import { Assets, Sprite } from 'pixi.js';

let manifest = {};
const textures = {};

export async function loadAll(base, onProgress) {
  manifest = await (await fetch(`${base}manifest.json`)).json();
  const queue = Object.keys(manifest);
  const total = queue.length;
  let done = 0;
  // Poucos downloads simultâneos e novas tentativas: servidores simples (e redes ruins) agradecem.
  const loadOne = async (name) => {
    for (let attempt = 1; ; attempt++) {
      try {
        return await Assets.load({ src: `${base}${name}.svg`, data: { resolution: manifest[name].res || 2 } });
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
