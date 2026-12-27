// Cena: a cachoeira de Alto Paraíso (inspirada nas Almécegas, na estrada de São Jorge).
// Queda d'água que corre de verdade, poço para nadar, a pedra do pulo (tchibum!),
// arco-íris, o sapo cantor, a arara e uma rede para descansar.
import { Container, Graphics, Rectangle, Texture, TilingSprite } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { cristais, falaEm, fundoChapada, rede } from './chapada.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2740 };
const QUEDA = { x: 1500, w: 224, topo: 214, base: 752 };
const POCO = { x: 1500, y: 884 };
const PEDRA = { x: 2215, y: 886, topo: 574, ponta: 2085 };   // pedra do pulo

// riscos de água que descem (a imagem repete para baixo)
function aguaTex() {
  const cv = document.createElement('canvas');
  cv.width = 224; cv.height = 256;
  const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 224, 0);
  for (const [o, c] of [[0, '#8fd6ee'], [0.2, '#dff6ff'], [0.5, '#bfeafa'], [0.8, '#e8faff'], [1, '#8fd6ee']]) gr.addColorStop(o, c);
  g.fillStyle = gr;
  g.fillRect(0, 0, 224, 256);
  g.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = 6 + Math.random() * 212, y = Math.random() * 256, h = 40 + Math.random() * 90;
    g.strokeStyle = i % 3 ? 'rgba(255,255,255,.85)' : 'rgba(90,185,220,.55)';
    g.lineWidth = 3 + Math.random() * 6;
    for (const dy of [-256, 0]) { g.beginPath(); g.moveTo(x, y + dy); g.lineTo(x, y + dy + h); g.stroke(); }
  }
  return Texture.from(cv);
}

