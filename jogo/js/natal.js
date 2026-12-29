// Natal no Mundo Candango: árvores enfeitadas, pisca-piscas, presentes que abrem (sai um
// biscoito de gengibre), quebra-nozes que fazem "nhac!" e guirlandas nas portas.
// Sem neve: em Brasília não neva! Vale de 1º de dezembro até o Dia de Reis (6 de janeiro).
// Para testar fora da época: ?natal=1 (ou ?natal=0 para desligar).
import { Container, Graphics, Rectangle } from 'pixi.js';
import { speak } from './profissoes.js';

export function natalAtivo(hoje = new Date()) {
  const q = new URLSearchParams(location.search).get('natal');
  if (q === '1') return true;
  if (q === '0') return false;
  const m = hoje.getMonth(), d = hoje.getDate();
  return m === 11 || (m === 0 && d <= 6);
}
export const NATAL = natalAtivo();

// Cores das lâmpadas
const CORES = [0xff3b4e, 0xffd23f, 0x3fd06a, 0x3fa9ff, 0xff8fd1, 0xffffff];

// ------------------------------------------------------------------ pisca-pisca
// Junta lâmpadas e fios de uma camada. As lâmpadas são divididas em 3 grupos que
// acendem em vez (o desenho é feito uma vez só: leve para tablet antigo).
// De dia aparecem as lâmpadas coloridas; à noite, um brilho por cima (camada lights).
export function piscas(ctx, { parent = ctx.actors, z = 0 } = {}) {
  const fios = new Graphics();
  const dia = [0, 1, 2].map(() => new Graphics());
  const noite = [0, 1, 2].map(() => new Graphics());
  const box = new Container();
  box.zIndex = z;
  box.eventMode = 'none';
  box.addChild(fios, ...dia);
  parent.addChild(box);
  const brilho = new Container();
  brilho.addChild(...noite);
  for (const g of noite) g.blendMode = 'add';
  ctx.lights.addChild(brilho);
  let n = 0;
  const p = {
    box,
    brilho,
    fio(pts, cor = 0x2f3a2a) {
      fios.moveTo(pts[0].x, pts[0].y);
      for (const q of pts.slice(1)) fios.lineTo(q.x, q.y);
      fios.stroke({ width: 2.5, color: cor, alpha: 0.85 });
      return p;
    },
    lampada(x, y, cor = CORES[n % CORES.length], r = 6) {
      const k = n++ % 3;
      dia[k].moveTo(x, y).lineTo(x, y - r * 0.9).stroke({ width: 3, color: 0x2f3a2a });
      dia[k].ellipse(x, y + r * 0.3, r * 0.75, r).fill(cor);
      dia[k].circle(x - r * 0.25, y, r * 0.25).fill({ color: 0xffffff, alpha: 0.75 });
      noite[k].circle(x, y + r * 0.3, r * 2.2).fill({ color: cor, alpha: 0.22 });
      noite[k].ellipse(x, y + r * 0.3, r * 0.75, r).fill({ color: cor, alpha: 0.9 });
      noite[k].circle(x, y + r * 0.2, r * 0.4).fill({ color: 0xffffff, alpha: 0.7 });
      return p;
    },
    // fio caído entre dois pontos com lâmpadas a cada `passo`
    varal(x1, y1, x2, y2, { caida = 30, passo = 36, cores = CORES, r = 6 } = {}) {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const m = Math.max(2, Math.round(len / passo));
      const pts = [];
      for (let i = 0; i <= m; i++) {
        const t = i / m;
        pts.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * caida });
      }
      p.fio(pts);
      pts.forEach((q, i) => { if (i > 0 && i < m) p.lampada(q.x, q.y + 2, cores[(n + i) % cores.length], r); });
      return p;
    },
  };
  // modos: 0 = vai e volta em grupos, 1 = tudo pisca junto, 2 = corre-corre rápido
  let modo = 0, t = 0;
  p.trocar = () => { modo = (modo + 1) % 3; };
  ctx.updaters.push((dt) => {
    t += dt;
    const vel = modo === 2 ? 7 : 2.2;
    const passo = Math.floor(t * vel);
    for (let k = 0; k < 3; k++) {
      const on = modo === 1 ? passo % 2 === 0 : passo % 3 !== k;
      dia[k].alpha = on ? 1 : 0.45;
      noite[k].alpha = on ? 1 : 0.15;
    }
  });
  return p;
}

