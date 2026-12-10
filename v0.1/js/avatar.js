// Personagens desenhados em SVG a partir de um "look" (combinação de partes).
// Sistema de coordenadas: 100 x 170, pés em y ≈ 166.

export const SKINS = ['#ffe3cc', '#f6c9a3', '#e3a679', '#c4855a', '#94603d', '#634029'];
export const HAIR_COLORS = ['#231c1c', '#4e2e17', '#8b5a2b', '#e3b957', '#c94a28', '#c9ccd3', '#3f7fe0', '#ee6aa7'];

export const AGES = [
  { id: 'bebe', label: 'Bebê', scale: 0.58 },
  { id: 'crianca', label: 'Criança', scale: 0.76 },
  { id: 'jovem', label: 'Jovem', scale: 0.9 },
  { id: 'adulto', label: 'Adulto', scale: 1 },
];
export const ageScale = (id) => (AGES.find((a) => a.id === id) || AGES[1]).scale;

export const HAIR_STYLES = [
  { id: 'curto', label: 'Curto' },
  { id: 'cachos', label: 'Cachinhos' },
  { id: 'blackpower', label: 'Black power' },
  { id: 'longo', label: 'Longo' },
  { id: 'rabo', label: 'Rabo de cavalo' },
  { id: 'chiquinhas', label: 'Maria-chiquinha' },
  { id: 'coque', label: 'Coque' },
  { id: 'moicano', label: 'Moicano' },
  { id: 'careca', label: 'Careca' },
];

export const EYES = [
  { id: 'bolinha', label: 'Bolinha' },
  { id: 'brilho', label: 'Brilhantes' },
  { id: 'cilios', label: 'Cílios' },
  { id: 'feliz', label: 'Felizes' },
  { id: 'sono', label: 'Sonolentos' },
];

export const MOUTHS = [
  { id: 'sorriso', label: 'Sorriso' },
  { id: 'aberto', label: 'Risada' },
  { id: 'lingua', label: 'Língua' },
  { id: 'o', label: 'Uau!' },
];

const stars = () =>
  [[36, 86], [60, 94], [44, 106], [64, 112], [40, 140], [58, 132]]
    .map(([x, y]) => `<path d="M${x} ${y - 3} l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="#ffd23f"/>`)
    .join('');

const chita = () =>
  [[36, 86, '#ffd23f'], [58, 84, '#fff'], [46, 98, '#2f7de1'], [64, 102, '#ffd23f'], [32, 120, '#fff'], [50, 116, '#ffd23f'], [66, 128, '#2f7de1'], [40, 134, '#ffd23f'], [58, 138, '#fff']]
    .map(([x, y, c]) => `<g transform="translate(${x} ${y})" fill="${c}"><circle cx="0" cy="-2.6" r="2.2"/><circle cx="2.5" cy="0" r="2.2"/><circle cx="0" cy="2.6" r="2.2"/><circle cx="-2.5" cy="0" r="2.2"/><circle r="1.5" fill="#14984a"/></g>`)
    .join('');

