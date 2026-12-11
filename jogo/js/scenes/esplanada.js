// Cena: Esplanada dos Ministérios → Congresso Nacional → Praça dos Três Poderes.
// Gramado listrado, pipoqueiro, espelho d'água, a cúpula e o prato do Congresso,
// a bandeira gigante ondulando, os Candangos, o Pombal e os pombos.
import { Container, Graphics, MeshPlane, Rectangle } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 3340 };
const PRACA = { left: 2380, right: 3320 };       // onde os pombos ficam
const POMBAL = { x: 3220, y: 832 };
const ROOST = { x: POMBAL.x, y: POMBAL.y - 380 + 14 }; // em cima do Pombal

export default {
  id: 'esplanada',
  title: 'Esplanada',
  emoji: '🏛️',
  art: ['es'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 3400,
  walk: WALK,
  camX: 1150,
  items: ['pipoca', 'camera', 'balao', 'bola'],
  tip: 'Toque na cúpula e no prato do Congresso · balance a bandeira · compre pipoca no carrinho e dê para os pombos · com a câmera, toque na criança para tirar foto! · toque no papelão para descer o gramado',

  async build(ctx) {
    const { sprite, place, far, backdrop, lights, addGlow, actors, sfx, rand, burst } = ctx;

    const farArt = sprite('es_far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    const ground = sprite('es_ground');
    ground.y = 670;
    backdrop.addChild(ground);

    // Esplanada: postes, arbustos e o pipoqueiro
    for (const x of [260, 1000, 2420]) place('lamp', x, 830, 820);
    place('bush', 120, 1000);
    place('bush', 1250, 1000);

    // Papelão no gramado: abre o minijogo de descer o gramado do Congresso
    const pap = new Graphics()
      .roundRect(-80, -18, 160, 28, 6).fill(0xc8955a).stroke({ width: 4, color: 0x8a5a2b })
      .roundRect(-80, -18, 160, 8, 4).fill(0xdcae74);
    pap.position.set(820, 840);
    pap.rotation = -0.06;
    pap.zIndex = 820;
    pap.eventMode = 'none';
    actors.addChild(pap);
    ctx.addDoor({ x: 820, y: 850, w: 200, h: 80, to: 'gramado', icon: '📦', label: 'Descer' });
    const cart = place('es_pipoqueiro', 620, 905);
    cart.eventMode = 'static';
    let cartWobble = 0;
    ctx.onTap(cart, () => {
      cartWobble = 1;
      sfx.pop();
      burst(620, 740, { n: 14, colors: [0xfff3c4, 0xffe08a], size: [6, 6], vy: [-260, -120], vx: [-120, 120], gravity: 700, life: [0.8, 1.2], spread: [40, 10], z: 2000 });
      if (ctx.items.filter((i) => i.type === 'pipoca' && !i.holder).length < 4) ctx.spawnItem('pipoca', 620 + rand(-90, 90), 700, rand(915, 960));
    });

    // Congresso Nacional
    const congresso = place('es_congresso', 1700, 790, 700);
    place('es_espelho', 1700, 800, 795);
    const prato = place('es_prato', 1430, 632, 701);
    const cupula = place('es_cupula', 2010, 632, 701);
    const squish = [];
    for (const [part, note] of [[prato, 520], [cupula, 780]]) {
      part.eventMode = 'static';
      const st = { part, t: 0, sx: part.scale.x, sy: part.scale.y };
      squish.push(st);
      ctx.onTap(part, () => {
        st.t = 1;
        sfx.bell(note);
        burst(part.x, part.y - 80, { n: 10, colors: [0xffffff, 0xffe680], size: [5, 5], vy: [-120, -40], life: [0.8, 1.4], spread: [100, 20], z: 1990 });
      });
    }

    // Praça dos Três Poderes
    const MAST = { x: 2620, y: 830 };
    place('es_mastro', MAST.x, MAST.y, 820);
    const flag = waveFlag(ctx, sprite('es_bandeira').texture, MAST.x + 6, MAST.y - 820 + 14);
    place('es_candangos', 2920, 845);
    const pombal = place('es_pombal', POMBAL.x, POMBAL.y);
    pombal.eventMode = 'static';

    ctx.updaters.push((dt) => {
      cartWobble = Math.max(0, cartWobble - dt * 2.5);
      cart.rotation = Math.sin(cartWobble * 18) * 0.04 * cartWobble;
      for (const s of squish) {
        s.t = Math.max(0, s.t - dt * 2.2);
        const k = Math.sin(s.t * 14) * 0.16 * s.t;
        s.part.scale.set(s.sx * (1 + k), s.sy * (1 - k));
      }
    });

    // Luzes noturnas: janelas das torres, cúpula e prato iluminados
    const winLights = sprite('es_congresso_luz', 0.5, 1);
    winLights.position.copyFrom(congresso.position);
    lights.addChild(winLights);
    addGlow(1430, 590, 380, 0.45);
    addGlow(2010, 580, 360, 0.45);
    addGlow(1700, 760, 900, 0.25); // reflexo no espelho d'água
    addGlow(MAST.x + 150, 120, 420, 0.3); // holofote na bandeira
    for (const x of [260, 1000, 2420]) addGlow(x + 25, 830 - 330 + 31, 320);

    // Crianças
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 1050, 930);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1380, 950);
    lia.hold(ctx.spawnItem('camera', 0, 0));
    theo.hold(ctx.spawnItem('pipoca', 0, 0));
    ctx.spawnItem('balao', 2280, 960);

    // Pombos
    const flock = pigeons(ctx, 9);
    ctx.onTap(pombal, () => {
      sfx.whoosh();
      const roosting = flock.filter((p) => p.state === 'roost');
      if (roosting.length) roosting.forEach((p, i) => setTimeout(() => p.flyTo(rand(PRACA.left, PRACA.right), rand(830, 980)), i * 120));
      else flock.forEach((p, i) => setTimeout(() => p.flyTo(ROOST.x + rand(-60, 60), ROOST.y + rand(-4, 4), true), i * 100));
    });

    // Pipoca: tocar em quem está segurando joga milho no chão para os pombos
    ctx.crumbs = [];
    ctx.itemActions.pipoca = (c) => {
      c.cheer();
      sfx.pop();
      const x = c.root.x + (c.facing || 1) * 90;
      const y = Math.min(WALK.bottom - 5, c.root.y + 20);
      burst(x, y - 60, { n: 12, colors: [0xfff3c4, 0xffe08a], size: [5, 5], vy: [-200, -60], vx: [-90, 90], gravity: 900, life: [0.5, 0.7], spread: [10, 6], z: y + 1 });
      const dots = new Graphics();
      for (let i = 0; i < 10; i++) dots.circle(rand(-40, 40), rand(-10, 10), rand(3, 5)).fill(i % 2 ? 0xfff3c4 : 0xffe08a);
      dots.position.set(x, y);
      dots.zIndex = y - 1;
      dots.eventMode = 'none';
      actors.addChild(dots);
      ctx.crumbs.push({ x, y, left: 10, gfx: dots });
    };

    ctx.esplanada = { flag, flock };
  },
};

