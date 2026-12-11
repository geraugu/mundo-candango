// Cena: Catedral de Brasília. A Catedral foi gerada com IA no Figma (página
// "Catedral"); a arara-canindé foi desenhada lá em camadas (4 quadros de voo +
// pousada). O campanário tem 4 sinos que tocam notas (dá para tocar música!).
import { Container, Rectangle, Sprite } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';

const WALK = { top: 830, bottom: 985, left: 60, right: 2940 };
const CAT = { x: 1800, y: 812, scale: 1.1 };      // pé da base da Catedral
const IPE_COLORS = [0xf7c815, 0xf06cb4, 0xffffff, 0xa77ae6];
const NOTES = [523, 659, 784, 1046];               // dó, mi, sol, dó

export default {
  id: 'catedral',
  title: 'Catedral',
  emoji: '⛪',
  art: ['ct'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 3000,
  walk: WALK,
  camX: 500,
  items: ['flor', 'bola', 'balao', 'camera', 'picole'],
  tip: 'Toque nos sinos para tocar música · toque na Catedral · dê uma flor para uma criança e a arara vem pousar na cabeça dela!',

  async build(ctx) {
    const { sprite, place, far, backdrop, lights, addGlow, actors, sfx, rand, burst } = ctx;

    const farArt = sprite('ct_far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    const ground = sprite('ct_ground');
    ground.y = 670;
    backdrop.addChild(ground);

    // Imagens do Figma
    const [catTex, ...araraTex] = await ctx.loadFrames([
      'assets/catedral/catedral.png',
      ...[1, 2, 3, 4].map((i) => `assets/arara/voo_0${i}.png`),
      'assets/arara/pousada.png',
    ]);

    // A Catedral, saindo do espelho d'água
    const cat = new Sprite(catTex);
    cat.anchor.set(0.5, 636 / 760);
    cat.scale.set(CAT.scale);
    cat.position.set(CAT.x, CAT.y);
    cat.zIndex = 700;
    actors.addChild(cat);
    place('ct_espelho', CAT.x, 832, 813);

    // Campanário com 4 sinos
    const TOWER = { x: 1050, y: 830 };
    place('ct_campanario', TOWER.x, TOWER.y, 820);
    const bells = [50, 100, 160, 210].map((lx, i) => {
      const b = sprite('ct_sino', 0.5, 4 / 74);
      b.position.set(TOWER.x - 130 + lx, TOWER.y - 520 + 60);
      b.zIndex = 821;
      actors.addChild(b);
      const bell = { sprite: b, amp: 0, t: 0 };
      bell.ring = () => {
        bell.amp = 0.6;
        sfx.bell(NOTES[i]);
        burst(b.x, b.y + 70, { n: 6, colors: [0xfff3b0, 0xffffff], size: [4, 4], vy: [-60, 20], vx: [-60, 60], life: [0.6, 1], spread: [20, 10], z: 1990 });
      };
      ctx.onTap(b, bell.ring);
      return bell;
    });
    ctx.onTap(cat, () => {
      sfx.magic();
      burst(CAT.x, CAT.y - 280, { n: 30, colors: [0x8fd8ff, 0x4fb3e8, 0xffffff, 0xfff3b0], size: [6, 6], vy: [-80, 40], vx: [-60, 60], life: [1.2, 2], spread: [320, 160], z: 1990 });
      bells.forEach((b, i) => setTimeout(b.ring, i * 220));   // arpejo dos sinos
    });

    // Os quatro Evangelistas na entrada
    [2420, 2490, 2560, 2630].forEach((x, i) => {
      const s = place('ct_estatua', x, 852 + (i % 2) * 6);
      s.scale.x *= i % 2 ? -1 : 1;
      s.eventMode = 'static';
      const st = { t: 0, sx: s.scale.x, sy: s.scale.y };
      ctx.onTap(s, () => { st.t = 1; sfx.hop(); });
      ctx.updaters.push((dt) => {
        st.t = Math.max(0, st.t - dt * 2.4);
        const k = Math.sin(st.t * 14) * 0.12 * st.t;
        s.scale.set(st.sx * (1 + k), st.sy * (1 - k));
      });
    });

    // Ipê amarelo (toque para mudar de cor), postes e banco
    const IPE = { x: 380, y: 840 };
    const ipe = new Container();
    ipe.position.set(IPE.x, IPE.y);
    ipe.zIndex = IPE.y;
    const ipeFlowers = sprite('ipe_flowers', 0.5, 1);
    ipeFlowers.tint = IPE_COLORS[0];
    ipe.addChild(sprite('ipe_trunk', 0.5, 1), ipeFlowers);
    ipe.hitArea = new Rectangle(-200, -460, 400, 460);
    actors.addChild(ipe);
    let ipeIndex = 0;
    ctx.onTap(ipe, () => {
      ipeIndex = (ipeIndex + 1) % IPE_COLORS.length;
      ipeFlowers.tint = IPE_COLORS[ipeIndex];
      burst(IPE.x, IPE.y - 300, { colors: [IPE_COLORS[ipeIndex]], spread: [170, 80] });
      sfx.magic();
    });
    for (const x of [150, 2850]) place('lamp', x, 845, 835);
    place('bench', 700, 905);
    ctx.seats.push(
      { kind: 'bench', x: 655, hipY: 831, z: 906, standY: 920, who: null },
      { kind: 'bench', x: 745, hipY: 831, z: 906, standY: 920, who: null },
    );

    ctx.updaters.push((dt, time) => {
      for (const b of bells) {
        b.t += dt;
        b.amp *= Math.exp(-dt * 1.6);
        b.sprite.rotation = Math.sin(b.t * 7) * b.amp;
      }
    });

    // Luzes noturnas: vitral iluminado por dentro, sinos e postes
    addGlow(CAT.x, CAT.y - 250, 900, 0.5);
    addGlow(CAT.x, CAT.y - 40, 1300, 0.2);
    addGlow(TOWER.x, TOWER.y - 460, 360, 0.4);
    for (const x of [150, 2850]) addGlow(x + 25, 845 - 330 + 31, 320);

    // Crianças
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 820, 940);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1300, 955);
    theo.hold(ctx.spawnItem('camera', 0, 0));
    ctx.spawnItem('flor', 560, 960);
    void lia;

    // Arara-canindé
    const perches = [
      { x: TOWER.x - 104, y: TOWER.y - 520 + 36, z: 822 },               // ponta da barra do campanário
      { x: TOWER.x + 104, y: TOWER.y - 520 + 36, z: 822 },
      { x: CAT.x, y: CAT.y - (636 - 104) * CAT.scale, z: 701 }, // na cruz
      { x: IPE.x + 60, y: IPE.y - 400, z: IPE.y + 1 },                  // na copa do ipê
      { x: 150 + 25, y: 845 - 330 + 8, z: 836 },                        // nos postes
      { x: 2850 + 25, y: 845 - 330 + 8, z: 836 },
    ];
    ctx.catedral = { bells, arara: arara(ctx, araraTex, perches) };
  },
};

