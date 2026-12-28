// Cena: o Parque Nacional da Chapada dos Veadeiros (entrada pertinho de São Jorge).
// Centro de visitantes, mirante do salto de 120 m do Rio Preto, a corredeira para
// escorregar e a brincadeira de achar os seis bichos escondidos nas moitas.
import { Graphics, Texture, TilingSprite } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { cristais, falaEm, fundoChapada } from './chapada.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2940 };
const PAINEL = { x: 1290, y: 820, escala: 0.8 };
const SALTO = { x: 1740, w: 74, topo: 284, base: 702 };
const POCO = { x: 2400, y: 884, escala: 0.72 };
const ROCHA = { x: 2630, y: 770, w: 760, h: 420 };
const CANAL = 'M650 58 Q560 70 520 130 Q490 186 400 196 Q310 206 270 270 Q240 330 120 372'; // igual ao da arte cp_corredeira

// Os bichos do painel, na ordem dos quadros. O tucano fica na árvore; os outros, nas moitas.
const BICHOS = [
  { id: 'lobo', achou: 'Um lobo-guará!', fala: 'O lobo-guará tem pernas bem compridas!', arte: 'cp_lobo', n: 4, width: 260, footY: 0.97, altura: -20, speed: 120, som: 'latido' },
  { id: 'veado', achou: 'Um veado-campeiro!', fala: 'O veado-campeiro corre e salta pelo campo!', arte: 'cp_veado', n: 4, width: 230, footY: 0.97, altura: -20, speed: 130, som: 'hop' },
  { id: 'seriema', achou: 'Uma seriema!', fala: 'O canto da seriema se ouve de longe!', arte: 'cp_seriema', n: 4, width: 170, footY: 0.97, altura: -40, speed: 110, som: 'seriema' },
  { id: 'tatu', achou: 'Um tatu!', fala: 'O tatu cava a toca com as unhas!', arte: 'cp_tatu', n: 4, width: 180, footY: 0.95, altura: -140, speed: 80, som: 'ossos' },
  { id: 'tamandua', achou: 'Um tamanduá-bandeira!', fala: 'O tamanduá come formigas e cupins!', png: 'assets/tamandua/andar_0', n: 6, width: 310, footY: 0.905, altura: -80, speed: 85, som: 'whoosh' },
  { id: 'tucano', achou: 'Um tucano!', fala: 'O tucano adora frutas!', arte: 'cp_tucano', n: 3, som: 'queroquero' },
];
const MOITAS = [[395, 836], [880, 1002], [1530, 842], [1700, 1002], [2110, 1002], [2620, 1004], [2925, 850]];

export default {
  id: 'parque-nacional',
  title: 'Parque Nacional',
  emoji: '🌳',
  mapa: 'alto-paraiso',
  art: ['cv', 'cp', 'cc_poco', 'cc_poco_frente'],
  worldW: 3000,
  walk: WALK,
  passeio: { left: 60, right: 1900 },
  camX: 620,
  items: ['camera', 'cristal', 'picole', 'balao'],
  tip: 'Toque nas moitas para achar os bichos do cerrado · toque na luneta para ganhar uma dica · solte alguém no alto da corredeira (ou toque em Escorregar!)',

  async build(ctx) {
    const { place, sfx, burst } = ctx;
    fundoChapada(ctx, 'cp_ground');
    cristais(ctx);

    place('cp_placa', 190, 826);
    const centro = place('cp_centro', 680, 802, 700);
    const RECADOS = ['Bem-vindos ao Parque Nacional!', 'Levem água, boné e protetor solar!', 'Aqui a gente só leva fotos e lembranças!', 'Tem seis bichos escondidos por aí!'];
    let recado = 0;
    const balcao = { root: { x: 690, y: 800, destroyed: false } };
    ctx.onTap(centro, () => { sfx.caixa(); falaEm(ctx, balcao, RECADOS[recado++ % RECADOS.length]); });
    ctx.addGlow(690, 640, 320, 0.5);
    const setas = place('cp_setas', 1015, 850);
    setas.scale.x *= 0.6;
    setas.scale.y *= 0.6;

    salto(ctx);
    corredeira(ctx);
    await esconde(ctx);

    for (const [x, y] of [[60, 1000], [1240, 1000], [2300, 1000]]) place('capim', x, y, 1000);
    for (const [x, y, z] of [[330, 1000, 1000], [1420, 1000, 1000], [2010, 838, 760], [2790, 1000, 1000]]) {
      const flor = place('cp_chuveirinho', x, y, z);
      let v = 0;
      ctx.onTap(flor, () => { v = 1; sfx.magic(); burst(x, y - 120, { n: 16, colors: [0xffffff, 0xfff3c4], size: [5, 5], spread: [40, 30], vx: [-90, 90], vy: [-110, -20], life: [1, 2], z: z + 1 }); });
      ctx.updaters.push((dt, time) => { v = Math.max(0, v - dt * 0.7); flor.rotation = Math.sin(time * 1.6 + x) * 0.03 + Math.sin(time * 14) * 0.14 * v; });
    }

    ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 1000, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1330, 940);
  },
};