// ------------------------------------------------------------------ árvore de Natal
// Mesmas camadas do desenho nt_arvore (tools/gen-poc-assets.mjs): [topo, base, meia largura]
const TIERS = [[40, 170, 72], [105, 262, 106], [180, 352, 136], [262, 432, 160]];
export function arvore(ctx, x, y, s = 1, { z = y, presentes = true } = {}) {
  const { sprite, actors, addGlow, burst, sfx } = ctx;
  const box = new Container();
  box.position.set(x, y);
  box.zIndex = z;
  box.scale.set(s);
  box.addChild(sprite('nt_arvore', 0.5, 1));
  box.hitArea = new Rectangle(-160, -480, 320, 480);
  actors.addChild(box);
  const luz = piscas(ctx, { parent: box });
  for (const [top, bot, hw] of TIERS) {
    const pts = [];
    const m = Math.round(hw / 22);
    for (let i = 0; i <= m; i++) {
      const tt = i / m;
      pts.push({ x: (tt * 2 - 1) * hw * 0.82, y: bot - 480 - 22 + Math.sin(tt * Math.PI) * 14 - (bot - top) * 0.05 * (1 - tt) });
    }
    luz.fio(pts, 0x1f5a34);
    pts.forEach((q, i) => luz.lampada(q.x, q.y + 3, CORES[(i + top) % CORES.length], 5.5));
  }
  // o brilho noturno das lâmpadas acompanha a árvore
  luz.brilho.position.set(x, y);
  luz.brilho.scale.set(s);
  const estrela = addGlow(x, y - 446 * s, 150 * s, 0.9);
  let pulo = 0;
  ctx.onTap(box, () => {
    luz.trocar();
    pulo = 1;
    sfx.magic();
    burst(x, y - 446 * s, { n: 22, colors: [0xffd84d, 0xffffff, 0xff3b4e, 0x3fd06a], spread: [40, 20], vx: [-160, 160], vy: [-260, -60], gravity: 300, life: [1, 1.6], shape: 'rect', size: [4, 4] });
  });
  ctx.updaters.push((dt, time) => {
    pulo *= Math.exp(-dt * 4);
    box.rotation = Math.sin(pulo * 18) * 0.02 * pulo;
    estrela.alpha = 0.7 + Math.sin(time * 3) * 0.2;
  });
  if (presentes) {
    presente(ctx, x - 120 * s, y + 18 * s, 1, Math.max(0.6, s * 0.8));
    presente(ctx, x + 105 * s, y + 24 * s, 2, Math.max(0.6, s * 0.7));
    presente(ctx, x - 20 * s, y + 34 * s, 3, Math.max(0.6, s * 0.6));
  }
  return box;
}

// ------------------------------------------------------------------ presentes
// Tocar abre a tampa (pula!), sai confete e um biscoito de gengibre. Depois fecha de novo.
const SURPRESAS = ['biscoito', 'biscoito', 'balao', 'bola'];
export function presente(ctx, x, y, tipo = 1, s = 0.8) {
  const { sprite, actors, burst, sfx, rand } = ctx;
  const box = new Container();
  box.position.set(x, y);
  box.zIndex = y;
  box.scale.set(s);
  const caixa = sprite(`nt_caixa_${tipo}`, 0.5, 1);
  const tampa = sprite(`nt_tampa_${tipo}`, 0.5, 1);
  tampa.y = -60;
  box.addChild(caixa, tampa);
  box.hitArea = new Rectangle(-60, -130, 120, 135);
  actors.addChild(box);
  let aberto = 0, voo = 0;
  ctx.onTap(box, () => {
    if (aberto > 0) return;
    aberto = 2.6; voo = 0;
    sfx.pop();
    burst(x, y - 70 * s, { n: 24, colors: [0xff3b4e, 0xffd23f, 0x3fd06a, 0x3fa9ff, 0xffffff], shape: 'rect', size: [5, 3], vx: [-200, 200], vy: [-520, -240], gravity: 900, life: [1.2, 1.8], spread: [30, 10] });
    const livres = ctx.items.filter((i) => !i.holder && SURPRESAS.includes(i.type)).length;
    if (livres < 8) {
      const tipoItem = SURPRESAS[Math.floor(Math.random() * SURPRESAS.length)];
      const chao = Math.min(ctx.WALK.bottom - 5, Math.max(ctx.WALK.top + 20, y + rand(20, 60)));
      const it = ctx.spawnItem(tipoItem, x, y - 80 * s, chao);
      it.vy = -700;
      it.sprite.x += rand(-30, 30);
    }
  });
  ctx.updaters.push((dt) => {
    if (aberto > 0) {
      aberto -= dt;
      voo = Math.min(1, voo + dt * 5);
      tampa.y = -60 - Math.sin(Math.min(voo, 1) * Math.PI * 0.5) * 90;
      tampa.rotation = -0.5 * voo;
      tampa.x = -30 * voo;
      if (aberto <= 0) { tampa.position.set(0, -60); tampa.rotation = 0; sfx.drop(); }
    }
  });
  return box;
}

