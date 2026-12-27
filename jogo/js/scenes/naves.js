// Cena: o Aeroporto de Naves de Alto Paraíso. Um disco voador de verdade no meio da
// pista: solte as crianças nos bancos e toque em Voar! Ele sobe, passeia pelo espaço
// até a Lua, Marte ou Saturno (o painel escolhe) e volta. Tem ETs simpáticos, radar
// e uma vaquinha que os ETs adoram levar para passear.
import { Container, Graphics, Text } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { cristais, falaEm, fundoChapada } from './chapada.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2940 };
const PISTA = { x: 1650, y: 872 };            // onde a nave pousa
const NAVE = { w: 1040, h: 540, px: 520, py: 530 };
const BANCOS = [290, 410, 530, 650];          // x dos bancos no arquivo da nave
const DESTINOS = [
  { nome: 'Lua', em: 'na Lua', emoji: '🌕', art: 'nv_lua', fala: 'Aqui a gente pula bem alto!' },
  { nome: 'Marte', em: 'em Marte', emoji: '🔴', art: 'nv_marte', fala: 'O planeta vermelho!' },
  { nome: 'Saturno', em: 'em Saturno', emoji: '🪐', art: 'nv_saturno', fala: 'Olhem os anéis!' },
];
const FALAS_ET = ['Bip blop! Oi, terráqueo!', 'Eu vim de muito longe!', 'Adorei o pão de queijo daqui!', 'Quer passear na minha nave?', 'Zup zup! Que planeta bonito!'];

export default {
  id: 'naves',
  title: 'Aeroporto de Naves',
  emoji: '🛸',
  mapa: 'alto-paraiso',
  art: ['cv', 'nv'],
  worldW: 3000,
  walk: WALK,
  camX: 1080,
  items: ['cristal', 'mala', 'passagem', 'camera', 'paodequeijo'],
  tip: 'Solte as crianças nos bancos da nave e toque em Voar! · toque no painel para escolher: Lua, Marte ou Saturno · converse com os ETs · toque na vaquinha…',

  async build(ctx) {
    const { sprite, place, addGlow, sfx } = ctx;
    fundoChapada(ctx, 'nv_ground');
    cristais(ctx);

    // prédio: a porta se abre com um ET dizendo oi
    const predio = place('nv_terminal', 520, 800, 700);
    ctx.onTap(predio, () => { sfx.aviso(); falaEm(ctx, { root: { x: 520, y: 690, destroyed: false } }, 'Atenção, terráqueos: embarque no disco voador!'); });
    addGlow(520, 520, 620, 0.5);
    place('bench', 860, 905);
    for (const x of [815, 905]) ctx.seats.push({ kind: 'bench', x, hipY: 831, z: 906, standY: 920, who: null });
    place('nv_placa', 190, 850);
    for (const x of [1010, 2230]) { place('lamp', x, 822, 810); addGlow(x + 25, 822 - 330 + 31, 320); }

    // radar: gira e recebe mensagens do espaço
    place('nv_antena', 2800, 806, 700);
    const prato = place('nv_prato', 2800, 440, 701, 0.42, 0.55);
    const onda = new Graphics();
    onda.zIndex = 702;
    ctx.actors.addChild(onda);
    let sinal = 0;
    ctx.onTap(prato, () => { sinal = 2; sfx.bip(); setTimeout(() => sfx.bip(), 700); });
    ctx.updaters.push((dt, time) => {
      sinal = Math.max(0, sinal - dt);
      prato.rotation = Math.sin(time * (sinal ? 5 : 0.6)) * 0.22;
      onda.clear();
      if (sinal) for (let i = 0; i < 3; i++) { const k = (time * 1.4 + i / 3) % 1; onda.arc(2850, 400, 40 + k * 190, -1.25, 0.1).stroke({ width: 9, color: 0x6a4fc4, alpha: (1 - k) * 0.8 }); }
    });

    const painel = quadroDeVoos(ctx);
    const nave = discoVoador(ctx, painel);
    ets(ctx);
    vaquinha(ctx);

    for (const [x, y] of [[90, 1000], [760, 1000], [2420, 1000], [2900, 998]]) place('capim', x, y, 1000);
    place('cupinzeiro', 2960, 850);

    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 1300, 940);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 2000, 950);
    theo.hold(ctx.spawnItem('passagem', 0, 0));
    lia.hold(ctx.spawnItem('cristal', 0, 0));
    ctx.naves = nave;
  },
};

