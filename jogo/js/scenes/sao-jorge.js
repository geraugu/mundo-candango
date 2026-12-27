// Cena: a vila de São Jorge, na entrada do Parque Nacional da Chapada dos Veadeiros.
// Rua de terra, casinhas coloridas, igrejinha com sino, sorvete de frutas do cerrado,
// banca de cristais, fogueira com violão, rede na pousada, cachorro caramelo e o
// telescópio para ver estrela cadente no céu mais estrelado da região.
import { Graphics } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { cristais, falaEm, fundoChapada, rede } from './chapada.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2940 };
const FOGO = { x: 1700, y: 922 };
const SABORES = ['pequi', 'buriti', 'cagaita', 'mangaba', 'baru', 'araticum'];
const MODA = [392, 440, 494, 523, 494, 440, 392, 330, 392, 440, 392, 330, 294, 330, 392, 392];
const VIZINHOS = ['Ô de casa! Pode entrar!', 'Aceita um cafezinho?', 'Já foi na cachoeira hoje?', 'De noite tem fogueira na praça!'];

export default {
  id: 'sao-jorge',
  title: 'São Jorge',
  emoji: '🏘️',
  mapa: 'alto-paraiso',
  art: ['cv', 'sj', 'co_violao'],
  worldW: 3000,
  walk: WALK,
  camX: 1150,
  items: ['violao', 'cristal', 'picole', 'camera', 'balao'],
  tip: 'Toque no violão para tocar na fogueira · sorvete de frutas do cerrado · deite na rede da pousada · toque no telescópio para ver estrela cadente',

  async build(ctx) {
    const { place, actors, addGlow, burst, sfx, rand } = ctx;
    fundoChapada(ctx, 'sj_ground');
    cristais(ctx);

    place('sj_placa', 170, 840);

    // igrejinha com sino
    const igreja = place('sj_igreja', 450, 802, 700);
    const sino = place('sj_sino', 450, 802 - 540 + 104, 701, 0.5, 0);
    let badala = 0;
    const toca = () => { badala = 1; [0, 700, 1400].forEach((d) => setTimeout(() => sfx.bell(523), d)); };
    ctx.onTap(igreja, toca);
    ctx.onTap(sino, toca);
    ctx.updaters.push((dt, time) => { badala = Math.max(0, badala - dt * 0.4); sino.rotation = Math.sin(time * 9) * 0.6 * badala; });

    // casinhas: toc toc!
    for (const [art, x] of [['sj_casa1', 900], ['sj_casa2', 1705]]) {
      const casa = place(art, x, 802, 700);
      const quem = { root: { x: x - (art === 'sj_casa2' ? 110 : 0), y: 830, destroyed: false } };
      let i = Math.floor(rand(0, VIZINHOS.length));
      ctx.onTap(casa, () => { sfx.ossos(); setTimeout(() => falaEm(ctx, quem, VIZINHOS[i++ % VIZINHOS.length]), 550); });
      addGlow(x + (art === 'sj_casa1' ? 120 : 20), 660, 200, 0.5);
      addGlow(x + (art === 'sj_casa1' ? -112 : 135), 660, 200, 0.5);
    }

    // sorveteria: cada toque, um sabor
    const sorv = place('sj_sorveteria', 1310, 804, 702);
    let sabor = 0;
    ctx.onTap(sorv, () => {
      sfx.caixa();
      falaEm(ctx, { root: { x: 1250, y: 790, destroyed: false } }, `Sorvete de ${SABORES[sabor++ % SABORES.length]}!`);
      if (ctx.items.filter((i) => i.type === 'picole' && !i.holder).length < 5) ctx.spawnItem('picole', 1250 + rand(-90, 90), 700, rand(890, 960));
    });
    addGlow(1250, 640, 360, 0.5);

    // banca de cristais
    const banca = place('sj_banca', 2075, 816, 810);
    ctx.onTap(banca, () => {
      [1175, 1568, 1975].forEach((f, i) => setTimeout(() => sfx.note(f, 0.4), i * 80));
      burst(2075, 640, { n: 14, colors: [0xe9d5ff, 0x9be8ff, 0xffffff], spread: [140, 20], vy: [-120, -20] });
      if (ctx.items.filter((i) => i.type === 'cristal' && !i.holder).length < 5) ctx.spawnItem('cristal', 2075 + rand(-120, 120), 680, rand(890, 960));
    });

    // pousada com a rede na varanda
    place('sj_pousada', 2600, 802, 700);
    rede(ctx, 2692, 610, 720);
    addGlow(2480, 640, 260, 0.5);

    bandeirinhas(ctx);
    fogueira(ctx);
    telescopio(ctx);
    await caramelo(ctx);

    place('lamp', 1105, 832, 822);
    addGlow(1130, 832 - 330 + 31, 320);
    for (const [x, y] of [[60, 1000], [1120, 1000], [2300, 1000], [2900, 1000]]) place('capim', x, y, 1000);

    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 1420, 950);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1980, 955);
    lia.hold(ctx.spawnItem('picole', 0, 0));
  },
};

