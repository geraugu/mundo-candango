// Ano Novo no Mundo Candango: fogos no céu, o número do ano aceso, relógio com contagem
// regressiva, balões dourados, mesa da festa e globo de espelhos nos lugares fechados.
// Aparece sozinho de 28 de dezembro a 10 de janeiro (datas em js/epoca.js).
// Para ver fora da época: ?epoca=anonovo.
// Os fogos são sem barulho de estouro, para não assustar criança pequena nem bicho.
import { Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { speak } from './profissoes.js';
import { EPOCA } from './epoca.js';
import { piscas, enfeitarPostes, janelasSuperquadra } from './natal.js';

export const ANO_NOVO = EPOCA === 'anonovo';

/** Ano que está chegando (em dezembro) ou que acabou de chegar (em janeiro). */
export const anoQueChega = (dia = new Date()) => dia.getFullYear() + (dia.getMonth() >= 6 ? 1 : 0);

const OURO = [0xffd23f, 0xfff3c4, 0xffffff];
const CONFETE = [0xffd23f, 0xffffff, 0xc9d2da, 0xff8fd1, 0x3fa9ff];
const CORES_FOGOS = [[0xffd23f, 0xfff3c4], [0xff5c7a, 0xffc2d0], [0x4fd8ff, 0xffffff], [0x6be36b, 0xe8ffb0], [0xc18bff, 0xffc2f4], [0xff9a3f, 0xffe08a]];
const FORMAS = ['bola', 'bola', 'anel', 'coracao', 'estrela', 'chuva'];

const confete = (ctx, x, y, n = 26) => ctx.burst(x, y, { n, colors: CONFETE, shape: 'rect', size: [5, 3], vx: [-240, 240], vy: [-620, -260], gravity: 800, life: [1.4, 2.2], spread: [40, 12], z: 99998 });
const comemora = (ctx) => { for (const c of ctx.chars) if (!c.seat && !c.swim && c.pose !== 'held' && c.pose !== 'fall') c.cheer(); };

// ------------------------------------------------------------------ faíscas e fogos
// Todas as faíscas usam a mesma textura (sprites reaproveitados): leve no tablet antigo.
function criaFogos(ctx) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.35, 'rgba(255,255,255,.85)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 32, 32);
  const tex = Texture.from(c);
  const fundo = new Container();    // fogos: no céu, atrás dos prédios
  const frente = new Container();   // faíscas da estrelinha: na frente de todos
  fundo.eventMode = frente.eventMode = 'none';
  ctx.world.addChildAt(fundo, 0);
  ctx.world.addChild(frente);

  const MAX = (navigator.hardwareConcurrency || 8) <= 4 ? 170 : 300;
  const vivas = [], livres = [];
  function faisca(pai, x, y, vx, vy, cor, { vida = 1.3, tam = 15, peso = 90, freio = 1.5 } = {}) {
    if (vivas.length >= MAX) return;
    const s = livres.pop() || new Sprite(tex);
    s.anchor.set(0.5);
    s.blendMode = 'add';
    s.tint = cor;
    s.alpha = 1;
    s.position.set(x, y);
    Object.assign(s, { vx, vy, vida, total: vida, tam, peso, freio });
    s.width = s.height = tam;
    pai.addChild(s);
    vivas.push(s);
  }

  // para onde vai cada faísca (velocidade), conforme o desenho
  function desenho(forma, i, n) {
    const a = (i / n) * Math.PI * 2;
    if (forma === 'anel') return i % 3 ? [Math.cos(a) * 250, Math.sin(a) * 250] : [Math.cos(a) * 110, Math.sin(a) * 110];
    if (forma === 'coracao') return [16 * Math.sin(a) ** 3 * 14, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 14];
    if (forma === 'estrela') {
      const t = (i / n) * 10, k = Math.floor(t), p = t - k;
      const ponto = (j) => { const r = j % 2 ? 105 : 260, b = -Math.PI / 2 + (j * Math.PI) / 5; return [Math.cos(b) * r, Math.sin(b) * r]; };
      const [x1, y1] = ponto(k), [x2, y2] = ponto(k + 1);
      return [x1 + (x2 - x1) * p, y1 + (y2 - y1) * p];
    }
    const r = 90 + Math.random() * 190;
    return [Math.cos(a * 7.3) * r, Math.sin(a * 7.3) * r];
  }
  function abre(x, y, forma, cores) {
    const n = forma === 'coracao' || forma === 'estrela' ? 40 : 34;
    const chuva = forma === 'chuva';
    for (let i = 0; i < n; i++) {
      const [vx, vy] = desenho(forma, i, n);
      faisca(fundo, x, y, vx, vy, chuva ? OURO[i % 2] : cores[i % cores.length], { vida: chuva ? 2.1 : 1.3 + Math.random() * 0.4, tam: chuva ? 20 : 27, peso: chuva ? 150 : 60 });
    }
  }

  const foguetes = [];
  /** Sobe um foguete de (x, y) até a altura `alto` e abre no céu. */
  function solta(x, y, alto, { forma = FORMAS[Math.floor(Math.random() * FORMAS.length)], som = true } = {}) {
    if (foguetes.length > 8) return;
    foguetes.push({ x, y, y0: y, alto, t: 0, dur: 0.75 + Math.random() * 0.25, lado: (Math.random() - 0.5) * 120, forma, cores: CORES_FOGOS[Math.floor(Math.random() * CORES_FOGOS.length)], som, rastro: 0 });
    if (som) ctx.sfx.fogueteSobe();
  }
  /** Fogos em algum ponto do céu que está na tela. */
  function noCeu(opts) {
    const v = ctx.tela;
    const topo = v.y + v.h * 0.24;
    solta(v.x + v.w * (0.1 + Math.random() * 0.8), v.y + v.h * 0.7, topo + Math.random() * v.h * 0.2, opts);
  }

  ctx.updaters.push((dt) => {
    for (let i = foguetes.length - 1; i >= 0; i--) {
      const f = foguetes[i];
      f.t += dt;
      const k = Math.min(1, f.t / f.dur), e = 1 - (1 - k) ** 2;
      const x = f.x + f.lado * e, y = f.y0 + (f.alto - f.y0) * e;
      f.rastro -= dt;
      if (f.rastro <= 0) { f.rastro = 0.03; faisca(fundo, x, y, (Math.random() - 0.5) * 30, 40, 0xffe08a, { vida: 0.4, tam: 18, peso: 0 }); }
      if (k >= 1) {
        foguetes.splice(i, 1);
        abre(x, y, f.forma, f.cores);
        if (f.som) ctx.sfx.fogueteAbre();
      }
    }
    for (let i = vivas.length - 1; i >= 0; i--) {
      const s = vivas[i];
      s.vida -= dt;
      if (s.vida <= 0) { s.removeFromParent(); livres.push(s); vivas.splice(i, 1); continue; }
      const fr = Math.exp(-s.freio * dt);
      s.vx *= fr;
      s.vy = s.vy * fr + s.peso * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const k = s.vida / s.total;
      s.alpha = Math.min(1, k * 2);
      s.width = s.height = s.tam * (0.45 + 0.55 * k);
    }
  });
  return { solta, noCeu, faisca, frente };
}

