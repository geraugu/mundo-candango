// Cena (por dentro): laboratório de ciências da Arvense. Microscópio em que se olha de
// verdade (microscopio.js), mistura de cores no béquer, vulcão, circuito com lâmpada,
// feijão no algodão, ímã com clipes, jalecos e o esqueleto que dança.
import { Container, Graphics, Text } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { speak } from '../profissoes.js';
import { abreMicroscopio } from '../microscopio.js';
import { ARVENSE_LAB_DOOR } from './arvense.js';
import { prepararObjetos, FONT, CORES, PRIMARIAS, mistura } from './arvense-objetos.js';

const WALK = { top: 790, bottom: 985, left: 60, right: 2840 };
const TRAS = 780; // bancadas encostadas na parede: as crianças passam na frente

export default {
  id: 'arvense-lab',
  title: 'Laboratório',
  emoji: '🔬',
  hidden: true,
  art: ['lb', 'eo', 'pa'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 2900,
  walk: WALK,
  camX: 0,
  items: ['lupa', 'ima', 'regador', 'mochila', 'papel', 'lapis', 'camera'],
  tip: 'Toque no microscópio para olhar dentro · pingue as cores no béquer · acorde o vulcão · regue o feijão · toque nos jalecos para vestir',

  async build(ctx) {
    const { sprite, place, backdrop } = ctx;
    backdrop.addChild(sprite('lb_fundo'));
    place('pa_porta', 160, 790, 600);
    ctx.addDoor({ x: 160, y: 790, w: 190, h: 310, to: 'arvense', arriveX: ARVENSE_LAB_DOOR, label: 'Sair' });
    const K = prepararObjetos(ctx);

    jalecos(ctx, K);
    cores(ctx, K);
    microscopio(ctx, K);
    vulcao(ctx, K);
    circuito(ctx, K);
    feijoes(ctx, K);
    esqueleto(ctx, K);
    ima(ctx, K);

    for (const x of [640, 1660, 2060]) {
      place('lb_banco', x, 965, 940);
      ctx.seats.push({ kind: 'bench', x, hipY: 862, z: 941, standY: 975, who: null });
    }
    ctx.spawnItem('mochila', 470, 955);
    ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 760, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1240, 955);
  },
};

/** Bancada de comprimento `w`; devolve a altura do tampo. */
function bancada(ctx, x, w, y = 845) {
  ctx.place('lb_mesa', x, y, TRAS).width = w;
  return y - 166;
}

// ------------------------------------------------------- jalecos e óculos
// Toque: a turma veste jaleco e óculos; toque de novo: volta a roupa de antes.
function jalecos(ctx, K) {
  const X = 380, Y = 850;
  const cab = ctx.place('lb_cabideiro', X, Y, TRAS);
  let roupas = null;
  ctx.onTap(cab, () => {
    const de = roupas;
    if (de) {
      for (const [c, r] of de) if (!c.root.destroyed) c.setLook(r);
      roupas = null;
    } else {
      roupas = new Map();
      for (const c of ctx.chars) {
        const { jacket, jacketColor, glasses } = c.look;
        roupas.set(c, { jacket, jacketColor, glasses });
        c.setLook({ jacket: 'jaqueta', jacketColor: '#ffffff', glasses: 'redondo' });
      }
    }
    for (const c of ctx.chars) if (!c.swim) c.cheer();
    ctx.sfx.magic();
    K.flutua(roupas ? '🥼🥽' : '👕', X, Y - 350, { size: 70 });
  });
}

