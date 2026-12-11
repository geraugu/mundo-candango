// Cena: Parque da Cidade (Parque Sarah Kubitschek).
// Roda-gigante que gira com as crianças nas cabines, carrossel de cavalinhos com
// musiquinha, a Piscina com Ondas (aperte a sirene!), ciclovia vermelha, pipoqueiro
// e o casal de quero-queros que defende o ninho no gramado.
import { Container } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 3340 };
const TRAIL = { top: 900, bottom: 975, left: 60, right: 3340 };   // ciclovia
const WHEEL = { x: 1050, y: 372, scale: 1.1, R: 270 * 1.1, n: 8 };   // eixo da roda-gigante
const CAB = 1.3;                                                   // escala da cabine
const CAR = { x: 2000, ground: 850, s: 1.3, rx: 215, n: 4 };       // carrossel
const POOL = { x: 2900, y: 884, w: 900 };
const NEST = { x: 1490, y: 862 };
const TUNE = [523, 587, 659, 523, 659, 698, 784, 0, 784, 880, 784, 698, 659, 587, 523, 0];

export default {
  id: 'parque',
  title: 'Parque da Cidade',
  emoji: '🎡',
  art: ['es', 'pq'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 3400,
  walk: WALK,
  camX: 600,
  items: ['balao', 'pipoca', 'picole', 'bola', 'camera'],
  tip: 'Solte uma criança na cabine da roda-gigante ou num cavalinho · toque na sirene para fazer ondas na piscina · cuidado com o ninho do quero-quero!',

  async build(ctx) {
    const { sprite, place, far, backdrop, actors, lights, addGlow, burst, sfx, rand } = ctx;

    const farArt = sprite('pq_far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    const ground = sprite('pq_ground');
    ground.y = 670;
    backdrop.addChild(ground);

    // Entrada: placa, pipoqueiro, postes, bancos
    place('pq_placa', 230, 830);
    place('bush', 90, 1000);
    for (const x of [420, 2420, 3300]) place('lamp', x, 830, 820);
    const cart = place('es_pipoqueiro', 620, 905);
    let cartWobble = 0;
    ctx.onTap(cart, () => {
      cartWobble = 1;
      sfx.pop();
      burst(620, 740, { n: 14, colors: [0xfff3c4, 0xffe08a], size: [6, 6], vy: [-260, -120], vx: [-120, 120], gravity: 700, life: [0.8, 1.2], spread: [40, 10] });
      if (ctx.items.filter((i) => i.type === 'pipoca' && !i.holder).length < 4) ctx.spawnItem('pipoca', 620 + rand(-90, 90), 700, rand(915, 960));
    });
    ctx.updaters.push((dt) => {
      cartWobble *= Math.exp(-dt * 5);
      cart.rotation = Math.sin(cartWobble * 20) * 0.04 * cartWobble;
    });

    rodaGigante(ctx);
    carrossel(ctx);
    piscinaComOndas(ctx);

    // Bicicleta na ciclovia
    const bike = ctx.addBike(300, 945, 0x1f8fd6, TRAIL);

    // Luzes noturnas
    for (const x of [420, 2420, 3300]) addGlow(x + 25, 830 - 330 + 31, 320);
    addGlow(620, 760, 260, 0.4);

    // Crianças
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 760, 940);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1240, 955);
    lia.hold(ctx.spawnItem('balao', 0, 0));
    theo.hold(ctx.spawnItem('pipoca', 0, 0));
    ctx.spawnItem('bola', 2500, 960);
    void bike;

    // Quero-queros (desenhados no Figma, página "Parque da Cidade")
    const [walkTex, alertTex] = await Promise.all([
      ctx.loadFrames([1, 2, 3, 4].map((i) => `assets/queroquero/andar_0${i}.png`)),
      ctx.loadFrames(['assets/queroquero/alerta.png']),
    ]);
    queroQueros(ctx, walkTex, alertTex[0]);
  },
};