export const OUTFITS = [
  { id: 'brasil', label: 'Camisa do Brasil', top: '#ffd400', sleeve: 16, bottom: '#1f56c4', kind: 'shorts', shoes: '#ffffff',
    detail: '<path d="M43 77 L50 87 L57 77" stroke="#14984a" stroke-width="3.5" fill="none" stroke-linejoin="round"/><circle cx="61" cy="92" r="3.2" fill="#1f56c4"/>' },
  { id: 'escola', label: 'Uniforme da escola', top: '#ffffff', sleeve: 16, bottom: '#27356f', kind: 'shorts', shoes: '#2b2b38',
    detail: '<path d="M44 77 Q50 83 56 77" stroke="#27356f" stroke-width="3" fill="none"/><rect x="56" y="88" width="8" height="7" rx="2" fill="#2f7de1"/>' },
  { id: 'chita', label: 'Vestido de chita', top: '#e63946', sleeve: 10, kind: 'dress', shoes: '#ffd23f', detail: chita },
  { id: 'vestido', label: 'Vestido de festa', top: '#ff8fc4', sleeve: 8, kind: 'dress', shoes: '#ffffff',
    detail: '<rect x="30" y="102" width="40" height="5" fill="#fff" opacity=".9"/><circle cx="50" cy="104.5" r="4" fill="#fff"/>' },
  { id: 'jardineira', label: 'Jardineira', top: '#fbf6ea', sleeve: 16, bottom: '#3c6fd1', kind: 'pants', shoes: '#8a4b2a',
    detail: '<rect x="30" y="84" width="40" height="3" fill="#ff7a59"/><rect x="30" y="91" width="40" height="3" fill="#ff7a59"/><rect x="36" y="96" width="28" height="26" rx="3" fill="#3c6fd1"/><path d="M38 97 L35 78 M62 97 L65 78" stroke="#3c6fd1" stroke-width="4"/><rect x="44" y="102" width="12" height="9" rx="2" fill="#2e5bb5"/>' },
  { id: 'candango', label: 'Macacão de obra', top: '#f28c28', sleeve: 34, bottom: '#f28c28', kind: 'pants', shoes: '#5a3b22',
    detail: '<rect x="29" y="102" width="42" height="5" fill="#f2f2f2"/><rect x="20" y="104" width="12" height="4" fill="#f2f2f2"/><rect x="68" y="104" width="12" height="4" fill="#f2f2f2"/><rect x="37" y="138" width="12" height="4" fill="#f2f2f2"/><rect x="51" y="138" width="12" height="4" fill="#f2f2f2"/>' },
  { id: 'terno', label: 'Terno', top: '#2e3a55', sleeve: 34, bottom: '#2e3a55', kind: 'pants', shoes: '#1b1b22',
    detail: '<path d="M42 76 L50 98 L58 76Z" fill="#fff"/><path d="M50 80 L47 84 L50 98 L53 84Z" fill="#d62839"/>' },
  { id: 'pijama', label: 'Pijama', top: '#a7d8f7', sleeve: 34, bottom: '#a7d8f7', kind: 'pants', shoes: '#ff8fc4', detail: stars },
  { id: 'esporte', label: 'Agasalho', top: '#14984a', sleeve: 34, bottom: '#14984a', kind: 'pants', shoes: '#ffffff',
    detail: '<rect x="48.5" y="78" width="3" height="44" fill="#ffd400"/><rect x="21" y="82" width="2.5" height="30" fill="#fff"/><rect x="76.5" y="82" width="2.5" height="30" fill="#fff"/><rect x="40" y="122" width="2.5" height="32" fill="#fff"/><rect x="57.5" y="122" width="2.5" height="32" fill="#fff"/>' },
  { id: 'praia', label: 'Regata e bermuda', top: '#2ec4b6', sleeve: 0, bottom: '#ff9f1c', kind: 'shorts', shoes: '#ffd23f',
    detail: '<path d="M30 100 Q40 96 50 100 T70 100" stroke="#fff" stroke-width="3" fill="none"/>' },
];
const OUTFIT_MAP = Object.fromEntries(OUTFITS.map((o) => [o.id, o]));

export const ACCESSORIES = [
  { id: 'nenhum', label: 'Nenhum' },
  { id: 'bone', label: 'Boné' },
  { id: 'oculos', label: 'Óculos' },
  { id: 'escuros', label: 'Óculos escuros' },
  { id: 'chapeu', label: 'Chapéu de palha' },
  { id: 'laco', label: 'Laço' },
  { id: 'flor', label: 'Flor de ipê' },
  { id: 'capacete', label: 'Capacete' },
  { id: 'fone', label: 'Fone' },
  { id: 'coroa', label: 'Coroa' },
];

export const DEFAULT_LOOK = {
  age: 'crianca', skin: SKINS[2], hairStyle: 'curto', hairColor: HAIR_COLORS[0],
  eyes: 'bolinha', mouth: 'sorriso', outfit: 'brasil', accessory: 'nenhum',
};

const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function randomLook() {
  return {
    age: pick(['crianca', 'crianca', 'jovem', 'adulto', 'bebe']),
    skin: pick(SKINS),
    hairStyle: pick(HAIR_STYLES).id,
    hairColor: pick(Math.random() < 0.8 ? HAIR_COLORS.slice(0, 6) : HAIR_COLORS),
    eyes: pick(EYES).id,
    mouth: pick(MOUTHS).id,
    outfit: pick(OUTFITS).id,
    accessory: Math.random() < 0.4 ? 'nenhum' : pick(ACCESSORIES).id,
  };
}