// A arara voa entre os poleiros, grita quando tocada e pousa na cabeça de quem
// estiver segurando uma flor (e vai junto com a criança).
function arara(ctx, tex, perches) {
  const { actors, rand, sfx, burst } = ctx;
  const fly = tex.slice(0, 4);
  const sit = tex[4];
  const SCALE = 0.48;
  const root = new Container();
  const spr = new Sprite(sit);
  spr.anchor.set(0.5, 200 / 261);
  spr.scale.set(SCALE);
  root.addChild(spr);
  root.hitArea = new Rectangle(-80, -110, 160, 130);
  actors.addChild(root);
  const a = { root, state: 'perch', perch: perches[2], kid: null, t: 3, flight: null, facing: 1 };
  root.position.set(a.perch.x, a.perch.y);

  const kidPerch = (c) => ({ x: c.root.x - 6 * (c.facing || 1), y: c.root.y - (238 + (c.tall || 0)) * (c.size || 0.95) - (c.seat ? 40 : 0), z: c.root.zIndex + 1 });
  const flyTo = (perch, kid = null) => {
    const from = { x: root.x, y: root.y };
    a.state = 'fly';
    a.kid = kid;
    a.flight = { from, perch, t: 0, dur: Math.max(1.2, Math.hypot(perch.x - from.x, perch.y - from.y) / 420), arc: rand(80, 180) };
  };
  const squawk = () => { sfx.bell(880); setTimeout(() => sfx.bell(740), 110); };

  ctx.onTap(root, () => {
    squawk();
    burst(root.x, root.y - 40, { n: 8, colors: [0x1f7fd1, 0xffc81e, 0x5bbf3a], size: [6, 3], vy: [-120, -20], vx: [-80, 80], gravity: 200, life: [0.8, 1.4], spread: [30, 20], z: 1995, shape: 'rect' });
    const options = perches.filter((p) => p !== a.perch);
    flyTo(options[Math.floor(Math.random() * options.length)]);
  });

  ctx.updaters.push((dt, time) => {
    a.t -= dt;
    // alguém com flor (e sem a arara na cabeça)? vai até lá
    const florKid = ctx.chars.find((c) => c.item?.type === 'flor' && c.pose !== 'held' && !c.swim);
    if (a.state === 'perch' && florKid && a.kid !== florKid) { squawk(); flyTo(kidPerch(florKid), florKid); }
    if (a.state === 'kid' && a.kid.item?.type !== 'flor') {
      // a flor acabou: volta para um poleiro
      flyTo(perches[Math.floor(Math.random() * perches.length)]);
    }
    if (a.state === 'fly') {
      const f = a.flight;
      const target = a.kid ? kidPerch(a.kid) : f.perch;   // a criança pode estar andando
      f.t += dt / f.dur;
      const k = Math.min(1, f.t);
      const e = k * k * (3 - 2 * k);
      root.x = f.from.x + (target.x - f.from.x) * e;
      root.y = f.from.y + (target.y - f.from.y) * e - Math.sin(k * Math.PI) * f.arc;
      const dx = target.x - f.from.x;
      if (Math.abs(dx) > 4) a.facing = dx < 0 ? -1 : 1;
      spr.texture = fly[Math.floor(time * 12) % 4];
      spr.anchor.set(0.5, 0.55);
      root.zIndex = 1900;
      if (k >= 1) {
        if (a.kid) { a.state = 'kid'; } else { a.state = 'perch'; a.perch = f.perch; a.kid = null; }
        a.t = rand(4, 8);
        spr.texture = sit;
        spr.anchor.set(0.5, 200 / 261);
      }
    } else if (a.state === 'kid') {
      const p = kidPerch(a.kid);
      root.position.set(p.x, p.y + Math.sin(time * 3) * 1.5);
      root.zIndex = p.z;
      a.facing = a.kid.facing || 1;
    } else {
      root.position.set(a.perch.x, a.perch.y);
      root.zIndex = a.perch.z;
      if (a.t <= 0) {
        const options = perches.filter((p) => p !== a.perch);
        flyTo(options[Math.floor(Math.random() * options.length)]);
      }
    }
    spr.scale.x = SCALE * a.facing;
    spr.rotation = a.state === 'fly' ? Math.sin(time * 6) * 0.05 : 0;
  });
  return a;
}