// ------------------------------------------------------------------ contagem regressiva
let numeroEl = null;
function mostraNumero(texto, grande = true) {
  if (!numeroEl) {
    numeroEl = document.createElement('div');
    numeroEl.id = 'contagem';
    numeroEl.style.cssText = 'position:fixed;left:0;right:0;top:12%;text-align:center;pointer-events:none;z-index:40;font-family:"Baloo 2",ui-rounded,system-ui,sans-serif;font-weight:800;line-height:1;color:#ffd23f;-webkit-text-stroke:.05em #2b2340;paint-order:stroke fill;transition:transform .3s ease-out,opacity .3s';
    document.body.appendChild(numeroEl);
  }
  numeroEl.textContent = texto;
  numeroEl.style.fontSize = grande ? 'min(34vh,30vw)' : 'min(18vh,11vw)';
  numeroEl.style.transition = 'none';
  numeroEl.style.opacity = texto ? '1' : '0';
  numeroEl.style.transform = 'scale(1.5)';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    numeroEl.style.transition = 'transform .3s ease-out,opacity .3s';
    numeroEl.style.transform = 'scale(1)';
  }));
}

function criaContagem(ctx, fogos, ceu) {
  const festa = { falta: 0, show: 0, t: 0 };
  festa.comeca = () => {
    if (festa.falta > 0 || festa.show > 0) return;
    ctx.noite(true);
    festa.falta = 11;     // o "10" aparece no próximo passo
    festa.t = 0.5;
  };
  let proximo = 0;
  ctx.updaters.push((dt) => {
    if (festa.falta > 0) {
      festa.t -= dt;
      if (festa.t > 0) return;
      festa.t += 1;
      festa.falta--;
      if (festa.falta > 0) {
        mostraNumero(String(festa.falta));
        speak(String(festa.falta));
        ctx.sfx.bell(festa.falta <= 3 ? 784 : 523);
        return;
      }
      const ano = anoQueChega();
      mostraNumero(`Feliz ${ano}!`, false);
      speak(`Feliz ano novo! Feliz ${ano}!`);
      ctx.sfx.magic();
      festa.show = 12;
      proximo = 0;
      const v = ctx.tela;
      for (const k of [0.2, 0.5, 0.8]) confete(ctx, v.x + v.w * k, v.y + v.h * 0.6, 22);
      comemora(ctx);
    } else if (festa.show > 0) {
      const antes = festa.show;
      festa.show -= dt;
      proximo -= dt;
      if (proximo <= 0) {
        proximo = 0.45 + Math.random() * 0.35;
        if (ceu) fogos.noCeu();
        else { const v = ctx.tela; confete(ctx, v.x + v.w * (0.15 + Math.random() * 0.7), v.y + v.h * 0.55, 12); }
      }
      if (Math.floor(antes / 2) !== Math.floor(festa.show / 2)) comemora(ctx);
      if (antes > 8 && festa.show <= 8) numeroEl.style.opacity = '0';
      if (festa.show <= 0) festa.show = 0;
    }
  });
  return festa;
}

