// Roupas criadas pela criança no ateliê (js/atelie.js): modelo, tecido, enfeite e a
// estampa desenhada com o dedo. Aqui ficam os dados, o salvamento e a pintura.
//
// Não há arquivo de arte: cada roupa é pintada em canvas a partir da "receita" guardada
// (os traços ficam como lista de pontos, não como imagem, para ocupar pouco espaço).
//
// Medidas: usamos as do personagem (rig.js), com 0,0 entre os pés. A roupa inteira cabe
// em ESPACO, então um desenho pode atravessar blusa, manga e saia sem quebrar.
import { Texture } from 'pixi.js';

const KEY = 'mundo-candango-roupas';
export const PREFIXO = 'minha:';      // look.top = 'minha:<id>'
export const MAX_ROUPAS = 24;         // PALPITE: limite para não encher a memória do aparelho
export const MAX_PONTOS = 9000;       // números guardados por estampa (cerca de 40 KB)
export const ESPACO = { x: -62, y: -126, w: 124, h: 134 };

export const CORES = ['#e63946', '#f28c28', '#ffd23f', '#3fae6a', '#14984a', '#7bdcff', '#2f8fd6', '#1f3a8a', '#8888c2', '#8a5bd6', '#ff8fb1', '#e0409a', '#8d5a36', '#ffffff', '#b8bcc8', '#2b2340'];

// ---------------------------------------------------------------- moldes
const CORPO = 'Q86 12 86 28 L84 70 Q45 78 6 70 L4 28 Q4 12 16 8';
const BLUSA = {
  redonda: `M16 8 Q24 5 31 5 Q45 19 59 5 Q66 5 74 8 ${CORPO}Z`,
  v: `M16 8 Q24 5 30 5 L45 26 L60 5 Q66 5 74 8 ${CORPO}Z`,
  polo: `M16 8 Q45 1 74 8 ${CORPO}Z`,
};
const REGATA = 'M26 5 Q45 18 64 5 L72 7 Q80 22 84 36 L84 72 Q45 79 6 72 L6 36 Q10 22 18 7Z';
const ALCINHA = 'M24 4 L31 4 L33 18 Q45 24 57 18 L59 4 L66 4 Q86 18 84 40 L82 74 Q45 80 8 74 L6 40 Q4 18 24 4Z';
const MANGA_CURTA = 'M7 5 Q20 0 33 5 L34 30 Q20 35 6 30Z';
const MANGA_LONGA = 'M7 5 Q20 0 33 5 L32 52 Q20 56 8 52Z';
const SAIA_RODADA = 'M22 4 L98 4 L114 46 Q112 56 106 48 Q96 60 86 50 Q76 62 66 50 Q56 62 46 50 Q36 60 26 48 Q16 58 6 46Z';
const SAIA_RETA = 'M22 4 L98 4 L104 50 Q60 60 16 50Z';

export const MODELOS = {
  camiseta: { label: 'Camiseta', gola: true, manga: MANGA_CURTA },
  longa: { label: 'Manga longa', gola: true, manga: MANGA_LONGA },
  regata: { label: 'Regata', torso: REGATA },
  vestido: { label: 'Vestido de alcinha', torso: ALCINHA, saia: SAIA_RODADA },
  vestidomanga: { label: 'Vestido de manga', gola: true, manga: MANGA_CURTA, saia: SAIA_RODADA },
  vestidoreto: { label: 'Vestido reto', torso: REGATA, saia: SAIA_RETA },
};
export const GOLAS = { redonda: 'Redonda', v: 'Em V', polo: 'Polo' };
export const ENFEITES = { nada: 'Nada', botoes: 'Botões', bolso: 'Bolso', laco: 'Laço', gravata: 'Gravata' };

/** Peças de uma roupa, na ordem em que aparecem (de trás para a frente). */
function pecas(r) {
  const m = MODELOS[r.modelo];
  const lista = [];
  if (m.saia) lista.push({ id: 'saia', d: m.saia, x: -60, y: -58, w: 120, h: 64, cor: r.cor });
  lista.push({ id: 'torso', d: m.gola ? BLUSA[r.gola] : m.torso, x: -45, y: -122, w: 90, h: 84, cor: r.cor });
  if (m.manga) for (const [id, x] of [['mangaE', -59], ['mangaD', 19]]) lista.push({ id, d: m.manga, x, y: -120, w: 40, h: 80, cor: r.corManga });
  return lista;
}

