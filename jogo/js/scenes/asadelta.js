// Minijogo: voo de asa-delta da Torre Digital até a Esplanada!
// A asa desce devagarinho o tempo todo; os bolsões de ar quente (colunas laranja,
// com uma nuvem em cima) fazem subir. Segure o dedo ACIMA da asa para planar mais
// devagar e ABAIXO para mergulhar. Urubus, passarinhos, drones, pipas e nuvens de
// chuva atrapalham o voo. Pousar no gramado da Esplanada = vitória.
// Tem motor próprio (como o gramado e a trilha) para rodar leve no tablet.
// Escala: 1 unidade do mundo = 1 metro (a Torre Digital fica a uns 15 km da Esplanada).
import { Application, Container, Graphics, Text, Texture, TilingSprite } from 'pixi.js';
import { loadAll, sprite } from '../assets.js';
import { Character } from '../rig.js';
import { turma } from '../turma.js';
import { sfx } from '../sound.js';

const VIEW_H = 900;            // altura "lógica" da tela
const GROUND_Y = 800;          // onde fica o chão na tela quando a asa está baixa
const GLX = 430;               // posição da asa na tela (o mundo é que passa)
const ALT_MAX = 1750;          // teto (base das nuvens)
const FEET = 175;              // do pé da criança até o ponto onde ela se pendura na asa
const START = { x: 760, alt: 560 };
// Caminho: cerrado do Colorado → Lago Norte → Lago Paranoá → Esplanada
const REG = { hillEnd: 1250, slopeEnd: 1750, lagoNorte: 4600, lago: 7600, margem: 12200, esplanada: 13000, fim: 15900 };
const LAND_FROM = 13000;       // dali em diante dá para pousar
const TARGET = 14800;          // alvo de pouso, no gramado em frente ao Congresso
const CONGRESSO = 16700;
const HILL = 420;              // altura do morro da torre
const BEST_KEY = 'mundo-candango-asadelta-recorde';
const RETURN = '?cena=torre-digital&x=2200';
const KIDS = Object.fromEntries(turma().map((t) => [t.name, t.look]));
// bolsões de ar quente: centro, largura, força (subida em m/s * 10) e teto
const THERMALS = [
  { x: 2100, w: 380, power: 260, top: 1300 },
  { x: 4300, w: 360, power: 270, top: 1450 },
  { x: 6700, w: 360, power: 280, top: 1600 },
  { x: 9700, w: 320, power: 200, top: 1150 },   // sobre a água a térmica é mais fraca
  { x: 12500, w: 340, power: 240, top: 1050 },
];

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;

function groundAt(x) {
  if (x < REG.hillEnd) return HILL;
  if (x < REG.slopeEnd) { const k = (x - REG.hillEnd) / (REG.slopeEnd - REG.hillEnd); return HILL * (0.5 + Math.cos(k * Math.PI) / 2); }
  return 0;
}
const overWater = (x) => x > REG.lago && x < REG.margem;
const regionName = (x) => (x < REG.lagoNorte ? 'no cerrado' : x < REG.lago ? 'no Lago Norte' : x < REG.margem ? 'no Lago Paranoá' : 'antes da Esplanada');

// ------------------------------------------------------------- texturas
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d'));
  return Texture.from(cv);
}
// morros azulados bem ao longe (repete)
// (4 linhas transparentes embaixo: o TilingSprite repete a imagem e a borda vazaria em cima)
const farTex = () => canvasTex(1024, 264, (g) => {
  g.fillStyle = '#b4cadb';
  g.beginPath(); g.moveTo(0, 260);
  for (let x = 0; x <= 1024; x += 8) g.lineTo(x, 120 + Math.sin(x / 1024 * Math.PI * 2) * 40 + Math.sin(x / 1024 * Math.PI * 6) * 18);
  g.lineTo(1024, 260); g.fill();
  g.fillStyle = '#9dbf86';
  g.beginPath(); g.moveTo(0, 260);
  for (let x = 0; x <= 1024; x += 8) g.lineTo(x, 190 + Math.sin(x / 1024 * Math.PI * 4 + 1) * 22);
  g.lineTo(1024, 260); g.fill();
});
// riscos de chuva (repete para baixo)
const rainTex = () => canvasTex(128, 128, (g) => {
  g.strokeStyle = 'rgba(200,220,255,.8)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const x = Math.random() * 128, y = Math.random() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 22); g.stroke(); }
});