// Relógio de rua marcando cinco para a meia-noite. Tocar começa a contagem.
function relogio(ctx, festa, x, y, s = 1) {
  const box = new Container();
  box.position.set(x, y);
  box.zIndex = y;
  box.scale.set(s);
  box.addChild(ctx.sprite('an_relogio', 0.5, 1));
  const ponteiro = (comp, larg) => {
    const g = new Graphics().roundRect(-larg / 2, -comp, larg, comp + 6, larg / 2).fill(0x2b2340);
    g.position.set(0, -300);
    box.addChild(g);
    return g;
  };
  const hora = ponteiro(28, 8), minuto = ponteiro(42, 6);
  box.addChild(new Graphics().circle(0, -300, 6).fill(0xe2a91f));
  box.hitArea = new Rectangle(-75, -375, 150, 375);
  ctx.actors.addChild(box);
  ctx.addGlow(x, y - 300 * s, 260 * s, 0.3);
  ctx.onTap(box, festa.comeca);
  const botao = ctx.addBadge(x, y - 425 * s, '⏰ 10, 9, 8…', festa.comeca);
  const quase = -Math.PI / 6;    // 11h55
  let ang = quase;
  ctx.updaters.push((dt, time) => {
    const contando = festa.falta > 0;
    const alvo = contando ? quase * (festa.falta / 11) : festa.show > 0 ? 0 : quase;
    ang += (alvo - ang) * Math.min(1, dt * 6);
    minuto.rotation = ang;
    hora.rotation = ang / 12;
    box.rotation = contando ? Math.sin(time * 14) * 0.012 : 0;
    botao.visible = !contando && festa.show <= 0;
  });
}

