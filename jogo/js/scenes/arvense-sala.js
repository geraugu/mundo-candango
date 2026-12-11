// Cena (por dentro): sala do Colégio Arvense. Estrutura de madeira e arco (abordagem
// Pikler), balanço ninho, biblioteca (toque e cai um livro), teatrinho de fantoches,
// mesa amarela de desenho e o mural das crianças.
import { Container, Graphics, Rectangle } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { ARVENSE_DOOR } from './arvense.js';

const WALK = { top: 790, bottom: 985, left: 60, right: 2540 };
const TUNE = [523, 659, 784, 659, 523, 0, 587, 698, 880, 698, 587, 0];

export default {
  id: 'arvense-sala',
  title: 'Sala da Arvense',
  emoji: '🏫',
  hidden: true,
  art: ['as', 'pa'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 2600,
  walk: WALK,
  camX: 0,
  items: ['livro', 'bola', 'balao', 'camera'],
  tip: 'Suba na rampa de madeira · sente no arco ou no balanço ninho · toque na estante, no teatrinho e na mesa de desenho',

  async build(ctx) {
    const { sprite, place, backdrop, actors, burst, sfx, rand } = ctx;
    const bg = sprite('as_fundo');
    bg.width = 2600;
    backdrop.addChild(bg);
    place('as_mural', 1300, 380, 100);

    place('pa_porta', 160, 790, 600);
    ctx.addDoor({ x: 160, y: 790, w: 190, h: 310, to: 'arvense', arriveX: ARVENSE_DOOR, label: 'Sair' });

    // Biblioteca
    const estante = place('as_estante', 520, 790, 700);
    tap(ctx, estante, () => {
      sfx.pop();
      if (ctx.items.filter((i) => i.type === 'livro' && !i.holder).length < 5) ctx.spawnItem('livro', 520 + rand(-150, 150), 420, rand(880, 970));
    });

    // Estrutura de madeira: sobe pela rampa e senta na plataforma
    place('as_pikler', 1000, 820, 800);
    for (const x of [1060, 1160]) ctx.seats.push({ kind: 'bench', x, hipY: 820 - 300 + 112, z: 801, standY: 900, who: null });

    // Arco que balança (com quem estiver sentado em cima)
    const ARC = { x: 1450, y: 905 };
    const arco = place('as_arco', ARC.x, ARC.y, 890);
    let rock = 0;
    const arcSeat = { kind: 'bench', x: ARC.x, hipY: ARC.y - 140, z: 891, standY: 950, who: null, onSit: () => { rock = Math.max(rock, 0.25); } };
    ctx.seats.push(arcSeat);
    tap(ctx, arco, () => { rock = 0.35; sfx.whoosh(); });
    ctx.updaters.push((dt, time) => {
      rock *= Math.exp(-dt * 0.6);
      if (arcSeat.who) rock = Math.max(rock, 0.12);
      const r = Math.sin(time * 2.4) * rock;
      arco.rotation = r;
      arcSeat.x = ARC.x + Math.sin(r) * 142;
      arcSeat.hipY = ARC.y - Math.cos(r) * 142 + 2;
      arcSeat.rot = r;
    });

    // Teatrinho de fantoches
    const TH = { x: 1750, y: 790 };
    const teatro = place('as_teatro', TH.x, TH.y, 790);
    const puppet = place('as_fantoche', TH.x, TH.y - 170 + 150, 792);
    const mask = new Graphics().rect(TH.x - 120, TH.y - 330, 240, 160).fill(0xffffff);
    actors.addChild(mask);
    puppet.mask = mask;
    const curL = place('as_cortina', TH.x - 124, TH.y - 334, 793, 0, 0);
    const curR = place('as_cortina', TH.x + 124, TH.y - 334, 793, 1, 0);
    const curScale = curL.scale.x;
    let show = 0, note = 0, noteT = 0;
    tap(ctx, teatro, () => { if (show <= 0) { show = 7; note = 0; noteT = 0; sfx.magic(); } });
    ctx.updaters.push((dt, time) => {
      const open = show > 0;
      if (open) {
        show -= dt;
        noteT -= dt;
        if (noteT <= 0) { const f = TUNE[note++ % TUNE.length]; if (f) sfx.note(f, 0.3); noteT = 0.32; }
      }
      const k = open ? 0.25 : 1;
      curL.scale.x += (curScale * k - curL.scale.x) * Math.min(1, dt * 5);
      curR.scale.x = curL.scale.x;
      const py = open ? TH.y - 175 + Math.abs(Math.sin(time * 4)) * -18 : TH.y - 20;
      puppet.y += (py - puppet.y) * Math.min(1, dt * 6);
      puppet.rotation = open ? Math.sin(time * 5) * 0.12 : 0;
    });

    // Balanço ninho pendurado no teto
    const NI = { x: 2050, top: 34, len: 640 };
    const ropes = new Graphics();
    ropes.zIndex = 820;
    actors.addChild(ropes);
    const ninho = place('as_ninho', NI.x, NI.top + NI.len, 821, 0.5, 0.5);
    let amp = 0.08;
    const ninhoSeat = { kind: 'swing', x: NI.x, hipY: NI.top + NI.len - 6, z: 822, standY: 920, who: null, onSit: () => { amp = Math.max(amp, 0.25); } };
    ctx.seats.push(ninhoSeat);
    tap(ctx, ninho, () => { amp = 0.4; sfx.whoosh(); });
    ctx.updaters.push((dt, time) => {
      if (ninhoSeat.who) amp += (0.22 - amp) * dt; else amp *= Math.exp(-dt * 0.5);
      const a = Math.sin(time * 1.6) * amp;
      const x = NI.x + Math.sin(a) * NI.len;
      const y = NI.top + Math.cos(a) * NI.len;
      ninho.position.set(x, y);
      ninho.rotation = -a;
      ninhoSeat.x = x; ninhoSeat.hipY = y - 6; ninhoSeat.rot = -a;
      ropes.clear().moveTo(NI.x, NI.top).lineTo(x - 70 * Math.cos(a), y - 70 * Math.sin(-a)).moveTo(NI.x, NI.top).lineTo(x + 70 * Math.cos(a), y + 70 * Math.sin(-a)).stroke({ width: 5, color: 0x7a5a3a });
    });

    // Mesa amarela de desenho com duas cadeirinhas
    const MESA = { x: 2380, y: 965 };
    place('as_cadeirinha', MESA.x - 150, MESA.y - 10, 950);
    place('as_cadeirinha', MESA.x + 150, MESA.y - 10, 950).scale.x *= -1;
    ctx.seats.push(
      { kind: 'bench', x: MESA.x - 140, hipY: MESA.y - 10 - 140 + 70, z: 951, standY: 975, who: null, facing: 1 },
      { kind: 'bench', x: MESA.x + 140, hipY: MESA.y - 10 - 140 + 70, z: 951, standY: 975, who: null, facing: -1 },
    );
    const mesa = place('as_mesa', MESA.x, MESA.y, 965);
    const doodle = new Graphics();
    doodle.zIndex = 966;
    actors.addChild(doodle);
    let strokes = 0;
    tap(ctx, mesa, () => {
      const px = MESA.x - 180 + 60, py = MESA.y - 150 - 4;
      const c = [0xe63946, 0x3fae6a, 0x2f8fd6, 0x8888c2, 0xf28c28][strokes % 5];
      let x = px + rand(10, 100), y = py + rand(-2, 6);
      doodle.moveTo(x, y);
      for (let i = 0; i < 5; i++) { x = Math.min(px + 108, Math.max(px + 2, x + rand(-20, 20))); y = py + rand(-3, 7); doodle.lineTo(x, y); }
      doodle.stroke({ width: 3, color: c });
      sfx.pop();
      if (++strokes >= 6) {
        strokes = 0;
        sfx.magic();
        burst(px + 55, py - 20, { n: 16, colors: [0xfcbd1e, 0x8888c2, 0xffffff], spread: [40, 10], vy: [-300, -150], gravity: 400 });
        setTimeout(() => doodle.clear(), 400);
      }
    });

    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 700, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1300, 955);
    void lia;
  },
};

function tap(ctx, spr, fn) {
  spr.eventMode = 'static';
  spr.cursor = 'pointer';
  ctx.onTap(spr, fn);
}
