// Motor das cenas do Mundo Candango (PixiJS): câmera, toque, personagens, itens, bichos,
// lugares para sentar, bicicletas, piscinas, cesta de basquete e dia/noite.
// Cada cena (js/scenes/*.js) só descreve o cenário e chama as funções deste contexto.
import { Application, Container, Graphics, Sprite, Text, Texture, ColorMatrixFilter, Rectangle } from 'pixi.js';
import { loadAll, sprite } from './assets.js';
import { Character, SKINS, HAIR_COLORS, HAIR_STYLES, ACCESSORIES, BODIES, TOPS, JACKETS, BOTTOMS, SHOES, EYES, MOUTHS, GLASSES, BAGS, CLOTH_COLORS, JOBS, PAPEIS, ROSTOS, rostoPadrao, topDe, LINHA_DAGUA } from './rig.js';
import { Animal, loadFrames } from './animal.js';
import { sfx } from './sound.js';
import { savedLooks, saveLook, novos, lookOf, criar, remover, MAX_NOVOS, sobrenome, salvarSobrenome, turma } from './turma.js';
import { DEFAULT_JOB_ACTIONS, jobOf, speak } from './profissoes.js';
import { abreAtelie, atualizaTurma, botoesRoupas } from './atelie.js';
import { EPOCA } from './epoca.js';
import { guardarPostes, decorarNatal } from './natal.js';
import { decorarAnoNovo } from './anonovo.js';

const CREW_KEY = 'mundo-candango-na-cena'; // quem passa pela porta (sessionStorage)

export const ITEM_DEFS = {
  basquete: { file: 'item_basquete', grip: [0.5, 0.5], icon: '🏀', ball: true },
  bola: { file: 'item_bola', grip: [0.5, 0.5], icon: '⚽', ball: true },
  picole: { file: 'item_picole', grip: [0.5, 0.86], icon: '🍦', food: true },
  balao: { file: 'item_balao', grip: [0.5, 0.99], icon: '🎈' },
  pipoca: { file: 'item_pipoca', grip: [0.5, 0.8], icon: '🍿', food: true },
  camera: { file: 'item_camera', grip: [0.5, 0.75], icon: '📷' },
  flor: { file: 'item_flor', grip: [0.5, 0.8], icon: '💐' },
  pastel: { file: 'item_pastel', grip: [0.5, 0.6], icon: '🥟', food: true },
  livro: { file: 'item_livro', grip: [0.5, 0.7], icon: '📖' },
  caldo: { file: 'item_caldo', grip: [0.5, 0.7], icon: '🥤', food: true, drink: true },
  mala: { file: 'item_mala', grip: [0.5, 0.1], icon: '🧳' },
  passagem: { file: 'item_passagem', grip: [0.3, 0.6], icon: '🎫' },
  paodequeijo: { file: 'item_paodequeijo', grip: [0.5, 0.5], icon: '🧀', food: true },
  biscoito: { file: 'item_biscoito', grip: [0.5, 0.55], icon: '🍪', food: true, epoca: 'natal' },
  estrelinha: { file: 'item_estrelinha', grip: [0.5, 0.9], icon: '🎇', epoca: 'anonovo' },
  sucouva: { file: 'item_sucouva', grip: [0.5, 0.7], icon: '🥤', food: true, drink: true, epoca: 'anonovo', soNaMesa: true },
  uvas: { file: 'item_uvas', grip: [0.5, 0.3], icon: '🍇', food: true, epoca: 'anonovo' },
};
// O visual de cada personagem fica guardado (turma.js) e vale em todas as cenas.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rand = (a, b) => a + Math.random() * (b - a);
const GRAVITY = 2200;
const WORLD_H = 1000;
const SWIM_DEPTH = LINHA_DAGUA;  // quanto do corpo fica embaixo d'água