// ---------------------------------------------------------------- painel de voos
function quadroDeVoos(ctx) {
  const { place, sfx } = ctx;
  const X = 2440, Y = 850;
  const quadro = place('nv_painel', X, Y, 812);
  const letreiro = new Text({ text: '', style: { fontFamily: 'Baloo 2, ui-rounded, system-ui, sans-serif', fontSize: 54, fontWeight: '800', fill: 0xb9ff8a } });
  letreiro.anchor.set(0.5);
  letreiro.position.set(X, Y - 330 + 126);
  letreiro.zIndex = 813;
  letreiro.eventMode = 'none';
  ctx.actors.addChild(letreiro);
  const p = { i: 0, get destino() { return DESTINOS[p.i]; } };
  const pinta = () => { letreiro.text = `${p.destino.emoji} ${p.destino.nome}`; };
  pinta();
  ctx.onTap(quadro, () => { if (p.voando) return; p.i = (p.i + 1) % DESTINOS.length; pinta(); sfx.caixa(); letreiro.scale.set(1.2); });
  ctx.updaters.push((dt) => { letreiro.scale.set(letreiro.scale.x + (1 - letreiro.scale.x) * Math.min(1, dt * 6)); });
  return p;
}

// ------------------------------------------------------------------ disco voador
function discoVoador(ctx, painel) {
  const { sprite, actors, burst, sfx, addGlow, clamp } = ctx;
  const fundo = sprite('nv_nave_fundo', NAVE.px / NAVE.w, NAVE.py / NAVE.h);
  const frente = sprite('nv_nave', NAVE.px / NAVE.w, NAVE.py / NAVE.h);
  const piloto = sprite('nv_et1', 0.5, 1);
  piloto.scale.set(piloto.scale.x * 0.92, piloto.scale.y * 0.92);
  const luzes = new Container();
  const lampadas = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 8) * 2 - 1;
    const g = new Graphics().circle(0, 0, 15).fill([0xffd23f, 0xff6b8a, 0x7ed957, 0x6cc6ee][i % 4]).stroke({ width: 4, color: 0x4a3a30 });
    g.position.set(a * 420, 398 - NAVE.py + (1 - a * a) * 26);
    luzes.addChild(g);
    return g;
  });
  const raio = new Graphics().poly([-150, 0, 150, 0, 300, 700, -300, 700]).fill({ color: 0xb9ff8a, alpha: 0.45 });
  for (const n of [raio, fundo, piloto, frente, luzes]) { n.eventMode = 'none'; actors.addChild(n); }
  const brilho = addGlow(0, 0, 760, 0.5);
  const seats = BANCOS.map((x) => ({ kind: 'plane', x: 0, hipY: 0, z: 833, standY: 940, who: null, facing: 1, lx: x - NAVE.px, ly: 316 - NAVE.py }));
  ctx.seats.push(...seats);
  const abordo = () => seats.filter((s) => s.who).map((s) => s.who);

  // o espaço: um céu escuro que cobre a cena durante a viagem
  const espaco = new Container();
  espaco.zIndex = 99000;
  espaco.alpha = 0;
  espaco.visible = false;
  espaco.eventMode = 'none';
  const ceu = new Graphics().rect(-400, -400, 3800, 1900).fill(0x17113f);
  const estrelas = [0, 1].map((k) => {
    const g = new Graphics();
    for (let i = 0; i < 130; i++) g.circle(Math.random() * 3800 - 400, Math.random() * 1300 - 100, 1.5 + Math.random() * (k ? 4 : 2.5)).fill(k ? 0xffffff : 0xbfd0ff);
    return g;
  });
  const cadente = new Graphics().poly([0, 0, 190, -10, 190, 10]).fill({ color: 0xffffff, alpha: 0.6 }).circle(0, 0, 10).fill(0xffe28a);
  const planetas = Object.fromEntries(DESTINOS.map((d) => { const s = sprite(d.art, 0.5, 0.5); s.visible = false; return [d.nome, { s, k: s.scale.x }]; }));
  espaco.addChild(ceu, ...estrelas, ...Object.values(planetas).map((p) => p.s), cadente);
  actors.addChild(espaco);

  const P = { x: PISTA.x, y: PISTA.y, rot: 0, estado: 'chao', t: 0, treme: 0 };
  const DUR = 11;
  const voar = () => {
    if (P.estado !== 'chao') return;
    if (!abordo().length) {                    // ninguém a bordo: quem está na cena sobe sozinho
      const livres = ctx.chars.filter((c) => !c.figurante && !c.seat && c.pose !== 'held' && c.pose !== 'fall').slice(0, seats.length);
      livres.forEach((c, i) => { burst(c.root.x, c.root.y - 150, { n: 8, colors: [0xb9ff8a, 0xffffff] }); c.sitOn(seats[i]); });
    }
    P.estado = 'liga';
    P.t = 1.3;
    painel.voando = true;
    placa.visible = false;
    sfx.bip();
    falaEm(ctx, etPiloto, `Próxima parada: ${painel.destino.nome}!`);
  };
  const etPiloto = { root: piloto, altura: -60 };
  const placa = ctx.addBadge(PISTA.x - 400, 530, '🛸 Voar!', voar);
  // tocar no casco acende tudo (e faz bip)
  const casco = new Container();
  casco.hitArea = { contains: (x, y) => (x / 500) ** 2 + ((y + 140) / 84) ** 2 < 1 };
  casco.zIndex = 837;
  actors.addChild(casco);
  ctx.onTap(casco, () => { if (P.estado === 'chao') { P.treme = 1; sfx.bip(); } });

  ctx.updaters.push((dt, time) => {
    P.t -= dt;
    const dest = painel.destino;
    let alvoEspaco = 0;
    switch (P.estado) {
      case 'liga':                               // treme, acende e solta fumacinha
        P.treme = 0.8;
        if (P.t <= 0) { P.estado = 'sobe'; P.v = 60; sfx.nave(1.8); abordo().forEach((c) => c.cheer()); burst(P.x, PISTA.y, { n: 24, colors: [0xffffff, 0xd8dcea], size: [16, 10], spread: [260, 8], vx: [-260, 260], vy: [-50, -5], life: [0.7, 1.2] }); }
        break;
      case 'sobe':
        P.v += 620 * dt;
        P.y -= P.v * dt;
        P.rot = Math.sin(time * 5) * 0.05;
        if (P.y < -60) { P.estado = 'espaco'; P.t = DUR; P.y = 1500; P.fez = 0; espaco.visible = true; for (const d of DESTINOS) planetas[d.nome].s.visible = d === dest; }
        break;
      case 'espaco': {                           // passeio: o planeta chega perto e passa
        alvoEspaco = 1;
        const k = 1 - P.t / DUR;
        const flutua = 780 + Math.sin(time * 1.6) * 26;
        P.y += (flutua - P.y) * Math.min(1, dt * 2.2);
        P.rot = Math.sin(time * 1.1) * 0.06;
        const pl = planetas[dest.nome];
        const g = 0.35 + Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.5) * 1.15;
        pl.s.scale.set(pl.k * g);
        pl.s.position.set(P.x + 560 - k * 900, 420 - Math.sin(k * Math.PI) * 60);
        pl.s.rotation = Math.sin(time * 0.4) * 0.1;
        if (k > 0.34 && P.fez === 0) { P.fez = 1; sfx.magic(); falaEm(ctx, etPiloto, `Chegamos ${dest.em}! ${dest.fala}`, { dur: 3.4 }); abordo().forEach((c) => c.cheer()); burst(P.x, P.y - 420, { n: 30, colors: [0xffd23f, 0xff8fb1, 0x7bdcff, 0xffffff], spread: [420, 60], z: 99300 }); }
        if (k > 0.62 && P.fez === 1) { P.fez = 2; abordo().forEach((c, i) => setTimeout(() => c.cheer(), i * 180)); }
        if (P.t < 0.9) alvoEspaco = 0;
        if (P.t <= 0) { P.estado = 'desce'; P.y = -80; sfx.nave(1.6); }
        break;
      }
      case 'desce': {
        const falta = PISTA.y - P.y;
        P.y += Math.min(falta, Math.max(46, falta * 1.7) * dt);
        P.rot = Math.sin(time * 3) * 0.04 * clamp(falta / 400, 0, 1);
        if (falta < 1.5) {
          P.y = PISTA.y; P.rot = 0; P.estado = 'chao'; P.treme = 0.6; painel.voando = false; placa.visible = true;
          sfx.magic();
          abordo().forEach((c) => c.cheer());
          burst(P.x, PISTA.y - 300, { n: 30, colors: [0x7ed957, 0xffd23f, 0x6a4fc4, 0xffffff], spread: [420, 80], vy: [-40, 60] });
        }
        break;
      }
      default: break;
    }
    espaco.alpha = clamp(espaco.alpha + (alvoEspaco ? dt * 2.2 : -dt * 1.6), 0, 1);
    if (espaco.alpha === 0 && P.estado !== 'espaco') espaco.visible = false;
    ctx.lights.visible = espaco.alpha < 0.5;
    if (espaco.visible) {
      estrelas[0].x = -((time * 30) % 300);
      estrelas[1].alpha = 0.6 + Math.sin(time * 4) * 0.4;
      const c = (time * 0.35) % 1;
      cadente.position.set(P.x + 900 - c * 2200, 80 + c * 420);
      cadente.rotation = -0.19;
      cadente.alpha = Math.sin(c * Math.PI);
    }
    // camadas: no espaço a nave fica por cima do céu escuro
    P.treme = Math.max(0, P.treme - dt * 1.4);
    const z = espaco.visible ? 99100 : 0;
    const treme = Math.sin(time * 58) * 3 * P.treme;
    const cos = Math.cos(P.rot), sin = Math.sin(P.rot);
    const poe = (n, lx, ly, zz) => { n.position.set(P.x + lx * cos - ly * sin, P.y + treme + lx * sin + ly * cos); n.rotation = P.rot; n.zIndex = z + zz; };
    poe(fundo, 0, 0, 830);
    poe(piloto, 262, 318 - NAVE.py + Math.sin(time * 4) * 3, 832);
    poe(frente, 0, 0, 836);
    poe(luzes, 0, 0, 837);
    casco.position.set(P.x, P.y);
    raio.position.set(P.x, P.y - 40);
    raio.zIndex = 829;
    raio.visible = P.estado === 'sobe' || P.estado === 'desce';
    raio.alpha = 0.6 + Math.sin(time * 18) * 0.3;
    brilho.position.set(P.x, P.y - 160);
    const rapido = P.estado !== 'chao' || P.treme > 0;
    lampadas.forEach((l, i) => { l.alpha = Math.floor(time * (rapido ? 12 : 3)) % 3 === i % 3 ? 1 : 0.4; });
    for (const s of seats) {
      s.x = P.x + s.lx * cos - s.ly * sin;
      s.hipY = P.y + treme + s.lx * sin + s.ly * cos;
      s.rot = P.rot;
      s.z = z + 833;
    }
  });
  return { P, seats, voar };
}

