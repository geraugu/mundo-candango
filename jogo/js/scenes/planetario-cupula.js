// Cena (por dentro): a cúpula do Planetário. Céu estrelado com o Cruzeiro do Sul,
// os planetas girando em volta do Sol (toque num planeta para ver o nome) e o
// projetor de estrelas (toque e o céu começa a girar).
import { Container, Graphics, Text } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { PLANETARIO_DOOR } from './planetario.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 1940 };
const SUN = { x: 1000, y: 440 };
const PLANETS = [
  { name: 'Mercúrio', r: 10, c: 0xb8a9a0, orb: 150, sp: 1.6, f: 523 },
  { name: 'Vênus', r: 16, c: 0xf2c46a, orb: 220, sp: 1.2, f: 587 },
  { name: 'Terra', r: 18, c: 0x3f8fd6, orb: 300, sp: 1.0, f: 659 },
  { name: 'Marte', r: 13, c: 0xd9553a, orb: 380, sp: 0.8, f: 698 },
  { name: 'Júpiter', r: 38, c: 0xd9a066, orb: 490, sp: 0.5, f: 784 },
  { name: 'Saturno', r: 30, c: 0xf2d38a, orb: 600, sp: 0.38, f: 880, ring: true },
  { name: 'Urano', r: 22, c: 0x8fe0e8, orb: 700, sp: 0.28, f: 988 },
  { name: 'Netuno', r: 22, c: 0x3a5ad6, orb: 790, sp: 0.22, f: 1047 },
];
// Cruzeiro do Sul (posições relativas) e a estrelinha "Intrometida"
const CRUZEIRO = [[0, -110], [0, 120], [-80, 10], [70, -10], [40, 60]];