// ------------------------------------------------------- mirante do Rio Preto
function salto(ctx) {
  const { place, actors, sfx, burst } = ctx;
  const canion = place('cp_canion', SALTO.x, 800, 690);
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = '#d3f1fa';
  g.fillRect(0, 0, 128, 256);
  g.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x = 5 + Math.random() * 118, y = Math.random() * 256, h = 40 + Math.random() * 90;
    g.strokeStyle = i % 3 ? 'rgba(255,255,255,.9)' : 'rgba(90,185,220,.5)';
    g.lineWidth = 3 + Math.random() * 5;
    for (const dy of [-256, 0]) { g.beginPath(); g.moveTo(x, y + dy); g.lineTo(x, y + dy + h); g.stroke(); }
  }
  const agua = new TilingSprite({ texture: Texture.from(cv), width: SALTO.w, height: SALTO.base - SALTO.topo });
  agua.position.set(SALTO.x - SALTO.w / 2, SALTO.topo);
  agua.zIndex = 691;
  agua.eventMode = 'none';
  const nevoa = new Graphics();
  for (let i = 0; i < 7; i++) nevoa.circle((i - 3) * 20, (i % 2) * 7, 17 + (i % 3) * 4).fill({ color: 0xffffff, alpha: 0.8 });
  nevoa.position.set(SALTO.x, SALTO.base);
  nevoa.zIndex = 692;
  nevoa.eventMode = 'none';
  actors.addChild(agua, nevoa);
  ctx.updaters.push((dt, time) => {
    agua.tilePosition.y = (agua.tilePosition.y + dt * 420) % 256;
    nevoa.scale.set(1 + Math.sin(time * 5) * 0.06, 1 + Math.sin(time * 7) * 0.12);
  });
  const FATOS = ['Este salto tem 120 metros de altura!', 'É o Salto do Rio Preto!', 'Ouve só o barulho da água!'];
  let n = 0;
  ctx.onTap(canion, () => {
    sfx.agua();
    falaEm(ctx, { root: { x: SALTO.x, y: 740, destroyed: false } }, FATOS[n++ % FATOS.length]);
    burst(SALTO.x, SALTO.base, { n: 18, colors: [0xffffff, 0xd6f4ff], size: [6, 6], spread: [40, 8], vx: [-130, 130], vy: [-240, -90], gravity: 460, life: [0.7, 1.2], z: 693 });
  });
  const grade = place('cp_grade', SALTO.x, 822, 815);
  grade.scale.x *= 0.6;
}