// ------------------------------------------------- mistura no béquer
function cores(ctx, K) {
  const { place, actors, sfx, burst, rand } = ctx;
  const MX = 860;
  const topo = bancada(ctx, MX, 620);
  const Q = { x: MX + 170, y: topo + 2 };       // béquer: 170x180, líquido entre y-172 e y-8
  const liq = new Graphics();
  liq.zIndex = TRAS + 1;
  actors.addChild(liq);
  place('lb_bequer', Q.x, Q.y, TRAS + 2);
  let cor = null, nivel = 0, alvo = 0, ferve = 0;
  const gotas = [];

  PRIMARIAS.forEach((c, i) => {
    const x = MX - 250 + i * 92;
    const fr = place('lb_frasco', x, topo + 2, TRAS + 2);
    fr.scale.set(fr.scale.x * 1.15, fr.scale.y * 1.15);
    fr.tint = c;
    const home = { x, y: fr.y };
    const pinga = () => {
      if (ferve > 0) return;
      const g = new Graphics().moveTo(0, -20).quadraticCurveTo(16, 4, 0, 10).quadraticCurveTo(-16, 4, 0, -20).fill(c).stroke({ width: 4, color: 0x2b2340 });
      g.position.set(Q.x + rand(-20, 20), Q.y - 260);
      g.zIndex = TRAS + 1;
      actors.addChild(g);
      gotas.push({ g, c, vy: 0 });
      sfx.gole();
    };
    let volta = false;
    const hit = K.toque(x - 44, topo - 126, 88, 130, TRAS + 3);
    // toque: pinga sozinho; arrastar até o béquer: vira o frasco lá em cima
    ctx.onDrag(hit, {
      tap: pinga,
      start() { sfx.pick(); fr.zIndex = 100001; },
      move(wp) { fr.position.set(wp.x, wp.y + 40); fr.rotation = Math.abs(wp.x - Q.x) < 130 && wp.y < Q.y ? 2.2 : 0; },
      end(wp) { if (Math.abs(wp.x - Q.x) < 140 && wp.y < Q.y + 20 && wp.y > Q.y - 420) pinga(); volta = true; },
    });
    ctx.updaters.push((dt) => {
      if (!volta) return;
      const k = Math.min(1, dt * 9);
      fr.x += (home.x - fr.x) * k;
      fr.y += (home.y - fr.y) * k;
      fr.rotation *= 1 - k;
      if (Math.hypot(fr.x - home.x, fr.y - home.y) < 1) { volta = false; fr.position.set(home.x, home.y); fr.rotation = 0; fr.zIndex = TRAS + 2; }
    });
  });

  // mexer (tocar no béquer): borbulha, solta fumaça colorida e esvazia
  K.toque(Q.x - 85, Q.y - 190, 170, 192, TRAS + 3, () => {
    if (!alvo || ferve > 0) { K.flutua('💧?', Q.x, Q.y - 220, { size: 54, cor: 0x2f8fd6 }); sfx.drop(); return; }
    ferve = 1.8;
    sfx.bolhas();
    setTimeout(() => sfx.bolhas(), 800);
  });

  ctx.updaters.push((dt, time) => {
    for (let i = gotas.length - 1; i >= 0; i--) {
      const d = gotas[i];
      d.vy += 1500 * dt;
      d.g.y += d.vy * dt;
      if (d.g.y < Q.y - 14 - nivel) continue;
      d.g.destroy();
      gotas.splice(i, 1);
      const antes = cor;
      cor = cor == null ? d.c : mistura(cor, d.c);
      alvo = Math.min(138, alvo + 34);
      sfx.agua();
      if (cor !== antes) {
        K.flutua(CORES[cor], Q.x, Q.y - 220, { size: 56, cor, life: 2 });
        speak(antes == null ? CORES[cor] : `${CORES[antes]} com ${CORES[d.c]} dá ${CORES[cor]}!`);
      }
    }
    if (ferve > 0) {
      ferve -= dt;
      if (Math.random() < dt * 26) burst(Q.x, Q.y - 40 - nivel, { n: 2, colors: [cor, 0xffffff], size: [12, 12], spread: [50, 6], vx: [-40, 40], vy: [-230, -110], life: [0.8, 1.4], z: 2000 });
      if (ferve <= 0) {
        burst(Q.x, Q.y - 190, { n: 26, colors: [cor, cor, 0xffffff], size: [16, 14], spread: [50, 20], vx: [-120, 120], vy: [-320, -100], life: [1, 1.8], z: 2000 });
        sfx.estouro();
        for (const c of ctx.chars) if (!c.swim && Math.abs(c.root.x - Q.x) < 800) c.cheer();
        alvo = 0;
      }
    }
    nivel += (alvo - nivel) * Math.min(1, dt * 4);
    if (alvo === 0 && nivel < 2) { nivel = 0; if (ferve <= 0) cor = null; }
    liq.clear();
    if (nivel > 1 && cor != null) {
      const y = Q.y - 10 - nivel, o = Math.sin(time * 3) * 3 + (ferve > 0 ? Math.sin(time * 26) * 5 : 0);
      liq.moveTo(Q.x - 61, y + o).quadraticCurveTo(Q.x - 30, y - o * 2, Q.x, y).quadraticCurveTo(Q.x + 30, y + o * 2, Q.x + 61, y - o)
        .lineTo(Q.x + 61, Q.y - 18).quadraticCurveTo(Q.x + 61, Q.y - 8, Q.x + 50, Q.y - 8).lineTo(Q.x - 50, Q.y - 8).quadraticCurveTo(Q.x - 61, Q.y - 8, Q.x - 61, Q.y - 18).fill({ color: cor, alpha: 0.9 });
      for (let i = 0; i < 4; i++) { const t = (time * (ferve > 0 ? 1.6 : 0.4) + i * 0.27) % 1; liq.circle(Q.x - 42 + i * 26, Q.y - 16 - t * Math.max(0, nivel - 12), 4 + (i % 2) * 2).fill({ color: 0xffffff, alpha: 0.55 * (1 - t) }); }
    }
  });
}