// ------------------------------------------------------------------ número do ano aceso
// Cada algarismo é um traço num quadro de 100x170 (serve para qualquer ano).
const arco = (cx, cy, rx, ry, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const ALGARISMOS = {
  0: arco(50, 85, 36, 72, -90, 270, 26),
  1: [[24, 44], [54, 14], [54, 157]],
  2: [...arco(50, 52, 36, 38, 190, 385), [14, 157], [88, 157]],
  3: [...arco(48, 50, 34, 36, 200, 440), ...arco(48, 120, 38, 37, 280, 520)],
  4: [[66, 157], [66, 14], [12, 112], [90, 112]],
  5: [[82, 14], [24, 14], [20, 78], ...arco(48, 110, 38, 46, 235, 500)],
  6: [[74, 16], [34, 70], ...arco(50, 115, 37, 42, 200, 560, 22)],
  7: [[12, 14], [88, 14], [40, 157]],
  8: [...arco(50, 49, 31, 35, 90, -270, 20), ...arco(50, 121, 37, 36, -90, 270, 22)],
  9: [...arco(50, 55, 37, 42, 20, -340, 22), [66, 100], [30, 156]],
};
function anoAceso(ctx, x, y, s = 1) {
  const texto = String(anoQueChega());
  const box = new Container();
  box.position.set(x, y);
  box.zIndex = y;
  box.scale.set(s);
  const passo = 122, larg = passo * texto.length;
  const base = new Graphics().roundRect(-larg / 2 - 24, -34, larg + 48, 34, 8).fill(0x3a3350).stroke({ width: 4, color: 0x2b2340 });
  base.roundRect(-larg / 2 - 14, -28, larg + 28, 7, 3).fill({ color: 0xffffff, alpha: 0.18 });
  const letras = new Graphics();
  box.addChild(letras, base);
  ctx.actors.addChild(box);
  const luz = piscas(ctx, { parent: box });
  const tracos = [...texto].map((d, i) => ALGARISMOS[d].map(([px, py]) => [px - larg / 2 + i * passo + 11, py - 204]));
  for (const [w, cor] of [[42, 0x2b2340], [33, 0xe2a91f], [25, 0xffd95e]]) {
    for (const p of tracos) {
      letras.moveTo(...p[0]);
      for (const q of p.slice(1)) letras.lineTo(...q);
      letras.stroke({ width: w, color: cor, cap: 'round', join: 'round' });
    }
  }
  // lâmpadas de 22 em 22 ao longo do traço
  for (const p of tracos) {
    let resto = 0;
    for (let i = 1; i < p.length; i++) {
      const [x1, y1] = p[i - 1], [x2, y2] = p[i];
      const len = Math.hypot(x2 - x1, y2 - y1);
      let d = resto;
      for (; d < len; d += 22) luz.lampada(x1 + ((x2 - x1) * d) / len, y1 + ((y2 - y1) * d) / len, 0xffffff, 5);
      resto = d - len;
    }
  }
  // de noite o número inteiro fica aceso, não só as lâmpadas
  const aceso = new Graphics();
  for (const p of tracos) {
    aceso.moveTo(...p[0]);
    for (const q of p.slice(1)) aceso.lineTo(...q);
    aceso.stroke({ width: 28, color: 0xffc933, cap: 'round', join: 'round' });
  }
  aceso.alpha = 0.75;
  luz.brilho.addChildAt(aceso, 0);
  luz.brilho.position.set(x, y);
  luz.brilho.scale.set(s);
  ctx.addGlow(x, y - 110 * s, larg * 1.5 * s, 0.4);
  box.hitArea = new Rectangle(-larg / 2 - 24, -220, larg + 48, 220);
  let pulo = 0;
  ctx.onTap(box, () => {
    luz.trocar();
    pulo = 1;
    ctx.sfx.magic();
    confete(ctx, x, y - 200 * s);
    comemora(ctx);
    speak(`Feliz ${texto}!`);
  });
  ctx.updaters.push((dt) => {
    pulo *= Math.exp(-dt * 4);
    box.rotation = Math.sin(pulo * 18) * 0.015 * pulo;
  });
}

// ------------------------------------------------------------------ balões, mesa, caixa de fogos
function poucos(ctx, tipo, max) { return ctx.items.filter((i) => i.type === tipo && !i.holder).length < max; }
function solta(ctx, tipo, x, y, chao) {
  const it = ctx.spawnItem(tipo, x + ctx.rand(-40, 40), y, Math.min(ctx.WALK.bottom - 5, Math.max(ctx.WALK.top + 20, chao)));
  it.vy = -600;
}

function baloes(ctx, x, y, s = 1) {
  const spr = ctx.sprite('an_baloes', 0.5, 1);
  const box = new Container();
  box.addChild(spr);
  box.position.set(x, y);
  box.zIndex = y;
  box.scale.set(s);
  box.hitArea = new Rectangle(-85, -330, 170, 330);
  ctx.actors.addChild(box);
  let bal = 0;
  const fase = Math.random() * 6;
  ctx.onTap(box, () => {
    bal = 1;
    ctx.sfx.pop();
    confete(ctx, x, y - 230 * s, 14);
    if (poucos(ctx, 'balao', 4)) solta(ctx, 'balao', x, y - 60, y + 60);
  });
  ctx.updaters.push((dt, time) => {
    bal *= Math.exp(-dt * 3);
    box.rotation = Math.sin(time * 1.3 + fase) * 0.015 + Math.sin(bal * 16) * 0.06 * bal;
  });
}

function mesa(ctx, x, y, s = 1) {
  const box = new Container();
  box.addChild(ctx.sprite('an_mesa', 0.5, 1));
  box.position.set(x, y);
  box.zIndex = y;
  box.scale.set(s);
  box.hitArea = new Rectangle(-140, -230, 280, 230);
  ctx.actors.addChild(box);
  let vez = 0, bal = 0;
  ctx.onTap(box, () => {
    const tipo = ['uvas', 'sucouva', 'estrelinha'][vez++ % 3];
    bal = 1;
    ctx.sfx.pop();
    if (poucos(ctx, tipo, 4)) solta(ctx, tipo, x, y - 160 * s, y + 50);
  });
  ctx.updaters.push((dt) => { bal *= Math.exp(-dt * 5); box.rotation = Math.sin(bal * 20) * 0.02 * bal; });
}

function caixaDeFogos(ctx, fogos, x, y, s = 1) {
  const box = new Container();
  box.addChild(ctx.sprite('an_fogos', 0.5, 1));
  box.position.set(x, y);
  box.zIndex = y;
  box.scale.set(s);
  box.hitArea = new Rectangle(-75, -160, 150, 165);
  ctx.actors.addChild(box);
  let bal = 0;
  ctx.onTap(box, () => {
    bal = 1;
    ctx.noite(true);   // fogos ficam bonitos no escuro
    const v = ctx.tela;
    for (let i = 0; i < 3; i++) setTimeout(() => fogos.solta(x + (i - 1) * 30, y - 130 * s, v.y + v.h * (0.24 + Math.random() * 0.16)), i * 260);
  });
  ctx.updaters.push((dt) => { bal *= Math.exp(-dt * 4); box.rotation = Math.sin(bal * 24) * 0.05 * bal; });
}

// ------------------------------------------------------------------ globo de espelhos (lugares fechados)
function globo(ctx, x, y) {
  const fio = new Graphics().moveTo(x, 0).lineTo(x, y).stroke({ width: 4, color: 0x7d8a96 });
  fio.zIndex = 940;
  fio.eventMode = 'none';
  const g = ctx.sprite('an_globo', 0.5, 0);
  g.position.set(x, y);
  g.zIndex = 941;
  ctx.actors.addChild(fio, g);
  // pontinhos de luz que passeiam pela sala
  const pontos = new Container();
  pontos.eventMode = 'none';
  pontos.zIndex = 939;
  ctx.actors.addChild(pontos);
  const CORES = [0xffd23f, 0xff8fd1, 0x4fd8ff, 0xffffff];
  const ps = Array.from({ length: 14 }, (_, i) => {
    const p = new Graphics().ellipse(0, 0, 20, 14).fill(CORES[i % 4]);
    p.blendMode = 'add';
    pontos.addChild(p);
    return p;
  });
  let festa = 0, giro = 0;
  ctx.onTap(g, () => { festa = 8; ctx.sfx.magic(); comemora(ctx); confete(ctx, x, y + 120, 16); });
  ctx.updaters.push((dt, time) => {
    festa = Math.max(0, festa - dt);
    giro += dt * (festa > 0 ? 1.6 : 0.35);
    ps.forEach((p, i) => {
      const a = giro + (i / ps.length) * Math.PI * 2;
      p.position.set(x + Math.cos(a) * (330 + (i % 3) * 130), y + 190 + Math.sin(a * 1.7 + i) * 170);
      p.alpha = (festa > 0 ? 0.55 : 0.22) * (0.7 + 0.3 * Math.sin(time * 3 + i));
    });
  });
}

// ------------------------------------------------------------------ cena por cena
// x, y = pé do enfeite no chão. s = tamanho. ceu: false = lugar fechado (sem fogos).
const CENAS = {
  superquadra: { mesa: [1470, 830, 0.95], baloes: [[800, 805, 0.9], [1012, 805, 0.9]], relogio: [1860, 830, 0.9], extra: (ctx) => janelasSuperquadra(ctx, [OURO, [0xffffff], [0xffd23f], [0xffffff, 0x9fd8ff]]) },
  esplanada: { ano: [2140, 830, 0.95], relogio: [1120, 815, 0.95], fogos: [2600, 850], baloes: [[820, 805, 0.9]] },
  catedral: { fogos: [1290, 850], baloes: [[2700, 850, 0.95]] },
  lago: { fogos: [1000, 945], baloes: [[1950, 915, 0.9]] },
  parque: { mesa: [1470, 830, 0.95] },
  'agua-mineral': { baloes: [[2760, 820, 0.95]] },
  torre: { ano: [2210, 830, 0.7], relogio: [1890, 830, 0.9], fogos: [1370, 850], baloes: [[560, 830, 0.9]] },
  arvense: { mesa: [1360, 830, 0.9], baloes: [[980, 815, 0.85], [2520, 825, 0.85]] },
  planetario: { baloes: [[1050, 820, 0.9]], fogos: [1765, 845] },
  aeroporto: { baloes: [[1030, 860, 0.9], [1830, 860, 0.9]] },
  'aeroporto-saguao': { ceu: false, baloes: [[1165, 830, 0.8]] },
  'torre-digital': { fogos: [620, 850], baloes: [[1500, 830, 0.9]] },
  'sao-jorge': { baloes: [[660, 822, 0.9]] },
  cachoeira: { baloes: [[470, 930, 0.8]] },
  'parque-nacional': { baloes: [[950, 815, 0.85]] },
  'vale-da-lua': { ceu: false, baloes: [[330, 930, 0.8]] },
  pastelaria: { ceu: false, baloes: [[1400, 810, 0.8]], globo: [1380, 330] },
  apartamento: { ceu: false, mesa: [805, 850, 0.8], globo: [860, 330] },
  'arvense-sala': { ceu: false, baloes: [[1890, 800, 0.8]], globo: [1000, 330] },
};

export function decorarAnoNovo(ctx, scene) {
  if (!ANO_NOVO) return;
  const c = CENAS[scene.id];
  const ceu = !!c && c.ceu !== false;
  const fogos = criaFogos(ctx);
  estrelinhas(ctx, fogos, ceu);
  if (!c) return;
  enfeitarPostes(ctx, 'an_laco', OURO);
  if (c.relogio) relogio(ctx, criaContagem(ctx, fogos, ceu), ...c.relogio);
  if (c.ano) anoAceso(ctx, ...c.ano);
  if (c.mesa) mesa(ctx, ...c.mesa);
  if (c.fogos) caixaDeFogos(ctx, fogos, ...c.fogos);
  if (c.globo) globo(ctx, ...c.globo);
  for (const b of c.baloes || []) baloes(ctx, ...b);
  c.extra?.(ctx);
  // de noite, de vez em quando sobe um foguete sozinho (sem som)
  if (ceu) {
    let espera = 1;
    ctx.updaters.push((dt) => {
      if (!ctx.ehNoite) { espera = 1; return; }
      espera -= dt;
      if (espera <= 0) { espera = 1.8 + Math.random() * 2; fogos.noCeu({ som: false }); }
    });
  }
}

// Estrelinha: solta faíscas na mão de quem segura. Tocar em quem segura solta um foguete.
function estrelinhas(ctx, fogos, ceu) {
  let t = 0;
  ctx.itemActions.estrelinha = (c) => {
    c.cheer();
    if (!ceu) { confete(ctx, c.root.x, c.root.y - 260, 14); ctx.sfx.magic(); return; }
    const v = ctx.tela;
    fogos.solta(c.root.x + (c.facing || 1) * 40, c.root.y - 200, v.y + v.h * (0.24 + Math.random() * 0.14));
  };
  ctx.updaters.push((dt) => {
    t -= dt;
    if (t > 0) return;
    t = 0.07;
    for (const it of ctx.items) {
      if (it.type !== 'estrelinha' || it.sprite.destroyed) continue;
      const s = it.sprite, tx = s.texture;
      const p = ctx.world.toLocal({ x: -s.anchor.x * tx.width, y: (0.1 - s.anchor.y) * tx.height }, s);
      const q = ctx.world.toLocal({ x: (1 - s.anchor.x) * tx.width, y: (0.1 - s.anchor.y) * tx.height }, s);
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 120;
        fogos.faisca(fogos.frente, (p.x + q.x) / 2, (p.y + q.y) / 2, Math.cos(a) * v, Math.sin(a) * v, OURO[i], { vida: 0.35 + Math.random() * 0.2, tam: 20, peso: 160 });
      }
    }
  });
}