// ----------------------------------------------------------------------- os ETs
function ets(ctx) {
  const { sprite, sfx } = ctx;
  const quadros = (n) => [1, 2].map((i) => sprite(`nv_${n}${i}`).texture);
  for (const [nome, art, x, area] of [['Zup', 'et', 1040, [860, 1240]], ['Blip', 'etb', 2180, [2080, 2360]]]) {
    const a = ctx.addAnimal({ name: nome, frames: quadros(art), width: 130, footY: 0.97, x, y: 940, speed: 70, fps: 5, area: { top: 860, bottom: 980, left: area[0], right: area[1] } });
    a.altura = -70;
    a.onPoke = () => {
      sfx.bip();
      falaEm(ctx, a, a.oi ? FALAS_ET[Math.floor(Math.random() * FALAS_ET.length)] : `Bip bop! Eu sou o ${nome}!`);
      a.oi = true;
    };
  }
}

// --------------------------------------------------------------------- vaquinha
// Toque nela: muuu! Uma navezinha vem, puxa a vaca com o raio e devolve no lugar.
function vaquinha(ctx) {
  const { sprite, actors, sfx } = ctx;
  const vaca = ctx.addAnimal({ name: 'Mimosa', frames: [sprite('nv_vaca').texture], width: 250, footY: 0.97, x: 2660, y: 950, speed: 36, area: { top: 900, bottom: 975, left: 2520, right: 2880 } });
  vaca.altura = -60;
  const mini = new Container();
  const casco = sprite('nv_nave', 0.5, 1), dentro = sprite('nv_nave_fundo', 0.5, 1), et = sprite('nv_etb1', 0.5, 1);
  et.scale.set(et.scale.x * 1.7, et.scale.y * 1.7);
  et.y = -200;
  mini.addChild(dentro, et, casco);
  mini.scale.set(0.34);
  mini.visible = false;
  mini.eventMode = 'none';
  mini.zIndex = 99970;
  const raio = new Graphics().poly([-46, 0, 46, 0, 130, 1, -130, 1]).fill({ color: 0xb9ff8a, alpha: 0.5 });
  raio.visible = false;
  raio.eventMode = 'none';
  raio.zIndex = 940;
  actors.addChild(raio, mini);
  let t = -1, chao = 0, x0 = 0;
  vaca.onPoke = () => {
    if (t >= 0) return;
    sfx.mu();
    falaEm(ctx, vaca, 'Muuu!', { voz: false });
    t = 0; chao = vaca.root.y; x0 = vaca.root.x;
  };
  vaca.onPickUp = () => { t = -1; mini.visible = raio.visible = false; };
  const suave = (a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
  ctx.updaters.push((dt, time) => {
    if (t < 0) return;
    const antes = t;
    t += dt;
    if (antes < 0.7 && t >= 0.7) sfx.nave(1);
    const chega = suave(0.7, 1.8), vai = suave(6.2, 7.2);
    mini.visible = t > 0.7;
    mini.position.set(x0 + (1 - chega) * 700 - vai * 900, 470 - (1 - chega) * 300 - vai * 340 + Math.sin(time * 4) * 6);
    mini.rotation = Math.sin(time * 3) * 0.06;
    const sobe = suave(2, 3.6) - suave(4.6, 6);
    if (t > 1.9 && t < 6.1) {
      vaca.held = true;
      vaca.target = null;
      vaca.root.position.set(x0 + Math.sin(time * 3) * 8 * sobe, chao - sobe * 230);
      vaca.root.rotation = Math.sin(time * 4) * 0.12 * sobe;
      if (antes < 3.6 && t >= 3.6) { sfx.mu(); falaEm(ctx, vaca, 'Muuuito legal!'); }
    }
    raio.visible = t > 1.9 && t < 6.1;
    raio.position.set(mini.x, mini.y - 8);
    raio.scale.y = chao - mini.y + 8;
    if (antes < 6.1 && t >= 6.1) { vaca.root.rotation = 0; vaca.root.y = chao; vaca.held = false; vaca.dropAt(chao); }
    if (t > 7.3) { t = -1; mini.visible = false; }
  });
}
