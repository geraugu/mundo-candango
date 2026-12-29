// Cena: o Vale da Lua, pertinho de São Jorge. O rio São Miguel alisou e furou as pedras.
// Poço verde com cachoeirinha e salva-vidas, a nuvem que traz a chuva (o rio sobe e todo
// mundo sai da água), a brincadeira de cavar poços girando a água com o dedo e, de noite,
// a parte de fantasia: pedras que brilham, pulos altos como na Lua e a visita de um ET.
import { Container, Graphics, Rectangle, Texture, TilingSprite } from 'pixi.js';
import { Character, SKINS, HAIR_COLORS } from '../rig.js';
import { cristais, falaEm, fundoChapada } from './chapada.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2940 };
const POCO = { x: 1000, y: 884, meia: 470 };
const QUEDA = { x: 1000, w: 112, topo: 572, base: 748 };
const CADEIRA = { x: 1590, y: 840 };
const NUVEM = { x: 1330, y: 335 };
// poços para cavar: a, b = tamanho da borda quando fica pronto
const FUROS = [{ x: 1920, y: 856 }, { x: 2310, y: 868 }, { x: 2725, y: 856 }];
const BORDA = { a: 182, b: 64 };
const ESFORCO = 32;                // PALPITE: umas 8 voltas do dedo para cavar um poço

const sorteia = (lista) => lista[Math.floor(Math.random() * lista.length)];

export default {
  id: 'vale-da-lua',
  title: 'Vale da Lua',
  emoji: '🌙',
  mapa: 'alto-paraiso',
  art: ['vl', 'cv_far', 'nv_lua', 'nv_nave', 'nv_nave_fundo', 'nv_et1', 'nv_et2', 'nv_etb1'],
  lua: 'nv_lua',                   // lua cheia bem grande no céu da noite
  worldW: 3000,
  walk: WALK,
  passeio: { left: 60, right: 1800 },
  camX: 560,
  items: ['camera', 'cristal', 'picole', 'balao'],
  tip: 'Gire o dedo na água para cavar um poço na pedra · toque na nuvem cinza para chover · toque no 🌙 para a noite na Lua: pulos bem altos e a visita de um ET',

  async build(ctx) {
    const { place } = ctx;
    fundoChapada(ctx, 'vl_ground');
    cristais(ctx);
    place('vl_placa', 200, 826);
    place('vl_rochas', 1000, 806, 690);
    place('vl_rochas2', 2330, 804, 690);
    place('canela_ema', 420, 850, 800).scale.set(0.8);
    place('arvore_torta', 70, 800, 700);
    for (const [x, y] of [[330, 1000], [1540, 1000], [2120, 1000], [2900, 1000]]) place('capim', x, y, 1000);

    const rio = cachoeirinha(ctx);
    const guarda = salvaVidas(ctx);
    const furos = esculpir(ctx, rio);
    chuva(ctx, rio, guarda);
    noite(ctx, furos);

    ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 640, 940);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1250, 945);
  },
};

// Imagem que repete com riscos (água caindo ou chuva).
function riscos(w, h, fundo, cores, n, grossura, inclina = 0) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  if (fundo) { g.fillStyle = fundo; g.fillRect(0, 0, w, h); }
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = Math.random() * w, y = Math.random() * h, c = 40 + Math.random() * 60;
    g.strokeStyle = cores[i % cores.length];
    g.lineWidth = grossura[0] + Math.random() * grossura[1];
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx - c * inclina, y + dy + c); g.stroke(); }
  }
  return Texture.from(cv);
}