// ------------------------------------------------------------------ roda-gigante
// A roda gira devagar; cada cabine é um assento que acompanha a roda.
// Tocar na roda dá um empurrão (gira mais rápido por um tempo).
function rodaGigante(ctx) {
  const { sprite, place, actors, lights, sfx } = ctx;
  const W = WHEEL;
  const base = W.y + (720 - 300) * W.scale;   // chão da torre
  const tower = place('pq_roda_torre', W.x, base, 690);
  tower.scale.set(W.scale);
  const wheel = sprite('pq_roda', 0.5, 0.5);
  wheel.position.set(W.x, W.y);
  wheel.scale.set(W.scale);
  wheel.zIndex = 700;
  actors.addChild(wheel);
  const glow = sprite('pq_roda_luz', 0.5, 0.5);
  glow.position.set(W.x, W.y);
  glow.scale.set(W.scale);
  lights.addChild(glow);

  let speed = 0.12;
  let boost = 0;
  const push = () => { boost = 0.6; sfx.whoosh(); sfx.bell(784); };
  ctx.onTap(wheel, push);
  ctx.onTap(tower, push);

  const cabins = [];
  for (let i = 0; i < W.n; i++) {
    const tint = [0xffd166, 0x8fd3ff, 0xff9ab0, 0xa8e6a1][i % 4];
    const top = sprite('pq_cabine_teto', 0.5, 6 / 134);   // teto e hastes: atrás da criança
    const spr = sprite('pq_cabine', 0.5, 6 / 134);        // cestinha: na frente
    for (const p of [top, spr]) { p.scale.set(CAB); p.tint = tint; actors.addChild(p); ctx.onTap(p, push); }
    spr.top = top;
    const seat = { kind: 'bench', x: 0, hipY: 0, z: 0, standY: 905, who: null, onSit: () => { boost = Math.max(boost, 0.25); sfx.grab(); } };
    ctx.seats.push(seat);
    cabins.push({ spr, seat, a: (i / W.n) * Math.PI * 2 });
  }

  let rot = 0;
  ctx.updaters.push((dt, time) => {
    boost *= Math.exp(-dt * 0.35);
    rot += (speed + boost) * dt;
    wheel.rotation = rot;
    glow.rotation = rot;
    glow.alpha = 0.7 + Math.sin(time * 4) * 0.3;
    for (const c of cabins) {
      const a = c.a + rot;
      const px = W.x + Math.cos(a) * W.R;
      const py = W.y + Math.sin(a) * W.R;
      c.spr.position.set(px, py);
      c.spr.rotation = Math.sin(time * 1.4 + c.a) * 0.04 * (1 + boost * 4);
      c.spr.zIndex = 710 + Math.sin(a) * 2;
      c.spr.top.position.copyFrom(c.spr.position);
      c.spr.top.rotation = c.spr.rotation;
      c.spr.top.zIndex = c.spr.zIndex - 1;
      c.seat.x = px;
      c.seat.hipY = py + 96 * CAB;
      c.seat.z = c.spr.zIndex - 0.5;   // a criança fica atrás da frente da cabine
      c.seat.rot = c.spr.rotation;
    }
  });
}