// Bandeira em malha: ondula com o vento; tocar faz ventar forte.
function waveFlag(ctx, texture, x, y) {
  const W = 300;
  const H = 210;
  const plane = new MeshPlane({ texture, verticesX: 16, verticesY: 4 });
  plane.scale.set(W / texture.width, H / texture.height);
  plane.position.set(x, y);
  plane.zIndex = 821;
  plane.eventMode = 'static';
  plane.cursor = 'pointer';
  plane.hitArea = new Rectangle(0, 0, texture.width, texture.height);
  ctx.actors.addChild(plane);
  const buf = plane.geometry.getBuffer('aPosition');
  const base = Float32Array.from(buf.data);
  let gust = 0;
  ctx.onTap(plane, () => {
    gust = 1;
    ctx.sfx.whoosh();
    ctx.burst(x + 150, y + 105, { n: 24, colors: [0x009c3b, 0xffdf00, 0x002776, 0xffffff], size: [7, 4], vx: [80, 220], vy: [20, 120], gravity: 120, life: [1.6, 2.4], spread: [120, 80], z: 1995, shape: 'rect' });
  });
  ctx.updaters.push((dt, time) => {
    gust = Math.max(0, gust - dt * 0.35);
    const amp = 0.05 + gust * 0.07;   // fração da altura
    const speed = 3 + gust * 5;
    const d = buf.data;
    for (let i = 0; i < d.length; i += 2) {
      const u = base[i] / texture.width; // 0 no mastro, 1 na ponta
      const w = Math.sin(u * 7 - time * speed) * amp * texture.height * u;
      d[i] = base[i] - Math.abs(w) * 0.25 * u;
      d[i + 1] = base[i + 1] + w;
    }
    buf.update();
  });
  return plane;
}