// ------------------------------------------------------- poço e cachoeirinha
function cachoeirinha(ctx) {
  const { place, actors, sfx, burst } = ctx;
  const agua = new TilingSprite({ texture: riscos(128, 256, '#c9f0ec', ['rgba(255,255,255,.9)', 'rgba(255,255,255,.9)', 'rgba(70,175,165,.5)'], 30, [3, 5]), width: QUEDA.w, height: QUEDA.base - QUEDA.topo });
  agua.position.set(QUEDA.x - QUEDA.w / 2, QUEDA.topo);
  agua.zIndex = 705;
  agua.eventMode = 'none';
  const espuma = new Graphics();
  for (let i = 0; i < 6; i++) espuma.circle((i - 2.5) * 24, (i % 2) * 6, 15 + (i % 3) * 4).fill({ color: 0xffffff, alpha: 0.85 });
  espuma.position.set(QUEDA.x, QUEDA.base);
  espuma.zIndex = 752;
  espuma.eventMode = 'none';
  actors.addChild(agua, espuma);
  const poco = place('vl_poco', POCO.x, POCO.y, 750);
  const barro = new Graphics().moveTo(-474, 28).lineTo(474, 28).quadraticCurveTo(500, 100, 490, 180).lineTo(-490, 180).quadraticCurveTo(-500, 100, -474, 28).fill(0xb58a55);
  barro.position.set(POCO.x, POCO.y - 190);
  barro.zIndex = 751;
  barro.eventMode = 'none';
  actors.addChild(barro);
  const frente = place('vl_poco_frente', POCO.x, POCO.y + 4, 874);
  place('vl_ponta', POCO.x - 505, POCO.y + 12, 875);
  place('vl_ponta', POCO.x + 505, POCO.y + 12, 875).scale.x *= -1;
  ctx.addPool({ x1: POCO.x - POCO.meia, x2: POCO.x + POCO.meia, top: 782, bottom: 864, exitY: 912 });

  const hit = new Container();
  hit.hitArea = new Rectangle(QUEDA.x - 80, QUEDA.topo - 20, 160, QUEDA.base - QUEDA.topo);
  hit.zIndex = 749;
  actors.addChild(hit);
  ctx.onTap(hit, () => { sfx.agua(); burst(QUEDA.x, QUEDA.base - 10, { n: 22, colors: [0xffffff, 0xbff0e6], size: [6, 6], spread: [50, 8], vx: [-190, 190], vy: [-330, -120], gravity: 700, life: [0.6, 1.1], z: 753 }); });

  const rio = { cheia: 0, fechado: false };       // cheia: 0 = calmo, 1 = rio alto e barrento
  let banho = 0;
  ctx.updaters.push((dt, time) => {
    agua.tilePosition.y = (agua.tilePosition.y + dt * (430 + rio.cheia * 500)) % 256;
    const k = 1 + rio.cheia * 0.5;
    espuma.scale.set(k + Math.sin(time * 7) * 0.05, k + Math.sin(time * 9) * 0.12);
    const mistura = (a, b) => Math.round(a + (b - a) * rio.cheia);
    barro.alpha = rio.cheia * 0.72;                // água barrenta
    agua.tint = (mistura(255, 214) << 16) | (mistura(255, 160) << 8) | mistura(255, 120);
    poco.y = POCO.y - rio.cheia * 12;
    barro.y = poco.y - 190;
    frente.y = POCO.y + 4 + rio.cheia * 12;        // a água cobre um pouco as pedras da beira
    banho -= dt;
    if (banho > 0) return;
    const c = ctx.chars.find((q) => q.swim && Math.abs(q.root.x - QUEDA.x) < 80);
    if (!c) return;
    banho = 6;
    c.cheer();
    sfx.agua();
    ctx.say(c, sorteia(['Que água gelada!', 'Achei a cachoeirinha!', 'Uhuuu!']));
    burst(c.root.x, c.root.y - 210, { n: 20, colors: [0xffffff, 0xbff0e6], size: [6, 6], spread: [44, 10], vx: [-180, 180], vy: [-240, -60], gravity: 900, life: [0.6, 1], z: 900 });
  });
  return rio;
}