// --------------------------------------------------------------- tecidos
const grade = (c, passo, f) => {
  let linha = 0;
  for (let y = ESPACO.y; y <= ESPACO.y + ESPACO.h + passo; y += passo, linha++) {
    for (let x = ESPACO.x - passo; x <= ESPACO.x + ESPACO.w + passo; x += passo) f(x + (linha % 2 ? passo / 2 : 0), y, linha);
  }
};
export const TECIDOS = {
  liso: { label: 'Liso', pinta: null },
  listras: { label: 'Listras', pinta: (c) => { for (let y = ESPACO.y; y < 10; y += 14) c.fillRect(ESPACO.x, y, ESPACO.w, 7); } },
  risca: { label: 'Listras em pé', pinta: (c) => { for (let x = -59.5; x < 62; x += 14) c.fillRect(x, ESPACO.y, 7, ESPACO.h); } },
  bolinhas: { label: 'Bolinhas', pinta: (c) => grade(c, 15, (x, y) => { c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); }) },
  xadrez: { label: 'Xadrez', pinta: (c) => {
    c.globalAlpha = 0.55;
    for (let x = -60; x < 62; x += 18) c.fillRect(x, ESPACO.y, 9, ESPACO.h);
    for (let y = ESPACO.y; y < 10; y += 18) c.fillRect(ESPACO.x, y, ESPACO.w, 9);
  } },
  florzinhas: { label: 'Florzinhas', pinta: (c) => grade(c, 20, (x, y) => {
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; c.beginPath(); c.arc(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 2.5, 0, 7); c.fill(); }
  }) },
  estrelinhas: { label: 'Estrelinhas', pinta: (c) => grade(c, 19, (x, y) => { estrela(c, x, y, 5); c.fill(); }) },
  // quartos de círculo virados de um lado para o outro, no jeito dos azulejos modernos de Brasília
  azulejo: { label: 'Azulejo', pinta: (c) => {
    const L = 16;
    for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) {
      const giro = (i * 3 + j * 5 + ((i * j) % 3)) % 4;
      const x = -64 + i * L + (giro === 1 || giro === 2 ? L : 0);
      const y = ESPACO.y + j * L + (giro >= 2 ? L : 0);
      c.beginPath(); c.moveTo(x, y); c.arc(x, y, L * 0.86, giro * Math.PI / 2, (giro + 1) * Math.PI / 2); c.fill();
    }
  } },
};