// Bando de pombos: bicam o chão, saem voando quando alguém chega perto ou toca
// neles, pousam no Pombal e vêm correndo quando tem pipoca.
function pigeons(ctx, n) {
  const { sprite, actors, rand, sfx, clamp } = ctx;
  const tex = Object.fromEntries(['pombo_a', 'pombo_b', 'pombo_voo1', 'pombo_voo2'].map((k) => [k, sprite(k).texture]));
  const SCALE = 0.85;
  const list = [];
  for (let i = 0; i < n; i++) {
    const root = new Container();
    const shadow = new Graphics().ellipse(0, 0, 22, 6).fill({ color: 0x000000, alpha: 0.16 });
    const spr = sprite('pombo_a', 0.5, 66 / 70);
    spr.width = 80 * SCALE;
    spr.height = 70 * SCALE;
    root.addChild(shadow, spr);
    root.hitArea = new Rectangle(-40, -64, 80, 70);
    shadow.eventMode = spr.eventMode = 'none';
    actors.addChild(root);
    const p = {
      root, spr, shadow, facing: Math.random() < 0.5 ? -1 : 1,
      x: rand(PRACA.left + 60, PRACA.right), y: rand(830, 980), alt: 0,
      state: 'ground', t: rand(0, 2), peck: 0, walk: null, flight: null,
      flyTo(tx, ty, roost = false) {
        if (p.state === 'fly') return;
        p.state = 'fly';
        const dist = Math.hypot(tx - p.x, ty - p.y);
        p.flight = { x0: p.x, y0: p.y, a0: p.alt, tx, ty, roost, t: 0, dur: clamp(dist / 520, 0.9, 2.6), peak: rand(160, 260) };
        p.facing = tx > p.x ? 1 : -1;
        sfx.whoosh();
      },
    };
    ctx.onTap(root, () => {
      for (const q of list) if (q.state !== 'fly' && Math.hypot(q.x - p.x, q.y - p.y) < 320) q.flyTo(clamp(q.x + rand(-700, 700), PRACA.left, PRACA.right), rand(830, 980));
    });
    list.push(p);
  }

  const food = () => {
    // migalhas no chão ou criança segurando pipoca
    const spots = ctx.crumbs.filter((c) => c.left > 0).map((c) => ({ x: c.x, y: c.y, crumb: c }));
    for (const c of ctx.chars) if (c.item?.type === 'pipoca' && !c.seat && !c.swim && c.pose !== 'held') spots.push({ x: c.root.x + (c.facing || 1) * 70, y: c.root.y + 6 });
    return spots;
  };

  ctx.updaters.push((dt, time) => {
    const spots = food();
    list.forEach((p, i) => {
      p.t -= dt;
      if (p.state === 'fly') {
        const f = p.flight;
        f.t += dt / f.dur;
        const k = Math.min(1, f.t);
        p.x = f.x0 + (f.tx - f.x0) * k;
        p.y = f.y0 + (f.ty - f.y0) * k;
        p.alt = f.a0 * (1 - k) + Math.sin(k * Math.PI) * f.peak;
        if (f.roost) p.alt = (1 - k) * f.a0 + Math.sin(k * Math.PI) * f.peak * 0.4;
        p.spr.texture = Math.sin(time * 26 + i) > 0 ? tex.pombo_voo1 : tex.pombo_voo2;
        if (k >= 1) {
          p.alt = 0;
          p.state = f.roost ? 'roost' : 'ground';
          p.t = f.roost ? rand(5, 9) : rand(0.3, 1);
          p.spr.texture = tex.pombo_a;
        }
      } else if (p.state === 'roost') {
        if (p.t <= 0) p.flyTo(rand(PRACA.left, PRACA.right), rand(830, 980));
        p.spr.texture = Math.sin(time * 3 + i) > 0.97 ? tex.pombo_b : tex.pombo_a;
      } else {
        // susto: criança andando ou pedalando muito perto (sem pipoca)
        const scare = ctx.chars.find((c) => c.item?.type !== 'pipoca' && (c.pose === 'walk' || c.pose === 'held' || c.seat?.bike?.target)
          && Math.abs(c.root.x - p.x) < 110 && Math.abs(c.root.y - p.y) < 70);
        if (scare) {
          p.flyTo(clamp(p.x + (p.x > scare.root.x ? 1 : -1) * rand(400, 800), PRACA.left - 200, PRACA.right), rand(830, 980));
        } else {
          // tem comida? vai até lá (cada um num cantinho em volta)
          let goal = null;
          if (spots.length) {
            const s = spots.reduce((a, b) => (Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b));
            if (Math.abs(s.x - p.x) < 900) goal = { x: s.x + Math.cos(i * 2.1) * 46, y: clamp(s.y + Math.sin(i * 2.1) * 16, 812, 984), crumb: s.crumb };
          }
          if (goal && Math.hypot(goal.x - p.x, goal.y - p.y) > 500) {
            p.flyTo(goal.x, goal.y);  // longe demais: vem voando
          } else if (goal && Math.hypot(goal.x - p.x, goal.y - p.y) > 8) {
            p.walk = goal;
          } else if (goal) {
            p.walk = null;
            if (p.t <= 0) {
              p.peck = 0.22;
              p.t = rand(0.3, 0.6);
              if (goal.crumb && (goal.crumb.left -= 0.25) <= 0) { goal.crumb.gfx.destroy(); ctx.crumbs.splice(ctx.crumbs.indexOf(goal.crumb), 1); }
            }
          } else if (p.t <= 0 && !p.walk) {
            // à toa: bica, dá uns passinhos ou vira
            const r = Math.random();
            if (r < 0.45) p.peck = 0.22;
            else if (r < 0.85) p.walk = { x: clamp(p.x + rand(-90, 90), PRACA.left, PRACA.right), y: clamp(p.y + rand(-30, 30), 815, 984) };
            else p.facing *= -1;
            p.t = rand(0.5, 1.6);
          }
          if (p.walk) {
            const dx = p.walk.x - p.x;
            const dy = p.walk.y - p.y;
            const d = Math.hypot(dx, dy);
            const v = (goal ? 150 : 60) * dt;
            if (d <= v) { p.x = p.walk.x; p.y = p.walk.y; p.walk = null; } else { p.x += (dx / d) * v; p.y += (dy / d) * v; }
            if (Math.abs(dx) > 1) p.facing = dx < 0 ? -1 : 1;
          }
        }
        p.peck = Math.max(0, p.peck - dt);
        p.spr.texture = p.peck > 0 ? tex.pombo_b : tex.pombo_a;
      }
      // desenha
      const walking = p.state === 'ground' && p.walk;
      const bob = walking ? Math.abs(Math.sin(time * 16 + i)) * 4 : 0;
      const groundY = p.state === 'roost' ? ROOST.y : p.y;
      p.root.position.set(p.x, groundY);
      p.spr.y = -p.alt - bob;
      p.spr.scale.x = Math.abs(p.spr.scale.x) * p.facing;
      p.shadow.visible = p.state !== 'roost' && p.y > 800;
      p.shadow.scale.set(1 - Math.min(0.6, p.alt / 400));
      p.root.zIndex = p.state === 'roost' ? POMBAL.y + 1 : p.y;
    });
  });
  return list;
}