// ---------------------------------------------------------------- salva-vidas
// Boneco fixo da cena: fica na cadeira alta (não é da turma nem figurante).
function salvaVidas(ctx) {
  const { place, actors, sfx } = ctx;
  const { x, y } = CADEIRA;
  place('vl_cadeira', x, y, y);
  const c = new Character('Salva-vidas', { body: 'adulto', skin: SKINS[3], hairColor: HAIR_COLORS[0], hairStyle: 'curto', top: 'camiseta', topColor: '#e63946', bottom: 'short', bottomColor: '#ffd23f', jacket: 'nenhum', shoes: 'tenis', shoeColor: '#ffffff', accessory: 'bone', glasses: 'nenhum', bag: 'nenhum' }, x, y);
  c.sitOn({ kind: 'cadeira', x, hipY: y - 158, z: y + 1, standY: 920, who: null });
  c.facing = -1;
  c.root.position.set(x, y - 158 - c.hipY * c.size);
  actors.addChild(c.root);

  const mastro = new Graphics().roundRect(-5, -300, 10, 300, 4).fill(0xffffff).stroke({ width: 3, color: 0x4a3a30 });
  mastro.position.set(x + 150, y);
  mastro.zIndex = y;
  mastro.eventMode = 'none';
  const pano = new Graphics().poly([0, 0, 96, 22, 0, 58]).fill(0xffffff).stroke({ width: 4, color: 0x4a3a30, join: 'round' });
  pano.position.set(x + 154, y - 296);
  pano.zIndex = y;
  pano.eventMode = 'none';
  pano.tint = 0x3fae6a;
  actors.addChild(mastro, pano);

  const DICAS = ['Bandeira verde: pode nadar!', 'Cuidado, pedra molhada escorrega!', 'Quando chove, todo mundo sai da água!', 'Foi o rio que alisou estas pedras!'];
  let n = 0;
  const guarda = {
    c,
    apita(texto) { sfx.apito(); c.cheer(); ctx.say(c, texto, { dur: 3.4 }); },
    bandeira(verde) { pano.tint = verde ? 0x3fae6a : 0xe63946; },
    chovendo: false,
  };
  ctx.onTap(c.hit, () => { if (guarda.chovendo) guarda.apita('Agora não! Espera o rio baixar!'); else { sfx.hop(); c.cheer(); ctx.say(c, DICAS[n++ % DICAS.length]); } });
  ctx.updaters.push((dt, time) => { c.update(dt); pano.scale.set(1 + Math.sin(time * 5) * 0.06, 1); pano.skew.y = Math.sin(time * 4) * 0.08; });
  return guarda;
}

// ---------------------------------------------------------------------- chuva
// Toque na nuvem cinza: o salva-vidas apita, todos saem da água, o rio sobe e fica
// barrento. Depois o sol volta com um arco-íris.
function chuva(ctx, rio, guarda) {
  const { actors, sfx, sprite, clamp } = ctx;
  const nuvem = new Container();
  for (const [dx, dy, s] of [[-50, 12, 0.8], [56, 14, 0.75], [0, 0, 1]]) {
    const p = sprite('cloud', 0.5, 0.5);
    p.scale.set(p.scale.x * s, p.scale.y * s);
    p.position.set(dx, dy);
    p.tint = 0x9aa3b8;
    p.eventMode = 'none';
    nuvem.addChild(p);
  }
  nuvem.position.set(NUVEM.x, NUVEM.y);
  nuvem.zIndex = 695;
  nuvem.hitArea = new Rectangle(-150, -80, 300, 160);
  const escuro = new Graphics().rect(0, 0, 3000, 1000).fill(0x2f3a5c);
  escuro.zIndex = 99970;
  const pingos = new TilingSprite({ texture: riscos(512, 512, null, ['rgba(225,240,255,.85)', 'rgba(170,205,240,.8)'], 46, [2.5, 2], 0.18), width: 3000, height: 1000 });
  pingos.zIndex = 99971;
  const arco = new Graphics();
  [0xff5f6d, 0xff9f43, 0xffd93b, 0x6cd36c, 0x4fb0ff, 0x9b6bff].forEach((c, i) => arco.arc(0, 0, 640 - i * 22, Math.PI, 0).stroke({ width: 22, color: c }));
  arco.position.set(1000, 800);
  arco.zIndex = 680;
  arco.alpha = 0;
  for (const n of [escuro, pingos, arco]) { n.eventMode = 'none'; actors.addChild(n); }
  escuro.alpha = pingos.alpha = 0;
  escuro.visible = pingos.visible = false;
  actors.addChild(nuvem);

  const DUR = 13;
  let t = -1, arcoT = 0, som = 0, aviso = 0;
  ctx.onTap(nuvem, () => {
    if (t >= 0) return;
    t = 0;
    aviso = 4;
    rio.fechado = guarda.chovendo = true;
    guarda.bandeira(false);
    guarda.apita('Vai chover! Todo mundo pra fora da água!');
  });
  ctx.updaters.push((dt, time) => {
    nuvem.x = NUVEM.x + Math.sin(time * 0.5) * 24;
    arcoT = Math.max(0, arcoT - dt);
    arco.alpha += (Math.min(0.55, arcoT) - arco.alpha) * Math.min(1, dt * 1.6);
    if (t < 0) return;
    t += dt;
    aviso -= dt;
    // o rio fica fechado: quem está na água (ou tenta entrar) sai para a pedra
    if (t > 0.7) for (const c of ctx.chars) if (c.swim) { ctx.saiDaAgua(c); if (aviso <= 0) { aviso = 4; guarda.apita('Agora não! Espera o rio baixar!'); } }
    const forca = clamp(Math.min((t - 1) / 1.2, (DUR - 3 - t) / 1.5), 0, 1);
    rio.cheia = clamp(Math.min((t - 2) / 3, (DUR - t) / 3), 0, 1);
    escuro.visible = pingos.visible = forca > 0;
    escuro.alpha = forca * 0.32;
    pingos.alpha = forca;
    pingos.tilePosition.set(-(time * 200) % 512, (time * 1100) % 512);
    nuvem.scale.set(1 + forca * 0.35);
    som -= dt;
    if (forca > 0.3 && som <= 0) { som = 0.55; sfx.agua(); }
    if (t < DUR) return;
    t = -1;
    rio.cheia = 0;
    rio.fechado = guarda.chovendo = false;
    arcoT = 8;
    guarda.bandeira(true);
    guarda.apita('O rio baixou! Pode voltar!');
    sfx.magic();
    for (const c of ctx.chars) if (!c.swim && !c.seat) c.cheer();
  });
}