// -------------------------------------------------------------- carimbos
function estrela(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.46 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); }
  c.closePath();
}
const forma = (c, d, cor, traco) => { const p = new Path2D(d); if (cor) { c.fillStyle = cor; c.fill(p); } if (traco) { c.strokeStyle = traco[0]; c.lineWidth = traco[1]; c.stroke(p); } };
const bola = (c, x, y, r, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const ESCURO = '#2b2340';
// Cada carimbo é desenhado num quadrado de 40 (de -20 a 20). `cor` = usa a cor escolhida.
export const CARIMBOS = {
  coracao: { label: 'Coração', cor: true, pinta: (c, cor) => forma(c, 'M0 17 C-26 0 -18 -18 -8 -17 Q-2 -16 0 -9 Q2 -16 8 -17 C18 -18 26 0 0 17Z', cor) },
  estrela: { label: 'Estrela', cor: true, pinta: (c, cor) => { estrela(c, 0, 1, 19); c.fillStyle = cor; c.fill(); } },
  flor: { label: 'Flor', cor: true, pinta: (c, cor) => { for (let i = 0; i < 6; i++) bola(c, Math.cos(i * 1.0472) * 10.5, Math.sin(i * 1.0472) * 10.5, 7.5, cor); bola(c, 0, 0, 6.5, cor === '#ffd23f' ? '#8d5a36' : '#ffd23f'); } },
  raio: { label: 'Raio', cor: true, pinta: (c, cor) => forma(c, 'M5 -19 L-13 3 L-2 3 L-6 19 L13 -5 L2 -5Z', cor) },
  borboleta: { label: 'Borboleta', cor: true, pinta: (c, cor) => {
    forma(c, 'M0 -4 C-6 -20 -22 -16 -18 -4 Q-16 3 0 2 C16 3 18 0 18 -4 C22 -16 6 -20 0 -4Z M0 1 C-14 1 -16 16 -8 16 Q-2 16 0 5 Q2 16 8 16 C16 16 14 1 0 1Z', cor);
    for (const s of [-1, 1]) bola(c, s * 11, -7, 3, '#ffffff');
    forma(c, 'M0 -8 V12 M0 -8 L-5 -16 M0 -8 L5 -16', null, [ESCURO, 2.6]);
  } },
  sol: { label: 'Sol', pinta: (c) => { c.strokeStyle = '#f28c28'; c.lineWidth = 3.4; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283; c.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); c.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); } c.stroke(); bola(c, 0, 0, 10.5, '#ffd23f'); bola(c, -3.6, -2, 1.5, ESCURO); bola(c, 3.6, -2, 1.5, ESCURO); forma(c, 'M-4 3 Q0 7 4 3', null, [ESCURO, 1.7]); } },
  arcoiris: { label: 'Arco-íris', pinta: (c) => { ['#e63946', '#f28c28', '#ffd23f', '#3fae6a', '#2f8fd6'].forEach((cor, i) => { c.strokeStyle = cor; c.lineWidth = 3.2; c.beginPath(); c.arc(0, 9, 17 - i * 3, Math.PI, 0); c.stroke(); }); for (const s of [-1, 1]) for (const [x, r] of [[8, 4], [12, 5], [16, 4]]) bola(c, s * x, 11, r, '#ffffff'); } },
  futebol: { label: 'Bola', pinta: (c) => { bola(c, 0, 0, 17, ESCURO); bola(c, 0, 0, 15.5, '#ffffff'); c.fillStyle = ESCURO; const penta = (x, y, r, g) => { c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(x + Math.cos(g + i * 1.2566) * r, y + Math.sin(g + i * 1.2566) * r); c.fill(); }; penta(0, 0, 6, -1.57); for (let i = 0; i < 5; i++) { const a = -1.57 + i * 1.2566; penta(Math.cos(a) * 13, Math.sin(a) * 13, 3.6, a + 3.14); } } },
  ipe: { label: 'Ipê', pinta: (c) => { forma(c, 'M-2.5 19 L-1.5 2 L-8 -5 M-1.5 4 L2 -3 L9 -8 M2.5 19 L1.5 2', null, ['#6b4a2e', 3.6]); for (const [x, y, r] of [[-10, -6, 7], [0, -11, 9], [10, -7, 7], [-4, -2, 6], [6, -2, 6]]) bola(c, x, y, r, '#f7c815'); for (const [x, y] of [[-10, -8], [-1, -14], [8, -9], [2, -5], [-6, -2]]) bola(c, x, y, 2, '#fff0a0'); } },
  congresso: { label: 'Congresso', pinta: (c) => { const t = [ESCURO, 1.5]; forma(c, 'M-4.5 9 V-17 H-1 V9Z M1 9 V-17 H4.5 V9Z', '#ffffff', t); forma(c, 'M-1 -6 H1 V-3 H-1Z', ESCURO); forma(c, 'M-18 7 Q-12 -4 -6 7Z', '#ffffff', t); forma(c, 'M6 -1 Q12 11 18 -1Z', '#ffffff', t); forma(c, 'M-19 7 H19 V13 H-19Z', '#ffffff', t); forma(c, 'M-19 14 H19 V18 H-19Z', '#3fae6a'); } },
  catedral: { label: 'Catedral', pinta: (c) => { forma(c, 'M-15 17 Q-3 0 -4 -12 H4 Q3 0 15 17Z', '#7bdcff'); const d = 'M-16 17 Q-4 0 -5 -14 M16 17 Q4 0 5 -14 M-8 17 Q-1 2 -2 -14 M8 17 Q1 2 2 -14'; forma(c, d, null, [ESCURO, 4.4]); forma(c, d, null, ['#ffffff', 2.6]); forma(c, 'M0 -10 V-20 M-3 -17 H3', null, [ESCURO, 1.8]); } },
  capivara: { label: 'Capivara', pinta: (c) => { const m = '#a8703c'; for (const x of [-12, -6, 4, 9]) forma(c, `M${x} 8 h4.5 v9 h-4.5Z`, '#7d4f28'); forma(c, 'M-17 6 Q-19 -7 -4 -7 Q1 -8 4 -12 Q7 -16 14 -13 L19 -10 Q21 -3 17 -1 Q13 1 11 5 Q10 13 0 12 H-9 Q-16 12 -17 6Z', m, ['#5e3a22', 1.5]); bola(c, 6, -13, 2.4, '#7d4f28'); bola(c, 11, -8.5, 1.5, ESCURO); bola(c, 18, -7.5, 1.4, ESCURO); } },
};