// Varal de bandeirinhas de festa, de uma casa à outra (desenhado uma vez só).
function bandeirinhas(ctx) {
  const g = new Graphics();
  const cores = [0xe63946, 0xffd23f, 0x2f7de1, 0x3fae6a, 0xff8fb1];
  let n = 0;
  for (const [x1, y1, x2, y2] of [[545, 560, 760, 470], [1050, 470, 1170, 470], [1480, 480, 1540, 470], [1870, 470, 2250, 480]]) {
    const m = Math.max(2, Math.round((x2 - x1) / 46));
    const p = (t) => ({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 40 });
    g.moveTo(x1, y1);
    for (let i = 1; i <= 16; i++) { const q = p(i / 16); g.lineTo(q.x, q.y); }
    g.stroke({ width: 3, color: 0x4a3a30 });
    for (let i = 0; i < m; i++) { const q = p((i + 0.5) / m); g.poly([q.x - 14, q.y, q.x + 14, q.y, q.x + 14, q.y + 34, q.x, q.y + 22, q.x - 14, q.y + 34]).fill(cores[n++ % cores.length]); }
  }
  g.zIndex = 703;
  g.eventMode = 'none';
  ctx.actors.addChild(g);
}

// Fogueira da praça: toque para acender ou apagar; o violão toca uma moda de viola.
function fogueira(ctx) {
  const { place, sprite, actors, sfx, burst, addGlow } = ctx;
  for (const x of [FOGO.x - 230, FOGO.x + 230]) {
    place('sj_tronco', x, FOGO.y + 14, FOGO.y);
    for (const dx of [-52, 58]) ctx.seats.push({ kind: 'bench', x: x + dx, hipY: FOGO.y - 40, z: FOGO.y + 1, standY: FOGO.y + 24, who: null });
  }
  const lenha = place('sj_fogueira', FOGO.x, FOGO.y + 10, FOGO.y);
  const quadros = [sprite('sj_fogo1').texture, sprite('sj_fogo2').texture];
  const fogo = sprite('sj_fogo1', 0.5, 1);
  fogo.position.set(FOGO.x, FOGO.y - 22);
  fogo.zIndex = FOGO.y + 1;
  actors.addChild(fogo);
  const base = fogo.scale.x;
  const luz = addGlow(FOGO.x, FOGO.y - 90, 900, 0.8);
  let aceso = true, k = 1;
  const liga = () => {
    aceso = !aceso;
    if (aceso) { sfx.frita(); burst(FOGO.x, FOGO.y - 70, { n: 18, colors: [0xffd23f, 0xff7a1a], spread: [30, 20], vy: [-220, -80] }); } else { sfx.agua(); burst(FOGO.x, FOGO.y - 70, { n: 14, colors: [0xdddddd, 0xffffff], size: [12, 10], spread: [30, 20], vy: [-110, -40] }); }
  };
  ctx.onTap(lenha, liga);
  ctx.onTap(fogo, liga);
  let faisca = 0;
  ctx.updaters.push((dt, time) => {
    k += ((aceso ? 1 : 0) - k) * Math.min(1, dt * 5);
    fogo.visible = k > 0.04;
    fogo.texture = quadros[Math.floor(time * 7) % 2];
    fogo.scale.set(base * k * (1 + Math.sin(time * 11) * 0.04), base * k * (1 + Math.sin(time * 8) * 0.07));
    luz.alpha = k * (0.7 + Math.sin(time * 9) * 0.08);
    faisca -= dt;
    if (aceso && faisca <= 0) { faisca = 0.4; burst(FOGO.x, FOGO.y - 150, { n: 1, colors: [0xffd23f, 0xff9f43], size: [4, 4], spread: [26, 10], vy: [-150, -80], life: [0.8, 1.5] }); }
  });

  ctx.itemDefs.violao = { file: 'co_violao', grip: [0.5, 0.65], icon: '🎸' };
  const corda = (f) => { sfx.note(f, 0.5); };
  let tocando = false;
  ctx.itemActions.violao = (c) => {
    c.cheer();
    if (tocando) return;
    tocando = true;
    MODA.forEach((f, i) => setTimeout(() => {
      corda(f);
      if (i % 4 === 0) { corda(f / 2); if (!c.root.destroyed) burst(c.root.x, c.root.y - 230, { n: 2, colors: [0xffd23f, 0xff8fb1, 0x7bdcff], size: [7, 7], spread: [60, 10], vy: [-120, -50], life: [0.8, 1.3], z: 99980 }); }
      // quem está em volta da fogueira se anima
      if (i % 8 === 4) for (const o of ctx.chars) if (o !== c && Math.abs(o.root.x - c.root.x) < 600 && !o.swim) o.cheer();
      if (i === MODA.length - 1) tocando = false;
    }, i * 240));
  };
  ctx.itemTaps.violao = () => { [330, 415, 494].forEach((f, i) => setTimeout(() => corda(f), i * 70)); return true; };
  ctx.spawnItem('violao', FOGO.x + 330, 962);
}