// ------------------------------------------------------------------ quebra-nozes
// Toque: ele marcha no lugar, abre e fecha a boca ("nhac, nhac!") e deseja Feliz Natal.
const FALAS = ['Feliz Natal!', 'Nhac! Nhac!', 'Boas festas, Brasília!', 'Quem quer uma castanha?'];
export function quebraNozes(ctx, x, y, s = 1, { z = y, facing = 1 } = {}) {
  const { sprite, actors, burst, sfx } = ctx;
  const box = new Container();
  box.position.set(x, y);
  box.zIndex = z;
  box.scale.set(s * facing, s);
  const corpo = sprite('nt_quebranozes', 0.5, 1);
  const queixo = sprite('nt_quebranozes_queixo', 0.5, 1);
  box.addChild(corpo, queixo);
  box.hitArea = new Rectangle(-60, -300, 120, 300);
  actors.addChild(box);
  let anda = 0, fala = 0;
  ctx.onTap(box, () => {
    if (anda > 0.5) return;
    anda = 1.6;
    sfx.caixa?.() ?? sfx.pop();
    speak(FALAS[fala++ % FALAS.length]);
    burst(x, y - 150 * s, { n: 8, colors: [0x8a5a32, 0xc49a6a], size: [5, 4], vx: [-160, 160], vy: [-300, -120], gravity: 900, life: [0.6, 1], spread: [10, 6] });
  });
  ctx.updaters.push((dt) => {
    if (anda > 0) {
      anda = Math.max(0, anda - dt);
      const ph = (1.6 - anda) * 12;
      box.y = y - Math.abs(Math.sin(ph)) * 10;
      queixo.y = Math.max(0, Math.sin(ph * 1.5)) * 14;
      box.rotation = Math.sin(ph) * 0.04;
    } else { box.y = y; queixo.y = 0; box.rotation = 0; }
  });
  return box;
}

// ------------------------------------------------------------------ guirlanda (porta)
export function guirlanda(ctx, x, y, s = 1, z = 0) {
  const g = ctx.sprite('nt_guirlanda', 0.5, 0);
  g.position.set(x, y);
  g.scale.set(s * g.scale.x, s * g.scale.y);
  g.zIndex = z;
  g.eventMode = 'none';
  ctx.actors.addChild(g);
  return g;
}

// ------------------------------------------------------------------ pisca-pisca nas janelas
// Prédio da Superquadra: 14 colunas x 5 andares de janelas (mesma conta de tools/gen-poc-assets.mjs).
function janelasSuperquadra(ctx) {
  let s = 2026;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const luz = piscas(ctx, { parent: ctx.backdrop });
  const JOGOS = [CORES, [0xff3b4e, 0x3fd06a], [0xffd23f], [0x3fa9ff, 0xffffff], [0xff8fd1, 0xffd23f]];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      if (r() > 0.5) continue;
      const x = 200 + 44 + col * 84, y = 160 + 44 + row * 64;
      const cores = JOGOS[Math.floor(r() * JOGOS.length)];
      luz.varal(x - 3, y + 1, x + 65, y + 1, { caida: 9, passo: 11, cores, r: 3.6 });
      if (r() < 0.5) {   // desce pelos lados também
        luz.varal(x - 3, y + 1, x - 3, y + 44, { caida: 0, passo: 11, cores, r: 3.6 });
        luz.varal(x + 65, y + 1, x + 65, y + 44, { caida: 0, passo: 11, cores, r: 3.6 });
      }
    }
  }
}