// ---------------------------------------------------------------- estampa
// Uma lista de "ops": traço { k:'t', c, w, p:[x,y,x,y…] } (c vazio = borracha),
// carimbo { k:'s', f, c, x, y, e } e texto { k:'x', t, c, x, y, e }.
/** Pinta o pedaço do traço que vai até o ponto `i` (curva pelos pontos médios). */
function pedaco(c, op, i) {
  const p = op.p, x = p[i * 2], y = p[i * 2 + 1];
  c.globalCompositeOperation = op.c ? 'source-over' : 'destination-out';
  c.lineCap = c.lineJoin = 'round';
  c.lineWidth = op.w;
  c.strokeStyle = op.c || '#000';
  c.beginPath();
  if (i === 0) { c.moveTo(x, y); c.lineTo(x + 0.01, y); }
  else {
    const ax = p[i * 2 - 2], ay = p[i * 2 - 1];
    if (i === 1) c.moveTo(ax, ay); else c.moveTo((ax + p[i * 2 - 4]) / 2, (ay + p[i * 2 - 3]) / 2);
    c.quadraticCurveTo(ax, ay, (ax + x) / 2, (ay + y) / 2);
  }
  c.stroke();
  c.globalCompositeOperation = 'source-over';
}
/** Pinta uma op da estampa; em traços, `desde` permite pintar só a parte nova. */
export function pintaOp(c, op, desde = 0) {
  c.save();
  if (op.k === 't') for (let i = desde; i < op.p.length / 2; i++) pedaco(c, op, i);
  else {
    c.translate(op.x, op.y);
    c.scale(op.e / 40, op.e / 40);
    c.lineCap = c.lineJoin = 'round';
    if (op.k === 's') CARIMBOS[op.f]?.pinta(c, op.c);
    else {
      c.font = '900 34px system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = op.c;
      c.fillText(op.t, 0, 2);
    }
  }
  c.restore();
}

