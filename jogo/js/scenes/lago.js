// Cena: Lago Paranoá — prainha no Lago Sul com a Ponte JK ao fundo.
// Dá para nadar no lago, remar de caiaque, ver a pata com os patinhos em fila
// e a capivara que vive na beira d'água.
import { Container, Graphics, Rectangle } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';

const WALK = { top: 700, bottom: 985, left: 60, right: 3340 };
const LAKE = { x1: 40, x2: 3360, top: 700, bottom: 866, exitY: 905 };       // onde se nada
const BOATS = { top: 730, bottom: 846, left: 140, right: 3260 };             // onde o caiaque anda
const DUCKS = { top: 712, bottom: 850, left: 300, right: 3200 };

export default {
  id: 'lago',
  title: 'Lago Paranoá',
  emoji: '⛵',
  art: ['lg'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 3400,
  walk: WALK,
  camX: 400,
  items: ['bola', 'pipoca', 'picole', 'balao', 'camera'],
  tip: 'Solte uma criança no caiaque e toque na água para remar · leve até o lago para nadar · jogue pipoca para a pata e os patinhos!',

  async build(ctx) {
    const { sprite, place, far, backdrop, lights, addGlow, actors, sfx, rand, clamp, burst } = ctx;

    const farArt = sprite('lg_far');
    farArt.y = 330;
    // veleiro passeando devagar no fundo
    const veleiro = sprite('lg_veleiro', 0.5, 1);
    veleiro.position.set(2900, 330 + 330);
    veleiro.scale.set(veleiro.scale.x * 0.7, veleiro.scale.y * 0.7);
    far.addChild(farArt, veleiro, ...ctx.clouds);
    const ground = sprite('lg_ground');
    ground.y = 670;
    backdrop.addChild(ground);

    // luzes da ponte (acompanham a paralaxe do fundo)
    const bridgeLights = sprite('lg_far_luz');
    bridgeLights.y = 330;
    lights.addChild(bridgeLights);

    ctx.addPool(LAKE);
    // brilho na água
    const shimmer = new Graphics();
    for (let i = 0; i < 40; i++) shimmer.ellipse(rand(0, 3400), rand(690, 860), rand(16, 34), 2).fill({ color: 0xffffff, alpha: 0.35 });
    shimmer.zIndex = 650;
    shimmer.eventMode = 'none';
    actors.addChild(shimmer);
    ctx.updaters.push((dt, time) => {
      bridgeLights.x = far.x;
      veleiro.x -= dt * 14;
      if (veleiro.x < -200) veleiro.x = 3600;
      veleiro.y = 330 + 330 + Math.sin(time * 1.4) * 2;
      shimmer.alpha = 0.6 + Math.sin(time * 1.7) * 0.3;
      shimmer.x = Math.sin(time * 0.6) * 12;
    });

    // Prainha
    place('lg_coqueiro', 180, 905, 880);
    place('lg_placa', 400, 912);
    place('lg_guarda_sol', 640, 940, 930);
    place('lg_cadeira', 720, 968);
    place('lg_coqueiro', 1500, 908, 885).scale.x *= -1;
    place('lamp', 1250, 915, 905);
    place('lg_guarda_sol', 2350, 945, 935).tint = 0x9fd8ff;
    place('lg_coqueiro', 3050, 905, 880);
    place('lamp', 2700, 915, 905);
    ctx.seats.push({ kind: 'bench', x: 700, hipY: 918, z: 969, standY: 975, who: null });

    // Caiaques
    const boats = [ctx.addBoat(900, 800, 0xffd23f, BOATS), ctx.addBoat(1320, 830, 0xff6b6b, BOATS)];

    // Luzes noturnas
    addGlow(1250 + 25, 915 - 330 + 31, 320);
    addGlow(2700 + 25, 915 - 330 + 31, 320);

    // Crianças
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 560, 950);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 900, 800);
    theo.sitOn(boats[0].seat);
    lia.hold(ctx.spawnItem('pipoca', 0, 0));
    ctx.spawnItem('bola', 1800, 780);

    // Capivara (Figma) que entra e sai da água
    const fCapivara = await ctx.loadFrames([1, 2, 3, 4, 5, 6].map((i) => `assets/capivara/andar_0${i}.png`));
    ctx.addAnimal({ name: 'Capivara', frames: fCapivara, width: 340, footY: 0.92, x: 2700, y: 950, speed: 55, swims: true,
      area: { top: 760, bottom: 985, left: 2100, right: 3320 } });

    // Pata e patinhos
    const ducks = duckFamily(ctx, 3);

    // Pipoca: tocar na criança joga pipoca na água para os patos
    ctx.crumbs = [];
    ctx.itemActions.pipoca = (c) => {
      c.cheer();
      sfx.pop();
      const x = clamp(c.root.x + (c.facing || 1) * 140, DUCKS.left, DUCKS.right);
      const y = clamp((c.swim ? c.swim.y : c.seat ? c.seat.standY : c.root.y) - 70, DUCKS.top + 10, DUCKS.bottom);
      burst(x, y - 60, { n: 10, colors: [0xfff3c4, 0xffe08a], size: [5, 5], vy: [-200, -60], vx: [-80, 80], gravity: 900, life: [0.5, 0.7], spread: [10, 6], z: y + 1 });
      const dots = new Graphics();
      for (let i = 0; i < 8; i++) dots.circle(rand(-36, 36), rand(-6, 6), rand(3, 5)).fill(i % 2 ? 0xfff3c4 : 0xffe08a);
      dots.position.set(x, y);
      dots.zIndex = y - 1;
      dots.eventMode = 'none';
      actors.addChild(dots);
      ctx.crumbs.push({ x, y, left: 6, gfx: dots, t: 0 });
    };
    ctx.updaters.push((dt, time) => {
      for (const c of ctx.crumbs) { c.t += dt; c.gfx.y = c.y + Math.sin(time * 2 + c.x) * 2; }
    });

    ctx.lago = { boats, ducks };
  },
};