// ------------------------------------------------------------- desenhos
function bubble() {
  const g = new Graphics().circle(0, 0, 10).fill({ color: 0xfff1c4, alpha: 0.55 }).stroke({ width: 3, color: 0xffffff, alpha: 0.8 });
  return g;
}
function sailboat(c) {
  const g = new Graphics();
  g.poly([-40, 0, 40, 0, 28, 16, -28, 16]).fill(0xffffff).stroke({ width: 3, color: 0x3a3350 });
  g.moveTo(0, 0).lineTo(0, -90).stroke({ width: 4, color: 0x3a3350 });
  g.poly([4, -86, 4, -6, 50, -6]).fill(c).stroke({ width: 3, color: 0x3a3350 });
  return g;
}
function alvo() {
  const g = new Graphics();
  g.ellipse(0, 6, 190, 34).fill({ color: 0xffffff, alpha: 0.9 });
  g.ellipse(0, 6, 140, 25).fill(0xe63946);
  g.ellipse(0, 6, 90, 16).fill(0xffffff);
  g.ellipse(0, 6, 40, 8).fill(0xe63946);
  return g;
}
function biruta() {
  const c = new Container();
  const g = new Graphics().rect(-5, -200, 10, 200).fill(0x9aa3ad);
  const s = new Graphics();
  for (let i = 0; i < 4; i++) s.poly([i * 26, -12 + i * 2, i * 26 + 26, -10 + i * 2, i * 26 + 26, 10 - i * 2, i * 26, 12 - i * 2]).fill(i % 2 ? 0xffffff : 0xff7a1a);
  s.position.set(4, -190);
  s.label = 'sock';
  c.addChild(g, s);
  return c;
}