// ------------------------------------------------------------------ pista de patinação
// Pista de gelo de verdade (como a que montam no Natal perto da Torre de TV).
// Quem entra na pista ganha patins e sai deslizando; toque no gelo para patinar até lá.
export function pistaDePatinacao(ctx, x0, y0 = 750) {
  const { sprite, backdrop, place, burst, sfx } = ctx;
  const pista = sprite('tv_pista');
  pista.position.set(x0, y0);
  backdrop.addChild(pista);
  const gelo = { x1: x0 + 40, x2: x0 + 920, y1: y0 + 64, y2: y0 + 236 };
  place('tv_pista_placa', x0 - 120, y0 + 80, y0 + 60);
  arvore(ctx, x0 + 480, y0 + 52, 1.25, { presentes: false });
  presente(ctx, x0 + 330, y0 + 70, 1, 0.75);
  presente(ctx, x0 + 640, y0 + 74, 3, 0.7);
  presente(ctx, x0 + 980, y0 + 230, 2, 0.8);
  quebraNozes(ctx, x0 + 60, y0 + 60, 0.8, { facing: 1 });
  quebraNozes(ctx, x0 + 900, y0 + 60, 0.8, { facing: -1 });
  // fios de luz por cima da pista
  const luz = piscas(ctx, { z: y0 });
  luz.varal(x0 - 120 + 20, y0 - 170, x0 + 300, y0 - 120, { caida: 40, passo: 34 });
  luz.varal(x0 + 660, y0 - 120, x0 + 1060, y0 - 230, { caida: 40, passo: 34 });

  const patins = (leg) => {
    const g = new Graphics();
    g.roundRect(-17, 44, 35, 28, 8).fill(0xffffff).stroke({ width: 3, color: 0x8a8a9a });
    g.moveTo(-6, 50).lineTo(8, 50).moveTo(-6, 57).lineTo(8, 57).stroke({ width: 2, color: 0xe63946 });
    g.moveTo(-10, 72).lineTo(-10, 78).moveTo(12, 72).lineTo(12, 78).stroke({ width: 3, color: 0x9aa3ad });
    g.moveTo(-18, 79).lineTo(20, 79).quadraticCurveTo(26, 79, 25, 73).stroke({ width: 3.5, color: 0xc9d2da, cap: 'round' });
    g.eventMode = 'none';
    leg.addChild(g);
    leg.patins = g;
  };
  const dentro = (c) => c.root.x > gelo.x1 - 10 && c.root.x < gelo.x2 + 10 && c.root.y > gelo.y1 - 6 && c.root.y < gelo.y2 + 6;
  let raspa = 0;
  ctx.updaters.push((dt) => {
    raspa -= dt;
    for (const c of ctx.chars) {
      const no = !c.seat && !c.swim && c.pose !== 'held' && c.pose !== 'fall' && dentro(c);
      if (no && !c.gelo) { sfx.whoosh(); burst(c.root.x, c.root.y - 10, { n: 8, colors: [0xffffff, 0xd9f3ff], size: [4, 3], spread: [20, 4], vx: [-80, 80], vy: [-120, -40], gravity: 300, life: [0.4, 0.7] }); }
      c.gelo = no ? gelo : null;
      for (const leg of c.legs || []) {
        if (no && !leg.patins) patins(leg);
        if (leg.patins) leg.patins.visible = no;
      }
      // raspadinha de gelo saindo dos patins quando vai rápido
      if (no && raspa <= 0 && Math.hypot(c.vx || 0, c.vy || 0) > 200) {
        burst(c.root.x - (c.facing || 1) * 20, c.root.y, { n: 3, colors: [0xffffff, 0xd9f3ff], size: [3, 2], spread: [6, 2], vx: [-40, 40], vy: [-80, -20], gravity: 300, life: [0.3, 0.5], z: c.root.y + 1 });
      }
    }
    if (raspa <= 0) raspa = 0.12;
  });
  return gelo;
}