export default {
  id: 'cachoeira',
  title: 'Cachoeira',
  emoji: '💦',
  mapa: 'alto-paraiso',
  art: ['cv', 'cc'],
  worldW: 2800,
  walk: WALK,
  passeio: { left: 60, right: 900 },
  camX: 1000,
  items: ['cristal', 'picole', 'camera', 'balao'],
  tip: 'Solte alguém na pedra alta (ou toque em Pular!) para um tchibum · nade embaixo da cachoeira · toque na água que cai para ver o arco-íris · tem rede para descansar',

  async build(ctx) {
    const { sprite, place, actors, burst, sfx } = ctx;
    fundoChapada(ctx, 'cc_ground');
    cristais(ctx);

    // ------------------------------------------------------------ cachoeira
    place('cc_paredao', QUEDA.x, 800, 700);
    const agua = new TilingSprite({ texture: aguaTex(), width: QUEDA.w, height: QUEDA.base - QUEDA.topo });
    agua.position.set(QUEDA.x - QUEDA.w / 2, QUEDA.topo);
    agua.zIndex = 705;
    agua.eventMode = 'none';
    actors.addChild(agua);
    place('cc_poco', POCO.x, POCO.y, 750);
    place('cc_poco_frente', POCO.x, POCO.y + 4, 874);
    ctx.addPool({ x1: POCO.x - 585, x2: POCO.x + 585, top: 782, bottom: 864, exitY: 908 });
    const espuma = new Graphics();
    espuma.zIndex = 752;
    espuma.eventMode = 'none';
    for (let i = 0; i < 9; i++) espuma.circle((i - 4) * 28, (i % 2) * 6, 18 + (i % 3) * 5).fill({ color: 0xffffff, alpha: 0.85 });
    espuma.position.set(QUEDA.x, QUEDA.base);
    actors.addChild(espuma);

    // arco-íris: aparece quando se toca na queda (e some sozinho)
    const arco = new Graphics();
    [0xff5f6d, 0xff9f43, 0xffd93b, 0x6cd36c, 0x4fb0ff, 0x9b6bff].forEach((c, i) => arco.arc(0, 0, 430 - i * 20, Math.PI, 0).stroke({ width: 20, color: c }));
    arco.position.set(QUEDA.x + 60, 810);
    arco.zIndex = 748;
    arco.alpha = 0;
    arco.eventMode = 'none';
    actors.addChild(arco);
    let arcoT = 0;
    const hit = new Container();
    hit.hitArea = new Rectangle(QUEDA.x - 125, QUEDA.topo, 250, QUEDA.base - QUEDA.topo);
    hit.zIndex = 749;
    actors.addChild(hit);
    ctx.onTap(hit, () => { arcoT = 7; sfx.magic(); sfx.agua(); });

    let respingo = 0, banho = 0;
    ctx.updaters.push((dt, time) => {
      agua.tilePosition.y = (agua.tilePosition.y + dt * 620) % 256;
      espuma.scale.set(1 + Math.sin(time * 7) * 0.05, 1 + Math.sin(time * 9) * 0.12);
      arcoT = Math.max(0, arcoT - dt);
      arco.alpha += (Math.min(0.62, arcoT) - arco.alpha) * Math.min(1, dt * 2);
      respingo -= dt;
      if (respingo <= 0) {
        respingo = 0.16;
        burst(QUEDA.x, QUEDA.base - 6, { n: 2, colors: [0xffffff, 0xd6f4ff], size: [6, 6], spread: [110, 6], vx: [-110, 110], vy: [-190, -70], gravity: 520, life: [0.5, 0.9], z: 753 });
      }
      // quem nada embaixo da queda toma um banho gelado
      banho -= dt;
      if (banho <= 0) {
        const c = ctx.chars.find((k) => k.swim && Math.abs(k.root.x - QUEDA.x) < 115);
        if (c) {
          banho = 5;
          c.cheer();
          sfx.agua();
          ctx.say(c, ['Que água gelada!', 'Uhuuu!', 'Que delícia de cachoeira!'][Math.floor(Math.random() * 3)]);
          burst(c.root.x, c.root.y - 210, { n: 24, colors: [0xffffff, 0xbfeaff], size: [6, 6], spread: [50, 10], vx: [-200, 200], vy: [-260, -60], gravity: 900, life: [0.6, 1], z: 900 });
        }
      }
    });

    pedraDoPulo(ctx);

    // ---------------------------------------------------------- em volta
    place('cc_placa', 200, 830);
    place('buriti', 330, 806, 760);
    place('buriti', 880, 806, 760).scale.x *= -1;
    rede(ctx, 606, 600, 770);
    // troncos onde a rede fica amarrada
    const cordas = new Graphics().moveTo(330, 594).lineTo(382, 600).moveTo(830, 600).lineTo(880, 594).stroke({ width: 6, color: 0xfff6e0 });
    cordas.zIndex = 769;
    actors.addChild(cordas);
    place('cc_toalha', 640, 965, 802);
    ctx.spawnItem('pastel', 600, 940);
    ctx.spawnItem('caldo', 690, 945);
    place('pequizeiro', 2560, 800, 745);
    place('arvore_torta', 60, 800, 740);
    place('canela_ema', 1010, 905, 880).scale.set(0.8);
    for (const [x, y] of [[120, 1000], [860, 998], [1300, 1000], [1900, 1000], [2660, 998]]) place('capim', x, y, 1000);

    // sapo na pedrinha: toque e ele canta
    place('cc_pedrinha', 2560, 925, 910);
    const quadros = [sprite('cc_sapo1').texture, sprite('cc_sapo2').texture];
    const sapo = place('cc_sapo1', 2560, 852, 912);
    let canta = 0, pulo = 0;
    ctx.onTap(sapo, () => { canta = 1.1; pulo = 0.5; sfx.sapo(); });
    ctx.updaters.push((dt, time) => {
      canta = Math.max(0, canta - dt);
      pulo = Math.max(0, pulo - dt);
      const w = canta > 0 && Math.sin(time * 22) > -0.2;
      sapo.texture = w ? quadros[1] : quadros[0];
      sapo.y = 852 - Math.sin((pulo / 0.5) * Math.PI) * 46;
    });

    borboletas(ctx);
    await arara(ctx, { x: 2470, y: 540 });

    ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 1100, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1900, 940);
  },
};

// ---------------------------------------------------------------- pedra do pulo
// Quem fica em cima da pedra conta "1, 2, 3" e pula no poço.
function pedraDoPulo(ctx) {
  const { place, sfx, burst } = ctx;
  const pedra = place('cc_pedra', PEDRA.x, PEDRA.y, 876);
  const seat = { kind: 'pedra', x: PEDRA.ponta, hipY: PEDRA.topo, z: 877, standY: 920, facing: -1, who: null, rot: 0 };
  ctx.seats.push(seat);
  let t = -1, dizendo = 0;          // t: tempo do pulo (segundos); negativo = contando
  const DUR = 0.95;
  seat.onSit = (c) => { t = -1.5; dizendo = 0; ctx.say(c, '1, 2, 3 e…', { dur: 1.4 }); };
  const chama = () => {
    if (seat.who) return;
    const livres = ctx.chars.filter((c) => !c.figurante && !c.seat && c.pose !== 'held' && c.pose !== 'fall');
    if (!livres.length) { sfx.drop(); return; }
    const c = livres.reduce((a, b) => (Math.abs(a.root.x - PEDRA.x) < Math.abs(b.root.x - PEDRA.x) ? a : b));
    if (c.swim) ctx.saiDaAgua(c);
    burst(c.root.x, c.root.y - 150, { n: 10, colors: [0xffffff, 0xffd166] });
    c.sitOn(seat);
    seat.onSit(c);
    sfx.grab();
  };
  ctx.onTap(pedra, chama);
  ctx.addBadge(PEDRA.x + 40, PEDRA.topo - 70, '💦 Pular!', chama);
  ctx.updaters.push((dt) => {
    const c = seat.who;
    if (!c) { seat.x = PEDRA.ponta; seat.hipY = PEDRA.topo; seat.rot = 0; t = -1; return; }
    const antes = t;
    t += dt;
    if (t < 0) { seat.hipY = PEDRA.topo - Math.abs(Math.sin(t * 6)) * 8; return; }
    if (antes < 0) { sfx.whoosh(); c.cheer(); }
    const k = Math.min(1, t / DUR);
    seat.x = PEDRA.ponta - 290 * k;
    seat.hipY = PEDRA.topo - 640 * k * (1 - k) * 0.9 + 235 * k;
    seat.rot = -Math.PI * 2 * k;                       // cambalhota!
    if (k >= 1) {
      c.leaveSeat();
      c.root.rotation = 0;
      c.root.x = PEDRA.ponta - 290;
      ctx.entraNaAgua(c, c.root.x, 830);
      sfx.agua();
      burst(c.root.x, 800, { n: 30, colors: [0xffffff, 0xbfeaff], size: [8, 8], spread: [46, 6], vx: [-260, 260], vy: [-620, -260], gravity: 1500, life: [0.7, 1.2], z: 900 });
      if (!dizendo) { dizendo = 1; setTimeout(() => { if (c.swim) ctx.say(c, 'Tchibum!'); }, 250); }
    }
  });
}