// Pata nadando com os patinhos em fila atrás dela.
function duckFamily(ctx, nKids) {
  const { sprite, actors, rand, sfx, clamp } = ctx;
  const make = (name, w) => {
    const root = new Container();
    const ripple = new Graphics().ellipse(0, 0, w * 0.55, w * 0.09).stroke({ color: 0xffffff, width: 2.5, alpha: 0.6 });
    const spr = sprite(name, 0.5, 1);
    root.addChild(ripple, spr);
    ripple.eventMode = spr.eventMode = 'none';
    root.hitArea = new Rectangle(-w * 0.6, -w * 0.75, w * 1.2, w * 0.85);
    actors.addChild(root);
    return { root, spr, ripple, x: 0, y: 0, facing: 1, hop: 0 };
  };
  const mom = Object.assign(make('pato', 100), { x: 2200, y: 790, target: null, rest: 1, speed: 55, quack: 0 });
  const kids = Array.from({ length: nKids }, (_, i) => Object.assign(make('patinho', 60), { x: 2200 + (i + 1) * 60, y: 790 }));
  const trail = [];   // caminho da pata (os filhotes seguem por ele)
  for (let i = 0; i < 200; i++) trail.push({ x: mom.x + i * 2, y: mom.y });

  ctx.onTap(mom.root, () => {
    mom.quack = 1; mom.hop = 1; mom.rest = 0; mom.speed = 140;
    sfx.bell(330); setTimeout(() => sfx.bell(300), 140);
    mom.target = { x: clamp(mom.x + rand(-500, 500), 300, 3200), y: rand(720, 850) };
  });
  kids.forEach((k) => ctx.onTap(k.root, () => { k.hop = 1; sfx.bell(1500); }));

  ctx.updaters.push((dt, time) => {
    // comida na água? a família vai até lá
    const food = ctx.crumbs?.length ? ctx.crumbs.reduce((a, b) => (Math.abs(a.x - mom.x) < Math.abs(b.x - mom.x) ? a : b)) : null;
    // caiaque muito perto: a pata desvia
    const boat = ctx.bikes.find((b) => b.seat.kind === 'boat' && b.target && Math.hypot(b.root.x - mom.x, b.root.y - mom.y) < 170);
    if (food) {
      mom.target = { x: food.x - 30, y: food.y };
      mom.speed = 110;
      if (Math.hypot(food.x - 30 - mom.x, food.y - mom.y) < 20) {
        mom.hop = Math.max(mom.hop, 0.4);
        if ((food.left -= dt) <= 0) { food.gfx.destroy(); ctx.crumbs.splice(ctx.crumbs.indexOf(food), 1); mom.quack = 1; sfx.bell(330); }
      }
    } else if (boat && mom.speed < 120) {
      mom.target = { x: clamp(mom.x + (mom.x > boat.root.x ? 1 : -1) * 400, 300, 3200), y: rand(720, 850) };
      mom.speed = 150;
      mom.quack = 1;
    } else if (!mom.target) {
      mom.rest -= dt;
      if (mom.rest <= 0) {
        mom.target = { x: clamp(mom.x + rand(-600, 600), 300, 3200), y: rand(720, 850) };
        mom.speed = 55;
      }
    }
    if (mom.target) {
      const dx = mom.target.x - mom.x;
      const dy = mom.target.y - mom.y;
      const d = Math.hypot(dx, dy);
      const v = mom.speed * dt;
      if (d <= v) { mom.x = mom.target.x; mom.y = mom.target.y; mom.target = null; mom.rest = rand(2, 5); mom.speed = 55; }
      else { mom.x += (dx / d) * v; mom.y += (dy / d) * v; if (Math.abs(dx) > 1) mom.facing = dx < 0 ? -1 : 1; }
      const last = trail[0];
      if (Math.hypot(last.x - mom.x, last.y - mom.y) > 2) trail.unshift({ x: mom.x, y: mom.y });
      if (trail.length > 260) trail.pop();
    }
    // filhotes: cada um num ponto do rastro, atrás do anterior
    kids.forEach((k, i) => {
      const p = trail[Math.min(trail.length - 1, (i + 1) * 26)];
      k.x += (p.x - k.x) * Math.min(1, dt * 8);
      k.y += (p.y - k.y) * Math.min(1, dt * 8);
      const ahead = i === 0 ? mom : kids[i - 1];
      if (Math.abs(ahead.x - k.x) > 3) k.facing = ahead.x < k.x ? -1 : 1;
    });
    for (const [i, a] of [mom, ...kids].entries()) {
      a.hop = Math.max(0, a.hop - dt * 2.5);
      const bob = Math.sin(time * 2.4 + i * 0.9) * 2;
      a.root.position.set(a.x, a.y);
      a.spr.y = bob - Math.sin(a.hop * Math.PI) * 22;
      a.spr.scale.x = Math.abs(a.spr.scale.x) * a.facing;
      a.spr.rotation = a === mom ? Math.sin(mom.quack * 20) * 0.12 * mom.quack : 0;
      a.ripple.scale.set(1 + Math.sin(time * 3 + i) * 0.06, 1);
      a.root.zIndex = a.y;
    }
    mom.quack = Math.max(0, mom.quack - dt * 1.5);
  });
  return { mom, kids };
}