export async function startScene(scene) {
  const WORLD_W = scene.worldW;
  const WALK = scene.walk;

  // ---------------------------------------------------------- inicialização
  const bar = document.querySelector('#loading .bar i');
  // aparelho fraco (tablet antigo): menos nitidez e sem antialias, para abrir e rodar leve
  const LOW = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3 || /[?&]leve\b/.test(location.search);
  const app = new Application();
  await app.init({ resizeTo: window, background: '#8fd0f6', antialias: !LOW, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, LOW ? 1.25 : 2) });
  document.getElementById('game').appendChild(app.canvas);
  const gl = app.renderer.gl;
  const maxTex = Math.min(4096, gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 4096);
  await loadAll('./assets/', (p) => { bar.style.width = `${Math.round(p * 90)}%`; }, maxTex, { art: scene.art || [], maxRes: LOW ? 1.5 : 3 });

  // ----------------------------------------------------------------- camadas
  const sky = new Container();
  const skyDay = sprite('sky_day');
  const skyNight = sprite('sky_night');
  const stars = new Graphics();
  for (let i = 0; i < 90; i++) stars.circle(Math.random() * 1000, Math.random() * 520, rand(0.8, 2.4)).fill({ color: 0xffffff, alpha: rand(0.5, 1) });
  const sun = sprite('sun', 0.5, 0.5);
  const moon = sprite(scene.lua || 'moon', 0.5, 0.5);   // `scene.lua`: lua grande no lugar da comum
  sky.addChild(skyDay, skyNight, stars, sun, moon);

  const world = new Container();
  const lit = new Container();      // tudo que escurece à noite
  const lights = new Container();   // luzes (não escurecem)
  world.addChild(lit, lights);
  app.stage.addChild(sky, world);
  // Camadas só visuais: no PixiJS 8, sprites "passivos" por cima capturam o toque.
  sky.eventMode = lights.eventMode = 'none';
  lights.alpha = 0;

  const far = new Container();      // fundo com paralaxe
  far.eventMode = 'none';
  const clouds = Array.from({ length: Math.ceil(WORLD_W / 430) }, (_, i) => {
    const c = sprite('cloud', 0.5, 0.5);
    c.position.set(i * 480 + rand(0, 200), rand(90, 300));
    c.scale.set(rand(0.55, 1.1));
    c.speed = rand(8, 22);
    return c;
  });
  const backdrop = new Container(); // chão e construções (sem paralaxe)
  backdrop.eventMode = 'none';
  const actors = new Container();
  actors.sortableChildren = true;
  lit.addChild(far, backdrop, actors);

  // ------------------------------------------------------------ utilidades
  function place(name, x, y, z = y, ax = 0.5, ay = 1) {
    const s = sprite(name, ax, ay);
    s.position.set(x, y);
    s.zIndex = z;
    s.eventMode = 'none'; // decoração: não pode bloquear o toque em quem está atrás
    actors.addChild(s);
    return s;
  }
  const glowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,246,190,1)');
    gr.addColorStop(0.3, 'rgba(255,226,120,.5)');
    gr.addColorStop(1, 'rgba(255,226,120,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    return Texture.from(c);
  })();
  function addGlow(x, y, sz, alpha = 0.7) {
    const s = new Sprite(glowTex);
    s.anchor.set(0.5);
    s.position.set(x, y);
    s.width = s.height = sz;
    s.alpha = alpha;
    s.blendMode = 'add';
    lights.addChild(s);
    return s;
  }

  // Partículas (pétalas, confete, respingos)
  const particles = [];
  function burst(x, y, { n = 26, colors = [0xffffff], size = [7, 4], vx = [-30, 30], vy = [40, 110], life = [2.2, 3.6], gravity = 0, spread = [170, 80], z = 2000, shape = 'ellipse' } = {}) {
    for (let i = 0; i < n; i++) {
      const g = new Graphics();
      if (shape === 'rect') g.rect(-size[0], -size[1], size[0] * 2, size[1] * 2);
      else g.ellipse(0, 0, size[0], size[1]);
      g.fill(colors[i % colors.length]);
      g.position.set(x + rand(-spread[0], spread[0]), y + rand(-spread[1], spread[1]));
      g.zIndex = z;
      g.vx = rand(vx[0], vx[1]);
      g.vy = rand(vy[0], vy[1]);
      g.life = rand(life[0], life[1]);
      g.spin = rand(-6, 6);
      g.gravity = gravity;
      actors.addChild(g);
      particles.push(g);
    }
  }

  // --------------------------------------------------------------- contexto
  const ctx = {
    app, world, lit, lights, actors, far, backdrop, sprite, place, addGlow, burst, sfx, rand, clamp,
    WORLD_W, WALK, seats: [], pools: [], bikes: [], chars: [], items: [], animals: [], updaters: [],
    hoop: null,
    dropZones: [],
    itemDefs: ITEM_DEFS,          // as cenas podem acrescentar objetos próprios
    surfaces: [],                 // tampos onde dá para pôr objetos: { x1, x2, y, z }
    itemTaps: {},                 // toque num objeto solto: (it) => true se já cuidou do toque
    onItemDrop: [],               // soltar um objeto: (it, wp) => true se já cuidou dele
    // pedaço do mundo que está na tela agora
    get tela() { return { x: camX, y: camY, w: app.screen.width / viewScale, h: app.screen.height / viewScale }; },
    get ehNoite() { return !!nightTarget; },
    noite(liga) { if (!!nightTarget !== liga) document.getElementById('night').click(); },
    get dragItem() { return drag?.type === 'item' && drag.moved ? drag.item : null; },
    // "fonte" de objetos (caixa, saquinho de sementes…): arrastou, sai um objeto novo no dedo.
    // cria(wp) devolve o objeto (ou null, se não há nada para tirar).
    addSource(target, cria, aoTocar) {
      target.eventMode = 'static';
      target.cursor = 'grab';
      target.on('pointerdown', (e) => { e.stopPropagation(); begin({ type: 'fonte', cria, onTap: aoTocar }, e); });
    },
    onTap(target, fn) {
      target.eventMode = 'static';
      target.cursor = 'pointer';
      target.on('pointerdown', (e) => { e.stopPropagation(); begin({ type: 'pan', onTap: fn }, e); });
    },
    // arrastar algo da cena (ex.: móveis): h = { start?(wp), move(wp), end(wp), tap?(wp) }
    onDrag(target, h) {
      target.eventMode = 'static';
      target.cursor = 'grab';
      target.on('pointerdown', (e) => { e.stopPropagation(); begin({ type: 'custom', h }, e); });
    },
    // botão amarelo que flutua na cena ("Pular!", "Voar!")
    addBadge(x, y, texto, fn) {
      const b = new Container();
      const t = new Text({ text: texto, style: { fontFamily: 'Baloo 2, ui-rounded, system-ui, sans-serif', fontSize: 38, fontWeight: '800', fill: 0x2b2340 } });
      t.anchor.set(0.5);
      const bw = t.width + 48;
      b.addChild(new Graphics().roundRect(-bw / 2, -34, bw, 68, 34).fill(0xffd23f).stroke({ width: 5, color: 0x2b2340 }), t);
      b.position.set(x, y);
      b.zIndex = 99990;
      b.base = y;
      actors.addChild(b);
      ctx.onTap(b, fn);
      ctx.updaters.push((dt, time) => { b.y = b.base + Math.sin(time * 3) * 8; });
      return b;
    },
    entraNaAgua(c, x, y) { const p = inPool(x, y); if (p) startSwim(c, p, y); },
    saiDaAgua(c) { stopSwim(c, c.swim?.pool.exitY); },
    addChar, spawnItem, addAnimal, loadFrames, addBike, addBoat, addPool, addHoop, addDoor, goTo,
    clouds,
    // ação ao tocar numa criança segurando o item (as cenas podem acrescentar outras)
    itemActions: {
      camera(c) { c.cheer(); flash(); },
    },
    // ação da profissão ao tocar no personagem (as cenas do lugar certo trocam por uma especial)
    jobActions: {},
  };

  // flash de foto (tela branca rápida + clique)
  function flash() {
    let el = document.getElementById('flash');
    if (!el) {
      el = document.createElement('div');
      el.id = 'flash';
      el.style.cssText = 'position:fixed;inset:0;background:#fff;pointer-events:none;opacity:0;transition:opacity .45s ease-out;z-index:50';
      document.body.appendChild(el);
    }
    el.style.transition = 'none';
    el.style.opacity = '0.9';
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = 'opacity .45s ease-out'; el.style.opacity = '0'; }));
    sfx.click();
  }

  // -------------------------------------------------- balão de fala e ajudantes
  // Balão em cima da cabeça (some sozinho) e a voz do aparelho falando junto.
  const bubbles = [];
  ctx.say = (c, texto, { voz = true, dur = 2.6 } = {}) => {
    for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].c === c) { bubbles[i].box.destroy({ children: true }); bubbles.splice(i, 1); }
    const box = new Container();
    const t = new Text({ text: texto, style: { fontFamily: 'Baloo 2, ui-rounded, system-ui, sans-serif', fontSize: 34, fontWeight: '800', fill: 0x2b2340, wordWrap: true, wordWrapWidth: 420, align: 'center' } });
    t.anchor.set(0.5);
    const w = t.width + 40, h = t.height + 22;
    box.addChild(new Graphics().roundRect(-w / 2, -h / 2, w, h, 26).fill(0xffffff).stroke({ width: 5, color: 0x2b2340 })
      .poly([-14, h / 2 - 3, 14, h / 2 - 3, 0, h / 2 + 22]).fill(0xffffff), t);
    box.eventMode = 'none';
    box.zIndex = 99995;
    actors.addChild(box);
    bubbles.push({ c, box, life: dur, h });
    if (voz) speak(texto);
  };
  function updateBubbles(dt) {
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.life -= dt;
      if (b.life <= 0 || b.c.root.destroyed) { b.box.destroy({ children: true }); bubbles.splice(i, 1); continue; }
      const top = b.c.root.y - (250 + b.c.tall) * b.c.size;
      // não deixa o balão sair da tela (nem ficar embaixo da barra do topo)
      const viewW = app.screen.width / viewScale;
      const half = b.box.width / 2 + 12;
      b.box.position.set(clamp(b.c.root.x, camX + half, camX + viewW - half), Math.max(top - b.h / 2 - 10, camY + 90 / viewScale + b.h / 2));
      b.box.alpha = Math.min(1, b.life * 3);
    }
  }
  const free = (c) => !c.seat && !c.swim && c.pose !== 'held' && c.pose !== 'fall';
  // o guarda apita e a turma faz fila atrás dele
  ctx.fila = (g) => {
    const others = ctx.chars.filter((o) => o !== g && free(o)).sort((a, b) => Math.abs(a.root.x - g.root.x) - Math.abs(b.root.x - g.root.x));
    let dir = -g.facing || -1;
    if (g.root.x + dir * 110 * (others.length + 1) < WALK.left || g.root.x + dir * 110 * (others.length + 1) > WALK.right) dir = -dir;
    others.forEach((o, i) => {
      o.walkTo(clamp(g.root.x + dir * 115 * (i + 1), WALK.left, WALK.right), clamp(g.root.y, WALK.top, WALK.bottom));
      o.afterWalk = () => { o.facing = -dir; };
    });
  };
  // anda até um lugar e senta (sala de aula, foto da família…)
  ctx.goSit = (c, seat) => {
    c.walkTo(clamp(seat.x, WALK.left, WALK.right), clamp(seat.standY, WALK.top, WALK.bottom));
    c.afterWalk = () => { if (!seat.who && Math.abs(c.root.x - seat.x) < 40) { c.sitOn(seat); seat.onSit?.(c); } };
  };

  // ------------------------------------------------------------------ portas
  // Toque na porta (ou no balão "Entrar") e todo mundo vai para outra cena.
  // arriveX: onde as crianças aparecem na cena de destino (perto da porta de lá).
  function goTo(to, arriveX) {
    sfx.magic();
    // quem está na cena passa pela porta junto
    try { sessionStorage.setItem(CREW_KEY, JSON.stringify(ctx.chars.filter((c) => !c.figurante).map((c) => c.name))); } catch { /* sem armazenamento */ }
    const fade = document.createElement('div');
    fade.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;transition:opacity .3s;z-index:60;pointer-events:none';
    document.body.appendChild(fade);
    requestAnimationFrame(() => { fade.style.opacity = '1'; });
    setTimeout(() => { location.href = `?cena=${to}${arriveX != null ? `&x=${Math.round(arriveX)}` : ''}`; }, 320);
  }
  function addDoor({ x, y, w = 160, h = 260, to, arriveX, label = 'Entrar', icon = '🚪' }) {
    const hit = new Container();
    hit.position.set(x, y);
    hit.hitArea = new Rectangle(-w / 2, -h, w, h);
    hit.zIndex = y - 2;
    actors.addChild(hit);
    const badge = new Container();
    const t = new Text({ text: `${icon} ${label}`, style: { fontFamily: 'Baloo 2, ui-rounded, system-ui, sans-serif', fontSize: 34, fontWeight: '800', fill: 0x2b2340 } });
    t.anchor.set(0.5);
    const bw = t.width + 44;
    badge.addChild(new Graphics().roundRect(-bw / 2, -32, bw, 64, 32).fill(0xffffff).stroke({ width: 5, color: 0x2b2340 }), t);
    badge.position.set(x, y - h - 40);
    badge.zIndex = 99990;
    actors.addChild(badge);
    const go = () => goTo(to, arriveX);
    ctx.onTap(hit, go);
    ctx.onTap(badge, go);
    const by = badge.y;
    ctx.updaters.push((dt, time) => { badge.y = by + Math.sin(time * 3) * 8; });
    return { hit, badge };
  }

  // -------------------------------------------------------------- personagens
  function addChar(name, look, x, y) {
    const c = new Character(name, { ...look, ...savedLooks()[name] }, x, y);
    actors.addChild(c.root);
    c.hit.on('pointerdown', (e) => { e.stopPropagation(); begin({ type: 'char', char: c }, e); });
    ctx.chars.push(c);
    return c;
  }

  function addAnimal(opts) {
    const a = new Animal({ area: WALK, ...opts });
    actors.addChild(a.root);
    a.hit.on('pointerdown', (e) => { e.stopPropagation(); begin({ type: 'animal', animal: a }, e); });
    ctx.animals.push(a);
    return a;
  }

  function spawnItem(type, x, y, landY = y, z = null) {
    const def = ITEM_DEFS[type];
    const it = { type, def, holder: null, vx: 0, vy: 0, falling: y < landY, landY, z, sprite: sprite(def.file, 0.5, 1) };
    it.sprite.position.set(x, y);
    it.sprite.zIndex = z ?? y;
    it.sprite.eventMode = 'static';
    it.sprite.cursor = 'grab';
    it.sprite.on('pointerdown', (e) => { e.stopPropagation(); begin({ type: 'item', item: it }, e); });
    actors.addChild(it.sprite);
    ctx.items.push(it);
    return it;
  }
  ctx.giveItem = (holder, it) => {
    if (it.holder && it.holder !== holder) it.holder.releaseItem?.();
    it.flying = false;
    it.falling = false;
    it.z = null;
    it.plana = null;
    holder.hold(it);
  };

  // ------------------------------------------------------------- bicicletas
  // A bicicleta é um "lugar para sentar" que anda. Solte uma criança no selim e
  // depois toque no chão: ela pedala até lá.
  const BIKE = { saddleX: -22, saddleY: 80, wheelR: 34, wheelX: 50, wheelY: 36 };
  function addBike(x, y, color = 0xe63946, area = WALK) {
    const root = new Container();
    root.position.set(x, y);
    const wheels = [-1, 1].map((s) => {
      const w = sprite('bike_wheel', 0.5, 0.5);
      w.position.set(s * BIKE.wheelX, -BIKE.wheelY);
      return w;
    });
    const frame = sprite('bike_frame', 0.5, 1);
    frame.tint = color;
    const shadow = new Graphics().ellipse(0, 0, 92, 12).fill({ color: 0x000000, alpha: 0.16 });
    root.addChild(shadow, wheels[0], wheels[1], frame);
    const hit = new Container();
    hit.hitArea = new Rectangle(-95, -120, 190, 124);
    root.addChild(hit);
    actors.addChild(root);
    const bike = { root, wheels, frame, area, facing: 1, target: null, speed: 330, dist: 0, wobble: 0 };
    bike.seat = { kind: 'bike', bike, x: 0, hipY: 0, z: 0, standY: 0, who: null };
    bike.ring = () => sfx.bell(1400);
    bike.rideTo = (tx, ty) => { bike.target = { x: clamp(tx, area.left, area.right), y: clamp(ty, area.top, area.bottom) }; };
    ctx.onTap(hit, () => { bike.wobble = 1; sfx.bell(1400); });
    hit.cursor = 'pointer';
    ctx.seats.push(bike.seat);
    ctx.bikes.push(bike);
    return bike;
  }
  function updateBike(b, dt) {
    let moving = false;
    if (b.target && b.seat.who) {
      const dx = b.target.x - b.root.x;
      const dy = b.target.y - b.root.y;
      const d = Math.hypot(dx, dy);
      if (d < 4) b.target = null;
      else {
        const step = Math.min(d, b.speed * dt);
        b.root.x += (dx / d) * step;
        b.root.y += (dy / d) * step;
        if (Math.abs(dx) > 2) b.facing = dx < 0 ? -1 : 1;
        b.dist += step;
        moving = true;
      }
    } else if (!b.seat.who) b.target = null;
    b.wobble = Math.max(0, b.wobble - dt * 2);
    b.root.rotation = Math.sin(b.wobble * 20) * 0.05 * b.wobble;
    b.root.scale.x = b.facing;
    for (const w of b.wheels) w.rotation = b.dist / BIKE.wheelR;
    b.root.zIndex = b.root.y;
    const s = b.seat;
    s.x = b.root.x + b.facing * BIKE.saddleX;
    s.hipY = b.root.y - BIKE.saddleY + (moving ? Math.abs(Math.sin(b.dist / 18)) * -2 : 0);
    s.z = b.root.y + 1;
    s.standY = clamp(b.root.y + 12, WALK.top, WALK.bottom);
    s.facing = b.facing;
    s.pedal = b.dist / 16;
  }

  // ---------------------------------------------------------------- caiaque
  // Funciona como a bicicleta, mas só anda dentro da água (area) e balança nas ondas.
  // Solte uma criança no caiaque, toque nela e depois toque na água: ela rema até lá.
  function addBoat(x, y, color = 0xffd23f, area) {
    const root = new Container();
    root.position.set(x, y);
    const ripple = new Graphics().ellipse(0, 0, 140, 14).stroke({ color: 0xffffff, width: 3, alpha: 0.6 });
    const hull = sprite('lg_caiaque', 0.5, 52 / 70);
    hull.tint = color;
    root.addChild(ripple, hull);
    const hit = new Container();
    hit.hitArea = new Rectangle(-130, -60, 260, 76);
    root.addChild(hit);
    actors.addChild(root);
    const paddle = sprite('lg_remo', 0.5, 0.5);
    paddle.eventMode = 'none';
    actors.addChild(paddle);
    const boat = { root, hull, paddle, area, facing: 1, target: null, speed: 240, dist: 0, wobble: 0, t: Math.random() * 6 };
    boat.seat = { kind: 'boat', bike: boat, x: 0, hipY: 0, z: 0, standY: 0, who: null };
    boat.ring = () => { sfx.whoosh(); splashSmall(root.x, root.y); };
    boat.rideTo = (tx, ty) => { boat.target = { x: clamp(tx, area.left, area.right), y: clamp(ty, area.top, area.bottom) }; };
    boat.update = (b, dt) => {
      let moving = false;
      if (b.target && b.seat.who) {
        const dx = b.target.x - b.root.x;
        const dy = b.target.y - b.root.y;
        const d = Math.hypot(dx, dy);
        if (d < 4) b.target = null;
        else {
          const step = Math.min(d, b.speed * dt);
          b.root.x += (dx / d) * step;
          b.root.y += (dy / d) * step;
          if (Math.abs(dx) > 2) b.facing = dx < 0 ? -1 : 1;
          b.dist += step;
          moving = true;
        }
      } else if (!b.seat.who) b.target = null;
      b.t += dt;
      b.wobble = Math.max(0, b.wobble - dt * 1.5);
      const bob = Math.sin(b.t * 2.2) * 3;
      hull.y = bob;
      b.root.rotation = Math.sin(b.t * 1.7) * 0.02 + Math.sin(b.wobble * 16) * 0.06 * b.wobble;
      hull.scale.x = Math.abs(hull.scale.x) * b.facing;
      ripple.scale.set(1 + Math.sin(b.t * 3) * 0.04, 1);
      b.root.zIndex = b.root.y;
      const s = b.seat;
      s.x = b.root.x;
      s.hipY = b.root.y - 26 + bob;
      s.z = b.root.y - 1;               // o casco cobre as pernas
      s.standY = b.root.y;
      s.facing = b.facing;
      s.pedal = b.dist / 30;            // ritmo da remada
      // remo nas mãos: gira quando rema
      const who = s.who;
      paddle.visible = !!who;
      if (who) {
        const ph = moving ? b.dist / 30 : 0;
        paddle.position.set(b.root.x + b.facing * 34, b.root.y - 92 + bob);
        paddle.rotation = Math.sin(ph) * 0.55 * b.facing;
        paddle.zIndex = b.root.y + 1;
      }
    };
    ctx.onTap(hit, () => { boat.wobble = 1; boat.ring(); });
    hit.cursor = 'pointer';
    ctx.seats.push(boat.seat);
    ctx.bikes.push(boat);
    return boat;
  }
  function splashSmall(x, y) {
    burst(x, y - 4, { n: 10, colors: [0xffffff, 0xbfeaff], size: [4, 4], vx: [-120, 120], vy: [-260, -120], life: [0.5, 0.8], gravity: 1400, spread: [60, 4], z: y + 2 });
  }

  // ---------------------------------------------------------------- piscinas
  // Área retangular de água: quem entra (andando ou solto) nada; o corpo abaixo
  // da linha d'água é recortado por uma máscara.
  function addPool(pool) {
    ctx.pools.push(pool);
    return pool;
  }
  const inPool = (x, y) => ctx.pools.find((p) => x > p.x1 && x < p.x2 && y > p.top && y < p.bottom);
  function startSwim(c, pool, y) {
    const alvo = c.target && inPool(c.target.x, c.target.y) === pool ? c.target : null;   // tocou lá no meio: nada até lá
    c.leaveSeat();
    c.target = null;
    c.swim = { pool, y: clamp(y, pool.top + 10, pool.bottom - 8) };
    c.root.x = clamp(c.root.x, pool.x1 + 30, pool.x2 - 30);
    nadaPara(c, alvo?.x ?? c.root.x, alvo?.y ?? y, !!alvo);
    c.pose = 'swim';
    if (!c.waterMask) {
      c.waterMask = new Graphics().rect(-320, -500, 640, 500 - SWIM_DEPTH).fill(0xffffff);
      c.ripple = new Graphics().ellipse(-40, 0, 118, 10).stroke({ color: 0xffffff, width: 3, alpha: 0.7 });
      c.ripple.y = -SWIM_DEPTH;
    }
    c.root.addChild(c.waterMask, c.ripple);
    c.body.mask = c.waterMask;
    c.ripple.visible = true;
    splash(c.root.x, c.swim.y);
  }
  // nada até um ponto da piscina e depois fica passeando por ali, de um lado para o outro
  function nadaPara(c, x, y, rapido = false) {
    const s = c.swim, { pool } = s, margem = Math.min(150, (pool.x2 - pool.x1) / 4);
    s.x1 = pool.x1 + margem; s.x2 = pool.x2 - margem;
    s.casa = clamp(x, s.x1, s.x2);
    s.tx = s.casa;
    s.ty = clamp(y, pool.top + 10, pool.bottom - 8);
    c.nadaRapido = rapido;
  }
  function updateSwim(c, dt) {
    const s = c.swim;
    let d = s.tx - c.root.x;
    if (Math.abs(d) < 8) {
      c.nadaRapido = false;
      s.lado = c.root.x >= s.x2 - 20 ? -1 : c.root.x <= s.x1 + 20 ? 1 : -(s.lado || -c.facing);
      s.tx = clamp(s.casa + s.lado * (140 + Math.random() * 120), s.x1, s.x2);
      d = s.tx - c.root.x;
    }
    if (Math.abs(d) > 8) c.facing = d < 0 ? -1 : 1;
    c.root.x += Math.sign(d) * Math.min(Math.abs(d), (c.nadaRapido ? 230 : 85) * dt);
    s.y += clamp(s.ty - s.y, -60 * dt, 60 * dt);
    // espuma das pernas batendo
    s.pes = (s.pes ?? 0.5) - dt;
    if (s.pes <= 0) {
      s.pes = c.nadaRapido ? 0.18 : 0.36;
      burst(c.root.x - c.facing * (96 + c.tall) * c.size, s.y - 6, { n: 3, colors: [0xffffff, 0xd6f4ff], size: [5, 5], spread: [16, 3], vx: [-50, 50], vy: [-170, -70], gravity: 900, life: [0.3, 0.5], z: s.y + 1 });
    }
  }
  function stopSwim(c, exitY) {
    if (!c.swim) return;
    const { pool } = c.swim;
    c.swim = null;
    c.body.mask = null;
    c.waterMask.removeFromParent();
    c.ripple.removeFromParent();
    if (c.pose === 'swim') c.pose = 'idle';
    if (exitY !== undefined) c.root.y = exitY ?? pool.exitY;
  }
  function splash(x, y) {
    sfx.whoosh();
    burst(x, y - 10, { n: 16, colors: [0xffffff, 0xbfeaff], size: [5, 5], vx: [-160, 160], vy: [-420, -200], life: [0.6, 1], gravity: 1400, spread: [20, 4], z: y + 2 });
  }

  // -------------------------------------------------------------- basquete
  function addHoop(x, y) {
    ctx.place('hoop_back', x, y);
    const front = ctx.place('hoop_front', x, y, 100002);
    ctx.hoop = { x, y, front, wobble: 0, rim: { x, y: y - 420 + 170, r: 48 } };
    return ctx.hoop;
  }

  // ------------------------------------------------------------------- noite
  const DAY = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
  const NIGHT = [0.42, 0, 0, 0, 0.02, 0, 0.48, 0, 0, 0.03, 0, 0, 0.74, 0, 0.1, 0, 0, 0, 1, 0];
  const nightFilter = new ColorMatrixFilter();
  let nightV = 0;
  let nightTarget = 0;

  // ---------------------------------------------------------- monta a cena
  guardarPostes(ctx);
  await scene.build(ctx);
  decorarNatal(ctx, scene);
  decorarAnoNovo(ctx, scene);
  // a turma criada no ➕ entra em toda cena, perto de quem já está lá
  const freeSpot = (x0, i) => {
    for (let k = 0; k < 12; k++) {
      const x = clamp(x0 + (i % 2 ? 1 : -1) * (160 + Math.floor(i / 2) * 150 + k * 60), WALK.left + 40, WALK.right - 40);
      const y = clamp(WALK.bottom - 30 - (i % 3) * 35, WALK.top, WALK.bottom);
      if (!inPool(x, y)) return { x, y };
    }
    return { x: clamp(x0, WALK.left, WALK.right), y: WALK.bottom - 10 };
  };
  const anchorX = ctx.chars.length ? ctx.chars.reduce((a, c) => a + c.root.x, 0) / ctx.chars.length : WORLD_W / 2;
  novos().forEach((name, i) => { const p = freeSpot(anchorX, i + 1); addChar(name, lookOf(name), p.x, p.y); });
  // A cena começa vazia: a criança escolhe no 👫 quem entra. Quem chega por uma
  // porta (ou volta de um minijogo) traz junto a turma que estava na cena anterior.
  const fora = [];                       // personagens fora da cena (prontos para entrar)
  let vieram = [];
  if (new URLSearchParams(location.search).get('x')) {
    try { vieram = JSON.parse(sessionStorage.getItem(CREW_KEY)) || []; } catch { vieram = []; }
  }
  for (const c of [...ctx.chars]) {
    if (vieram.includes(c.name)) continue;
    c.leaveSeat();
    ctx.chars.splice(ctx.chars.indexOf(c), 1);
    c.root.removeFromParent();
    fora.push(c);
  }

  // ------------------------------------------------ figurantes
  // Pessoas aleatórias que passeiam pela cena (diferentes a cada visita). Não são
  // da turma: não aparecem no 👫 nem no 👪, mas a criança pode tocar (elas falam),
  // arrastar, sentar no banco, dar coisas... PALPITE: 3 por cena (2 no modo leve);
  // a cena pode mudar com `figurantes: n` (o apartamento é a casa da família: 0).
  // O nome é sorteado junto com a aparência: menina/mulher ganha nome feminino e
  // um visual que combina (cabelo, roupa, enfeite); menino/homem, nome masculino.
  const NOMES = {
    crianca: {
      f: ['Ana', 'Maria', 'Laura', 'Helena', 'Sofia', 'Lara', 'Alice', 'Júlia', 'Valentina', 'Cecília'],
      m: ['Pedro', 'Lucas', 'Davi', 'Gabriel', 'Miguel', 'Caio', 'Enzo', 'Arthur', 'Heitor', 'Bernardo'],
    },
    adulto: {
      f: ['Joana', 'Carla', 'Renata', 'Patrícia', 'Fernanda', 'Luana', 'Juliana', 'Camila'],
      m: ['Rafael', 'Marcos', 'Paulo', 'Diego', 'Bruno', 'Tiago', 'André', 'Felipe'],
    },
    vovo: {
      f: ['Dona Cida', 'Dona Lurdes', 'Dona Neide', 'Dona Zefa', 'Dona Glória'],
      m: ['Seu Zé', 'Seu Raimundo', 'Seu Antônio', 'Seu Benedito', 'Seu Chico'],
    },
  };
  // peças de cada um (o resto do guarda-roupa serve para os dois). PALPITE:
  // menino de cabelo curto ou cachinhos, sem saia, vestido, maiô, laço, tiara,
  // coroa, óculos de coração ou bolsa; menina com cabelo comprido.
  // Ninguém sorteado aparece com roupa de banho (sunga e maiô só para a turma da criança).
  const VISUAL = {
    f: { hair: ['cachos', 'chiquinhas', 'longo', 'rabo', 'cachoslongos'], semTop: ['sunga', 'maio'], semBottom: [], semAcc: [], semGlasses: [], semBag: [] },
    m: { hair: ['curto', 'curto', 'cachos'], semTop: ['vestido', 'sunga', 'maio'], semBottom: ['saia'], semAcc: ['laco', 'tiara', 'coroa'], semGlasses: ['coracao'], semBag: ['bolsa'] },
  };
  const FALAS_FIG = ['Vamos brincar?', 'Que dia bonito!', 'Eu adoro Brasília!', 'Oba, amigos novos!', 'Você viu o ipê florido?', 'Tô passeando!', 'Quer ser meu amigo?', 'Tchau, até mais!'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const keys = (o) => Object.keys(o);
  const UNIFORME = ['quepe_piloto', 'touca_chef', 'quepe_guarda']; // só quem está trabalhando
  const sem = (o, fora) => keys(o).filter((k) => !fora.includes(k));
  function lookAleatorio(body, sexo) {
    const V = VISUAL[sexo];
    const look = {
      body, skin: pick(SKINS), hairColor: body === 'vovo' ? pick(['#d9d9d9', '#bdbdbd', '#ffffff']) : pick(HAIR_COLORS.slice(0, 5)), // cabelo branco só nos vovôs
      eyes: pick(keys(EYES)), mouth: pick(keys(MOUTHS)), hairStyle: pick(V.hair.filter((k) => HAIR_STYLES[k])),
      top: pick(keys(TOPS).filter((k) => !TOPS[k].fixed && !V.semTop.includes(k))), topColor: pick(CLOTH_COLORS),
      bottom: pick(sem(BOTTOMS, V.semBottom)), bottomColor: pick(CLOTH_COLORS),
      jacket: Math.random() < 0.25 ? pick(keys(JACKETS)) : 'nenhum', jacketColor: pick(CLOTH_COLORS),
      shoes: pick(keys(SHOES)), shoeColor: pick(CLOTH_COLORS),
      accessory: Math.random() < 0.5 ? pick(sem(ACCESSORIES, [...V.semAcc, ...UNIFORME])) : 'nenhum',
      glasses: Math.random() < (body === 'vovo' ? 0.7 : 0.25) ? pick(sem(GLASSES, V.semGlasses)) : 'nenhum',
      bag: Math.random() < 0.3 ? pick(sem(BAGS, V.semBag)) : 'nenhum',
    };
    // alguns adultos estão trabalhando (com uniforme e a ação da profissão);
    // professora só mulher (o uniforme vem de saia)
    if (body === 'adulto' && Math.random() < 0.3) {
      const job = pick(keys(JOBS).filter((k) => JOBS[k].look && (sexo === 'f' || k !== 'professora')));
      Object.assign(look, JOBS[job].look, { job });
    }
    return look;
  }
  const figurantes = [];
  // até onde eles passeiam (a pastelaria deixa os fregueses só no salão)
  const PASSEIO = { left: WALK.left, right: WALK.right, ...scene.passeio };
  const usados = new Set([...turma().map((t) => t.name), ...ctx.chars.map((c) => c.name)]);
  const nFig = scene.figurantes ?? (LOW ? 2 : 3);
  for (let i = 0; i < nFig; i++) {
    const r = Math.random();
    const body = r < 0.45 ? 'crianca' : r < 0.85 ? 'adulto' : 'vovo';
    const sexo = Math.random() < 0.5 ? 'f' : 'm';
    const nome = pick(NOMES[body][sexo].filter((n) => !usados.has(n)));
    if (!nome) continue;
    usados.add(nome);
    let x = 0, y = 0;
    for (let k = 0; k < 12; k++) {
      x = rand(PASSEIO.left + 120, PASSEIO.right - 120);
      y = rand(WALK.top + 20, WALK.bottom - 10);
      if (!inPool(x, y)) break;
    }
    const c = new Character(nome, lookAleatorio(body, sexo), x, y);
    c.figurante = true;
    c.passeio = rand(1, 6);              // segundos até dar o próximo passeio
    c.facing = Math.random() < 0.5 ? -1 : 1;
    actors.addChild(c.root);
    c.hit.on('pointerdown', (e) => { e.stopPropagation(); begin({ type: 'char', char: c }, e); });
    ctx.chars.push(c);
    figurantes.push(c);
  }
  // passeiam sozinhos (menos quando a criança escolheu, sentou ou está segurando)
  ctx.updaters.push((dt) => {
    for (const c of figurantes) {
      if (!ctx.chars.includes(c) || c.selected || c.seat || c.swim || c.pose !== 'idle') continue;
      c.passeio -= dt;
      if (c.passeio > 0) continue;
      c.passeio = rand(3, 9);
      for (let k = 0; k < 6; k++) {
        const x = clamp(c.root.x + rand(-500, 500), PASSEIO.left + 60, PASSEIO.right - 60);
        const y = rand(WALK.top + 10, WALK.bottom - 5);
        if (inPool(x, y)) continue;
        c.walkTo(x, y);
        c.speed = c.look.body === 'vovo' ? 120 : 170;
        c.afterWalk = null;
        break;
      }
    }
  });
  document.getElementById('loading').remove();

  // ------------------------------------------------------------------ câmera
  let camX = scene.camX ?? 0;
  // chegando por uma porta: as crianças aparecem ali e a câmera começa nelas
  const arriveX = Number(new URLSearchParams(location.search).get('x'));
  if (arriveX) {
    const free = ctx.chars.filter((c) => !c.seat);
    free.forEach((c, i) => {
      c.root.x = clamp(arriveX + (i - (free.length - 1) / 2) * 130, WALK.left, WALK.right);
      c.root.y = WALK.bottom - 50 - (i % 2) * 40;
    });
  }
  let camY = WORLD_H;
  let arrived = false;                  // topo visível do mundo (começa encostado no chão)
  let viewScale = 1;
  function layout() {
    const W = app.screen.width;
    const H = app.screen.height;
    // zoom: em telas de tablet/celular a cena inteira deixava as crianças pequenas;
    // mostramos só a parte de baixo e o céu/topo aparece arrastando para baixo.
    const zoom = H < 1000 ? 1.3 : 1.15;
    viewScale = Math.max(H / WORLD_H, W / WORLD_W) * zoom;
    world.scale.set(viewScale);
    camX = clamp(camX, 0, WORLD_W - W / viewScale);
    camY = clamp(camY, 0, WORLD_H - H / viewScale);
    world.x = -camX * viewScale;
    world.y = -camY * viewScale;
    far.x = camX * 0.45; // paralaxe: o fundo anda mais devagar
    skyDay.width = skyNight.width = W;
    skyDay.height = skyNight.height = H;
    stars.scale.set(W / 1000, H / 1000);
    sun.position.set(W * 0.84, H * 0.16);
    moon.position.copyFrom(sun.position);
    if (scene.lua) moon.position.set(W * 0.8, H * 0.3);
    sun.width = sun.height = H * 0.3;
    moon.width = moon.height = H * (scene.lua ? 0.4 : 0.26);
  }

  // ------------------------------------------------------------------- toque
  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  let drag = null;
  let selected = null;
  const toWorld = (g) => world.toLocal(g);
  const { chars, items, animals, seats } = ctx;

  function begin(info, e) {
    const wp = toWorld(e.global);
    drag = { ...info, sx: e.global.x, sy: e.global.y, cam0: camX, camY0: camY, moved: false, slop: e.pointerType === 'mouse' ? 8 : 22, lastX: wp.x, trail: [{ x: wp.x, y: wp.y, t: performance.now() }] };
    if (info.type === 'char') drag.off = { x: info.char.root.x - wp.x, y: info.char.root.y - wp.y };
    if (info.type === 'animal') drag.off = { x: info.animal.root.x - wp.x, y: info.animal.root.y - wp.y };
  }
  app.stage.on('pointerdown', (e) => begin({ type: 'pan' }, e));

  app.stage.on('globalpointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.global.x - drag.sx, e.global.y - drag.sy) < drag.slop) return;
    const wp = toWorld(e.global);
    if (!drag.moved) {
      drag.moved = true;
      if (drag.type === 'fonte') {
        drag.item = drag.cria(wp);
        drag.type = drag.item ? 'item' : 'pan';
      }
      if (drag.type === 'char') { stopSwim(drag.char); drag.char.pickUp(); sfx.pick(); }
      if (drag.type === 'animal') { drag.animal.pickUp(); sfx.pick(); }
      if (drag.type === 'custom') drag.h.start?.(wp);
      if (drag.type === 'item') {
        const it = drag.item;
        it.ground = it.holder ? (it.holder.seat ? it.holder.seat.standY : it.holder.root.y) : it.landY;
        // quem arremessou (para a bola voltar para a mão dela depois da cesta)
        it.thrower = it.holder || chars.filter((c) => !c.item && Math.abs(c.root.x - it.sprite.x) < 450)
          .sort((a, b) => Math.abs(a.root.x - it.sprite.x) - Math.abs(b.root.x - it.sprite.x))[0] || null;
        if (it.holder) it.holder.releaseItem();
        it.vx = 0; it.vy = 0; it.flying = false; it.floating = null; it.z = null;
        actors.addChild(it.sprite);
        it.sprite.anchor.set(0.5, 0.6);
        it.sprite.rotation = 0;
        it.falling = false;
        sfx.pick();
      }
    }
    if (drag.type === 'pan') {
      camX = drag.cam0 - (e.global.x - drag.sx) / viewScale;
      camY = drag.camY0 - (e.global.y - drag.sy) / viewScale;
    } else if (drag.type === 'char') {
      const c = drag.char;
      c.root.x = clamp(wp.x + drag.off.x, 40, WORLD_W - 40);
      c.root.y = clamp(wp.y + drag.off.y, 260, WORLD_H);
      if (Math.abs(wp.x - drag.lastX) > 3) c.facing = wp.x < drag.lastX ? -1 : 1;
    } else if (drag.type === 'animal') {
      const an = drag.animal;
      an.root.x = clamp(wp.x + drag.off.x, 80, WORLD_W - 80);
      an.root.y = clamp(wp.y + drag.off.y, 300, WORLD_H);
      if (Math.abs(wp.x - drag.lastX) > 3) an.facing = wp.x < drag.lastX ? -1 : 1;
    } else if (drag.type === 'custom') {
      drag.h.move(wp, e);
    } else if (drag.type === 'item') {
      drag.item.sprite.position.set(wp.x, wp.y);
      drag.item.sprite.zIndex = 100001;
    }
    drag.lastX = wp.x;
    drag.trail.push({ x: wp.x, y: wp.y, t: performance.now() });
    if (drag.trail.length > 8) drag.trail.shift();
  });

  // Velocidade do dedo nos últimos ~100 ms (unidades do mundo por segundo).
  function flickVelocity(trail) {
    const now = performance.now();
    const last = trail[trail.length - 1];
    const first = trail.find((p) => now - p.t < 110) || last;
    const dt = (last.t - first.t) / 1000;
    if (dt < 0.012 || now - last.t > 90) return { vx: 0, vy: 0 };
    return { vx: (last.x - first.x) / dt, vy: (last.y - first.y) / dt };
  }

  // Arremesso: a bola sai de (x, y) e cai de volta no chão `ground`.
  function launch(it, x, y, vx, vy, ground) {
    actors.addChild(it.sprite);
    it.sprite.anchor.set(0.5, 0.5);
    it.sprite.position.set(x, y);
    it.vx = clamp(vx, -1900, 1900);
    it.vy = clamp(vy, -2300, 1500);
    it.landY = clamp(ground, WALK.top + 20, WALK.bottom);
    it.falling = true;
    it.flying = true;
    it.floating = null;
    it.z = null;
  }
  ctx.launch = launch;

  // Ajudinha para criança pequena: se a bola vai descer perto do aro, corrige a mira.
  function aimAssist(it) {
    const RIM = ctx.hoop?.rim;
    if (!RIM) return;
    const { x, y } = it.sprite;
    const disc = it.vy * it.vy + 2 * GRAVITY * (RIM.y - y);
    if (disc < 0 || (it.vy > 0 && y > RIM.y)) return;
    const t = (-it.vy + Math.sqrt(disc)) / GRAVITY;
    if (t < 0.15) return;
    const miss = x + it.vx * t - RIM.x;
    const towardHoop = it.vx * (RIM.x - x) >= 0 || Math.abs(it.vx) < 150;
    if (towardHoop && Math.abs(miss) < 420) it.vx -= miss / t;
  }

  // Criança segurando a bola: toque nela e ela arremessa na cesta (acerta ~3 em 4).
  function shootAtHoop(c) {
    const RIM = ctx.hoop.rim;
    const it = c.item;
    const p = world.toLocal(it.sprite.getGlobalPosition());
    it.thrower = c;
    c.releaseItem();
    c.facing = RIM.x < c.root.x ? -1 : 1;
    const miss = Math.random() < 0.25 ? (Math.random() < 0.5 ? -1 : 1) * rand(44, 70) : rand(-10, 10);
    const tx = RIM.x + miss;
    const ty = RIM.y - 6;
    const T = clamp(Math.hypot(tx - p.x, ty - p.y) / 760, 0.75, 1.35);
    launch(it, p.x, p.y, (tx - p.x) / T, (ty - p.y - 0.5 * GRAVITY * T * T) / T, c.seat ? c.seat.standY : c.root.y);
    sfx.whoosh();
  }

  function end(e) {
    if (!drag) return;
    const d = drag;
    drag = null;
    const wp = toWorld(e.global);
    if (d.type === 'custom') { if (d.moved) d.h.end(wp, e); else d.h.tap?.(wp); return; }

    if (!d.moved) {
      if (d.type === 'char') {
        const c = d.char;
        select(c);
        if (c.item && c.item.def.ball && ctx.hoop && Math.abs(c.root.x - ctx.hoop.x) < 1100) { c.cheer(); shootAtHoop(c); return; }
        if (c.seat?.bike) { c.seat.bike.wobble = 1; c.seat.bike.ring(); return; }
        if (c.item?.def.food) { c.eatT = 0; return; }   // toque: dá uma mordida já
        const act = c.item && ctx.itemActions[c.item.type];
        if (act) { act(c, c.item); return; }
        const job = jobOf(c);
        if (job) { (ctx.jobActions[job] || DEFAULT_JOB_ACTIONS[job])(c, ctx); return; }
        if (c.figurante) {
          c.target = null;
          if (c.pose === 'walk') c.pose = 'idle';
          ctx.say(c, c.disse ? pick(FALAS_FIG) : `Oi! Eu sou ${c.name}!`);
          c.disse = true;
        }
        if (!c.swim) c.cheer();
        sfx.hop();
        return;
      }
      if (d.type === 'animal') { d.animal.poke(); sfx.pop(); return; }
      if (d.type === 'item') {
        const it = d.item;
        if (it.holder) {
          const c = it.holder;
          c.releaseItem();
          if (c.root) dropItemAt(it, c.root.x + (c.facing || 1) * 60, c.root.y - 120, c.seat ? c.seat.standY : clamp(c.root.y, WALK.top, WALK.bottom));
          sfx.drop();
        } else if (!it.falling && !it.floating && !it.plana) {
          if (ctx.itemTaps[it.type]?.(it)) return;
          it.vy = -650;
          it.falling = true;
          sfx.pop();
        }
        return;
      }
      if (d.onTap) { d.onTap(wp); return; }
      if (selected) {
        const tx = clamp(wp.x, WALK.left, WALK.right);
        const ty = clamp(wp.y, WALK.top, WALK.bottom);
        if (selected.seat?.bike) selected.seat.bike.rideTo(wp.x, wp.y);
        else if (selected.swim && inPool(wp.x, ty) === selected.swim.pool) nadaPara(selected, tx, ty, true);
        else {
          if (selected.swim) stopSwim(selected, selected.swim.pool.exitY);
          selected.afterWalk = null;
          selected.walkTo(tx, ty);
        }
        sfx.click();
      }
      return;
    }

    if (d.type === 'animal') {
      d.animal.dropAt(clamp(d.animal.root.y, WALK.top + 40, WALK.bottom));
      sfx.drop();
      return;
    }

    if (d.type === 'char') {
      const c = d.char;
      const hip = c.hipPoint();
      const seat = seats.find((s) => !s.who && Math.hypot(s.x - hip.x, s.hipY - hip.y) < (s.bike ? 80 : 90));
      const ground = clamp(c.root.y, WALK.top, WALK.bottom);
      const pool = !seat && inPool(c.root.x, ground);
      if (seat) {
        c.sitOn(seat);
        sfx.grab();
        seat.bike?.ring();
        seat.onSit?.(c);
      } else if (pool) {
        startSwim(c, pool, ground);
      } else {
        c.dropAt(ground);
        sfx.drop();
      }
      select(c);
      return;
    }

    if (d.type === 'item') {
      const it = d.item;
      const v = flickVelocity(d.trail);
      if (Math.hypot(v.vx, v.vy) > 650) {          // jogou: vira arremesso
        launch(it, wp.x, wp.y, v.vx * 0.8, v.vy * 0.9, it.ground ?? wp.y);
        aimAssist(it);
        sfx.whoosh();
        return;
      }
      if (ctx.onItemDrop.some((fn) => fn(it, wp))) return;
      // soltou dentro de uma "zona" (lixeira etc.)
      const zone = ctx.dropZones.find((z) => wp.x > z.x1 && wp.x < z.x2 && wp.y > z.y1 && wp.y < z.y2);
      if (zone) { zone.onDrop(it); return; }
      const target = chars.find((c) => {
        const p = c.hit.toLocal(e.global);
        return c.hit.hitArea.contains(p.x, p.y);
      });
      if (target) {
        if (target.item) {
          const old = target.releaseItem();
          dropItemAt(old, target.root.x - target.facing * 60, target.root.y - 120, target.seat ? target.seat.standY : clamp(target.root.y, WALK.top, WALK.bottom));
        }
        target.hold(it);
        sfx.grab();
      } else if (tampoEm(wp)) {
        const t = tampoEm(wp);
        dropItemAt(it, clamp(wp.x, t.x1 + 20, t.x2 - 20), wp.y, t.y, t.z);
        sfx.drop();
      } else if (it.def.ball) {
        launch(it, wp.x, wp.y, 0, 0, it.ground ?? wp.y); // bola solta quica (e vale enterrada!)
        sfx.drop();
      } else {
        dropItemAt(it, wp.x, wp.y, clamp(wp.y, WALK.top, WALK.bottom));
        sfx.drop();
      }
    }
  }
  app.stage.on('pointerup', end);
  app.stage.on('pointerupoutside', end);

  // tampo de mesa, prateleira ou carteira logo abaixo do dedo
  function tampoEm(wp) {
    return ctx.surfaces.filter((t) => wp.x > t.x1 && wp.x < t.x2 && wp.y > t.y - 170 && wp.y < t.y + 45)
      .sort((a, b) => Math.abs(a.y - 30 - wp.y) - Math.abs(b.y - 30 - wp.y))[0];
  }
  function dropItemAt(it, x, y, landY, z = null) {
    it.flying = false;
    it.z = z;
    actors.addChild(it.sprite);
    it.sprite.anchor.set(0.5, 1);
    it.sprite.rotation = 0;
    it.sprite.position.set(x, Math.min(y, landY));
    it.landY = landY;
    it.vy = 0;
    it.falling = it.sprite.y < landY;
    it.sprite.zIndex = z ?? landY;
  }
  ctx.dropItemAt = dropItemAt;

  // ------------------------------------------------- bola voando e cesta
  function updateFlight(it, dt) {
    const s = it.sprite;
    const r = s.height / 2;
    const py = s.y;
    it.vy += GRAVITY * dt;
    s.x += it.vx * dt;
    s.y += it.vy * dt;
    s.rotation += (it.vx * dt) / r;

    const RIM = ctx.hoop?.rim;
    if (RIM) {
      if (py < RIM.y && s.y >= RIM.y && it.vy > 0) {
        const dx = s.x - RIM.x;
        if (Math.abs(dx) < RIM.r - r * 0.45) {
          celebrate();
          if (it.thrower) ballReturns.push({ it, c: it.thrower, t: 1.3 });
          it.vx *= 0.15;                 // a rede segura a bola
          it.vy = Math.min(it.vy, 500);
        } else if (Math.abs(dx) < RIM.r + r * 0.9) {
          it.vy = -Math.abs(it.vy) * 0.42; // bateu no aro
          it.vx = Math.sign(dx || 1) * Math.max(160, Math.abs(it.vx) * 0.5);
          sfx.drop();
        }
      }
      s.zIndex = Math.abs(s.x - RIM.x) < RIM.r + r && s.y > RIM.y - r && s.y < RIM.y + 90 ? 100001 : it.landY;
    } else s.zIndex = it.landY;

    if (s.x < 40 || s.x > WORLD_W - 40) { it.vx = -it.vx * 0.6; s.x = clamp(s.x, 40, WORLD_W - 40); }
    const floor = it.landY - r;
    if (s.y >= floor) {
      s.y = floor;
      const pool = inPool(s.x, it.landY);
      if (pool) { floatItem(it, pool); return; }
      if (it.vy > 300) { it.vy *= -0.5; it.vx *= 0.75; }
      else {
        it.vy = 0;
        it.vx *= Math.exp(-dt * 2.5);  // rolando até parar
        if (Math.abs(it.vx) < 12) {
          it.flying = false; it.falling = false; it.vx = 0;
          s.anchor.set(0.5, 1);
          s.y = it.landY;
          s.zIndex = it.landY;
        }
      }
    }
  }
  function floatItem(it, pool) {
    it.flying = false; it.falling = false; it.vx = 0; it.vy = 0;
    it.floating = { pool, y: it.landY, t: Math.random() * 6 };
    it.sprite.anchor.set(0.5, 0.7);
    splash(it.sprite.x, it.landY);
  }

  const scoreEl = document.getElementById('score');
  const cheerEl = document.getElementById('cheer');
  let score = 0;
  function removeItem(it) {
    if (it.holder) it.holder.releaseItem();
    const i = items.indexOf(it);
    if (i >= 0) items.splice(i, 1);
    it.sprite.destroy();
  }
  ctx.removeItem = removeItem;

  // Quem segura comida ou bebida come/bebe de verdade: 3 mordidas (ou goles) e acabou.
  function updateEating(dt) {
    for (const c of chars) {
      const it = c.item;
      if (!it?.def.food || c.pose === 'held' || c.pose === 'fall' || c.pose === 'swim' || drag?.char === c) { c.eatT = undefined; continue; }
      if (c.eatT === undefined) c.eatT = 1.2;
      c.eatT -= dt;
      if (c.eatT > 0) continue;
      c.eatT = 1.4;
      c.bite = 0.6;
      it.bites = (it.bites || 0) + 1;
      const mouth = world.toLocal(c.head.toGlobal({ x: 0, y: -24 }));
      if (it.def.drink) {
        sfx.gole();
        burst(mouth.x, mouth.y, { n: 5, colors: [0xbfeaff, 0xffffff], size: [5, 5], vy: [-160, -60], gravity: 600, life: [0.4, 0.6], spread: [10, 6] });
      } else {
        sfx.nham();
        burst(mouth.x, mouth.y + 10, { n: 8, colors: [0xf4c46a, 0xfff3c4, 0xffffff], size: [5, 4], vx: [-90, 90], vy: [-120, 0], gravity: 900, life: [0.4, 0.7], spread: [16, 6] });
      }
      if (it.bites < 3) {
        it.sprite.scale.set(it.sprite.scale.x * 0.78, it.sprite.scale.y * 0.78);
      } else {
        c.releaseItem();
        removeItem(it);
        c.eatT = undefined;
        setTimeout(() => { if (!c.item) c.cheer(); }, 500);
        burst(mouth.x, mouth.y - 60, { n: 6, colors: [0xff6b8a, 0xff8fb1], size: [9, 9], vy: [-220, -120], gravity: 120, life: [0.8, 1.2], spread: [30, 10] });
      }
    }
  }

  // depois da cesta, a bola volta sozinha para a mão de quem jogou
  const ballReturns = [];
  function updateBallReturns(dt) {
    for (let i = ballReturns.length - 1; i >= 0; i--) {
      const r = ballReturns[i];
      r.t -= dt;
      if (r.t > 0) continue;
      ballReturns.splice(i, 1);
      const { it, c } = r;
      if (it.holder || drag?.item === it || c.item || c === drag?.char || !chars.includes(c)) continue;
      it.vx = 0; it.vy = 0; it.flying = false; it.floating = null;
      burst(it.sprite.x, it.sprite.y, { n: 10, colors: [0xffffff, 0xffd166], spread: [20, 20] });
      ctx.giveItem(c, it);
      burst(c.root.x, c.root.y - 150, { n: 12, colors: [0xffffff, 0xffd166], spread: [30, 30] });
      sfx.grab();
    }
  }
  function celebrate() {
    const RIM = ctx.hoop.rim;
    score += 1;
    scoreEl.textContent = `🏀 ${score}`;
    scoreEl.hidden = false;
    ctx.hoop.wobble = 1;
    sfx.magic();
    sfx.bell(523);
    const g = world.toGlobal({ x: RIM.x, y: RIM.y - 120 });
    cheerEl.style.left = `${g.x}px`;
    cheerEl.style.top = `${g.y}px`;
    cheerEl.classList.remove('go');
    void cheerEl.offsetWidth;
    cheerEl.classList.add('go');
    for (const c of chars) if (!c.seat && !c.swim && c !== drag?.char) c.cheer();
    for (const a of animals) a.poke();
    burst(RIM.x, RIM.y - 30, { n: 40, colors: [0xf7c815, 0x14984a, 0x1f56c4, 0xe63946, 0xffffff, 0xe2641c], shape: 'rect', size: [5, 3], vx: [-260, 260], vy: [-620, -260], life: [1.6, 2.6], gravity: 900, spread: [40, 20], z: 100003 });
  }

  // Dedinho piscando na trilha/água quando a criança escolhida está num veículo parado.
  const rideHint = new Container();
  const ring = new Graphics().ellipse(0, 0, 46, 14).stroke({ color: 0xffffff, width: 5 });
  const finger = new Text({ text: '👇', style: { fontSize: 64 } });
  finger.anchor.set(0.5, 1);
  rideHint.addChild(ring, finger);
  rideHint.zIndex = 99999;
  rideHint.visible = false;
  rideHint.eventMode = 'none';
  actors.addChild(rideHint);
  const hintGone = new WeakSet();        // some depois da primeira volta de cada veículo
  function updateRideHint(time) {
    const v = selected?.seat?.bike;
    const show = v && !v.target && !hintGone.has(v) && !drag;
    rideHint.visible = !!show;
    if (!show) { if (v?.target) hintGone.add(v); return; }
    const a = v.area;
    const dir = v.root.x + 380 < a.right ? 1 : -1;
    rideHint.position.set(v.root.x + dir * 380, a.top + (a.bottom - a.top) * 0.35);
    const k = (Math.sin(time * 6) + 1) / 2;
    ring.scale.set(0.8 + k * 0.5);
    ring.alpha = 1 - k * 0.6;
    finger.y = -8 - k * 16;
  }

  // ----------------------------------------------------------- interface HTML
  const panel = document.getElementById('panel');
  function select(c) {
    selected = c;
    for (const x of chars) x.selected = x === c;
    renderPanel();
  }
  // painel fica do lado oposto ao personagem, para não cobrir ele
  let panelRight = false;
  function placePanel() {
    if (!selected || panel.hidden) return;
    const sx = (selected.root.x - camX) * viewScale;
    const W = app.screen.width;
    if (!panelRight && sx < W * 0.45) panelRight = true;
    else if (panelRight && sx > W * 0.55) panelRight = false;
    panel.classList.toggle('right', panelRight);
  }
  function renderPanel() {
    if (!selected || editor.open) { panel.hidden = true; return; }
    const hint = selected.seat?.kind === 'boat' ? 'toque na água para remar' : selected.seat?.kind === 'bike' ? 'toque no chão para pedalar' : selected.swim ? 'toque na água para nadar' : 'toque no chão para andar';
    panel.hidden = false;
    panel.classList.add('small');
    const L = selected.look;
    const tags = [L.papel && L.papel !== 'nenhum' ? PAPEIS[L.papel]?.label : '', jobOf(selected) ? JOBS[L.job].label : ''].filter(Boolean).join(' · ');
    panel.innerHTML = `<div class="ph"><strong>${selected.name}</strong>${tags ? `<em class="tags">${tags}</em>` : ''}<span>${hint}</span>${selected.figurante ? '' : '<button class="x edit" data-edit aria-label="Mudar o visual">✏️</button>'}<button class="x" data-close aria-label="Fechar">✕</button></div>`;
  }
  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-edit]')) { sfx.pop(); openEditor(selected); return; }
    if (e.target.closest('[data-close]')) { selected = null; chars.forEach((c) => { c.selected = false; }); renderPanel(); }
  });

  // ------------------------------------------------------- tela de edição
  // Ocupa a tela toda: o personagem grande à esquerda (prévia ao vivo) e as
  // opções separadas em grupos à direita.
  const opts = (o) => Object.entries(o).map(([k, v]) => [k, v.label]);
  const noBottom = (L) => { const t = topDe(L.top); return !t.skirt && !t.leg && !t.noBottom; };
  const EDIT_GROUPS = [
    { label: '💼 Profissão e família', rows: [
      { label: 'Profissão (escolha e ganha o uniforme)', key: 'job', options: opts(JOBS) },
      { label: (L) => `Na família${sobrenome() ? ` ${sobrenome()}` : ''} é…`, key: 'papel', options: opts(PAPEIS) },
    ] },
    { label: '😊 Rosto', rows: [
      { label: 'Idade', key: 'body', options: opts(BODIES) },
      { label: 'Rugas', key: 'rosto', options: opts(ROSTOS) },
      { label: 'Pele', key: 'skin', colors: SKINS },
      { label: 'Olhos', key: 'eyes', options: opts(EYES) },
      { label: 'Boca', key: 'mouth', options: opts(MOUTHS) },
    ] },
    { label: '💇 Cabelo', rows: [
      { label: 'Penteado', key: 'hairStyle', options: opts(HAIR_STYLES) },
      { label: 'Cor do cabelo', key: 'hairColor', colors: HAIR_COLORS },
    ] },
    { label: '👕 Roupa', rows: [
      { label: 'Roupas que eu criei', html: botoesRoupas },
      { label: 'Camisa, vestido ou roupa de banho', key: 'top', options: opts(TOPS) },
      { label: (L) => ({ vestido: 'Cor do vestido', maio: 'Cor do maiô', sunga: 'Cor da sunga' }[L.top] || 'Cor da camisa'), key: 'topColor', colors: CLOTH_COLORS, show: (L) => !topDe(L.top).fixed },
      { label: 'Parte de baixo', key: 'bottom', options: opts(BOTTOMS), show: noBottom },
      { label: 'Cor da parte de baixo', key: 'bottomColor', colors: CLOTH_COLORS, show: noBottom },
    ] },
    { label: '🧥 Casaco', rows: [
      { label: 'Casaco', key: 'jacket', options: opts(JACKETS) },
      { label: 'Cor do casaco', key: 'jacketColor', colors: CLOTH_COLORS, show: (L) => L.jacket !== 'nenhum' },
    ] },
    { label: '👟 Calçados', rows: [
      { label: 'Calçado', key: 'shoes', options: opts(SHOES) },
      { label: 'Cor do calçado', key: 'shoeColor', colors: CLOTH_COLORS },
    ] },
    { label: '🎒 Acessórios', rows: [
      { label: 'Na cabeça', key: 'accessory', options: opts(ACCESSORIES) },
      { label: 'Óculos', key: 'glasses', options: opts(GLASSES) },
      { label: 'Bolsa', key: 'bag', options: opts(BAGS) },
    ] },
  ];
  const edEl = document.createElement('div');
  edEl.id = 'editor';
  edEl.hidden = true;
  edEl.innerHTML = `<div class="ed-left"><div class="ed-name"></div><div class="ed-prev"></div>
      <div class="ed-actions"><button class="btn" data-rand>🎲 Sortear</button><button class="btn ok" data-done>✅ Pronto</button><button class="btn del" data-del hidden>🗑️</button></div></div>
    <div class="ed-right"><div class="ed-tabs"></div><div class="ed-rows"></div></div>`;
  document.body.appendChild(edEl);
  const editor = { open: false, who: null, tab: 0, prev: null, doll: null };
  async function openEditor(c) {
    if (!c) return;
    editor.open = true;
    editor.who = c;
    edEl.hidden = false;
    panel.hidden = true;
    edEl.querySelector('.ed-name').textContent = c.name;
    if (!editor.prev) {
      const pa = new Application();
      await pa.init({ width: 320, height: 400, backgroundAlpha: 0, antialias: true, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, 2) });
      edEl.querySelector('.ed-prev').appendChild(pa.canvas);
      pa.ticker.add((t) => editor.doll?.update(t.deltaMS / 1000));
      editor.prev = pa;
    }
    editor.prev.ticker.start();
    editor.doll?.root.destroy({ children: true });
    editor.doll = new Character(c.name, { ...c.look }, 160, 385);
    fitDoll();
    editor.prev.stage.addChild(editor.doll.root);
    const del = edEl.querySelector('[data-del]');
    del.hidden = !novos().includes(c.name);
    del.textContent = '🗑️';
    del.classList.remove('sure');
    renderEditor();
  }
  // o boneco da prévia cabe inteiro, seja criança ou adulto
  function fitDoll() { editor.doll.size = 1.45 * 250 / (250 + editor.doll.tall); }
  function closeEditor() {
    editor.open = false;
    edEl.hidden = true;
    editor.prev?.ticker.stop();
    sfx.magic();
    editor.who?.cheer();
    renderPanel();
  }
  function renderEditor() {
    const L = editor.who.look;
    edEl.querySelector('.ed-tabs').innerHTML = EDIT_GROUPS.map((g, i) => `<button class="tab ${i === editor.tab ? 'on' : ''}" data-tab="${i}">${g.label}</button>`).join('');
    edEl.querySelector('.ed-rows').innerHTML = EDIT_GROUPS[editor.tab].rows.filter((r) => !r.show || r.show(L)).map((r) => {
      const label = typeof r.label === 'function' ? r.label(L) : r.label;
      const body = r.html ? r.html(L) : r.colors
        ? r.colors.map((c) => `<button class="sw ${L[r.key] === c ? 'on' : ''}" style="background:${c}" data-k="${r.key}" data-v="${c}" aria-label="${c}"></button>`).join('')
        : r.options.map(([v, l]) => `<button class="chip ${L[r.key] === v ? 'on' : ''}" data-k="${r.key}" data-v="${v}">${l}</button>`).join('');
      return `<div class="ed-row"><b>${label}</b><div class="ed-opts">${body}</div></div>`;
    }).join('');
  }
  function applyLook(patch) {
    const c = editor.who;
    if (patch.job && JOBS[patch.job]?.look) patch = { ...JOBS[patch.job].look, ...patch };
    if (patch.body && !patch.rosto) patch = { ...patch, rosto: rostoPadrao(patch.body) }; // vovô/vovó ganha rugas
    c.setLook(patch);
    saveLook(c.name, c.look);
    editor.doll.setLook(patch);
    fitDoll();
    editor.doll.cheer();
    sfx.pop();
    renderEditor();
  }
  edEl.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]');
    if (t) { editor.tab = Number(t.dataset.tab); sfx.click(); renderEditor(); return; }
    if (e.target.closest('[data-done]')) { closeEditor(); return; }
    const del = e.target.closest('[data-del]');
    if (del) {
      // primeiro toque pergunta, o segundo tira da turma
      if (!del.classList.contains('sure')) { del.classList.add('sure'); del.textContent = '🗑️ Tirar da turma?'; sfx.click(); return; }
      removeChar(editor.who);
      return;
    }
    if (e.target.closest('[data-rand]')) {
      const pick = (a) => a[Math.floor(Math.random() * a.length)];
      const keys = (o) => Object.keys(o);
      applyLook({
        eyes: pick(keys(EYES)), mouth: pick(keys(MOUTHS)), hairStyle: pick(keys(HAIR_STYLES)), hairColor: pick(HAIR_COLORS),
        top: pick(keys(TOPS)), topColor: pick(CLOTH_COLORS), bottom: pick(keys(BOTTOMS)), bottomColor: pick(CLOTH_COLORS),
        jacket: Math.random() < 0.3 ? pick(keys(JACKETS)) : 'nenhum', jacketColor: pick(CLOTH_COLORS),
        shoes: pick(keys(SHOES)), shoeColor: pick(CLOTH_COLORS),
        accessory: pick(keys(ACCESSORIES)), glasses: Math.random() < 0.4 ? pick(keys(GLASSES)) : 'nenhum', bag: Math.random() < 0.4 ? pick(keys(BAGS)) : 'nenhum',
      });
      return;
    }
    if (e.target.closest('[data-atelie]')) {
      const c = editor.who;
      sfx.magic();
      editor.prev?.ticker.stop();
      abreAtelie({ quem: c.name, aoFechar: () => {
        atualizaTurma([...chars, ...fora].filter((x) => !x.figurante));
        fotos.clear();
        openEditor(c);
      } });
      return;
    }
    const b = e.target.closest('[data-k]');
    if (b) {
      applyLook({ [b.dataset.k]: b.dataset.v });
      if (b.dataset.k === 'job' && JOBS[b.dataset.v]?.place) editor.doll.cheer();
    }
  });

  function removeChar(c) {
    remover(c.name);
    editor.open = false;
    edEl.hidden = true;
    editor.prev?.ticker.stop();
    if (c.seat) c.leaveSeat();
    if (c.item) { const it = c.releaseItem(); dropItemAt(it, c.root.x, c.root.y - 120, clamp(c.root.y, WALK.top, WALK.bottom)); }
    burst(c.root.x, c.root.y - 120, { n: 22, colors: [0xffd23f, 0xff8fb1, 0x7bdcff], spread: [60, 80], vy: [-120, 40], z: 99999 });
    chars.splice(chars.indexOf(c), 1);
    c.root.destroy({ children: true });
    if (selected === c) selected = null;
    sfx.whoosh?.();
    renderPanel();
  }

  // ------------------------------------------------ ➕ criar personagem novo
  const nv = document.createElement('div');
  nv.id = 'novo';
  nv.hidden = true;
  document.body.appendChild(nv);
  const nvState = { body: 'crianca' };
  function openNovo() {
    if (novos().length >= MAX_NOVOS) {
      nv.innerHTML = `<div class="card"><h2>A turma está cheia!</h2><p>Já tem ${MAX_NOVOS} amigos novos. Para criar outro, toque num deles, depois em ✏️ e em 🗑️.</p><div class="row"><button class="btn big" data-nv-close>👍 Tá bom</button></div></div>`;
      nv.hidden = false;
      return;
    }
    nv.innerHTML = `<div class="card">
      <h2>➕ Personagem novo</h2>
      <p class="who">Qual é o nome?</p>
      <input type="text" maxlength="14" placeholder="Nome" autocomplete="off" enterkeyhint="done">
      <p class="who">É…</p>
      <div class="row">${Object.entries(BODIES).map(([k, b]) => `<button class="btn kind ${k === nvState.body ? 'on' : ''}" data-body="${k}">${b.label}</button>`).join('')}</div>
      <div class="row"><button class="btn" data-nv-close>✕ Cancelar</button><button class="btn big ok" data-nv-ok>✨ Criar</button></div>
    </div>`;
    nv.hidden = false;
    sfx.pop();
  }
  nv.addEventListener('click', (e) => {
    const k = e.target.closest('[data-body]');
    if (k) {
      nvState.body = k.dataset.body;
      nv.querySelectorAll('[data-body]').forEach((b) => b.classList.toggle('on', b === k));
      sfx.click();
      return;
    }
    if (e.target.closest('[data-nv-close]') || e.target === nv) { nv.hidden = true; return; }
    if (e.target.closest('[data-nv-ok]')) {
      const typed = nv.querySelector('input').value;
      nv.hidden = true;
      const { name, look } = criar(typed, nvState.body);
      const W = app.screen.width / viewScale;
      const x = clamp(camX + W / 2, WALK.left + 40, WALK.right - 40);
      let y = WALK.bottom - 20;
      if (inPool(x, y)) y = WALK.top + 10;
      const c = addChar(name, look, x, 300);
      c.dropAt(y);                 // cai do céu na cena
      select(c);
      setTimeout(() => openEditor(c), 450);
    }
  });
  nv.addEventListener('keydown', (e) => { if (e.key === 'Enter') nv.querySelector('[data-nv-ok]')?.click(); });
  const addBtn = document.createElement('button');
  addBtn.id = 'add-char';
  addBtn.className = 'btn round';
  addBtn.setAttribute('aria-label', 'Criar personagem');
  addBtn.textContent = '➕';
  addBtn.addEventListener('click', openNovo);

  // ------------------------------------------------------------ 👪 família
  // Cartão com o nome da família e quem é quem; "Foto da família" junta todo mundo.
  const fam = document.createElement('div');
  fam.id = 'familia';
  fam.hidden = true;
  document.body.appendChild(fam);
  const daFamilia = () => chars.filter((c) => !c.figurante); // figurantes não entram na foto
  const papelDe = (c) => (c.look.papel && c.look.papel !== 'nenhum' ? PAPEIS[c.look.papel]?.label : '');
  function openFamilia() {
    const nome = sobrenome();
    fam.innerHTML = `<div class="card">
      <h2>👪 Família ${nome ? `<span>${nome}</span>` : ''}</h2>
      <p class="who">Qual é o nome da família?</p>
      <input type="text" maxlength="16" placeholder="Ex.: Silva" value="${nome}" autocomplete="off" enterkeyhint="done">
      <p class="who">Quem é quem? (toque para escolher)</p>
      <div class="row membros">${daFamilia().map((c, i) => `<button class="btn membro" data-m="${i}"><b>${c.name}</b><small>${[papelDe(c), jobOf(c) ? JOBS[c.look.job].label : ''].filter(Boolean).join(' · ') || 'escolher…'}</small></button>`).join('')}</div>
      <div class="row"><button class="btn" data-f-close>✕ Fechar</button><button class="btn big ok" data-foto>📸 Foto da família</button></div>
    </div>`;
    fam.hidden = false;
    sfx.pop();
  }
  const saveNome = () => { const i = fam.querySelector('input'); if (i) salvarSobrenome(i.value); };
  fam.addEventListener('click', (e) => {
    const m = e.target.closest('[data-m]');
    if (m) {
      saveNome();
      fam.hidden = true;
      const c = daFamilia()[Number(m.dataset.m)];
      if (!c) return;
      select(c);
      editor.tab = 0;
      openEditor(c);
      return;
    }
    if (e.target.closest('[data-foto]')) { saveNome(); fam.hidden = true; fotoFamilia(); return; }
    if (e.target.closest('[data-f-close]') || e.target === fam) { saveNome(); fam.hidden = true; }
  });
  fam.addEventListener('keydown', (e) => { if (e.key === 'Enter') { saveNome(); openFamilia(); } });
  const famBtn = document.createElement('button');
  famBtn.id = 'fam-btn';
  famBtn.className = 'btn round';
  famBtn.setAttribute('aria-label', 'Família');
  famBtn.textContent = '👪';
  famBtn.addEventListener('click', openFamilia);

  // ------------------------------------------------ 👫 quem está na cena
  // Cartão com a turma toda: tocar num personagem faz ele entrar (cai do céu)
  // ou sair da cena. O ➕ (criar personagem novo) também fica aqui dentro.
  const quem = document.createElement('div');
  quem.id = 'quem';
  quem.hidden = true;
  document.body.appendChild(quem);
  const ordem = () => turma().map((t) => t.name);
  const todos = () => {
    const o = ordem();
    const idx = (c) => { const i = o.indexOf(c.name); return i < 0 ? 99 : i; };
    return [...chars.filter((c) => !c.figurante), ...fora].sort((a, b) => idx(a) - idx(b));
  };
  // foto de cada um (gerada do próprio boneco; refeita quando o visual muda)
  const fotos = new Map();
  function fotoDe(c) {
    const key = JSON.stringify(c.look);
    const f = fotos.get(c.name);
    if (f?.key === key) return f.url;
    try {
      const rot = c.root.rotation;
      c.root.rotation = 0;
      const canvas = app.renderer.extract.canvas({ target: c.body, resolution: 0.5, antialias: true });
      // o Pixi transforma o corpo fotografado num "render group", e aí o recorte da linha d'água some com ele inteiro
      c.body.disableRenderGroup();
      c.root.rotation = rot;
      const url = canvas.toDataURL('image/png');
      fotos.set(c.name, { key, url });
      return url;
    } catch { return ''; }
  }
  const emojiDe = (c) => (c.look.body === 'adulto' ? '🧑' : c.look.body === 'vovo' ? '👵' : '🧒');
  function renderQuem() {
    const lista = todos();
    quem.innerHTML = `<div class="card">
      <h2>👫 Quem vem brincar?</h2>
      <p class="who">Toque para entrar ou sair da cena</p>
      <div class="row gente">${lista.map((c, i) => `<button class="btn pessoa ${chars.includes(c) ? 'on' : ''}" data-p="${i}"><i class="foto" data-foto="${i}">${emojiDe(c)}</i><b>${c.name}</b></button>`).join('')}<button class="btn pessoa novo" data-novo><i class="foto">➕</i><b>Novo</b></button></div>
      <div class="row"><button class="btn" data-todos>${lista.every((c) => chars.includes(c)) ? '🙅 Ninguém' : '🙌 Todos'}</button><button class="btn big ok" data-pronto>✅ Pronto</button></div>
    </div>`;
    // as fotos vêm depois, para o cartão abrir na hora
    requestAnimationFrame(() => lista.forEach((c, i) => {
      const url = fotoDe(c);
      const el = quem.querySelector(`[data-foto="${i}"]`);
      if (url && el) el.innerHTML = `<img src="${url}" alt="">`;
    }));
  }
  function openQuem() {
    renderQuem();
    quem.hidden = false;
    panel.hidden = true;
    sfx.pop();
  }
  // um lugar livre no pedaço da cena que está na tela
  function lugarLivre() {
    const viewW = app.screen.width / viewScale;
    let best = null;
    for (let k = 0; k < 16; k++) {
      const x = clamp(camX + viewW * (0.25 + Math.random() * 0.5), WALK.left + 40, WALK.right - 40);
      const y = clamp(WALK.bottom - 20 - Math.random() * 90, WALK.top, WALK.bottom);
      if (inPool(x, y)) continue;
      const perto = Math.min(999, ...chars.map((o) => Math.abs(o.root.x - x)));
      if (!best || perto > best.perto) best = { x, y, perto };
      if (perto > 140) break;
    }
    return best || { x: clamp(camX + viewW / 2, WALK.left, WALK.right), y: WALK.bottom - 10 };
  }
  function entra(c) {
    fora.splice(fora.indexOf(c), 1);
    const p = lugarLivre();
    c.root.rotation = 0;
    c.root.x = p.x;
    c.root.y = 300;
    c.pose = 'idle';
    c.target = null;
    actors.addChild(c.root);
    chars.push(c);
    c.dropAt(p.y);               // cai do céu na cena
    sfx.whoosh?.();
  }
  function sai(c) {
    if (drag?.char === c) drag = null;
    if (c.seat) c.leaveSeat();
    if (c.swim) stopSwim(c);
    c.target = null;
    c.afterWalk = null;
    burst(c.root.x, c.root.y - 120, { n: 14, colors: [0xffd23f, 0xff8fb1, 0x7bdcff], spread: [50, 70], vy: [-120, 40], z: 99999 });
    chars.splice(chars.indexOf(c), 1);
    c.root.removeFromParent();
    c.selected = false;
    if (selected === c) { selected = null; renderPanel(); }
    fora.push(c);
    sfx.click();
  }
  quem.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (b) {
      const c = todos()[Number(b.dataset.p)];
      if (!c) return;
      if (chars.includes(c)) sai(c); else entra(c);
      renderQuem();
      return;
    }
    if (e.target.closest('[data-todos]')) {
      const lista = todos();
      if (lista.every((c) => chars.includes(c))) lista.forEach(sai);
      else lista.filter((c) => !chars.includes(c)).forEach(entra);
      renderQuem();
      return;
    }
    if (e.target.closest('[data-novo]')) { quem.hidden = true; openNovo(); return; }
    if (e.target.closest('[data-pronto]') || e.target === quem) { quem.hidden = true; sfx.magic(); }
  });
  const quemBtn = document.createElement('button');
  quemBtn.id = 'quem-btn';
  quemBtn.className = 'btn round';
  quemBtn.setAttribute('aria-label', 'Quem está na cena');
  quemBtn.textContent = '👫';
  quemBtn.addEventListener('click', openQuem);
  document.getElementById('spawn').before(quemBtn);
  quemBtn.after(famBtn);
  // cena vazia: já abre a escolha
  if (!chars.some((c) => !c.figurante)) setTimeout(openQuem, 350);

  // todo mundo anda até o meio da tela: os grandes atrás, as crianças na frente; depois, flash!
  let foto = null;
  function fotoFamilia() {
    const viewW = app.screen.width / viewScale;
    const cx = clamp(camX + viewW / 2, WALK.left + 200, WALK.right - 200);
    const gente = daFamilia().filter((c) => c.pose !== 'held');
    for (const c of gente) { if (c.seat) c.leaveSeat(true); if (c.swim) stopSwim(c, c.swim.pool.exitY); }
    const big = gente.filter((c) => c.look.body !== 'crianca');
    const kids = gente.filter((c) => c.look.body === 'crianca');
    const rowY = (k) => clamp(WALK.bottom - 20 - k * 70, WALK.top, WALK.bottom);
    const row = (list, y, gap) => list.forEach((c, i) => {
      let x = clamp(cx + (i - (list.length - 1) / 2) * gap, WALK.left, WALK.right);
      if (inPool(x, y)) x = cx;
      c.walkTo(x, y);
      c.afterWalk = null;
    });
    row(big, rowY(1), 150);
    row(kids, rowY(0), 130);
    foto = { t: 0, gente };
    sfx.magic();
  }
  function updateFoto(dt) {
    if (!foto) return;
    foto.t += dt;
    const ready = foto.gente.every((c) => c.pose !== 'walk');
    if (!(ready && foto.t > 0.6) && foto.t < 5) return;
    const { gente } = foto;
    foto = null;
    gente.forEach((c, i) => { c.facing = i % 2 ? -1 : 1; });
    const nome = sobrenome();
    setTimeout(() => {
      flash();
      gente.forEach((c) => c.cheer());
      const cx = gente.length ? gente.reduce((a, c) => a + c.root.x, 0) / gente.length : camX + 400;
      const g = world.toGlobal({ x: cx, y: WALK.top - 330 });
      cheerEl.textContent = nome ? `Família ${nome}!` : 'Xiiis!';
      cheerEl.style.left = `${g.x}px`;
      cheerEl.style.top = `${g.y}px`;
      cheerEl.classList.remove('go');
      void cheerEl.offsetWidth;
      cheerEl.classList.add('go');
      setTimeout(() => { cheerEl.textContent = 'CESTA!'; }, 2200);
      burst(cx, WALK.top - 250, { n: 36, colors: [0xff8fb1, 0xffd23f, 0x7bdcff, 0x3fae6a, 0xffffff], shape: 'rect', size: [5, 3], vx: [-220, 220], vy: [-520, -220], life: [1.6, 2.4], gravity: 800, spread: [200, 20], z: 99998 });
      speak(nome ? `Família ${nome}! Xis!` : 'Digam xis!');
    }, 500);
  }

  document.getElementById('night').addEventListener('click', (e) => {
    nightTarget = nightTarget ? 0 : 1;
    e.currentTarget.textContent = nightTarget ? '☀️' : '🌙';
    sfx.magic();
  });
  // objetos de época (biscoito no Natal, estrelinha no Ano Novo) aparecem em toda cena, só na data
  const spawnable = (scene.items ?? Object.keys(ITEM_DEFS)).filter((k) => !ITEM_DEFS[k].epoca);
  if (EPOCA) spawnable.push(...Object.keys(ITEM_DEFS).filter((k) => ITEM_DEFS[k].epoca === EPOCA && !ITEM_DEFS[k].soNaMesa));
  document.getElementById('spawn').innerHTML = spawnable
    .map((k) => `<button class="btn round" data-item="${k}" aria-label="${k}">${ITEM_DEFS[k].icon}</button>`).join('');
  document.getElementById('spawn').addEventListener('click', (e) => {
    const b = e.target.closest('[data-item]');
    if (!b) return;
    const W = app.screen.width / viewScale;
    let x = camX + W * rand(0.35, 0.65);
    let y = rand(WALK.top + 40, WALK.bottom);
    if (inPool(x, y)) y = WALK.bottom - 10;
    spawnItem(b.dataset.item, x, 300, y);
    sfx.magic();
  });

  // Gancho de depuração (útil para testes no console do navegador).
  window.__poc = { app, world, ctx, chars, animals, items, seats, get RIM() { return ctx.hoop?.rim; }, get score() { return score; }, get camX() { return camX; }, set camX(v) { camX = v; }, stopSwim };

  // -------------------------------------------------------------------- loop
  let time = 0;
  app.ticker.add((tk) => {
    const dt = Math.min(tk.deltaMS / 1000, 0.05);
    time += dt;
    layout();

    // dia / noite
    nightV += (nightTarget - nightV) * Math.min(1, dt * 2.5);
    if (Math.abs(nightTarget - nightV) < 0.002) nightV = nightTarget;
    skyNight.alpha = nightV;
    stars.alpha = nightV;
    sun.alpha = 1 - nightV;
    moon.alpha = nightV;
    lights.alpha = nightV;
    if (nightV > 0.002) {
      nightFilter.matrix = DAY.map((v, i) => v + (NIGHT[i] - v) * nightV);
      if (!lit.filters || !lit.filters.length) lit.filters = [nightFilter];
    } else if (lit.filters && lit.filters.length) {
      lit.filters = [];
    }

    if (arriveX && !arrived) { arrived = true; camX = arriveX - app.screen.width / viewScale / 2; layout(); }
    for (const c of clouds) {
      c.x += c.speed * dt;
      if (c.x > WORLD_W + 300) c.x = -300;
    }

    for (const u of ctx.updaters) u(dt, time);
    updateBallReturns(dt);
    updateEating(dt);
    updateRideHint(time);
    updateBubbles(dt);
    updateFoto(dt);
    for (const b of ctx.bikes) (b.update ?? updateBike)(b, dt);

    // câmera acompanha quem está andando/pedalando (se ninguém estiver arrastando a tela)
    const moving = selected && (selected.pose === 'walk' || selected.pose === 'desliza' || selected.seat?.bike?.target);
    if (moving && !drag) {
      const viewW = app.screen.width / viewScale;
      const off = selected.root.x - (camX + viewW / 2);
      if (Math.abs(off) > viewW * 0.18) camX += (off - Math.sign(off) * viewW * 0.18) * Math.min(1, dt * 3);
    }
    // na roda-gigante (ou qualquer assento que sobe) a câmera sobe junto
    if (selected?.seat && !drag) {
      const viewH = app.screen.height / viewScale;
      const want = selected.root.y - 330 * selected.size - viewH * 0.3;
      if (want < camY) camY += (want - camY) * Math.min(1, dt * 3);
      else if (selected.root.y - camY > viewH * 0.85) camY += (selected.root.y - viewH * 0.85 - camY) * Math.min(1, dt * 3);
    }
    placePanel();

    for (const c of chars) {
      if (c.seat?.lie) {
        // deitado: gira o boneco e encosta a cabeça no travesseiro (os pés ficam no lado de lá)
        c.facing = 1;
        c.root.rotation = -Math.PI / 2;
        c.root.x = c.seat.headX + (236 + c.tall) * c.size;
        c.root.y = c.seat.hipY - 30 * c.size;
      } else if (c.seat) {
        c.root.x = c.seat.x;
        c.root.y = c.seat.hipY - c.hipY * c.size;
        c.root.rotation = c.seat.rot || 0;
        if (c.seat.facing) c.facing = c.seat.facing;
      } else if (c.swim) {
        if (c.pose !== 'swim' && c.pose !== 'held') c.pose = 'swim';
        updateSwim(c, dt);
        c.root.y = c.swim.y + SWIM_DEPTH + Math.sin(c.t * 3) * 4 + (c.swim.pool.bob?.(c.root.x, time) || 0);
      } else if (c.pose === 'walk') {
        const pool = inPool(c.root.x, c.root.y);
        if (pool) startSwim(c, pool, c.root.y);   // andou para dentro da piscina: tchibum!
      }
      const wasWalking = c.pose === 'walk';
      c.update(dt);
      if (c.afterWalk && c.pose !== 'walk') { const fn = c.afterWalk; c.afterWalk = null; if (wasWalking && c.pose === 'idle') fn(); }
      if (c.swim) c.root.zIndex = c.swim.y;
    }

    for (const a of animals) a.update(dt, ctx);

    for (const it of items) {
      if (it.holder || (drag && drag.item === it)) continue;
      if (it.flying) { updateFlight(it, dt); continue; }
      if (it.floating) {
        it.floating.t += dt;
        it.sprite.y = it.floating.y + Math.sin(it.floating.t * 2.5) * 4;
        it.sprite.rotation = Math.sin(it.floating.t * 1.3) * 0.2;
        it.sprite.zIndex = it.floating.y;
        continue;
      }
      if (!it.falling) continue;
      it.vy += GRAVITY * dt;
      it.sprite.y += it.vy * dt;
      if (it.sprite.y >= it.landY) {
        it.sprite.y = it.landY;
        const pool = inPool(it.sprite.x, it.landY);
        if (pool) { floatItem(it, pool); continue; }
        if (it.vy > 380) it.vy *= -0.38;
        else { it.vy = 0; it.falling = false; }
      }
      it.sprite.zIndex = it.z ?? it.landY;
    }

    if (ctx.hoop) {
      const h = ctx.hoop;
      h.wobble = Math.max(0, h.wobble - dt * 2.5);
      h.front.scale.y = h.front.scale.x * (1 + Math.sin(h.wobble * 18) * 0.06 * h.wobble);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.vy += p.gravity * dt;
      p.x += (p.vx + (p.gravity ? 0 : Math.sin(time * 3 + i) * 30)) * dt;
      p.y = Math.min(p.y + p.vy * dt, 990);
      p.rotation += p.spin * dt;
      p.alpha = Math.min(1, p.life);
      if (p.life <= 0) { p.destroy(); particles.splice(i, 1); }
    }
  });

  return ctx;
}