// ------------------------------------------------------------ microscópio
function microscopio(ctx, K) {
  const { place, actors, sfx, app } = ctx;
  const X = 1420;
  const topo = bancada(ctx, X, 360);
  const mi = place('lb_microscopio', X, topo + 2, TRAS + 2);
  mi.scale.set(mi.scale.x * 1.55, mi.scale.y * 1.55);
  const olha = (lamina) => {
    const quem = ctx.chars.filter((c) => !c.seat && !c.swim && (c.pose === 'idle' || c.pose === 'walk')).sort((a, b) => Math.abs(a.root.x - X) - Math.abs(b.root.x - X))[0];
    sfx.magic();
    abreMicroscopio({
      lamina,
      aoFechar() {
        app.ticker.start();
        if (quem && Math.abs(quem.root.x - X) < 900) { ctx.say(quem, K.pick(['Uau, que legal!', 'Eu vi bem de pertinho!', 'Quero olhar de novo!'])); quem.cheer(); }
      },
    });
    app.ticker.stop();                       // o jogo descansa enquanto a criança olha (tablet leve)
  };
  K.toque(X - 100, topo - 240, 200, 244, TRAS + 3, () => olha('lago'));
  // balão "Olhar" em cima, como o das portas
  const b = new Container();
  const t = new Text({ text: '🔬 Olhar', style: { fontFamily: FONT, fontSize: 34, fontWeight: '800', fill: 0x2b2340 } });
  t.anchor.set(0.5);
  const w = t.width + 44;
  b.addChild(new Graphics().roundRect(-w / 2, -32, w, 64, 32).fill(0xffffff).stroke({ width: 5, color: 0x2b2340 }), t);
  b.zIndex = 99990;
  actors.addChild(b);
  ctx.onTap(b, () => olha('lago'));
  ctx.updaters.push((dt, time) => { b.position.set(X, topo - 285 + Math.sin(time * 3) * 8); });
  // soltar um papel no microscópio: olha a lâmina de papel
  ctx.dropZones.push({
    x1: X - 100, x2: X + 100, y1: topo - 240, y2: topo + 20,
    onDrop: (it) => {
      ctx.dropItemAt(it, X + 130, topo - 60, 900);
      olha({ papel: 'papel', desenho: 'papel', aviaozinho: 'papel', bolinha: 'papel', bandeirinha: 'papel', regador: 'lago' }[it.type] || 'folha');
    },
  });
}

// ---------------------------------------------------------------- vulcão
function vulcao(ctx, K) {
  const { place, burst, sfx } = ctx;
  const X = 1880;
  const topo = bancada(ctx, X, 460);
  const v = place('lb_vulcao', X, topo + 2, TRAS + 2);
  let t = 0;
  K.toque(X - 130, topo - 190, 260, 192, TRAS + 3, () => {
    if (t > 0) return;
    t = 3;
    sfx.estouro();
    setTimeout(() => sfx.bolhas(), 400);
    K.flutua('Vruuum!', X, topo - 260, { size: 70, cor: 0xe2641c, life: 1.8 });
    for (const c of ctx.chars) if (!c.swim && Math.abs(c.root.x - X) < 900) c.cheer();
  });
  ctx.updaters.push((dt, time) => {
    if (t <= 0) { v.x = X; return; }
    t -= dt;
    v.x = X + Math.sin(time * 60) * 3 * Math.min(1, t);
    if (Math.random() < dt * 34) burst(X, topo - 158, { n: 3, colors: [0xe63946, 0xff7b54, 0xffd23f, 0xff8fb1], size: [11, 10], spread: [24, 4], vx: [-190, 190], vy: [-560, -260], gravity: 1100, life: [0.7, 1.2], z: 2000 });
  });
}