// ---------------------------------------------------------------------- carrossel
function carrossel(ctx) {
  const { sprite, place, actors, lights, sfx } = ctx;
  const { x, ground, s } = CAR;
  const baseTop = ground - 300 * s;
  const base = place('pq_carrossel_base', x, ground, 820);
  base.scale.set(s);
  const roof = sprite('pq_carrossel_teto', 0.5, 150 / 200);
  roof.position.set(x, baseTop + 10);
  roof.scale.set(s);
  roof.zIndex = 900;
  actors.addChild(roof);
  const roofGlow = sprite('pq_carrossel_luz', 0.5, 150 / 200);
  roofGlow.position.copyFrom(roof.position);
  roofGlow.scale.set(s);
  lights.addChild(roofGlow);

  let spin = 0;          // segundos de música restantes
  let vel = 0;
  let ang = 0;
  let noteT = 0;
  let noteI = 0;
  const start = () => { spin = 9; sfx.magic(); };
  ctx.onTap(roof, start);
  ctx.onTap(base, start);

  const horses = ['pq_cavalo_a', 'pq_cavalo_b', 'pq_cavalo_c', 'pq_cavalo_a'].map((file, i) => {
    const root = new Container();
    const spr = sprite(file, 0.5, 0);
    spr.scale.set(s);
    root.addChild(spr);
    actors.addChild(root);
    ctx.onTap(root, start);
    const seat = { kind: 'bench', x: 0, hipY: 0, z: 0, standY: 930, who: null, facing: 1, onSit: () => { if (spin < 4) start(); } };
    ctx.seats.push(seat);
    return { root, spr, seat, a: (i / CAR.n) * Math.PI * 2 };
  });

  ctx.updaters.push((dt, time) => {
    spin = Math.max(0, spin - dt);
    const want = spin > 0 ? 0.9 : 0;
    vel += (want - vel) * Math.min(1, dt * 1.2);
    ang += vel * dt;
    if (spin > 0) {
      noteT -= dt;
      if (noteT <= 0) {
        noteT = 0.28;
        const f = TUNE[noteI++ % TUNE.length];
        if (f) sfx.note(f);
      }
    } else { noteI = 0; noteT = 0; }
    roofGlow.alpha = 0.6 + Math.sin(time * 6) * 0.4 * (vel > 0.1 ? 1 : 0.3);
    for (const h of horses) {
      const a = h.a + ang;
      const depth = Math.sin(a);                     // 1 = na frente, -1 = atrás
      const k = 0.86 + 0.14 * (depth + 1) / 2;
      const bob = Math.sin(time * 4 * Math.min(1, vel + 0.05) + h.a * 2) * 14 * Math.min(1, vel * 1.5);
      const hx = x + Math.cos(a) * CAR.rx * s;
      const hy = baseTop + 20 + bob + (1 - k) * 60;
      const dir = -Math.sin(a + Math.PI / 2) >= 0 ? 1 : -1;  // para onde está indo
      h.root.position.set(hx, hy);
      h.spr.scale.set(s * k * dir, s * k);
      h.root.zIndex = depth > 0 ? 860 + depth : 800 + depth;
      h.root.alpha = depth > 0 ? 1 : 0.92;
      h.seat.x = hx;
      h.seat.hipY = hy + 112 * s * k;
      h.seat.z = h.root.zIndex + 0.5;
      h.seat.facing = dir;
    }
  });
}