// Telescópio: anoitece e passam estrelas cadentes.
function telescopio(ctx) {
  const { place, sfx, world, lights, burst, app } = ctx;
  const X = 720, Y = 925;
  const tel = place('sj_telescopio', X, Y, Y);
  const cadentes = [];
  ctx.onTap(tel, () => {
    const botao = document.getElementById('night');
    const dia = lights.alpha < 0.5;
    if (dia) botao.click(); else sfx.magic();
    falaEm(ctx, { root: { x: X, y: Y + 20, destroyed: false } }, 'Olha a estrela cadente! Faça um pedido!');
    burst(X, Y - 200, { n: 12, colors: [0xffe28a, 0xffffff], spread: [40, 30] });
    for (let i = 0; i < 5; i++) {
      const g = new Graphics().poly([0, 0, 210, -8, 210, 8]).fill({ color: 0xffffff, alpha: 0.55 }).circle(0, 0, 9).fill(0xffe28a);
      g.rotation = -0.35;
      g.visible = false;
      lights.addChild(g);
      cadentes.push({ g, t: -0.8 - i * 0.7 });
    }
  });
  ctx.updaters.push((dt) => {
    for (let i = cadentes.length - 1; i >= 0; i--) {
      const c = cadentes[i];
      c.t += dt;
      if (c.t < 0) continue;
      const s = world.scale.x;
      if (!c.x) { c.x = -world.x / s + (0.35 + Math.random() * 0.65) * app.screen.width / s; c.y = -world.y / s + 60 + Math.random() * 110; }
      c.g.visible = true;
      c.g.position.set(c.x - c.t * 760, c.y + c.t * 277);
      c.g.alpha = Math.sin(Math.min(1, c.t / 0.9) * Math.PI);
      if (c.t > 0.9) { c.g.destroy(); cadentes.splice(i, 1); }
    }
  });
}

// O vira-lata caramelo: late, abana o rabo e vai atrás de quem estiver com sorvete.
async function caramelo(ctx) {
  const { sprite, sfx } = ctx;
  const a = ctx.addAnimal({ name: 'Caramelo', frames: [1, 2, 3, 4].map((i) => sprite(`sj_cao${i}`).texture), width: 200, footY: 0.97, x: 1180, y: 950, speed: 130, fps: 9, area: { top: 850, bottom: 980, left: 100, right: 2900 } });
  a.altura = -90;
  a.onPoke = () => { sfx.latido(); falaEm(ctx, a, 'Au au!', { voz: false }); };
  let espera = 6;
  ctx.updaters.push((dt) => {
    espera -= dt;
    if (a.held || espera > 0) return;
    espera = 5;
    const c = ctx.chars.find((k) => k.item?.def.food && !k.seat && Math.abs(k.root.x - a.root.x) < 900);
    if (c) { a.walkTo(c.root.x + (a.root.x > c.root.x ? 120 : -120), c.root.y + 6); setTimeout(() => sfx.latido(), 1200); }
  });
}