// ------------------------------------------------------------ esculpir a pedra
// Girar o dedo faz a água rodar com areia e pedrinhas, e o buraco vai ficando fundo,
// como o rio fez de verdade. Pronto, o poço enche e dá para nadar nele.
function esculpir(ctx, rio) {
  const { actors, sfx, burst, clamp } = ctx;
  const CORES = [0xf2e3c2, 0xe0a070, 0xffffff, 0x8d8884, 0xc59bff];
  const FATOS = ['A areia gira e lixa a pedra!', 'Tá ficando fundo! Gira mais!'];
  const furos = FUROS.map(({ x, y }) => {
    const f = { x, y, p: 0, vel: 0, ang: 0, cheio: 0, pronto: false, disse: 0, som: 0, ult: null };
    const g = new Graphics();                       // o buraco, redesenhado quando cresce
    const agua = new Container();                   // redemoinho: gira e é achatado pela perspectiva
    const espiral = new Graphics();
    for (let i = 0; i < 3; i++) {
      const a0 = (i / 3) * Math.PI * 2;
      for (let k = 0; k <= 16; k++) { const r = 0.16 + (k / 16) * 0.74, a = a0 + k * 0.17; espiral[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 100, Math.sin(a) * r * 100); }
      espiral.stroke({ width: 7, color: 0xffffff, alpha: 0.75, cap: 'round' });
    }
    const pedrinhas = Array.from({ length: 12 }, (_, i) => {
      const s = new Graphics().circle(0, 0, 5 + (i % 3) * 2.5).fill(CORES[i % CORES.length]).stroke({ width: 2, color: 0x4a3a30 });
      s.r = 30 + ((i * 37) % 60);
      s.a = i * 1.9;
      return s;
    });
    agua.addChild(espiral);
    const pedras = new Container();
    pedras.addChild(...pedrinhas);
    const placa = ctx.addBadge(x, y - 175, '🌀 Gire a água!', () => dica());
    const hit = new Container();
    hit.hitArea = new Rectangle(-BORDA.a - 20, -BORDA.b - 45, BORDA.a * 2 + 40, BORDA.b * 2 + 75);
    for (const n of [g, agua, pedras, hit]) { n.position.set(x, y); n.zIndex = 745; actors.addChild(n); }
    for (const n of [g, agua, pedras]) n.eventMode = 'none';
    const alvo = { root: { x, y: y - 20, destroyed: false } };

    const desenha = () => {
      const k = 0.5 + f.p * 0.5, a = BORDA.a * k, b = BORDA.b * k, fundo = f.p * 20 * (1 - f.cheio);
      g.clear()
        .ellipse(0, 3, a + 13, b + 10).fill(0xeeebe5).stroke({ width: 4, color: 0x8d8884 })
        .ellipse(0, 0, a, b).fill(0x5f5a5c)
        .ellipse(0, fundo * 0.7, a * (0.97 - 0.09 * f.p * (1 - f.cheio)), b * (0.97 - 0.22 * f.p * (1 - f.cheio))).fill(0x3fb3a4)
        .ellipse(0, fundo * 0.7 + 3, a * 0.66, b * 0.62).fill({ color: 0x8fe3cb, alpha: 0.7 });
      agua.y = pedras.y = y + fundo * 0.7;
      f.a = a * 0.9; f.b = b * (0.92 - 0.2 * f.p * (1 - f.cheio));
    };
    const dica = () => { if (f.pronto) return; f.vel = 5; sfx.agua(); falaEm(ctx, alvo, 'Gire o dedo na água, bem redondo!'); };
    const acaba = () => {
      f.pronto = true;
      placa.visible = false;
      sfx.bolhas();
      sfx.magic();
      burst(x, y, { n: 34, colors: [0xffffff, 0xbff0e6, 0x79d9bd], size: [8, 8], spread: [130, 10], vx: [-240, 240], vy: [-620, -240], gravity: 1300, life: [0.8, 1.3], z: 1000 });
      falaEm(ctx, alvo, 'Um poço novinho! Pode entrar!');
      const pool = ctx.addPool({ x1: x - BORDA.a, x2: x + BORDA.a, top: y - 50, bottom: y + 36, exitY: y + 84 });
      for (const c of ctx.chars) {                  // quem estava em cima cai na água
        if (!c.seat && !c.swim && c.pose !== 'held' && c.root.x > pool.x1 && c.root.x < pool.x2 && c.root.y > pool.top && c.root.y < pool.bottom && !rio.fechado) ctx.entraNaAgua(c, c.root.x, c.root.y);
        else if (!c.swim && Math.abs(c.root.x - x) < 700) c.cheer();
      }
      if (furos.every((o) => o.pronto)) setTimeout(() => {
        for (const c of ctx.chars) if (!c.swim) c.cheer();
        [523, 659, 784, 1047].forEach((n, i) => setTimeout(() => sfx.note(n, 0.5), i * 150));
        falaEm(ctx, alvo, 'Três poços! Vocês fizeram um Vale da Lua!', { dur: 4 });
        burst(x, 560, { n: 60, colors: [0xffd23f, 0x79d9bd, 0xc59bff, 0xffffff], shape: 'rect', spread: [420, 60], vy: [40, 160], life: [2.4, 3.8], z: 1200 });
      }, 2800);
    };
    // o dedo: conta o caminho andado na água; o sentido do giro vira o do redemoinho
    const ponto = (wp) => ({ x: (wp.x - x) / BORDA.a, y: (wp.y - y) / BORDA.b });
    ctx.onDrag(hit, {
      start(wp) { f.ult = ponto(wp); },
      move(wp) {
        const q = ponto(wp), o = f.ult || q;
        f.ult = q;
        if (Math.hypot(q.x, q.y) > 2.2) return;     // saiu do buraco
        const passo = Math.min(0.9, Math.hypot(q.x - o.x, q.y - o.y));
        const giro = Math.sign(o.x * q.y - o.y * q.x) || 1;
        f.vel = clamp(f.vel + giro * passo * 5, -13, 13);
        if (f.pronto) return;
        f.p = Math.min(1, f.p + passo / ESFORCO);
        desenha();
        const etapa = Math.floor(f.p * 3);
        if (etapa > f.disse && etapa < 3) { f.disse = etapa; falaEm(ctx, alvo, FATOS[etapa - 1]); }
        if (f.p >= 1) acaba();
      },
      end() { f.ult = null; },
      tap() { if (f.pronto) { f.vel = 8; sfx.agua(); } else dica(); },
    });
    desenha();
    ctx.updaters.push((dt, time) => {
      f.vel *= Math.exp(-dt * 0.9);
      const lento = 0.5 + Math.abs(f.vel);
      f.ang += (f.vel + 0.5 * (Math.sign(f.vel) || 1)) * dt;
      if (f.pronto && f.cheio < 1) { f.cheio = Math.min(1, f.cheio + dt * 0.7); desenha(); }
      agua.scale.set(f.a / 100, f.b / 100);
      espiral.rotation = f.ang;
      espiral.scale.y = f.vel < 0 ? -1 : 1;         // os braços apontam para o lado do giro
      espiral.alpha = f.pronto ? Math.min(0.5, lento * 0.08) : Math.min(1, 0.35 + lento * 0.08);
      for (const s of pedrinhas) {
        s.a += (f.vel * (1.35 - s.r / 130) + 0.3) * dt;
        s.position.set((Math.cos(s.a) * s.r * f.a) / 100, (Math.sin(s.a) * s.r * f.b) / 100 - Math.abs(Math.sin(s.a * 3 + time * 6)) * Math.abs(f.vel) * 0.8);
        s.visible = !f.pronto;
      }
      if (f.pronto) return;
      f.som -= dt;
      if (Math.abs(f.vel) > 3 && f.som <= 0) {
        f.som = 0.32;
        sfx.risca();
        burst(x, y, { n: 3, colors: [0xf2e3c2, 0xd9d6d0], size: [4, 4], spread: [f.a * 0.8, f.b * 0.6], vx: [-120, 120], vy: [-260, -110], gravity: 800, life: [0.4, 0.8], z: y + 1 });
      }
    });
    return f;
  });
  return furos;
}