export const NAMES = ['Lia', 'Theo', 'Nina', 'Davi', 'Maya', 'Caio', 'Bia', 'Juca', 'Duda', 'Léo', 'Iara', 'Raí', 'Cecília', 'Tom', 'Malu', 'Benício', 'Zoe', 'Pedro', 'Ana', 'Gael'];

// ---------- partes ----------

function hairBack(style, c) {
  switch (style) {
    case 'blackpower': return `<circle cx="50" cy="38" r="35" fill="${c}"/>`;
    case 'longo': return `<path d="M22 44 Q20 96 30 104 L70 104 Q80 96 78 44 Q78 16 50 16 Q22 16 22 44Z" fill="${c}"/>`;
    case 'rabo': return `<path d="M68 28 Q98 38 90 80 Q86 94 79 86 Q88 56 64 40Z" fill="${c}"/>`;
    case 'chiquinhas': return `<circle cx="18" cy="38" r="11" fill="${c}"/><circle cx="82" cy="38" r="11" fill="${c}"/>`;
    case 'coque': return `<circle cx="50" cy="15" r="12" fill="${c}"/>`;
    case 'cachos': {
      let s = '';
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        s += `<circle cx="${(50 + Math.cos(a) * 26).toFixed(1)}" cy="${(42 + Math.sin(a) * 24).toFixed(1)}" r="9" fill="${c}"/>`;
      }
      return s;
    }
    default: return '';
  }
}

function hairFront(style, c) {
  const pulled = `<path d="M23 44 Q23 17 50 17 Q77 17 77 44 Q70 27 50 26 Q30 27 23 44Z" fill="${c}"/>`;
  switch (style) {
    case 'curto': return `<path d="M23 46 Q21 17 50 16 Q79 17 77 46 Q74 30 62 27 Q52 33 40 28 Q28 31 23 46Z" fill="${c}"/>`;
    case 'blackpower': return `<path d="M24 44 Q22 18 50 16 Q78 18 76 44 Q70 30 50 29 Q30 30 24 44Z" fill="${c}"/>`;
    case 'longo': return `<path d="M23 50 Q20 16 50 16 Q80 16 77 50 Q72 34 62 30 Q50 36 34 31 Q26 38 23 50Z" fill="${c}"/>`;
    case 'rabo': case 'coque': return pulled;
    case 'chiquinhas': return pulled + '<circle cx="25" cy="34" r="3.6" fill="#ff4f8b"/><circle cx="75" cy="34" r="3.6" fill="#ff4f8b"/>';
    case 'cachos': return `<path d="M24 42 Q24 19 50 19 Q76 19 76 42 Q68 30 50 30 Q32 30 24 42Z" fill="${c}"/><circle cx="36" cy="27" r="8" fill="${c}"/><circle cx="50" cy="24" r="8.5" fill="${c}"/><circle cx="64" cy="27" r="8" fill="${c}"/>`;
    case 'moicano': return `<path d="M25 40 Q27 20 50 19 Q73 20 75 40 Q66 26 50 25 Q34 26 25 40Z" fill="${c}" opacity=".35"/><path d="M42 24 Q44 2 50 0 Q56 2 58 24 Q50 20 42 24Z" fill="${c}"/>`;
    case 'careca': return '<ellipse cx="41" cy="27" rx="7" ry="3.5" fill="#fff" opacity=".35"/>';
    default: return '';
  }
}