// -------------------------------------------------- circuito com lâmpada
function circuito(ctx, K) {
  const { place, actors, sfx } = ctx;
  const X = 1880, Y = 480;                       // meio de baixo do quadro 360x210
  place('lb_circuito', X, Y, TRAS);
  const o = { x: X - 180, y: Y - 210 };
  const g = new Graphics();
  g.zIndex = TRAS + 1;
  actors.addChild(g);
  let ligado = false, giro = -0.6;
  const FIO = [[216, 160], [290, 160], [290, 84], [130, 84], [70, 84], [70, 160], [130, 160]];
  K.toque(o.x, o.y, 360, 210, TRAS + 2, () => {
    ligado = !ligado;
    sfx.click();
    if (ligado) { sfx.magic(); speak('Acendeu a luz!'); } else sfx.drop();
  });
  ctx.updaters.push((dt, time) => {
    giro += ((ligado ? 0 : -0.6) - giro) * Math.min(1, dt * 14);
    const L = { x: o.x + 290, y: o.y + 44 };
    g.clear();
    if (ligado) for (let i = 3; i > 0; i--) g.circle(L.x, L.y, 34 + i * 20 + Math.sin(time * 5) * 3).fill({ color: 0xffe066, alpha: 0.18 });
    g.circle(L.x, L.y, 28).fill(ligado ? 0xffe066 : 0xf4f7fa).stroke({ width: 5, color: 0x2b2340 });
    g.moveTo(L.x - 10, L.y + 16).lineTo(L.x - 6, L.y - 6).lineTo(L.x, L.y + 4).lineTo(L.x + 6, L.y - 6).lineTo(L.x + 10, L.y + 16).stroke({ width: 4, color: ligado ? 0xf28c28 : 0x9aa3ad });
    // chave (entre os dois contatos)
    g.moveTo(o.x + 130, o.y + 84).lineTo(o.x + 130 + Math.cos(giro) * 100, o.y + 84 + Math.sin(giro) * 100).stroke({ width: 13, color: 0x2b2340, cap: 'round' });
    g.moveTo(o.x + 130, o.y + 84).lineTo(o.x + 130 + Math.cos(giro) * 100, o.y + 84 + Math.sin(giro) * 100).stroke({ width: 6, color: 0xe63946, cap: 'round' });
    // a energia correndo pelo fio
    if (ligado) for (let i = 0; i < 9; i++) {
      let d = ((time * 90 + i * 60) % 540);
      for (let k = 1; k < FIO.length; k++) {
        const [ax, ay] = FIO[k - 1], [bx, by] = FIO[k], l = Math.hypot(bx - ax, by - ay);
        if (d <= l) { g.circle(o.x + ax + ((bx - ax) * d) / l, o.y + ay + ((by - ay) * d) / l, 6).fill(0xffd23f).stroke({ width: 2, color: 0xf28c28 }); break; }
        d -= l;
      }
    }
  });
}