// ------------------------------------------------------------------ jogo
export default {
  id: 'asadelta',
  title: 'Voo de asa-delta',
  emoji: '🪂',
  hidden: true,
  art: ['td', 'es'], // asa, torre e bichos (td_) + Congresso e prédios da Esplanada (es_)
  tip: 'Entre nas colunas de ar quente para subir · segure o dedo acima da asa para planar, abaixo para mergulhar · desvie dos urubus, pipas, drones e da chuva!',

  async play() {
    for (const id of ['spawn', 'night']) document.getElementById(id).style.display = 'none';
    const hud = document.querySelector('.hud');
    const back = document.createElement('a');
    back.className = 'btn';
    back.href = RETURN;
    back.innerHTML = '🪂 <span class="hide-sm">Torre Digital</span>';
    hud.insertBefore(back, hud.children[1]);
    const scoreEl = document.getElementById('score');
    const cheerEl = document.getElementById('cheer');

    const bar = document.querySelector('#loading .bar i');
    const LOW = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3 || /[?&]leve\b/.test(location.search);
    const app = new Application();
    await app.init({ resizeTo: window, background: '#8fd0f6', antialias: !LOW, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, LOW ? 1.25 : 1.5) });
    document.getElementById('game').appendChild(app.canvas);
    const gl = app.renderer.gl;
    const maxTex = Math.min(4096, gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 4096);
    await loadAll('./assets/', (p) => { bar.style.width = `${Math.round(p * 100)}%`; }, maxTex, { art: this.art, maxRes: LOW ? 1.5 : 3 });

    // --------------------------------------------------------- camadas
    const skyS = sprite('sky_day');
    const root = new Container();          // coordenadas lógicas (altura 900)
    app.stage.addChild(skyS, root);
    app.stage.eventMode = 'static';
    app.stage.hitArea = app.screen;
    const farHills = new TilingSprite({ texture: farTex(), width: 4000, height: 260 });
    const skyClouds = new Container();
    const world = new Container();          // x = metros; y = -altura
    const ui = new Container();
    root.addChild(farHills, skyClouds, world, ui);
    const back0 = new Container();          // chão, água e cenário
    const thermLayer = new Container();
    const objLayer = new Container();
    const front = new Container();
    world.addChild(back0, thermLayer, objLayer, front);

    const decor = [];                       // coisas paradas (mostradas só quando perto)
    const add = (node, x, layer = back0) => { node.x = x; layer.addChild(node); decor.push(node); return node; };
    const put = (name, x, y, s = 1, ax = 0.5, ay = 1) => { const sp = sprite(name, ax, ay); sp.scale.set(sp.scale.x * s, sp.scale.y * s); sp.y = y; return add(sp, x); };

    for (let i = 0; i < 6; i++) {
      const c = sprite('cloud', 0.5, 0.5);
      c.scale.set(rand(0.6, 1.1));
      c.position.set(i * 400 + rand(0, 200), rand(80, 360));
      skyClouds.addChild(c);
    }

    // ---- chão por trechos (pintado uma vez)
    const terrain = new Graphics();
    back0.addChild(terrain);
    // morro da torre + cerrado
    terrain.poly([0, 400, 0, -HILL, REG.hillEnd, -HILL,
      ...Array.from({ length: 21 }, (_, i) => { const x = REG.hillEnd + (i / 20) * (REG.slopeEnd - REG.hillEnd); return [x, -groundAt(x)]; }).flat(),
      REG.lago, 0, REG.lago, 400]).fill(0x9cc765);
    terrain.rect(0, -HILL - 6, REG.hillEnd, 10).fill(0xb6d679);
    terrain.rect(REG.slopeEnd, -4, REG.lago - REG.slopeEnd, 8).fill(0xb6d679);
    terrain.rect(0, 30, REG.lago, 400).fill(0x84b155);
    // estradinha de terra vermelha no cerrado e ruas do Lago Norte
    terrain.rect(REG.slopeEnd, 40, REG.lagoNorte - REG.slopeEnd, 26).fill(0xc9774a);
    terrain.rect(REG.lagoNorte, 40, REG.lago - REG.lagoNorte - 120, 26).fill(0x8b8f99);
    // lago
    terrain.rect(REG.lago - 120, -2, 120, 400).fill(0xe8d6a8); // prainha
    terrain.rect(REG.lago, 6, REG.margem - REG.lago, 400).fill(0x3fa4dc);
    terrain.rect(REG.lago, -2, REG.margem - REG.lago, 12).fill(0x6cc6ee);
    terrain.rect(REG.margem, -2, 120, 400).fill(0xe8d6a8);
    // margem e Esplanada (gramado listrado)
    terrain.rect(REG.margem + 120, 0, REG.fim + 2000 - REG.margem, 400).fill(0x7cc04f);
    for (let x = REG.esplanada; x < REG.fim + 1500; x += 240) terrain.rect(x, 0, 120, 400).fill(0x6cb244);
    terrain.rect(REG.margem + 120, -4, REG.fim + 2000 - REG.margem, 8).fill(0x9fd86a);
    terrain.rect(REG.margem + 120, 44, REG.esplanada - REG.margem - 120, 26).fill(0x8b8f99);

    // ---- cenário
    // Torre Digital e a rampa no alto do morro
    put('td_torre', 420, -HILL + 20, 0.8);
    put('td_placa', 150, -HILL + 26, 0.7);
    put('td_rampa', 760, -HILL + 24, 0.9);
    // cerrado: árvores tortas, ipês, cupinzeiros, canelas-de-ema
    for (let x = 1900; x < REG.lagoNorte; x += rand(260, 520)) {
      const k = pick(['arvore_torta', 'td_ipe', 'cupinzeiro', 'canela_ema', 'bush']);
      put(k, x, 30, k === 'arvore_torta' ? 0.7 : 0.9);
    }
    for (let x = 1300; x < REG.hillEnd + 100; x += 300) put('capim', x - 1000, -HILL + 26);
    // Lago Norte: casinhas e árvores
    for (let x = REG.lagoNorte + 100; x < REG.lago - 200; x += rand(240, 380)) {
      if (Math.random() < 0.65) put('td_casa', x, 40, rand(0.8, 1));
      else put(pick(['td_ipe', 'bush']), x, 40, 0.8);
    }
    // lago: veleiros
    for (let x = REG.lago + 500; x < REG.margem - 300; x += rand(900, 1400)) {
      const b = sailboat(pick([0xffd166, 0xff8fb1, 0xffffff, 0x7bdcff]));
      b.y = 20;
      add(b, x);
    }
    // Esplanada: prédios ao fundo, postes, Congresso, biruta e o alvo
    for (let x = REG.esplanada - 600; x < REG.fim + 1200; x += 1500) put('es_far', x, 0, 0.8, 0, 1);
    for (let x = REG.esplanada + 200; x < CONGRESSO - 600; x += 600) put('lamp', x, 40, 0.8);
    const cong = new Container();
    const cg = sprite('es_congresso', 0.5, 1);
    const pr = sprite('es_prato', 0.5, 1); pr.position.set(-270, -158);
    const cu = sprite('es_cupula', 0.5, 1); cu.position.set(310, -158);
    cong.addChild(cg, pr, cu);
    cong.scale.set(0.8);
    cong.y = 10;
    add(cong, CONGRESSO);
    const target = alvo();
    add(target, TARGET);
    const sock = biruta();
    sock.y = 30;
    add(sock, TARGET - 420);

    // ---- bolsões de ar quente
    const thermals = THERMALS.map((t) => {
      const c = new Container();
      c.x = t.x;
      const g0 = groundAt(t.x);
      const col = sprite('td_termica', 0.5, 1);
      col.width = t.w; col.height = t.top - g0 + 80;
      col.y = -g0;
      const cl = sprite('cloud', 0.5, 0.75);
      cl.scale.set(cl.scale.x * 1.7, cl.scale.y * 1.5);
      cl.y = -t.top - 40;
      const bubbles = Array.from({ length: LOW ? 8 : 14 }, () => {
        const b = bubble();
        b.position.set(rand(-t.w * 0.38, t.w * 0.38), -rand(g0, t.top));
        b.vy = rand(160, 260);
        b.scale.set(rand(0.6, 1.3));
        return b;
      });
      c.addChild(col, ...bubbles, cl);
      thermLayer.addChild(c);
      return { ...t, node: c, col, bubbles, g0, hint: false };
    });

    // ----------------------------------------------------------- asa e criança
    const glider = new Container();
    const asa = sprite('td_asa', 0.5, 96 / 240);
    const strap = new Graphics();
    let kid = null;
    glider.addChild(strap, asa);
    glider.scale.set(0.55);
    objLayer.addChild(glider);

    // ----------------------------------------------------------- estado
    const objs = [];
    const drops = [];                       // gotinhas do splash no lago
    let state = 'menu';
    let gx = START.x, alt = START.alt, vx = 0, vy = 0;
    let ctrl = 0, hold = null, keyCtrl = 0;
    let hurt = 0, tumble = 0, hits = 0, nextAt = 0, time = 0, endT = 0;
    let best = Number(localStorage.getItem(BEST_KEY)) || 0;
    let viewW = 1600, camBottom = 0;
    let inThermal = false, under = null, result = null;

    const kmLeft = () => Math.max(0, (TARGET - gx) / 1000);
    function hudText() {
      scoreEl.hidden = state !== 'fly';
      scoreEl.textContent = `🏛️ ${kmLeft().toFixed(1).replace('.', ',')} km  ·  ${hits ? '💥'.repeat(Math.min(hits, 5)) : '✨'}`;
    }
    function cheer(text, wx, walt) {
      const p = world.toGlobal({ x: wx, y: -walt });
      cheerEl.textContent = text;
      cheerEl.style.left = `${p.x}px`;
      cheerEl.style.top = `${p.y}px`;
      cheerEl.classList.remove('go');
      void cheerEl.offsetWidth;
      cheerEl.classList.add('go');
    }

    // --------------------------------------------------------------- menu
    const menu = document.createElement('div');
    menu.id = 'mg-menu';
    document.body.appendChild(menu);
    const starsFor = (h) => (h <= 1 ? 3 : h <= 3 ? 2 : 1);
    function showMenu() {
      hudText();
      const names = Object.keys(KIDS);
      let h2 = '🪂 Voo de asa-delta', p = 'Saia da <b>Torre Digital</b> e voe até a <b>Esplanada</b>!<br>Entre nas <b>colunas de ar quente</b> 🔆 para subir.<br>Segure o dedo <b>acima</b> da asa para planar, <b>abaixo</b> para mergulhar.<br>Cuidado com urubus, pipas, drones e nuvens de chuva!';
      if (result?.ok) {
        const st = starsFor(hits);
        h2 = `${'⭐'.repeat(st)}${'☆'.repeat(3 - st)} Pousou na Esplanada!`;
        p = `${result.dist < 250 ? 'Bem no alvo! 🎯' : 'Que voo!'} Voou 15 km${hits ? ` e levou ${hits} susto${hits > 1 ? 's' : ''}` : ' sem nenhum susto'}.`;
      } else if (result) {
        h2 = result.water ? '💦 Splash!' : '🌾 Pousou antes!';
        p = result.water ? 'A asa caiu no Lago Paranoá… o barquinho já vem buscar!<br>Pegue mais <b>ar quente</b> antes de atravessar o lago.' : `Pousou ${regionName(result.x)}.<br>Faltavam ${kmLeft().toFixed(1).replace('.', ',')} km. Procure as colunas de <b>ar quente</b>!`;
      }
      menu.innerHTML = `<div class="card">
        <h2>${h2}</h2>
        <p>${p}${best ? `<br><small>Melhor voo: ${'⭐'.repeat(best)}</small>` : ''}</p>
        <p class="who">${result ? 'Voar de novo:' : 'Quem vai voar?'}</p>
        <div class="row">${names.map((n) => `<button class="btn big" data-kid="${n}">🪂 ${n}</button>`).join('')}</div>
        ${result?.ok ? '<a class="btn" href="?cena=esplanada&x=1150">🏛️ Passear na Esplanada</a>' : ''}
        <a class="btn" href="${RETURN}">🪂 Voltar para a Torre Digital</a>
      </div>`;
      menu.hidden = false;
    }
    menu.addEventListener('click', (e) => {
      const b = e.target.closest('[data-kid]');
      if (!b) return;
      sfx.magic();
      start(b.dataset.kid);
    });

    function setKid(name) {
      if (kid) kid.root.destroy({ children: true });
      kid = new Character(name, { ...KIDS[name] }, 0, 0);
      kid.hit.eventMode = 'none';
      kid.pose = 'sit';
      kid.seat = { kind: 'asa' };
      kid.root.position.set(14, 255 - kid.hipY * kid.size);
      glider.addChildAt(kid.root, 1);
      strap.clear().moveTo(0, 0).lineTo(-6, 150).stroke({ width: 7, color: 0x3a3f4c });
    }

    function start(name) {
      menu.hidden = true;
      for (const o of objs) o.node.destroy({ children: true });
      objs.length = 0;
      setKid(name);
      state = 'fly';
      result = null;
      gx = START.x; alt = START.alt; vx = 200; vy = 0;
      hurt = 0; tumble = 0; hits = 0; nextAt = 2500; endT = 0;
      ctrl = 0; hold = null; inThermal = false;
      hudText();
      sfx.whoosh();
    }

    // ------------------------------------------------------------ controle
    // dedo acima da asa = planar (desce devagar), abaixo = mergulhar (desce rápido e acelera)
    const gliderScreenY = () => world.toGlobal({ x: gx, y: -alt }).y;
    const readCtrl = (y) => {
      const s = root.scale.y;
      const mid = gliderScreenY() - 110 * s;      // meio da asa + criança
      return y < mid - 40 * s ? -1 : y > mid + 90 * s ? 1 : 0;
    };
    app.stage.on('pointerdown', (e) => { hold = e.pointerId; ctrl = readCtrl(e.global.y); });
    app.stage.on('pointermove', (e) => { if (hold === e.pointerId) ctrl = readCtrl(e.global.y); });
    const up = (e) => { if (hold === e.pointerId) { hold = null; ctrl = 0; } };
    app.stage.on('pointerup', up);
    app.stage.on('pointerupoutside', up);
    addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w') keyCtrl = -1;
      if (e.key === 'ArrowDown' || e.key === 's') keyCtrl = 1;
    });
    addEventListener('keyup', (e) => { if (['ArrowUp', 'ArrowDown', 'w', 's'].includes(e.key)) keyCtrl = 0; });

    // ------------------------------------------------------------ obstáculos
    const voo = [sprite('pombo_voo1').texture, sprite('pombo_voo2').texture];
    const uru = [sprite('td_urubu1').texture, sprite('td_urubu2').texture];
    const rainT = rainTex();
    function make(kind) {
      const c = new Container();
      switch (kind) {
        case 'urubu': { const s = sprite('td_urubu1', 0.5, 130 / 220); s.label = 'b'; c.addChild(s); break; }
        case 'passaros':
          for (const [x, y] of [[-50, -10], [30, 14], [10, -40], [70, -20]]) {
            const p = sprite('pombo_voo1', 0.5, 0.5);
            p.scale.x *= -0.8; p.scale.y *= 0.8;
            p.position.set(x, y);
            c.addChild(p);
          }
          break;
        case 'drone': {
          const s = sprite('td_drone', 0.5, 0.5);
          const h = new Graphics(); h.label = 'h';
          c.addChild(s, h);
          break;
        }
        case 'pipa': {
          const line = new Graphics(); line.label = 'line';
          const s = sprite('td_pipa', 0.5, 70 / 200); s.label = 'k';
          c.addChild(line, s);
          break;
        }
        case 'chuva': {
          const rain = new TilingSprite({ texture: rainT, width: 340, height: 100 });
          rain.label = 'rain'; rain.x = -170; rain.alpha = 0.85;
          const s = sprite('td_chuva', 0.5, 0.75);
          c.addChild(rain, s);
          break;
        }
      }
      return c;
    }
    const R = { urubu: 60, passaros: 75, drone: 55, pipa: 55 };
    function spawn(kind, x, a) {
      const node = make(kind);
      node.position.set(x, -a);
      objLayer.addChildAt(node, 0);
      const o = { kind, x, alt: a, a0: a, node, t: rand(0, 6), done: false, fly: 0, vx: kind === 'urubu' ? -70 : kind === 'passaros' ? -120 : 0 };
      if (kind === 'pipa') o.anchorX = x + rand(150, 300);
      objs.push(o);
      return o;
    }
    function spawnAhead() {
      const x = gx + viewW + 300;
      const lvl = clamp((gx - 2500) / 10000, 0, 1);
      const g = groundAt(x);
      const near = clamp(alt + rand(-160, 200), g + 160, ALT_MAX - 100);
      let kinds = x < REG.lagoNorte ? ['urubu', 'urubu', 'passaros', 'chuva'] : x < REG.lago ? ['pipa', 'pipa', 'drone', 'urubu', 'chuva'] : x < REG.margem ? ['chuva', 'passaros', 'urubu', 'drone'] : ['drone', 'pipa', 'passaros'];
      if (near > 650) kinds = kinds.filter((k) => k !== 'pipa');
      if (x > TARGET - 500) kinds = ['passaros'];
      const kind = pick(kinds);
      if (kind === 'chuva') spawn('chuva', x, clamp(alt + rand(140, 300), 500, ALT_MAX));
      else if (kind === 'pipa') spawn('pipa', x, clamp(near, 220, 600));
      else spawn(kind, x, near);
      nextAt = gx + rand(950, 1300) - lvl * 300;
    }

    function hit(o) {
      o.done = true;
      hits++;
      hurt = 1.6;
      tumble = 0.7;
      vx *= 0.7;
      sfx.trash();
      kid.squash = 1;
      if (o.kind === 'urubu' || o.kind === 'passaros') { o.fly = 1; sfx.whoosh(); }
      cheer(pick(['Opa!', 'Eita!', 'Xi!', 'Cuidado!']), gx, alt + 60);
      hudText();
    }

    function land(ok) {
      state = 'landed';
      result = { ok, x: gx, water: !ok && overWater(gx), dist: Math.abs(gx - TARGET) };
      if (ok) {
        sfx.magic();
        kid.cheer();
        const st = starsFor(hits);
        if (st > best) { best = st; localStorage.setItem(BEST_KEY, String(best)); }
        cheer(result.dist < 250 ? 'No alvo! 🎯' : 'Pousou! 🎉', gx, alt + 140);
      } else {
        if (result.water) {
          sfx.gole();
          for (let i = 0; i < 18; i++) {
            const d = new Graphics().circle(0, 0, rand(5, 11)).fill({ color: 0xffffff, alpha: 0.9 });
            d.position.set(gx + rand(-60, 60), -10);
            d.vx = rand(-220, 220); d.vy = rand(-620, -300); d.life = rand(0.7, 1.1);
            front.addChild(d);
            drops.push(d);
          }
        } else sfx.drop();
        kid.squash = 1;
      }
      setTimeout(showMenu, ok ? 1600 : 1300);
    }

    // ---------------------------------------------------------- medidores
    // barra do caminho (Torre Digital → Esplanada) e altímetro na direita
    const meter = new Graphics();
    const label = (t, size = 34) => { const x = new Text({ text: t, style: { fontFamily: 'Baloo 2, sans-serif', fontSize: size, fontWeight: '800', fill: 0x2b2340 } }); x.anchor.set(0.5); return x; };
    const iStart = label('🗼'), iEnd = label('🏛️'), iMe = label('🪂', 40), iAlt = label('🪂', 30);
    ui.addChild(meter, iStart, iEnd, iMe, iAlt);
    function drawMeters() {
      const x0 = 150, x1 = viewW - 200, y = 140;
      meter.clear();
      meter.roundRect(x0, y - 9, x1 - x0, 18, 9).fill({ color: 0xffffff, alpha: 0.75 });
      const segs = [[START.x, REG.lagoNorte, 0xc9b15a], [REG.lagoNorte, REG.lago, 0x9cc765], [REG.lago, REG.margem, 0x3fa4dc], [REG.margem, TARGET, 0x6cb244]];
      const px = (wx) => x0 + clamp((wx - START.x) / (TARGET - START.x), 0, 1) * (x1 - x0);
      for (const [a, b, c] of segs) meter.rect(px(a), y - 5, px(b) - px(a), 10).fill(c);
      iStart.position.set(x0 - 34, y); iEnd.position.set(x1 + 38, y);
      iMe.position.set(px(gx), y - 8);
      // altímetro
      const ax = viewW - 60, top = 230, bot = 820;
      meter.roundRect(ax - 12, top, 24, bot - top, 12).fill({ color: 0xffffff, alpha: 0.7 });
      meter.roundRect(ax - 12, bot - 14, 24, 14, 7).fill(overWater(gx) ? 0x3fa4dc : 0x7cc04f);
      const ay = bot - ((alt - groundAt(gx)) / ALT_MAX) * (bot - top);
      iAlt.position.set(ax, clamp(ay, top, bot));
    }

    // ---------------------------------------------------------- tela
    function layout() {
      const W = app.screen.width, H = app.screen.height;
      const s = H / VIEW_H;
      root.scale.set(s);
      viewW = W / s;
      skyS.width = W; skyS.height = H;
      app.stage.hitArea = app.screen;
    }

    // ------------------------------------------------------------- loop
    app.ticker.add((tk) => {
      const dt = Math.min(tk.deltaMS / 1000, 0.05);
      time += dt;
      layout();
      const c = keyCtrl || (hold != null ? ctrl : 0);

      if (state === 'fly') {
        // voo: velocidade para frente e afundamento dependem do comando
        let lift = 0;
        inThermal = false;
        for (const t of thermals) {
          const d = Math.abs(gx - t.x) / (t.w / 2);
          if (d < 1 && alt < t.top) {
            lift += t.power * Math.min(1, 1.4 * (1 - d * d)) * Math.min(1, (t.top - alt) / 220);
            // dentro do ar quente a asa "rodeia" (anda bem devagar) enquanto sobe,
            // até chegar perto do teto da térmica (ou até mergulhar para sair)
            if (alt < t.top - 140 && c <= 0) inThermal = true;
            if (!t.hint) { t.hint = true; cheer('Ar quente! ⬆', gx, alt + 120); sfx.hop(); }
          }
        }
        const vxT = inThermal ? 70 : c < 0 ? 190 : c > 0 ? 340 : 250;
        vx = lerp(vx, vxT, Math.min(1, dt * (inThermal ? 3 : 1.8)));
        let sink = c < 0 ? 24 : c > 0 ? 190 : 58;
        under = null;
        for (const o of objs) {
          if (o.kind === 'chuva' && Math.abs(gx - o.x) < 170 && alt < o.alt - 40) { under = o; sink += 170; }
        }
        if (tumble > 0) sink += 260;
        if (gx > REG.fim) sink += 200 + (gx - REG.fim) * 0.8;   // chegou no Congresso: hora de pousar!
        vy = lerp(vy, lift - sink, Math.min(1, dt * 3));
        alt = Math.min(ALT_MAX, alt + vy * dt);
        gx += vx * dt;
        if (gx >= nextAt && gx < TARGET) spawnAhead();
        const g = groundAt(gx);
        if (alt <= g) { alt = g; land(gx >= LAND_FROM); }
        hudText();
      } else if (state === 'landed') {
        vx = Math.max(0, vx - dt * (result.water ? 600 : 260));
        gx += vx * dt;
        alt = result.water ? Math.max(-90, alt - dt * 120) : groundAt(gx);
      }
      tumble = Math.max(0, tumble - dt);
      hurt = Math.max(0, hurt - dt);

      // câmera: a asa fica no meio, mas o chão nunca sobe além do pé da tela
      const want = Math.max(0, alt - 400);
      camBottom = state === 'menu' ? want : lerp(camBottom, want, Math.min(1, dt * 4));
      world.position.set(GLX - gx, GROUND_Y + camBottom);
      farHills.tilePosition.x = -gx * 0.06;
      farHills.width = viewW + 20;
      farHills.position.set(-10, GROUND_Y - 260 + camBottom * 0.15 + 20);
      for (const cl of skyClouds.children) {
        cl.x -= (vx * 0.12 + 6) * dt;
        if (cl.x < -250) { cl.x = viewW + 250; cl.y = rand(80, 360); }
        cl.y += 0;
      }
      skyClouds.y = camBottom * 0.25;

      // mostra só o que está perto da tela (leve no tablet)
      const L = gx - GLX - 900, Rr = gx - GLX + viewW + 900;
      for (const d of decor) d.visible = d.x > L && d.x < Rr;
      for (const t of thermals) {
        t.node.visible = t.x > L && t.x < Rr;
        if (!t.node.visible) continue;
        t.col.alpha = 0.85 + Math.sin(time * 2 + t.x) * 0.15;
        for (const b of t.bubbles) {
          b.y -= b.vy * dt;
          b.x += Math.sin(time * 3 + b.vy) * 20 * dt;
          if (-b.y > t.top) { b.y = -t.g0 - rand(0, 60); b.x = rand(-t.w * 0.38, t.w * 0.38); }
        }
      }
      const sk = sock.getChildByLabel('sock');
      sk.rotation = Math.sin(time * 2) * 0.08 + 0.1;

      // asa-delta
      if (kid) {
        const pitch = tumble > 0 ? Math.sin(tumble * 28) * 0.4 * tumble : state === 'fly' ? (c < 0 ? -0.12 : c > 0 ? 0.24 : 0.04) + Math.sin(time * 2.4) * 0.025 + (under ? Math.sin(time * 30) * 0.05 : 0) : 0;
        glider.rotation = lerp(glider.rotation, pitch, Math.min(1, dt * 6));
        glider.position.set(gx, -alt - FEET);
        glider.alpha = hurt > 0 && state === 'fly' ? (Math.sin(time * 30) > 0 ? 1 : 0.4) : 1;
        glider.visible = true;
        kid.update(dt);
      } else {
        glider.visible = false;
      }

      // obstáculos
      for (let i = objs.length - 1; i >= 0; i--) {
        const o = objs[i];
        o.t += dt;
        o.x += o.vx * dt;
        switch (o.kind) {
          case 'urubu': {
            o.alt = o.a0 + Math.sin(o.t * 1.3) * 50;
            const b = o.node.getChildByLabel('b');
            b.texture = Math.sin(o.t * (o.fly ? 16 : 4)) > 0 ? uru[0] : uru[1];
            break;
          }
          case 'passaros':
            o.alt = o.a0 + Math.sin(o.t * 2) * 30;
            o.node.children.forEach((p, k) => { p.texture = Math.sin(time * 22 + k) > 0 ? voo[0] : voo[1]; });
            break;
          case 'drone': {
            o.alt = o.a0 + Math.sin(o.t * 2.2) * 40;
            o.x += Math.sin(o.t * 0.8) * 60 * dt;
            const h = o.node.getChildByLabel('h');
            const w = 22 + Math.abs(Math.sin(time * 40)) * 18;
            h.clear().ellipse(-50, -25, w, 4).fill({ color: 0x3a3f4c, alpha: 0.5 }).ellipse(50, -25, w, 4).fill({ color: 0x3a3f4c, alpha: 0.5 });
            break;
          }
          case 'pipa': {
            const sway = Math.sin(o.t * 1.6) * 40;
            o.alt = o.a0 + Math.sin(o.t * 2.3) * 30;
            const k = o.node.getChildByLabel('k');
            k.x = sway; k.rotation = Math.sin(o.t * 1.6) * 0.25;
            const line = o.node.getChildByLabel('line');
            line.clear().moveTo(sway, 0).quadraticCurveTo((o.anchorX - o.x) * 0.4, o.alt * 0.5, o.anchorX - o.x, o.alt - groundAt(o.anchorX)).stroke({ width: 2, color: 0x3a3350, alpha: 0.7 });
            break;
          }
          case 'chuva': {
            const rain = o.node.getChildByLabel('rain');
            rain.height = Math.max(10, o.alt - groundAt(o.x) - 30);
            rain.y = 20;
            rain.tilePosition.y += dt * 520;
            break;
          }
        }
        if (o.fly > 0) { o.fly += dt; o.alt += dt * 300; o.vx = -300; }
        o.node.position.set(o.x, -o.alt);
        // colisão (a asa e a criança formam um círculo em volta do meio)
        if (!o.done && state === 'fly' && R[o.kind] && hurt <= 0) {
          const kx = o.kind === 'pipa' ? o.x + Math.sin(o.t * 1.6) * 40 : o.x;
          if (Math.hypot(kx - gx, (o.alt - (alt + 110))) < R[o.kind] + 75) hit(o);
        }
        if (o.x < gx - GLX - 600 || o.fly > 3) {
          o.node.destroy({ children: true });
          objs.splice(i, 1);
        }
      }
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.life -= dt; d.vy += 1400 * dt;
        d.x += d.vx * dt; d.y += d.vy * dt;
        d.alpha = Math.min(1, d.life * 3);
        if (d.life <= 0) { d.destroy(); drops.splice(i, 1); }
      }
      drawMeters();
    });

    layout();
    document.getElementById('loading').remove();
    // antes de escolher a criança, a asa fica parada na rampa
    setKid(Object.keys(KIDS)[0]);
    showMenu();
    window.__asadelta = {
      get state() { return state; }, get gx() { return gx; }, get alt() { return alt; }, get hits() { return hits; },
      set gx(v) { gx = v; }, set alt(v) { alt = v; }, start, spawn, objs,
    };
  },
};