// ------------------------------------------------------------------ corredeira
// Escorregador natural de pedra: quem senta lá em cima desce até o poço.
function corredeira(ctx) {
  const { place, actors, sfx, burst } = ctx;
  const rocha = place('cp_corredeira', ROCHA.x, ROCHA.y, 700);
  for (const [arte, dy, z] of [['cc_poco', 0, 750], ['cc_poco_frente', 4, 874]]) place(arte, POCO.x, POCO.y + dy, z).scale.x *= POCO.escala;
  const meia = 585 * POCO.escala;
  ctx.addPool({ x1: POCO.x - meia, x2: POCO.x + meia, top: 782, bottom: 864, exitY: 908 });

  // pontos do canal, de cima para baixo, em coordenadas da cena
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  svg.setAttribute('d', CANAL);
  const total = svg.getTotalLength();
  const N = 60;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const p = svg.getPointAtLength((i / N) * total);
    return { x: ROCHA.x - ROCHA.w / 2 + p.x, y: ROCHA.y - ROCHA.h + p.y };
  });
  const ponto = (k) => {
    const f = Math.max(0, Math.min(1, k)) * N, i = Math.min(N - 1, Math.floor(f)), r = f - i;
    return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * r, y: pts[i].y + (pts[i + 1].y - pts[i].y) * r };
  };
  // espuma descendo pelo canal
  const espumas = Array.from({ length: 16 }, (_, i) => {
    const e = new Graphics().ellipse(0, 0, 15, 5).fill({ color: 0xffffff, alpha: 0.9 });
    e.zIndex = 701;
    e.eventMode = 'none';
    actors.addChild(e);
    return { e, k: i / 16, lado: ((i * 7) % 5 - 2) * 11 };
  });
  ctx.updaters.push((dt) => {
    for (const s of espumas) {
      s.k = (s.k + dt * 0.42) % 1;
      const a = ponto(s.k), b = ponto(s.k + 0.02), ang = Math.atan2(b.y - a.y, b.x - a.x);
      if (s.k < 0.98) s.e.rotation = ang;
      s.e.position.set(a.x - Math.sin(s.e.rotation) * s.lado, a.y + Math.cos(s.e.rotation) * s.lado);
      s.e.alpha = Math.min(1, s.k * 8, (1 - s.k) * 8);
    }
  });

  const topo = pts[0];
  const seat = { kind: 'corredeira', x: topo.x, hipY: topo.y, z: 752, standY: 920, facing: -1, who: null, rot: 0 };
  ctx.seats.push(seat);
  const DUR = 1.9;
  let t = -1;
  seat.onSit = (c) => { t = -1.1; ctx.say(c, 'Lá vou eu!', { dur: 1.2 }); };
  const chama = () => {
    if (seat.who) return;
    const livres = ctx.chars.filter((c) => !c.figurante && !c.seat && c.pose !== 'held' && c.pose !== 'fall');
    if (!livres.length) { sfx.drop(); return; }
    const c = livres.reduce((a, b) => (Math.abs(a.root.x - ROCHA.x) < Math.abs(b.root.x - ROCHA.x) ? a : b));
    if (c.swim) ctx.saiDaAgua(c);
    burst(c.root.x, c.root.y - 150, { n: 10, colors: [0xffffff, 0xffd166] });
    c.sitOn(seat);
    seat.onSit(c);
    sfx.grab();
  };
  ctx.onTap(rocha, chama);
  const badge = ctx.addBadge(2560, 430, '💦 Escorregar!', chama);
  ctx.updaters.push((dt) => {
    const c = seat.who;
    badge.visible = !c;                              // sai da frente de quem está descendo
    if (!c) { seat.x = topo.x; seat.hipY = topo.y; seat.rot = 0; t = -1; return; }
    const antes = t;
    t += dt;
    if (t < 0) return;
    if (antes < 0) { sfx.whoosh(); sfx.agua(); c.cheer(); }
    const k = Math.min(1, t / DUR);
    const e = k * k * 0.55 + k * 0.45;               // vai pegando velocidade
    const p = ponto(e);
    seat.x = p.x;
    seat.hipY = p.y;
    seat.rot = -0.22 + Math.sin(k * 14) * 0.07;
    if (k >= 1) {
      c.leaveSeat();
      c.root.rotation = 0;
      c.root.x = p.x - 40;
      ctx.entraNaAgua(c, c.root.x, 825);
      sfx.agua();
      burst(c.root.x, 795, { n: 28, colors: [0xffffff, 0xbfeaff], size: [8, 8], spread: [46, 6], vx: [-280, 160], vy: [-560, -220], gravity: 1500, life: [0.7, 1.1], z: 900 });
      setTimeout(() => { if (c.swim) ctx.say(c, ['De novo! De novo!', 'Uhuuu!', 'Que corredeira!'][Math.floor(Math.random() * 3)]); }, 250);
    }
  });
}