// ------------------------------------------------------- feijão no algodão
function feijoes(ctx, K) {
  const { place, actors, burst, sfx } = ctx;
  const X = 2310;
  const topo = bancada(ctx, X, 440);
  const tampo = K.tampo(X - 215, X + 215, topo + 3, TRAS + 6);
  const vasos = [-150, -50, 50].map((dx) => {
    const x = X + dx;
    const g = new Graphics();
    g.position.set(x, topo - 24);
    g.zIndex = TRAS + 3;
    actors.addChild(g);
    const spr = place('lb_vaso', x, topo + 3, TRAS + 2);
    const v = { x, g, spr, fase: 0, h: 0, treme: 0 };
    ctx.onTap(spr, () => rega(v, true));
    return v;
  });
  K.poe('regador', X + 150, tampo);

  function rega(v, nuvem) {
    if (v.espera > 0) return;
    v.espera = 0.9;
    v.treme = 1;
    if (nuvem) K.flutua('🌧️', v.x, topo - 230, { size: 70, life: 1 });
    burst(v.x, topo - 190, { n: 12, colors: [0x8fd3ff, 0x2f8fd6], size: [4, 8], spread: [24, 10], vx: [-8, 8], vy: [120, 220], gravity: 500, life: [0.4, 0.55], z: 2000 });
    sfx.agua();
    if (v.fase < 4) { v.fase++; if (v.fase === 4) setTimeout(() => { sfx.magic(); K.flutua('🌱 Cresceu!', v.x, topo - 300, { size: 50, cor: 0x3fae6a, life: 1.8 }); }, 600); } else {
      K.pula('flor', v.x, topo - 160);
      v.fase = 0;
      sfx.pop();
    }
  }
  ctx.regaPerto = (x, d = 420) => {
    const v = vasos.filter((o) => Math.abs(o.x - x) < d).sort((a, b) => a.fase - b.fase || Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    if (v) rega(v);
    return !!v;
  };
  ctx.itemActions.regador = (c, it) => {
    if (ctx.regaPerto(c.root.x)) return;
    const p = K.pos(it);
    burst(p.x + c.facing * -50, p.y, { n: 12, colors: [0x8fd3ff, 0x2f8fd6], size: [4, 7], spread: [16, 6], vy: [40, 160], gravity: 700, life: [0.4, 0.7] });
    sfx.agua();
  };
  ctx.updaters.push((dt, time) => {
    // regador passando por cima dos vasinhos com o dedo
    const it = ctx.dragItem;
    for (const v of vasos) {
      v.espera = Math.max(0, (v.espera || 0) - dt);
      if (it?.type === 'regador' && Math.abs(it.sprite.x - 40 - v.x) < 48 && it.sprite.y < topo + 30 && it.sprite.y > topo - 330) rega(v);
      v.treme *= Math.exp(-dt * 4);
      v.spr.rotation = Math.sin(time * 30) * 0.05 * v.treme;
      const alvo = [0, 26, 72, 128, 160][v.fase];
      if (Math.abs(alvo - v.h) < 0.3 && v.pronto === v.fase) continue;
      v.h += (alvo - v.h) * Math.min(1, dt * 3.5);
      v.pronto = Math.abs(alvo - v.h) < 0.3 ? v.fase : -1;
      const g = v.g.clear();
      if (v.h < 2) continue;
      const cx = (y) => Math.sin(y * 0.045) * 7;
      g.moveTo(0, 0);
      for (let y = 0; y <= v.h; y += 6) g.lineTo(cx(y), -y);
      g.stroke({ width: 7, color: 0x3f8a35, cap: 'round', join: 'round' });
      for (let k = 1; k * 32 <= v.h + 8; k++) {
        const y = Math.min(v.h, k * 32), s = k % 2 ? 1 : -1, r = Math.min(20, 8 + (v.h - y) * 0.3 + 5);
        g.ellipse(cx(y) + s * (r + 1), -y, r, r * 0.55).fill(0x6fbf4f).stroke({ width: 3, color: 0x2f6b2a });
      }
      if (v.fase === 4 && v.h > 140) { for (let i = 0; i < 5; i++) g.circle(cx(v.h) + Math.cos(i * 1.257) * 11, -v.h - 8 + Math.sin(i * 1.257) * 11, 8).fill(0xffffff).stroke({ width: 2, color: 0xc9b0e0 }); g.circle(cx(v.h), -v.h - 8, 6).fill(0xfcbd1e); }
    }
  });
}

// ------------------------------------------------------------- esqueleto
// Toque num osso: ele diz o nome; e sai dançando.
function esqueleto(ctx, K) {
  const { place, sfx } = ctx;
  const X = 2690, Y = 850;
  const e = place('lb_esqueleto', X, Y, TRAS);
  let danca = 0;
  const PARTES = [[88, 'Crânio'], [185, 'Costelas'], [222, 'Bacia'], [262, 'Fêmur'], [312, 'Tíbia'], [400, 'Pé']];
  ctx.onTap(e, (wp) => {
    const dy = wp.y - (Y - 350);
    const nome = Math.abs(wp.x - X) > 40 && dy > 110 && dy < 215 ? 'Braço' : PARTES.find(([y]) => dy < y)[1];
    danca = 2.4;
    sfx.ossos();
    setTimeout(() => sfx.ossos(), 700);
    K.flutua(`🦴 ${nome}`, X, Y - 380, { size: 54, cor: 0x5e5a9e, life: 2 });
    speak(nome);
  });
  const sx = e.scale.x, sy = e.scale.y;
  ctx.updaters.push((dt, time) => {
    danca = Math.max(0, danca - dt);
    const k = Math.min(1, danca);
    e.rotation = Math.sin(time * 9) * 0.09 * k;
    e.scale.set(sx * (Math.sin(time * 4.5) < 0 && k ? -1 : 1), sy * (1 - Math.abs(Math.sin(time * 9)) * 0.05 * k));
  });
}

// ------------------------------------------------------------ ímã e clipes
function ima(ctx, K) {
  const { place, actors, sfx, rand } = ctx;
  const X = 1180, Y = 978;
  place('lb_mesa', X, Y, Y - 8).width = 300;
  const topo = Y - 166;
  const tampo = K.tampo(X - 145, X + 145, topo + 3, Y - 4);
  K.poe('ima', X + 100, tampo);
  const TINTAS = [0xe63946, 0x2f8fd6, 0x3fae6a, 0xf28c28, 0x8a4fb8, 0x5b6b7a, 0xe63946];
  const clipes = TINTAS.map((cor, i) => {
    const g = new Graphics().roundRect(-9, -20, 18, 40, 9).stroke({ width: 5, color: 0x2b2340 }).roundRect(-9, -20, 18, 40, 9).stroke({ width: 3, color: cor }).roundRect(-4, -12, 9, 26, 5).stroke({ width: 3, color: cor });
    const casa = { x: X - 120 + i * 27, y: topo - 6, r: 1.2 + rand(-0.3, 0.3) };
    g.position.set(casa.x, casa.y);
    g.rotation = casa.r;
    g.zIndex = Y - 3;
    g.eventMode = 'none';
    actors.addChild(g);
    return { g, casa, preso: null, vy: 0, dx: (i - 3) * 9, chao: casa.y };
  });
  ctx.updaters.push((dt) => {
    const imas = ctx.items.filter((i) => i.type === 'ima').map((it) => ({ it, ...K.pos(it), h: it.sprite.height }));
    for (const c of clipes) {
      // as pontas do ímã ficam embaixo do desenho
      const perto = imas.map((m) => {
        const base = m.it === ctx.dragItem ? 0.4 : m.it.holder ? 0.8 : 0;
        return { it: m.it, x: m.x, y: m.y + m.h * base };
      }).find((m) => (m.it === ctx.dragItem || m.it.holder) && Math.hypot(m.x - c.g.x, m.y - c.g.y) < (c.preso ? 170 : 125));
      if (perto) {
        if (!c.preso) { c.preso = perto.it; sfx.click(); }
        const k = Math.min(1, dt * 16);
        c.g.x += (perto.x + c.dx - c.g.x) * k;
        c.g.y += (perto.y + 16 + Math.abs(c.dx) * 0.2 - c.g.y) * k;
        c.g.rotation += (c.dx * 0.02 - c.g.rotation) * k;
        c.g.zIndex = 100002;
        c.vy = 0;
        continue;
      }
      if (c.preso) {
        c.preso = null;
        const naMesa = Math.abs(c.g.x - X) < 140 && c.g.y < topo + 30;
        c.chao = naMesa ? topo - 6 : Math.max(c.g.y, rand(900, 975));
        c.g.zIndex = naMesa ? Y - 3 : c.chao;
        c.solto = naMesa ? 0 : 9;
      }
      if (c.g.y < c.chao) {
        c.vy += 1900 * dt;
        c.g.y = Math.min(c.chao, c.g.y + c.vy * dt);
        c.g.rotation += (c.casa.r - c.g.rotation) * Math.min(1, dt * 6);
      } else if (c.solto > 0 && (c.solto -= dt) <= 0) { // clipe esquecido no chão volta para a mesinha
        c.g.position.set(c.casa.x, c.casa.y - 60);
        c.chao = c.casa.y;
        c.vy = 0;
        c.g.zIndex = Y - 3;
      }
    }
  });
  ctx.itemActions.ima = (c) => { ctx.say(c, 'O ímã puxa os clipes!'); sfx.magic(); c.bite = 0; };
}