// ------------------------------------------------------------------ borboletas
// Azuis, passeiam pelas flores; tocar numa faz ela subir em espiral.
function borboletas(ctx) {
  const { actors, sfx, rand } = ctx;
  for (let i = 0; i < 4; i++) {
    const b = new Container();
    const asas = new Graphics();
    for (const s of [-1, 1]) asas.ellipse(s * 13, -7, 13, 11).ellipse(s * 10, 8, 9, 9);
    asas.fill([0x2f7de1, 0x4fb0ff, 0xff9f43, 0x2f7de1][i]).stroke({ width: 3, color: 0x2b2340 });
    const corpo = new Graphics().roundRect(-3, -14, 6, 28, 3).fill(0x2b2340);
    b.addChild(asas, corpo);
    b.zIndex = 990;
    b.hitArea = new Rectangle(-40, -40, 80, 80);
    actors.addChild(b);
    const s = { cx: rand(300, 2500), cy: rand(560, 760), f: rand(0, 6), voa: 0 };
    ctx.onTap(b, () => { s.voa = 1; sfx.magic(); });
    ctx.updaters.push((dt, time) => {
      s.voa = Math.max(0, s.voa - dt * 0.4);
      s.cx += Math.sin(time * 0.3 + s.f) * 40 * dt;
      const t = time * (0.7 + s.voa * 4) + s.f;
      b.position.set(s.cx + Math.sin(t) * 130, s.cy + Math.sin(t * 2.3) * 46 - s.voa * 160);
      b.rotation = Math.sin(t * 1.3) * 0.4;
      asas.scale.x = 0.35 + Math.abs(Math.sin(time * 13 + s.f)) * 0.65;
    });
  }
}

// ---------------------------------------------------------------------- arara
// Pousada na árvore; toque e ela dá uma volta voando.
async function arara(ctx, galho) {
  const { actors, sfx } = ctx;
  const [voo, pousada] = await Promise.all([
    ctx.loadFrames([1, 2, 3, 4].map((i) => `assets/arara/voo_0${i}.png`)),
    ctx.loadFrames(['assets/arara/pousada.png']),
  ]);
  const spr = ctx.sprite('cc_sapo1', 0.5, 0.92);
  const poe = (tex) => { spr.texture = tex; const k = 170 / tex.width; spr.scale.set(k * dir, k); };
  let dir = -1, t = -1;
  poe(pousada[0]);
  spr.position.set(galho.x, galho.y);
  spr.zIndex = 746;
  actors.addChild(spr);
  ctx.onTap(spr, () => { if (t < 0) { t = 0; sfx.queroquero(); spr.zIndex = 995; falaEm(ctx, { root: spr, altura: -60 }, 'Arara! Arara!', { voz: false }); } });
  ctx.updaters.push((dt, time) => {
    if (t < 0) return;
    t += dt;
    const D = 7, k = Math.min(1, t / D), a = k * Math.PI * 2;
    const x = galho.x - (1 - Math.cos(a)) * 640, y = galho.y - Math.sin(a) * 60 - Math.sin(k * Math.PI) * 130;
    dir = x < spr.x ? -1 : 1;
    spr.position.set(x, y);
    poe(voo[Math.floor(time * 11) % 4]);
    if (k >= 1) { t = -1; dir = -1; spr.position.set(galho.x, galho.y); spr.zIndex = 746; poe(pousada[0]); }
  });
}