// ------------------------------------------------------------ achar os bichos
// A cada visita os bichos trocam de moita. Achou: ele sai passeando e o quadro
// dele no painel ganha cor. Os seis juntos valem o título de guarda-parque mirim.
async function esconde(ctx) {
  const { place, sprite, actors, sfx, burst, rand } = ctx;
  const painel = place('cp_painel', PAINEL.x, PAINEL.y, 812);
  painel.scale.x *= PAINEL.escala;
  painel.scale.y *= PAINEL.escala;
  const x0 = PAINEL.x - 280 * PAINEL.escala, y0 = PAINEL.y - 400 * PAINEL.escala;

  for (const b of BICHOS) b.quadros = b.png ? await ctx.loadFrames(Array.from({ length: b.n }, (_, i) => `${b.png}${i + 1}.png`)) : Array.from({ length: b.n }, (_, i) => sprite(`${b.arte}${i + 1}`).texture);
  const fotos = BICHOS.map((b, i) => {
    const s = sprite('cp_tatu1', 0.5, 0.5);
    s.texture = b.quadros[0];
    s.scale.set(Math.min(128 / s.texture.width, 98 / s.texture.height) * PAINEL.escala);
    s.position.set(x0 + (114 + (i % 3) * 166) * PAINEL.escala, y0 + (146 + Math.floor(i / 3) * 127) * PAINEL.escala);
    s.zIndex = 813;
    s.tint = 0x000000;
    s.alpha = 0.3;
    s.eventMode = 'none';
    actors.addChild(s);
    return { s, base: s.scale.x, pop: 0 };
  });
  const achados = new Set();
  ctx.updaters.push((dt) => {
    for (const f of fotos) if (f.pop > 0) { f.pop = Math.max(0, f.pop - dt * 1.4); f.s.scale.set(f.base * (1 + Math.sin(f.pop * Math.PI) * 0.45)); }
  });
  const placar = { root: { x: PAINEL.x, y: PAINEL.y - 70, destroyed: false } };
  const conta = () => {
    const falta = BICHOS.length - achados.size;
    falaEm(ctx, placar, falta ? (falta === 1 ? 'Falta só 1 bicho!' : `Faltam ${falta} bichos!`) : 'Vocês acharam todos!');
  };
  ctx.onTap(painel, () => { sfx.click(); conta(); });

  const achou = (b, x, y, alvo) => {
    achados.add(b.id);
    const f = fotos[BICHOS.indexOf(b)];
    f.s.tint = 0xffffff;
    f.s.alpha = 1;
    f.pop = 1;
    sfx.magic();
    sfx[b.som]();
    burst(x, y - 120, { n: 26, colors: [0xffd23f, 0x6cd36c, 0xff8fb1, 0x7bdcff], shape: 'rect', spread: [60, 40], vx: [-160, 160], vy: [-300, -80], gravity: 500, life: [1, 1.8], z: 1200 });
    falaEm(ctx, alvo, b.achou);
    if (achados.size < BICHOS.length) return;
    setTimeout(() => {
      for (const c of ctx.chars) if (!c.swim) c.cheer();
      sfx.caixa();
      [523, 659, 784, 1047].forEach((n, i) => setTimeout(() => sfx.note(n, 0.5), 200 + i * 150));
      const quem = ctx.chars.find((c) => !c.figurante);
      if (quem) ctx.say(quem, 'Achamos todos! Somos guarda-parques mirins!', { dur: 4 });
      burst(quem?.root.x ?? x, 600, { n: 60, colors: [0xffd23f, 0x6cd36c, 0xff8fb1, 0x7bdcff], shape: 'rect', spread: [420, 60], vy: [40, 160], life: [2.4, 3.8], z: 1200 });
    }, 2700);
  };

  // moitas: cinco têm bicho, as outras só borboletas
  const naMoita = BICHOS.filter((b) => b.id !== 'tucano');
  const sorteio = [...naMoita, ...Array(MOITAS.length - naMoita.length).fill(null)];
  for (let i = sorteio.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sorteio[i], sorteio[j]] = [sorteio[j], sorteio[i]]; }
  const moitas = MOITAS.map(([x, y], i) => {
    const s = place('cp_moita', x, y);
    s.scale.x *= 0.86;
    s.scale.y *= 0.86;
    const olhos = new Graphics();
    for (const dx of [-17, 17]) olhos.circle(dx, 0, 13).fill(0xffffff).stroke({ width: 3, color: 0x2b2340 }).circle(dx + 2, 1, 6).fill(0x2b2340);
    olhos.position.set(x, y - 78);
    olhos.zIndex = y + 1;
    olhos.eventMode = 'none';
    olhos.visible = false;
    actors.addChild(olhos);
    const m = { s, olhos, bicho: sorteio[i], treme: 0, espia: rand(1, 6) };
    ctx.onTap(s, () => {
      m.treme = 1;
      const b = m.bicho;
      if (!b) {
        sfx.pop();
        burst(x, y - 110, { n: 9, colors: [0x2f7de1, 0xff9f43, 0xffd23f], size: [9, 6], spread: [50, 20], vx: [-90, 90], vy: [-190, -80], life: [1.2, 2.2], z: y + 2 });
        return;
      }
      m.bicho = null;
      const a = ctx.addAnimal({ name: b.id, frames: b.quadros, width: b.width, footY: b.footY, x, y: ctx.clamp(y + 20, 905, 970), speed: b.speed, fps: 8, area: { top: 865, bottom: 980, left: 120, right: 2880 } });
      a.altura = b.altura;
      a.hop = 1;
      a.rest = 3;
      a.onPoke = () => { sfx[b.som](); falaEm(ctx, a, b.fala); };
      achou(b, x, y, a);
    });
    return m;
  });
  ctx.updaters.push((dt, time) => {
    for (const m of moitas) {
      m.treme = Math.max(0, m.treme - dt * 1.3);
      m.s.rotation = Math.sin(time * 34) * 0.05 * m.treme;
      m.espia -= dt;
      if (m.espia < -1.6) m.espia = rand(3, 8);
      m.olhos.visible = !!m.bicho && m.espia < 0 && !(m.espia < -0.8 && m.espia > -0.95); // pisca no meio
    }
  });

  tucano(ctx, BICHOS.find((b) => b.id === 'tucano'), achou, achados);

  // luneta do mirante: mostra onde ainda tem bicho
  const luneta = place('cp_luneta', 1900, 856);
  ctx.onTap(luneta, () => {
    sfx.click();
    const m = moitas.filter((k) => k.bicho).sort((a, b) => Math.abs(a.s.x - 1900) - Math.abs(b.s.x - 1900))[0];
    let texto = 'Que vista linda!';
    if (m) { m.treme = 1.6; m.espia = 0; texto = m.s.x < 1900 ? 'Tem uma moita mexendo pra lá! ⬅️' : 'Tem uma moita mexendo pra lá! ➡️'; } else if (!achados.has('tucano')) texto = 'Tem alguém colorido na árvore!';
    falaEm(ctx, { root: { x: 1900, y: 880, destroyed: false } }, texto, { voz: false });
  });
}