export default {
  id: 'planetario-cupula',
  title: 'Cúpula do Planetário',
  emoji: '🔭',
  hidden: true,
  art: ['pa', 'pc'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 2000,
  walk: WALK,
  camX: 0,
  items: ['balao', 'camera'],
  tip: 'Toque no projetor para o céu girar · toque nos planetas para ver o nome · sente nas poltronas',

  async build(ctx) {
    const { sprite, place, backdrop, actors, burst, sfx, rand } = ctx;
    backdrop.addChild(sprite('pc_fundo'));
    place('pa_porta', 160, 800, 600);
    ctx.addDoor({ x: 160, y: 800, w: 190, h: 310, to: 'planetario', arriveX: PLANETARIO_DOOR, label: 'Sair' });

    // Estrelas (no backdrop, atrás de tudo)
    const sky = new Container();
    sky.position.set(1000, 760);
    backdrop.addChild(sky);
    const stars = [];
    for (let i = 0; i < 220; i++) {
      const a = rand(Math.PI, Math.PI * 2), d = Math.sqrt(Math.random()) * 1050;
      const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.72;
      if (y > -30) continue;
      stars.push({ x, y, s: rand(1.5, 3.8), ph: rand(0, 6) });
    }
    const starG = new Graphics();
    sky.addChild(starG);
    const cruz = new Graphics();
    sky.addChild(cruz);
    const CZ = { x: -520, y: -420 };
    let show = false, spin = 0, lines = 0;

    // Projetor
    const proj = place('pc_projetor', 1000, 905, 900);
    proj.eventMode = 'static';
    proj.cursor = 'pointer';
    ctx.onTap(proj, () => {
      show = !show;
      sfx.magic();
      burst(1000, 905 - 210, { n: 20, colors: [0xffd166, 0xffffff], spread: [120, 20], vy: [-300, -100], gravity: 100 });
    });

    // Sol e planetas
    const sunG = new Graphics().circle(0, 0, 60).fill(0xffd166).circle(0, 0, 80).fill({ color: 0xffd166, alpha: 0.25 });
    sunG.position.set(SUN.x, SUN.y);
    backdrop.addChild(sunG);
    const label = new Text({ text: '', style: { fontFamily: 'Baloo 2, ui-rounded, system-ui, sans-serif', fontSize: 40, fontWeight: '800', fill: 0xffffff, stroke: { color: 0x1f2a4a, width: 8 } } });
    label.anchor.set(0.5, 1);
    label.zIndex = 99999;
    actors.addChild(label);
    let labelT = 0;
    const orbits = new Graphics();
    backdrop.addChild(orbits);
    for (const p of PLANETS) orbits.ellipse(SUN.x, SUN.y, p.orb, p.orb * 0.22).stroke({ width: 2, color: 0xffffff, alpha: 0.12 });
    for (const p of PLANETS) {
      p.a = rand(0, Math.PI * 2);
      p.g = new Container();
      const g = new Graphics();
      if (p.ring) g.ellipse(0, 0, p.r * 1.9, p.r * 0.55).stroke({ width: 6, color: 0xe8d09a });
      g.circle(0, 0, p.r).fill(p.c);
      g.circle(-p.r * 0.35, -p.r * 0.35, p.r * 0.3).fill({ color: 0xffffff, alpha: 0.35 });
      if (p.name === 'Terra') g.circle(p.r * 0.2, p.r * 0.1, p.r * 0.45).fill(0x5fb85a);
      p.g.addChild(g);
      p.g.eventMode = 'static';
      p.g.cursor = 'pointer';
      p.g.hitArea = { contains: (x, y) => x * x + y * y < (p.r + 26) ** 2 };
      p.pop = 0;
      actors.addChild(p.g);
      ctx.onTap(p.g, () => {
        p.pop = 1;
        sfx.note(p.f, 0.5);
        label.text = p.name;
        labelT = 2.5;
        label.position.set(p.g.x, p.g.y - p.r - 16);
      });
    }

    ctx.updaters.push((dt, time) => {
      if (show) spin += dt * 0.06;
      lines += ((show ? 1 : 0) - lines) * Math.min(1, dt * 2);
      sky.rotation = spin;
      starG.clear();
      for (const s of stars) starG.circle(s.x, s.y, s.s * (0.75 + 0.25 * Math.sin(time * 2 + s.ph))).fill({ color: 0xffffff, alpha: 0.6 + 0.4 * Math.sin(time * 1.5 + s.ph) });
      cruz.clear();
      const pts = CRUZEIRO.map(([x, y]) => [CZ.x + x, CZ.y + y]);
      if (lines > 0.02) {
        cruz.moveTo(...pts[0]).lineTo(...pts[1]).moveTo(...pts[2]).lineTo(...pts[3]).stroke({ width: 3, color: 0x8fd3ff, alpha: lines * 0.8 });
      }
      for (const [x, y] of pts) cruz.circle(x, y, 7).fill(0xfff6c8);
      for (const p of PLANETS) {
        p.a += dt * p.sp * 0.35;
        const x = SUN.x + Math.cos(p.a) * p.orb;
        const y = SUN.y + Math.sin(p.a) * p.orb * 0.22;
        p.g.position.set(x, y);
        p.g.zIndex = Math.sin(p.a) < 0 ? 50 : 60;
        p.pop *= Math.exp(-dt * 3);
        p.g.scale.set(1 + p.pop * 0.8);
        if (labelT > 0 && label.text === p.name) label.position.set(x, y - p.r * (1 + p.pop * 0.8) - 16);
      }
      labelT -= dt;
      label.visible = labelT > 0;
    });

    // Poltronas reclinadas
    for (const [x, flip] of [[420, 1], [620, 1], [1380, -1], [1580, -1]]) {
      const pol = place('pc_poltrona', x, 965, 950);
      if (flip < 0) pol.scale.x *= -1;
      ctx.seats.push({ kind: 'bench', x: x + flip * 30, hipY: 965 - 170 + 100, z: 951, standY: 980, who: null, facing: flip });
    }

    ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 800, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1200, 955);
  },
};