// ------------------------------------------------------------- piscina com ondas
function piscinaComOndas(ctx) {
  const { sprite, place, actors, burst, sfx, rand } = ctx;
  const { x, y, w } = POOL;
  place('pq_piscina', x, y, 760);
  place('pq_piscina_frente', x, y + 6, 874);
  const pool = { x1: x - w / 2 + 40, x2: x + w / 2 - 40, top: 778, bottom: 850, exitY: 905 };
  let waves = 0;                                    // força das ondas (0–1)
  pool.bob = (px, time) => Math.sin(time * 3.2 - px / 70) * 16 * waves;
  ctx.addPool(pool);
  const rows = [792, 818, 846].map((wy, i) => {
    const s = sprite('pq_onda', 0.5, 0.5);
    s.position.set(x, wy);
    s.zIndex = wy - 1;
    s.alpha = 0.5;
    s.eventMode = 'none';
    s.scale.set(0.82, 0.5);
    actors.addChild(s);
    return { s, wy, ph: i * 1.3 };
  });

  const siren = place('pq_sirene', x - w / 2 - 40, 900, 880);
  siren.eventMode = 'static';
  let sirenT = 0;
  ctx.onTap(siren, () => {
    if (sirenT > 0) return;
    sirenT = 12;
    sfx.siren();
    for (const c of ctx.chars) if (c.swim) c.cheer();
  });

  ctx.updaters.push((dt, time) => {
    sirenT = Math.max(0, sirenT - dt);
    const want = sirenT > 1.5 ? 1 : 0;
    waves += (want - waves) * Math.min(1, dt * 0.8);
    siren.rotation = sirenT > 0 ? Math.sin(time * 30) * 0.02 : 0;
    for (const r of rows) {
      r.s.x = x + Math.sin(time * 1.2 + r.ph) * 14 + 37 - ((time * 90 * waves + r.ph * 30) % 74);
      r.s.y = r.wy + Math.sin(time * 3.2 + r.ph) * (2 + 8 * waves);
      r.s.scale.y = 0.4 + waves * 0.7;
      r.s.alpha = 0.35 + waves * 0.55;
    }
    if (waves > 0.4 && Math.random() < dt * 6 * waves) {
      const sx = rand(pool.x1 + 30, pool.x2 - 30);
      burst(sx, rand(790, 840), { n: 6, colors: [0xffffff, 0xbfeeff], size: [5, 5], vy: [-260, -140], vx: [-60, 60], gravity: 800, life: [0.5, 0.8], spread: [20, 4], z: 860 });
    }
  });
}

// --------------------------------------------------------------------- quero-queros
// Um casal passeia perto do ninho. Se alguém chegar perto, abrem as asas e gritam
// "quero-quero!" (e dão uma corridinha em direção à criança). Tocar neles também.
function queroQueros(ctx, walkTex, alertTex) {
  const { place, sfx, clamp } = ctx;
  const nest = place('pq_ninho', NEST.x, NEST.y);
  nest.scale.set(0.9);
  ctx.onTap(nest, () => { sfx.queroquero(); for (const b of birds) alarm(b, NEST.x); });
  const area = { top: 820, bottom: 890, left: NEST.x - 150, right: NEST.x + 150 };
  const birds = [NEST.x - 110, NEST.x + 120].map((bx) => {
    const b = ctx.addAnimal({ name: 'Quero-quero', frames: walkTex, width: 150, footY: 0.92, x: bx, y: 860, speed: 110, fps: 10, area });
    b.alert = 0;
    b.cool = 0;
    b.onPoke = () => { alarm(b, b.root.x + b.facing * 100); };
    return b;
  });
  function alarm(b, tx) {
    if (b.held) return;
    if (b.alert <= 0) sfx.queroquero();
    b.alert = 2.2;
    b.cool = 3;
    b.target = null;
    b.rest = 2.2;
    b.facing = tx >= b.root.x ? 1 : -1;
    b.spr.textures = [alertTex];
    b.spr.gotoAndStop(0);
    b.hop = 0.6;
  }
  ctx.updaters.push((dt) => {
    for (const b of birds) {
      b.cool = Math.max(0, b.cool - dt);
      if (b.alert > 0) {
        b.alert -= dt;
        b.spr.scale.x = Math.abs(b.spr.scale.x) * b.facing;
        if (b.alert <= 0) { b.spr.textures = walkTex; b.spr.gotoAndStop(0); b.spr.animationSpeed = 10 / 60; }
        continue;
      }
      if (b.cool > 0 || b.held) continue;
      const kid = ctx.chars.find((c) => c.pose !== 'held' && !c.seat && Math.abs(c.root.x - NEST.x) < 200 && Math.abs(c.root.y - NEST.y) < 140);
      if (kid) {
        alarm(b, kid.root.x);
        // corridinha para espantar (sem sair da área do ninho)
        setTimeout(() => { if (b.alert <= 0) b.walkTo(clamp(kid.root.x - b.facing * 90, area.left, area.right), clamp(kid.root.y - 40, area.top, area.bottom)); }, 2300);
      }
    }
  });
}