// O tucano pousado na árvore: toque e ele dá uma volta por cima do cânion.
function tucano(ctx, b, achou, achados) {
  const { place, actors, sfx, sprite } = ctx;
  const galho = { x: 2120, y: 520 };
  place('arvore_torta', 2120, 806, 740);
  const spr = sprite('cp_tucano1', 0.5, 0.95);
  const escala = spr.scale.x * 0.8;
  spr.position.set(galho.x, galho.y);
  spr.zIndex = 741;
  actors.addChild(spr);
  let t = -1, dir = -1;
  spr.scale.set(-escala, escala);
  const alvo = { root: spr, altura: -100 };
  ctx.onTap(spr, () => {
    if (t >= 0) return;
    t = 0;
    spr.zIndex = 995;
    if (achados.has(b.id)) { sfx[b.som](); falaEm(ctx, alvo, b.fala); } else achou(b, galho.x, galho.y, alvo);
  });
  ctx.updaters.push((dt, time) => {
    if (t < 0) return;
    t += dt;
    const k = Math.min(1, t / 6), a = k * Math.PI * 2;
    const x = galho.x - (1 - Math.cos(a)) * 430, y = galho.y - Math.sin(k * Math.PI) * 150 + Math.sin(a) * 40;
    if (Math.abs(x - spr.x) > 0.1) dir = x < spr.x ? -1 : 1;
    spr.position.set(x, y);
    spr.texture = b.quadros[1 + (Math.floor(time * 9) % 2)];
    if (k >= 1) { t = -1; dir = -1; spr.zIndex = 741; spr.position.set(galho.x, galho.y); spr.texture = b.quadros[0]; }
    spr.scale.set(dir * escala, escala);
  });
}