// ---------------------------------------------------------------- pintura
/** Canvas do tamanho da roupa toda, já com as medidas do personagem. */
export function tela(escala) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(ESPACO.w * escala);
  cv.height = Math.round(ESPACO.h * escala);
  const c = cv.getContext('2d');
  c.setTransform(escala, 0, 0, escala, -ESPACO.x * escala, -ESPACO.y * escala);
  return { cv, c };
}
export function telaDoTecido(r, escala) {
  const t = tela(escala);
  t.c.fillStyle = r.corTecido;
  TECIDOS[r.tecido].pinta?.(t.c);
  return t.cv;
}
export function telaDaEstampa(r, escala) {
  const t = tela(escala);
  for (const op of r.ops) pintaOp(t.c, op);
  return t;
}
const escurece = (cor, k) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(cor.slice(i, i + 2), 16) * k)).join(',')})`;

function pintaEnfeite(c, r) {
  const contorno = [escurece(r.corEnfeite, 0.5), 1.6];
  const f = (d) => forma(c, d, r.corEnfeite, contorno);
  if (r.enfeite === 'botoes') for (const y of [30, 44, 58]) { bola(c, 45, y, 4.4, contorno[0]); bola(c, 45, y, 3.2, r.corEnfeite); }
  if (r.enfeite === 'bolso') f('M53 33 H72 V47 Q62.5 55 53 47Z M53 38 H72');
  if (r.enfeite === 'laco') { f('M45 29 L32 21 Q28 29 32 37Z'); f('M45 29 L58 21 Q62 29 58 37Z'); f('M41 25 H49 V33 H41Z'); }
  if (r.enfeite === 'gravata') { f('M45 28 L52 56 L45 65 L38 56Z'); f('M40 19 H50 L48 28 H42Z'); }
}
/** Pinta uma peça; o contexto deve estar nas medidas do personagem. */
function pintaPeca(c, p, r, tecido, estampa) {
  const path = new Path2D(p.d);
  const E = ESPACO;
  c.save();
  c.translate(p.x, p.y);
  c.save();
  c.clip(path);
  c.fillStyle = p.cor;
  c.fillRect(0, 0, p.w, p.h);
  c.drawImage(tecido, E.x - p.x, E.y - p.y, E.w, E.h);
  c.drawImage(estampa, E.x - p.x, E.y - p.y, E.w, E.h);
  // sombra leve embaixo, como na arte das outras roupas
  const g = c.createLinearGradient(0, 0, 0, p.h);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,.15)');
  c.fillStyle = g;
  c.fillRect(0, 0, p.w, p.h);
  c.restore();
  c.lineJoin = c.lineCap = 'round';
  c.lineWidth = 3;
  c.strokeStyle = escurece(p.cor, 0.44);
  c.stroke(path);
  if (p.id === 'torso') {
    if (MODELOS[r.modelo].gola && r.gola === 'polo') {
      const t = [escurece(r.cor, 0.44), 2];
      forma(c, 'M41 14 H49 V36 H41Z', r.corManga, t);
      bola(c, 45, 25, 1.6, t[0]); bola(c, 45, 31, 1.6, t[0]);
      forma(c, 'M30 4 L45 13 L36 23 L25 9Z M60 4 L45 13 L54 23 L65 9Z', r.corManga, t);
    }
    pintaEnfeite(c, r);
  }
  c.restore();
}
/** Pinta a roupa montada (ateliê e miniaturas). */
export function pintaRoupa(c, r, tecido, estampa) {
  for (const p of pecas(r)) pintaPeca(c, p, r, tecido, estampa);
}
/** Miniatura em data URL. */
export function miniatura(r, escala = 1.2) {
  const t = tela(escala);
  pintaRoupa(t.c, r, telaDoTecido(r, escala), telaDaEstampa(r, escala).cv);
  return t.cv.toDataURL('image/png');
}

// ------------------------------------------------------------- guarda-roupa
export const novaRoupa = () => ({ id: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), v: 0, modelo: 'camiseta', gola: 'redonda', cor: '#ffffff', corManga: '#ffffff', tecido: 'liso', corTecido: '#ffd23f', enfeite: 'nada', corEnfeite: '#e63946', ops: [] });

const corOk = (c, d) => (/^#[0-9a-f]{6}$/i.test(c) ? c : d);
// Conserta o que vier estranho do aparelho (versão antiga, dado cortado).
function confere(r) {
  if (!r || typeof r.id !== 'string') return null;
  const d = novaRoupa();
  return {
    ...d, id: r.id.replace(/[^a-z0-9]/gi, ''), v: Number(r.v) || 0,
    modelo: MODELOS[r.modelo] ? r.modelo : d.modelo, gola: GOLAS[r.gola] ? r.gola : d.gola,
    tecido: TECIDOS[r.tecido] ? r.tecido : d.tecido, enfeite: ENFEITES[r.enfeite] ? r.enfeite : d.enfeite,
    cor: corOk(r.cor, d.cor), corManga: corOk(r.corManga, d.corManga), corTecido: corOk(r.corTecido, d.corTecido), corEnfeite: corOk(r.corEnfeite, d.corEnfeite),
    ops: Array.isArray(r.ops) ? r.ops.filter((o) => o && (o.k !== 't' || Array.isArray(o.p))) : [],
  };
}
let guardadas = null;
export function roupas() {
  if (!guardadas) {
    try { guardadas = (JSON.parse(localStorage.getItem(KEY)) || []).map(confere).filter(Boolean); } catch { guardadas = []; }
  }
  return guardadas;
}
const grava = (lista) => { try { localStorage.setItem(KEY, JSON.stringify(lista)); return true; } catch { return false; } };
/** Guarda (ou atualiza) uma roupa. Devolve false se o aparelho não tiver espaço. */
export function guardaRoupa(r) {
  r.v++;
  const copia = structuredClone(r);
  const i = roupas().findIndex((x) => x.id === r.id);
  if (i < 0) guardadas.unshift(copia); else guardadas[i] = copia;
  return grava(guardadas);
}
export function apagaRoupa(id) {
  guardadas = roupas().filter((r) => r.id !== id);
  texturas.delete(id);
  return grava(guardadas);
}

// ------------------------------------------------------- roupa no personagem
const ESCALA = 3;
const texturas = new Map(); // id → { v, pecas: { torso, saia, mangaE, mangaD } }
function texturasDe(r) {
  const t = texturas.get(r.id);
  if (t?.v === r.v) return t.pecas;
  const tecido = telaDoTecido(r, ESCALA);
  const estampa = telaDaEstampa(r, ESCALA).cv;
  const out = {};
  for (const p of pecas(r)) {
    const cv = document.createElement('canvas');
    cv.width = p.w * ESCALA;
    cv.height = p.h * ESCALA;
    const c = cv.getContext('2d');
    c.setTransform(ESCALA, 0, 0, ESCALA, -p.x * ESCALA, -p.y * ESCALA);
    pintaPeca(c, p, r, tecido, estampa);
    out[p.id] = Texture.from(cv);
  }
  texturas.set(r.id, { v: r.v, pecas: out });
  return out;
}
export const ehMinha = (top) => typeof top === 'string' && top.startsWith(PREFIXO);
/** Peça no formato de TOPS (rig.js) para uma roupa do ateliê; null se ela não existe mais. */
export function topMinha(top) {
  const r = ehMinha(top) && roupas().find((x) => x.id === top.slice(PREFIXO.length));
  if (!r) return null;
  return { torso: 'torso_skin', skinTorso: true, fixed: true, skirt: !!MODELOS[r.modelo].saia, get minha() { return texturasDe(r); } };
}