function eyesSVG(id) {
  const ink = '#2b2233';
  const pair = (fn) => fn(40) + fn(60);
  switch (id) {
    case 'brilho': return pair((x) => `<ellipse cx="${x}" cy="48" rx="4.6" ry="5.6" fill="${ink}"/><circle cx="${x + 1.6}" cy="46" r="1.8" fill="#fff"/><circle cx="${x - 1.4}" cy="50.5" r=".9" fill="#fff"/>`);
    case 'cilios': return pair((x) => `<circle cx="${x}" cy="48.5" r="3.6" fill="${ink}"/><circle cx="${x + 1.2}" cy="47.3" r="1.2" fill="#fff"/><path d="M${x - 4} 45 l-2.4 -2.2 M${x} 44 l0 -3 M${x + 4} 45 l2.4 -2.2" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>`);
    case 'feliz': return pair((x) => `<path d="M${x - 4.5} 50 Q${x} 43.5 ${x + 4.5} 50" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`);
    case 'sono': return pair((x) => `<path d="M${x - 4.5} 48 Q${x} 52 ${x + 4.5} 48" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
    default: return pair((x) => `<circle cx="${x}" cy="48.5" r="3.8" fill="${ink}"/><circle cx="${x + 1.3}" cy="47.2" r="1.3" fill="#fff"/>`);
  }
}

function mouthSVG(id) {
  const c = '#7a2b2b';
  switch (id) {
    case 'aberto': return `<path d="M42 59 Q50 71 58 59Z" fill="${c}"/><path d="M45.5 64.5 Q50 61.5 54.5 64.5 Q50 68 45.5 64.5Z" fill="#ff8a9a"/>`;
    case 'lingua': return `<path d="M43 60 Q50 66 57 60" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M48 63 Q48 69 51.5 68.5 Q54 68 53 62.5Z" fill="#ff7a8c"/>`;
    case 'o': return `<ellipse cx="50" cy="62" rx="3.2" ry="3.8" fill="${c}"/>`;
    default: return `<path d="M43 60 Q50 66.5 57 60" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }
}

function accessorySVG(id) {
  switch (id) {
    case 'bone': return '<path d="M23 36 Q23 13 50 13 Q77 13 77 36Z" fill="#e63946"/><path d="M21 36 Q50 30 79 36 L83 40 Q50 34 17 40Z" fill="#b8202d"/><circle cx="50" cy="14" r="2.5" fill="#b8202d"/>';
    case 'oculos': return '<g fill="rgba(255,255,255,.25)" stroke="#2b2233" stroke-width="2.2"><circle cx="40" cy="48" r="7.5"/><circle cx="60" cy="48" r="7.5"/></g><path d="M47.5 47 Q50 45 52.5 47" stroke="#2b2233" stroke-width="2.2" fill="none"/>';
    case 'escuros': return '<g fill="#22222e" stroke="#22222e" stroke-width="2"><rect x="31" y="42" width="17" height="11" rx="5"/><rect x="52" y="42" width="17" height="11" rx="5"/></g><path d="M48 46 L52 46" stroke="#22222e" stroke-width="2.4"/><path d="M34 45 l5 0" stroke="#fff" stroke-width="1.5" opacity=".6"/><path d="M55 45 l5 0" stroke="#fff" stroke-width="1.5" opacity=".6"/>';
    case 'chapeu': return '<ellipse cx="50" cy="28" rx="40" ry="8" fill="#e6c068"/><path d="M30 28 Q30 6 50 6 Q70 6 70 28Z" fill="#efcf7d"/><rect x="30" y="21" width="40" height="6" fill="#d62839"/>';
    case 'laco': return '<g transform="translate(71 22) rotate(20)"><path d="M0 0 L-12 -8 L-12 8Z M0 0 L12 -8 L12 8Z" fill="#ff4f8b"/><circle r="3.5" fill="#e0306f"/></g>';
    case 'flor': return '<g transform="translate(72 25)" fill="#f7c815"><circle cx="0" cy="-5" r="4.2"/><circle cx="4.8" cy="-1.5" r="4.2"/><circle cx="3" cy="4" r="4.2"/><circle cx="-3" cy="4" r="4.2"/><circle cx="-4.8" cy="-1.5" r="4.2"/><circle r="2.6" fill="#c46a12"/></g>';
    case 'capacete': return '<path d="M21 36 Q21 9 50 9 Q79 9 79 36Z" fill="#ffcf1a"/><rect x="16" y="33" width="68" height="6" rx="3" fill="#f2b705"/><rect x="47" y="10" width="6" height="24" fill="#f2b705"/>';
    case 'fone': return '<path d="M22 44 Q22 12 50 12 Q78 12 78 44" stroke="#2b2233" stroke-width="4" fill="none"/><rect x="15" y="40" width="11" height="18" rx="4" fill="#ff7a59"/><rect x="74" y="40" width="11" height="18" rx="4" fill="#ff7a59"/>';
    case 'coroa': return '<path d="M32 24 L32 8 L41 16 L50 4 L59 16 L68 8 L68 24Z" fill="#ffd23f" stroke="#e0a800" stroke-width="1.5"/><circle cx="50" cy="16" r="2.5" fill="#e63946"/>';
    default: return '';
  }
}

function legsSVG(o, skin) {
  let s = `<rect x="38" y="116" width="10" height="42" rx="4" fill="${skin}"/><rect x="52" y="116" width="10" height="42" rx="4" fill="${skin}"/>`;
  if (o.kind === 'pants') s += `<rect x="37" y="114" width="12" height="44" rx="4" fill="${o.bottom}"/><rect x="51" y="114" width="12" height="44" rx="4" fill="${o.bottom}"/>`;
  if (o.kind === 'shorts') s += `<path d="M31 112 L69 112 L68 136 L52 136 L50 124 L48 136 L32 136Z" fill="${o.bottom}"/>`;
  s += `<g stroke="rgba(0,0,0,.18)" stroke-width="1.2"><ellipse cx="42" cy="160" rx="9" ry="5.5" fill="${o.shoes}"/><ellipse cx="58" cy="160" rx="9" ry="5.5" fill="${o.shoes}"/></g>`;
  return s;
}

function torsoSVG(o, skin) {
  const arms = [20, 69].map((x) =>
    `<rect x="${x + 1}" y="80" width="10" height="38" rx="5" fill="${skin}"/>` +
    (o.sleeve ? `<rect x="${x}" y="78" width="12" height="${o.sleeve}" rx="5" fill="${o.top}"/>` : '') +
    `<circle cx="${x + 6}" cy="119" r="5.5" fill="${skin}"/>`).join('');
  let t = `<rect x="29" y="76" width="42" height="${o.kind === 'dress' ? 34 : 46}" rx="11" fill="${o.top}"/>`;
  if (o.kind === 'dress') t += `<path d="M31 102 L69 102 L79 142 Q50 150 21 142Z" fill="${o.top}"/>`;
  const d = typeof o.detail === 'function' ? o.detail() : (o.detail || '');
  return arms + t + d;
}

/**
 * Gera o SVG de um personagem.
 * opts.head  -> recorta só a cabeça (para miniaturas)
 * opts.happy -> expressão feliz temporária
 * opts.attrs -> atributos extras no <svg> (x, y, width, height...)
 */
export function avatarSVG(look, opts = {}) {
  const L = { ...DEFAULT_LOOK, ...look };
  const o = OUTFIT_MAP[L.outfit] || OUTFITS[0];
  const skin = L.skin;
  const eyes = opts.happy ? 'feliz' : L.eyes;
  const mouth = opts.happy ? 'aberto' : L.mouth;
  const vb = opts.head ? '12 0 76 78' : '0 0 100 170';
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${opts.attrs || ''} aria-hidden="true">` +
    hairBack(L.hairStyle, L.hairColor) +
    legsSVG(o, skin) +
    torsoSVG(o, skin) +
    `<rect x="44" y="64" width="12" height="16" fill="${skin}"/>` +
    `<circle cx="24" cy="50" r="5.5" fill="${skin}"/><circle cx="76" cy="50" r="5.5" fill="${skin}"/>` +
    `<circle cx="50" cy="46" r="27" fill="${skin}"/>` +
    '<ellipse cx="33.5" cy="57" rx="4.2" ry="2.6" fill="#ff7f8a" opacity=".45"/><ellipse cx="66.5" cy="57" rx="4.2" ry="2.6" fill="#ff7f8a" opacity=".45"/>' +
    '<path d="M48.3 54 Q50 56.2 51.7 54" stroke="rgba(0,0,0,.2)" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
    eyesSVG(eyes) + mouthSVG(mouth) +
    hairFront(L.hairStyle, L.hairColor) +
    accessorySVG(L.accessory) +
    '</svg>';
}