// ------------------------------------------------------------------ cena por cena
// Antes da cena montar: guarda onde ficam os postes de luz (eles ganham pisca-pisca).
export function prepararNatal(ctx) {
  if (!NATAL) return;
  const postes = [];
  const place = ctx.place;
  ctx.place = (name, x, y, z, ...r) => {
    const s = place(name, x, y, z, ...r);
    if (name === 'lamp') postes.push({ x, y, z: z ?? y });
    return s;
  };
  ctx.natal = { postes };
}

// x, y = pé do enfeite no chão. s = tamanho.
const CENAS = {
  superquadra: { arvores: [[1470, 812, 1]], quebra: [[815, 800, 0.85, 1], [998, 800, 0.85, -1]], extra: janelasSuperquadra },
  esplanada: { arvores: [[2180, 805, 1]], quebra: [[1120, 805, 0.9, -1]] },
  catedral: { arvores: [[1290, 830, 0.9]], quebra: [[2700, 840, 0.9, -1]] },
  lago: { arvores: [[1950, 905, 0.8]], presentes: [[1000, 960, 4]] },
  parque: { arvores: [[1470, 800, 1.05]] },
  'agua-mineral': { arvores: [[2760, 808, 0.85]], presentes: [[880, 940, 4]] },
  torre: { quebra: [[560, 820, 0.85, 1]], guirlandas: [[820, 585, 0.8]] },
  arvense: { arvores: [[1360, 815, 0.95]], quebra: [[980, 805, 0.8, 1], [2520, 815, 0.8, -1]] },
  planetario: { arvores: [[1765, 815, 0.7]], quebra: [[1050, 810, 0.85, 1]] },
  aeroporto: { arvores: [[1830, 850, 1]], quebra: [[1030, 850, 0.85, 1]] },
  'aeroporto-saguao': { arvores: [[1165, 820, 0.75]] },
  'torre-digital': { arvores: [[620, 820, 1]], quebra: [[1500, 820, 0.85, -1]] },
  'sao-jorge': { arvores: [[660, 812, 0.8]] },
  cachoeira: { presentes: [[470, 930, 4]] },
  'parque-nacional': { guirlandas: [[500, 560, 0.7]] },
  'vale-da-lua': { presentes: [[330, 930, 4]] },
  pastelaria: { arvores: [[1400, 800, 0.65]], guirlandas: [[150, 470, 0.9]] },
  apartamento: { arvores: [[860, 830, 0.8]], guirlandas: [[100, 470, 0.85]] },
  'arvense-sala': { arvores: [[1890, 790, 0.75]] },
};

export function decorarNatal(ctx, scene) {
  if (!NATAL) return;
  const c = CENAS[scene.id] || {};
  // postes de luz: fio em espiral descendo o poste + laço vermelho no alto
  if (ctx.natal?.postes.length) {
    for (const { x, y, z } of ctx.natal.postes) {
      const pole = piscas(ctx, { z: z + 1 });
      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const yy = y - 280 + k * 16;
        pts.push({ x: x + (k % 2 ? 9 : -8), y: yy });
      }
      pole.fio(pts);
      pts.forEach((q, i) => pole.lampada(q.x, q.y + 3, undefined, 5));
      const laco = ctx.sprite('nt_laco', 0.5, 0.5);
      laco.position.set(x + 1, y - 284);
      laco.zIndex = z + 2;
      laco.eventMode = 'none';
      ctx.actors.addChild(laco);
    }
  }
  for (const [x, y, s] of c.arvores || []) arvore(ctx, x, y, s);
  for (const [x, y, s = 1, f = 1] of c.quebra || []) quebraNozes(ctx, x, y, s, { facing: f });
  for (const [x, y, t] of c.presentes || []) presente(ctx, x, y, t, 0.8);
  for (const [x, y, s, z = 950] of c.guirlandas || []) guirlanda(ctx, x, y, s, z);
  c.extra?.(ctx);
}