// --------------------------------------------------------------- noite na Lua
// O motor já escurece a cena no botão 🌙; aqui entram o brilho das pedras, os pulos
// de pouca gravidade (c.lua, em rig.js) e o ET, que chega de nave e vai embora de manhã.
function noite(ctx, furos) {
  const { app, world, lights, actors, sprite, sfx, burst, clamp } = ctx;
  // anéis acesos em volta dos buracos das pedras: [x, y, rx, ry, cor]
  const ACESOS = [[393, 651, 42, 27, 0x7df9ff], [514, 706, 30, 19, 0xc59bff], [669, 595, 36, 25, 0xc59bff], [788, 646, 52, 34, 0x7df9ff], [1193, 614, 48, 32, 0xc59bff], [1322, 680, 34, 22, 0x7df9ff],
    [1814, 694, 40, 25, 0x7df9ff], [2046, 597, 46, 30, 0xc59bff], [2295, 705, 44, 26, 0x7df9ff], [2593, 642, 50, 31, 0xc59bff], [2780, 674, 42, 27, 0x7df9ff]];
  const aneis = ACESOS.map(([x, y, a, b, cor], i) => {
    const g = new Graphics();
    for (const [e, al] of [[30, 0.1], [18, 0.16], [8, 0.3]]) g.ellipse(0, 0, a + e, b + e).fill({ color: cor, alpha: al });
    g.ellipse(0, 0, a, b).stroke({ width: 5, color: 0xffffff, alpha: 0.75 });
    g.position.set(x, y);
    g.eventMode = 'none';
    g.fase = i * 1.3;
    lights.addChild(g);
    return g;
  });
  // vaga-lumes de poeira da Lua
  const poeira = Array.from({ length: 26 }, (_, i) => {
    const g = new Graphics().circle(0, 0, 9).fill({ color: i % 2 ? 0x7df9ff : 0xffe28a, alpha: 0.25 }).circle(0, 0, 3.5).fill(0xffffff);
    g.base = [60 + (i * 2880) / 25, 520 + ((i * 97) % 300)];
    g.eventMode = 'none';
    lights.addChild(g);
    return g;
  });

  const et = ctx.addAnimal({ name: 'Zup', frames: [1, 2].map((i) => sprite(`nv_et${i}`).texture), width: 130, footY: 0.97, x: 1700, y: 950, speed: 70, fps: 5, area: { top: 900, bottom: 980, left: 120, right: 2880 } });
  et.altura = -70;
  const guardaEt = () => { et.root.visible = false; et.held = true; et.target = null; };
  guardaEt();
  const FALAS = ['Vim passear! Aqui parece a minha Lua!', 'Bip bop! Pula comigo!', 'Que pedras bonitas! Posso levar uma?', 'Vocês fizeram este poço? Uau!'];
  let fala = 0;
  et.onPoke = () => {
    sfx.bip();
    const poco = furos.some((f) => f.pronto);
    if (!poco && fala % 4 === 3) fala++;
    falaEm(ctx, et, FALAS[fala++ % 4]);
    for (const c of ctx.chars) if (!c.swim && !c.seat && Math.abs(c.root.x - et.root.x) < 600) c.cheer();
  };
  const nave = new Container();
  const dentro = sprite('nv_nave_fundo', 0.5, 1), piloto = sprite('nv_etb1', 0.5, 1), casco = sprite('nv_nave', 0.5, 1);
  piloto.scale.set(piloto.scale.x * 1.7, piloto.scale.y * 1.7);
  piloto.y = -200;
  nave.addChild(dentro, piloto, casco);
  nave.scale.set(0.34);
  nave.zIndex = 99960;
  const raio = new Graphics().poly([-46, 0, 46, 0, 130, 1, -130, 1]).fill({ color: 0xb9ff8a, alpha: 0.5 });
  raio.zIndex = 940;
  for (const n of [nave, raio]) { n.eventMode = 'none'; n.visible = false; actors.addChild(n); }

  // visita: a nave vem (0 a 1,2 s), o raio desce ou sobe o ET (até 3 s) e ela vai embora
  const V = { t: -1, chega: true, x: 0, chao: 0 };
  let aqui = false;                               // o ET está na cena?
  const viaja = (chega) => {
    V.t = 0;
    V.chega = chega;
    const larg = app.screen.width / world.scale.x;
    if (chega) { V.x = clamp(-world.x / world.scale.x + larg * 0.62, 200, 2800); V.chao = 955; et.root.position.set(V.x, 560); }
    else { et.held = true; et.target = null; V.x = et.root.x; V.chao = et.root.y; falaEm(ctx, et, 'Já é dia! Tchau, amigos!'); }
    sfx.nave(1.4);
  };
  et.onPickUp = () => { if (V.t >= 0) { V.t = 3.01; } };   // pegaram o ET no meio do raio: a nave vai embora
  const suave = (a, b) => { const k = clamp((V.t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

  let eraNoite = false, espera = 0, brilha = 0;
  ctx.updaters.push((dt, time) => {
    const luz = lights.alpha, ehNoite = luz > 0.5;
    for (const c of ctx.chars) c.lua = ehNoite;
    if (ehNoite !== eraNoite) {
      eraNoite = ehNoite;
      espera = ehNoite ? 3 : 0.4;
      if (ehNoite) {
        const livres = ctx.chars.filter((c) => !c.swim && !c.seat);
        livres.forEach((c, i) => setTimeout(() => c.cheer(), i * 220));
        const quem = livres.find((c) => !c.figurante) || livres[0];
        if (quem) ctx.say(quem, 'Olha! Parece que a gente tá na Lua!');
      }
    }
    if (luz > 0.01) {
      for (const g of aneis) g.alpha = 0.65 + Math.sin(time * 2 + g.fase) * 0.35;
      poeira.forEach((g, i) => { g.position.set(g.base[0] + Math.sin(time * 0.5 + i) * 60, g.base[1] + Math.sin(time * 0.8 + i * 2) * 34); g.alpha = 0.55 + Math.sin(time * 3 + i) * 0.45; });
    }
    brilha -= dt;
    if (ehNoite && brilha <= 0) {                  // quem nada de noite deixa um rastro de luz
      brilha = 0.25;
      for (const c of ctx.chars) if (c.swim) burst(c.root.x, c.swim.y, { n: 2, colors: [0x7df9ff, 0xffffff], size: [5, 5], spread: [90, 8], vx: [-20, 20], vy: [-90, -30], life: [0.8, 1.4], z: c.swim.y + 2 });
    }

    if (V.t < 0) {
      espera -= dt;
      const levado = et.held && aqui;             // no dedo da criança: espera soltar
      if (espera <= 0 && ehNoite !== aqui && !levado) { viaja(ehNoite); aqui = ehNoite; }
      return;
    }
    const antes = V.t;
    V.t += dt;
    const vem = suave(0, 1.2), vai = suave(3.1, 4.3), raioLigado = V.t > 1.2 && V.t < 3;
    nave.visible = true;
    nave.position.set(V.x + (1 - vem) * 800 - vai * 1000, 500 - (1 - vem) * 280 - vai * 340 + Math.sin(time * 4) * 6);
    nave.rotation = Math.sin(time * 3) * 0.06;
    raio.visible = raioLigado;
    raio.position.set(V.x, nave.y - 8);
    raio.scale.y = Math.max(1, V.chao - nave.y + 8);
    if (raioLigado) {
      const k = suave(1.2, 2.9);
      et.root.visible = true;
      et.root.position.set(V.x, V.chega ? 560 + (V.chao - 560) * k : V.chao + (560 - V.chao) * k);
    }
    if (antes < 3 && V.t >= 3) {
      if (V.chega) { et.held = false; et.dropAt(V.chao); et.rest = 3; falaEm(ctx, et, 'Oi! Eu sou o Zup!'); sfx.bip(); } else guardaEt();
    }
    if (V.t > 4.4) { V.t = -1; nave.visible = false; }
  });
}
