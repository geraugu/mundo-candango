// Cena (por dentro): sala de aula da Arvense. Lousa verde onde se escreve com o dedo
// (giz de 5 cores e apagador), QVL (Quadro Valor de Lugar) com material dourado,
// carteiras que "falam" letras e números, mesa da professora com globo e sino,
// armário de materiais e relógio de parede que marca a hora de verdade.
import { Container, Graphics, Rectangle, Sprite, Text, Texture } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { ARVENSE_AULA_DOOR } from './arvense.js';

const WALK = { top: 790, bottom: 985, left: 60, right: 2540 };
const FONT = 'Baloo 2, ui-rounded, system-ui, sans-serif';
const CFONT = '"Baloo 2", ui-rounded, system-ui, sans-serif'; // para o <canvas>

export default {
  id: 'arvense-aula',
  title: 'Sala de Aula',
  emoji: '✏️',
  hidden: true,
  art: ['au', 'pa'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 2600,
  walk: WALK,
  camX: 0,
  items: ['livro', 'bola', 'balao', 'camera'],
  tip: 'Escreva na lousa com o dedo (toque no giz para trocar a cor) · monte números no QVL com o material dourado · toque nas carteiras, no globo e no sino',

  async build(ctx) {
    const { sprite, place, backdrop, actors, burst, sfx, rand, world } = ctx;
    backdrop.addChild(sprite('au_fundo'));

    place('pa_porta', 160, 790, 600);
    ctx.addDoor({ x: 160, y: 790, w: 190, h: 310, to: 'arvense', arriveX: ARVENSE_AULA_DOOR, label: 'Sair' });

    lousa(ctx);
    qvl(ctx);

    // Relógio de parede: marca a hora de verdade; tocou, os ponteiros dão voltas
    const REL = { x: 2390, y: 320 };
    const relogio = place('au_relogio', REL.x, REL.y, 100, 0.5, 0.5);
    const hands = new Graphics();
    hands.position.set(REL.x, REL.y);
    hands.zIndex = 101;
    actors.addChild(hands);
    let spin = 0, extra = 0;
    tap(ctx, relogio, () => { spin = 3; sfx.whoosh(); });
    ctx.updaters.push((dt) => {
      if (spin > 0) { spin -= dt; extra += dt * 60 * Math.min(1, spin); } else extra *= Math.exp(-dt * 3);
      const d = new Date();
      const min = d.getMinutes() + d.getSeconds() / 60 + extra;
      const hr = (d.getHours() % 12) + min / 60;
      const hand = (a, len, w, c) => hands.moveTo(0, 0).lineTo(Math.sin(a) * len, -Math.cos(a) * len).stroke({ width: w, color: c, cap: 'round' });
      hands.clear();
      hand((hr / 12) * Math.PI * 2, 30, 8, 0x2b2340);
      hand((min / 60) * Math.PI * 2, 46, 5, 0x5e5a9e);
      hands.circle(0, 0, 6).fill(0xe63946);
    });

    // Armário de materiais: cai um livro ou saem lápis coloridos
    const armario = place('au_armario', 2390, 800, 700);
    tap(ctx, armario, () => {
      const livros = ctx.items.filter((i) => i.type === 'livro' && !i.holder).length;
      if (Math.random() < 0.5 && livros < 5) { sfx.pop(); ctx.spawnItem('livro', 2390 + rand(-100, 100), 500, rand(880, 970)); }
      else { sfx.magic(); burst(2390, 500, { n: 18, shape: 'rect', size: [12, 3], colors: [0xe63946, 0xfcbd1e, 0x3fae6a, 0x2f8fd6, 0x8888c2, 0xf28c28], spread: [100, 30], vy: [-420, -220], gravity: 900, z: 2000 }); }
    });

    // Mesa da professora com globo e sino
    const MP = { x: 1385, y: 840 };
    place('au_mesa_prof', MP.x, MP.y, 820);
    const top = MP.y - 230 + 40; // tampo
    // Globo: mapa que gira por trás de uma máscara redonda
    const G = { x: MP.x - 140, y: top - 170 + 62 };
    const pe = place('au_globo_pe', MP.x - 140, top, 821);
    const mapa = new Container();
    const m1 = sprite('au_globo_mapa'), m2 = sprite('au_globo_mapa');
    m2.x = 200;
    mapa.addChild(m1, m2);
    mapa.scale.set(0.96);
    mapa.position.set(G.x - 48, G.y - 48);
    mapa.zIndex = 822;
    const gmask = new Graphics().circle(G.x, G.y, 46).fill(0xffffff);
    actors.addChild(mapa, gmask);
    mapa.mask = gmask;
    const brilho = new Graphics().circle(G.x - 16, G.y - 18, 12).fill({ color: 0xffffff, alpha: 0.35 });
    brilho.zIndex = 823;
    actors.addChild(brilho);
    let gv = 20;
    const gHit = new Container();
    gHit.hitArea = new Rectangle(G.x - 60, G.y - 60, 120, 170);
    gHit.zIndex = 824;
    actors.addChild(gHit);
    tap(ctx, gHit, () => { gv = 520; sfx.whoosh(); });
    void pe;
    let gx = 0;
    ctx.updaters.push((dt) => {
      gv += (20 - gv) * Math.min(1, dt * 0.8);
      gx = (gx + gv * dt) % 192;
      mapa.x = G.x - 48 - gx;
    });
    // Sino: hora do recreio!
    const sino = place('au_sino', MP.x + 60, top, 822);
    let ding = 0;
    tap(ctx, sino, () => {
      ding = 1;
      sfx.bell(784);
      for (const c of ctx.chars) if (!c.swim) c.cheer();
    });
    ctx.updaters.push((dt, time) => { ding *= Math.exp(-dt * 2.5); sino.rotation = Math.sin(time * 28) * 0.35 * ding; });
    // Profissão: a professora toca o sino e chama a turma para as carteiras;
    // com todo mundo sentado, ela faz uma pergunta de tabuada (e fala a resposta).
    let pergunta = 0;
    ctx.jobActions.professora = (c) => {
      ding = 1;
      sfx.bell(784);
      const livres = ctx.seats.filter((st) => st.kind === 'bench' && !st.who);
      const alunos = ctx.chars.filter((o) => o !== c && !o.seat && !o.swim && o.pose !== 'held' && o.pose !== 'fall');
      if (alunos.length && livres.length) {
        ctx.say(c, 'Bom dia, turma! Todo mundo sentado!');
        alunos.slice(0, livres.length).forEach((o, i) => ctx.goSit(o, livres[i]));
        return;
      }
      const a = 2 + (pergunta % 4), b = 1 + ((pergunta * 3) % 9);
      pergunta++;
      ctx.say(c, `Quanto é ${a} vezes ${b}?`, { dur: 3.4 });
      setTimeout(() => {
        ctx.say(c, `${a} × ${b} = ${a * b}!`, { voz: false, dur: 2.2 });
        speak(`${a} vezes ${b} é ${a * b}!`);
        for (const o of ctx.chars) if (o !== c) o.cheer();
      }, 3600);
    };

    // Carteiras: toque e a carteira "fala" a próxima letra, número ou sílaba
    const LISTAS = [
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
      ['BA', 'BE', 'BI', 'BO', 'BU', 'LA', 'LE', 'LI', 'LO', 'LU'],
    ];
    const CORES = [0xe63946, 0x2f8fd6, 0x3fae6a, 0xf28c28, 0x8888c2];
    [540, 860, 1180].forEach((x, k) => {
      const y = 972;
      const cart = place('au_carteira', x, y, y);
      ctx.seats.push({ kind: 'bench', x: x - 130 + 54, hipY: y - 210 + 140, z: y + 1, standY: Math.min(985, y + 8), who: null, facing: 1 });
      let n = 0;
      const hit = new Container();
      hit.hitArea = new Rectangle(x - 30, y - 160, 160, 110);
      hit.zIndex = y + 2;
      actors.addChild(hit);
      tap(ctx, hit, () => {
        const s = LISTAS[k][n++ % LISTAS[k].length];
        const t = new Text({ text: s, style: { fontFamily: FONT, fontSize: 64, fontWeight: '800', fill: CORES[n % CORES.length], stroke: { color: 0xffffff, width: 8 } } });
        t.anchor.set(0.5);
        t.position.set(x + 50, y - 170);
        t.zIndex = 99000;
        t.life = 1.4;
        actors.addChild(t);
        floating.push(t);
        sfx.note(440 + (n % 8) * 55, 0.25);
        speak(s.length === 1 && /[A-Z]/.test(s) ? s.toLowerCase() : s);
      });
      void cart;
    });
    const floating = [];
    ctx.updaters.push((dt) => {
      for (let i = floating.length - 1; i >= 0; i--) {
        const t = floating[i];
        t.life -= dt;
        t.y -= dt * 70;
        t.alpha = Math.min(1, t.life * 2);
        if (t.life <= 0) { t.destroy(); floating.splice(i, 1); }
      }
    });

    void world;
    ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 720, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1640, 955);
  },
};

// ------------------------------------------------------------------ lousa
// Desenha num <canvas> comum que vira textura (leve no tablet antigo: uma
// atualização por quadro, só quando algo mudou).
function lousa(ctx) {
  const { place, actors, sfx, world } = ctx;
  const B = { x: 780, y: 650 };              // centro de baixo da moldura (820x440)
  const AREA = { x: B.x - 410 + 24, y: B.y - 440 + 24, w: 772, h: 372 };
  const R = 1.25;
  const quadro = place('au_quadro', B.x, B.y, 100);
  const cv = document.createElement('canvas');
  cv.width = Math.round(AREA.w * R);
  cv.height = Math.round(AREA.h * R);
  const g = cv.getContext('2d');
  g.scale(R, R);
  g.lineCap = g.lineJoin = 'round';
  const tex = Texture.from(cv);
  const giz = new Sprite(tex);
  giz.position.set(AREA.x, AREA.y);
  giz.width = AREA.w;
  giz.height = AREA.h;
  giz.zIndex = 101;
  giz.eventMode = 'none';
  actors.addChild(giz);
  let dirty = true;

  // Recado inicial (a criança pode apagar)
  const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  g.fillStyle = 'rgba(255,255,255,.9)';
  g.font = `bold 54px ${CFONT}`;
  g.fillText('Bom dia, turma!', 40, 90);
  g.font = `34px ${CFONT}`;
  g.fillStyle = 'rgba(255,230,120,.9)';
  g.fillText(`Brasília, ${hoje}`, 40, 150);
  g.fillStyle = 'rgba(160,220,255,.9)';
  g.font = `bold 46px ${CFONT}`;
  g.fillText('2 + 3 = 5', 40, 240);
  g.strokeStyle = 'rgba(255,170,200,.9)';
  g.lineWidth = 6;
  g.beginPath(); g.arc(640, 100, 44, 0, Math.PI * 2); g.stroke(); // sol
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(640 + Math.cos(a) * 58, 100 + Math.sin(a) * 58); g.lineTo(640 + Math.cos(a) * 80, 100 + Math.sin(a) * 80); g.stroke(); }

  // Ferramentas na canaleta: 5 gizes e o apagador
  const GIZ = [0xffffff, 0xffe066, 0xff9ec4, 0x8fd3ff, 0xa6e3a1];
  const css = (c) => `#${c.toString(16).padStart(6, '0')}`;
  let tool = 0; // 0..4 = giz; 5 = apagador
  const tools = [];
  const trayY = B.y - 40 + 6;
  GIZ.forEach((c, i) => {
    const t = new Graphics().roundRect(-26, -7, 52, 14, 6).fill(c).stroke({ width: 2, color: 0x000000, alpha: 0.2 });
    t.position.set(B.x - 330 + i * 72, trayY);
    t.hitArea = new Rectangle(-36, -40, 72, 60);
    tools.push(t);
  });
  const apag = new Graphics().roundRect(-48, -18, 96, 22, 6).fill(0x8a6232).roundRect(-48, 0, 96, 12, 4).fill(0x4a4a5a);
  apag.position.set(B.x + 300, trayY - 4);
  apag.hitArea = new Rectangle(-60, -46, 120, 66);
  tools.push(apag);
  tools.forEach((t, i) => {
    t.zIndex = 102;
    t.baseY = t.y;
    actors.addChild(t);
    ctx.onTap(t, () => {
      if (i === 5 && tool === 5) { wipe = 0; sfx.whoosh(); }  // apagador 2x: limpa tudo
      tool = i;
      sfx.click();
    });
  });

  // Desenhar/apagar com o dedo
  let last = null, wipe = -1;
  const local = (wp) => ({ x: wp.x - AREA.x, y: wp.y - AREA.y });
  const stroke = (a, b) => {
    g.save();
    if (tool === 5) { g.globalCompositeOperation = 'destination-out'; g.lineWidth = 46; g.strokeStyle = '#000'; }
    else { g.lineWidth = 8; g.strokeStyle = css(GIZ[tool]); g.globalAlpha = 0.92; }
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x + 0.01, b.y); g.stroke();
    g.restore();
    dirty = true;
  };
  quadro.on('pointerdown', (e) => { if (modo.tab) return; last = local(world.toLocal(e.global)); stroke(last, last); });
  ctx.onDrag(quadro, {
    start(wp) { if (modo.tab) return; const p = local(wp); stroke(last || p, p); last = p; },
    move(wp) { if (modo.tab || !last) return; const p = local(wp); stroke(last, p); last = p; },
    end() { last = null; },
    tap() { last = null; },
  });

  // Botão que troca a lousa entre desenhar e o jogo da tabuada
  const modo = { tab: false };
  const tab = tabuada(ctx, AREA);
  const botao = new Container();
  const bt = new Text({ text: '✖️ Tabuada', style: { fontFamily: FONT, fontSize: 30, fontWeight: '800', fill: 0x2b2340 } });
  bt.anchor.set(0.5);
  const bg = new Graphics();
  botao.addChild(bg, bt);
  const desenhaBotao = () => {
    bt.text = modo.tab ? '✏️ Desenhar' : '✖️ Tabuada';
    const w = bt.width + 40;
    bg.clear().roundRect(-w / 2, -28, w, 56, 28).fill(modo.tab ? 0xffffff : 0xfcbd1e).stroke({ width: 4, color: 0x2b2340 });
    botao.hitArea = new Rectangle(-w / 2 - 10, -38, w + 20, 76);
  };
  desenhaBotao();
  botao.position.set(B.x + 150, trayY - 4);
  botao.zIndex = 106;
  actors.addChild(botao);
  ctx.onTap(botao, () => {
    modo.tab = !modo.tab;
    giz.visible = !modo.tab;
    for (const t of tools) t.visible = !modo.tab;
    tab.mostra(modo.tab);
    desenhaBotao();
    sfx.magic();
  });

  ctx.updaters.push((dt, time) => {
    if (wipe >= 0) {            // apagador passa de um lado ao outro
      const x0 = wipe;
      wipe += dt * 1400;
      g.clearRect(x0, 0, wipe - x0 + 2, AREA.h);
      dirty = true;
      if (wipe >= AREA.w) wipe = -1;
    }
    if (dirty) { tex.source.update(); dirty = false; }
    tools.forEach((t, i) => { t.y += ((i === tool ? t.baseY - 14 + Math.sin(time * 5) * 2 : t.baseY) - t.y) * Math.min(1, dt * 10); });
  });
}


// --------------------------------------------------------------- tabuada
// Na lousa: "3 × 4 = ?", as bolinhas (3 fileiras de 4) e três respostas para
// tocar ou arrastar até o "?". Em cima escolhe-se a tabuada (do 1 ao 10).
function tabuada(ctx, AREA) {
  const { actors, sfx, burst, rand } = ctx;
  const box = new Container();
  box.zIndex = 103;
  box.visible = false;
  actors.addChild(box);
  const giz = (size, fill = 0xffffff) => ({ fontFamily: FONT, fontSize: size, fontWeight: '800', fill });
  let tabela = 2, b = 1, acertos = 0, resposta = 0, travado = false;

  // Escolher a tabuada
  const chips = [];
  const rotulo = new Text({ text: 'Tabuada do', style: giz(26, 0xffe066) });
  rotulo.anchor.set(0, 0.5);
  rotulo.position.set(AREA.x + 22, AREA.y + AREA.h - 34);
  box.addChild(rotulo);
  for (let n = 1; n <= 10; n++) {
    const c = new Container();
    const g = new Graphics();
    const t = new Text({ text: String(n), style: giz(26) });
    t.anchor.set(0.5);
    c.addChild(g, t);
    c.position.set(AREA.x + 190 + (n - 1) * 56, AREA.y + AREA.h - 34);
    c.hitArea = new Rectangle(-28, -30, 56, 60);
    c.n = n; c.g = g; c.t = t;
    box.addChild(c);
    chips.push(c);
    ctx.onTap(c, () => { tabela = n; b = 1; acertos = 0; sfx.click(); pergunta(); });
  }

  const conta = new Text({ text: '', style: giz(84) });
  conta.anchor.set(0, 0.5);
  conta.position.set(AREA.x + 30, AREA.y + 125);
  box.addChild(conta);
  const slot = new Graphics();
  box.addChild(slot);
  const SLOT = { x: 0, y: AREA.y + 125, w: 130, h: 96 };
  const bolinhas = new Graphics();
  box.addChild(bolinhas);
  const placar = new Text({ text: '', style: giz(28, 0xa6e3a1) });
  placar.anchor.set(1, 0.5);
  placar.position.set(AREA.x + AREA.w - 20, AREA.y + 268);
  box.addChild(placar);

  // Três cartões de resposta
  const cards = [0, 1, 2].map((i) => {
    const c = new Container();
    const g = new Graphics().roundRect(-62, -42, 124, 84, 14).fill({ color: 0xffffff, alpha: 0.12 }).stroke({ width: 5, color: 0xffffff });
    const t = new Text({ text: '', style: giz(56) });
    t.anchor.set(0.5);
    c.addChild(g, t);
    c.home = { x: AREA.x + 100 + i * 160, y: AREA.y + 250 };
    c.position.copyFrom(c.home);
    c.t = t;
    c.hitArea = new Rectangle(-75, -55, 150, 110);
    c.shake = 0;
    box.addChild(c);
    ctx.onDrag(c, {
      tap() { escolhe(c); },
      start() { if (!travado) { c.drag = true; sfx.pick(); } },
      move(wp) { if (c.drag) c.position.set(wp.x, wp.y); },
      end(wp) {
        if (!c.drag) return;
        c.drag = false;
        if (Math.abs(wp.x - (SLOT.x + SLOT.w / 2)) < 120 && Math.abs(wp.y - SLOT.y) < 90) escolhe(c);
      },
    });
    return c;
  });

  function pergunta() {
    travado = false;
    resposta = tabela * b;
    conta.text = `${tabela} × ${b} =`;
    conta.style.fill = 0xffffff;
    SLOT.x = conta.x + conta.width + 18;
    slot.clear().roundRect(SLOT.x, SLOT.y - SLOT.h / 2, SLOT.w, SLOT.h, 14).stroke({ width: 5, color: 0xffe066 });
    // bolinhas: "tabela" fileiras de "b" (ajuda a contar)
    bolinhas.clear();
    const X0 = AREA.x + AREA.w - 250, Y0 = AREA.y + 50, S = Math.min(24, 190 / Math.max(tabela, b));
    for (let r = 0; r < tabela; r++) for (let k = 0; k < b; k++) bolinhas.circle(X0 + k * S + S / 2, Y0 + r * S + S / 2, S * 0.34).fill([0xff9ec4, 0x8fd3ff, 0xa6e3a1, 0xffe066][r % 4]);
    // respostas: a certa e duas parecidas
    const erradas = new Set();
    for (const d of [tabela, -tabela, b, -b, 1, -1].sort(() => Math.random() - 0.5).concat([2, 3])) {
      const v = resposta + d;
      if (v > 0 && v !== resposta) erradas.add(v);
    }
    const ops = [resposta, ...[...erradas].slice(0, 2)].sort(() => Math.random() - 0.5);
    cards.forEach((c, i) => { c.t.text = String(ops[i]); c.t.style.fill = 0xffffff; c.alvo = null; c.alpha = 1; });
    chips.forEach((c) => {
      c.g.clear().circle(0, 0, 24).fill(c.n === tabela ? 0xffe066 : 0x000000).stroke({ width: 3, color: c.n === tabela ? 0xffe066 : 0xffffff, alpha: c.n === tabela ? 1 : 0.6 });
      c.t.style.fill = c.n === tabela ? 0x2b2340 : 0xffffff;
    });
    placar.text = `⭐ ${acertos} / 10`;
  }

  function escolhe(c) {
    if (travado) return;
    if (Number(c.t.text) === resposta) {
      travado = true;
      acertos++;
      c.alvo = { x: SLOT.x + SLOT.w / 2, y: SLOT.y };
      c.t.style.fill = 0xffe066;
      cards.forEach((o) => { if (o !== c) o.alpha = 0.35; });
      sfx.magic();
      burst(SLOT.x + SLOT.w / 2, SLOT.y - 40, { n: 18, colors: [0xffe066, 0xffffff, 0xff9ec4], spread: [50, 20], vy: [-320, -160], gravity: 600, z: 2000 });
      for (const ch of ctx.chars) if (!ch.swim) ch.cheer();
      placar.text = `⭐ ${acertos} / 10`;
      falar(`${extenso(tabela)} vezes ${extenso(b)}, ${extenso(resposta)}`);
      setTimeout(() => {
        if (b >= 10) {
          sfx.bell(784);
          burst(AREA.x + AREA.w / 2, AREA.y + 60, { n: 50, colors: [0xffe066, 0xffffff, 0xff9ec4, 0x8fd3ff, 0xa6e3a1], spread: [300, 40], vy: [-420, -200], gravity: 600, z: 2000 });
          b = 1; acertos = 0;
          if (tabela < 10) tabela++;
        } else b++;
        pergunta();
      }, 1800);
    } else {
      c.shake = 0.5;
      c.t.style.fill = 0xff9ec4;
      sfx.drop();
      setTimeout(() => { if (!travado) c.t.style.fill = 0xffffff; }, 600);
    }
  }

  ctx.updaters.push((dt, time) => {
    if (!box.visible) return;
    const k = Math.min(1, dt * 10);
    for (const c of cards) {
      if (c.drag) continue;
      const a = c.alvo || c.home;
      c.x += (a.x - c.x) * k;
      c.y += (a.y - c.y) * k;
      if (c.shake > 0) { c.shake -= dt; c.x += Math.sin(time * 50) * 8 * c.shake; }
    }
    void rand;
  });

  pergunta();
  return { mostra(v) { box.visible = v; if (v) pergunta(); } };
}

// --------------------------------------------------------------------- QVL
// Quadro Valor de Lugar com material dourado: cubinho = 1, barra = 10, placa = 100.
// Toque (ou arraste) na mesinha para pôr peças; 10 cubinhos viram 1 barra, 10 barras
// viram 1 placa. Toque numa coluna para tirar uma peça.
function qvl(ctx) {
  const { place, sprite, actors, sfx, burst } = ctx;
  const P = { x: 1890, y: 650 };                         // centro de baixo do cartaz 640x420
  place('au_qvl', P.x, P.y, 100);
  const COLS = [
    { kind: 'placa', val: 100, x: P.x - 210, color: 0xe63946, file: 'au_placa', w: 180, h: 180 },
    { kind: 'barra', val: 10, x: P.x, color: 0x2f8fd6, file: 'au_barra', w: 18, h: 180 },
    { kind: 'cubo', val: 1, x: P.x + 210, color: 0x3fae6a, file: 'au_cubo', w: 18, h: 18 },
  ];
  const BOTTOM = P.y - 54;                               // fundo dos bolsos
  const TOP_BODY = P.y - 290;
  for (const c of COLS) c.blocks = [];
  let busy = false;

  // Algarismos (C D U) e o número por extenso
  const digits = COLS.map((c) => {
    const t = new Text({ text: '0', style: { fontFamily: FONT, fontSize: 58, fontWeight: '800', fill: c.color } });
    t.anchor.set(0.5);
    t.position.set(c.x, P.y - 420 + 92);
    t.zIndex = 103;
    actors.addChild(t);
    return t;
  });
  const titulo = new Text({ text: '', style: { fontFamily: FONT, fontSize: 30, fontWeight: '800', fill: 0xffffff } });
  titulo.anchor.set(0.5);
  titulo.position.set(P.x - 30, P.y - 25);
  titulo.zIndex = 103;
  actors.addChild(titulo);
  const tHit = new Container();
  tHit.hitArea = new Rectangle(P.x - 320, P.y - 50, 560, 50);
  tHit.zIndex = 104;
  actors.addChild(tHit);
  ctx.onTap(tHit, () => speak(extenso(total())));
  // Botão de limpar
  const limpar = new Container();
  const lt = new Text({ text: '🧹', style: { fontSize: 34 } });
  lt.anchor.set(0.5);
  limpar.addChild(new Graphics().circle(0, 0, 26).fill(0xffffff), lt);
  limpar.position.set(P.x + 284, P.y - 25);
  limpar.zIndex = 104;
  limpar.hitArea = new Rectangle(-40, -34, 80, 70);
  actors.addChild(limpar);
  ctx.onTap(limpar, () => {
    for (const c of COLS) while (c.blocks.length) voltar(c, c.blocks.pop());
    sfx.whoosh();
    atualiza();
  });

  let pend = 0; // valor das 10 peças que estão virando 1 (no meio da troca)
  const total = () => pend + COLS.reduce((s, c) => s + c.blocks.length * c.val, 0);
  let falaT = -1;
  function atualiza(falar = true) {
    COLS.forEach((c, i) => {
      const d = String(Math.min(9, c.blocks.length));
      if (digits[i].text !== d) { digits[i].text = d; digits[i].scale.set(1.4); }
    });
    const n = total();
    titulo.text = n ? `🔊 ${n} · ${extenso(n)}` : 'Quadro Valor de Lugar';
    titulo.style.fontSize = titulo.text.length > 30 ? 24 : 30;
    if (falar && n) falaT = 0.9; // fala o número logo depois da última mexida
  }

  // posição de cada peça dentro da coluna
  function alvo(c, i) {
    if (c.kind === 'placa') return { x: c.x - 92 + i * 1.5, y: BOTTOM - 180 - i * 6 };
    if (c.kind === 'barra') return { x: c.x - 89 + i * 20, y: BOTTOM - 180 };
    return { x: c.x - 34 + (i % 3) * 25, y: BOTTOM - 18 - Math.floor(i / 3) * 25 };
  }
  function novaPeca(c, x, y) {
    const s = sprite(c.file);
    s.position.set(x, y);
    s.zIndex = 102;
    actors.addChild(s);
    return { spr: s, z: 102 };
  }
  function reorganiza(c) { c.blocks.forEach((b, i) => { const a = alvo(c, i); b.tx = a.x; b.ty = a.y; b.spr.zIndex = 102 + i * 0.01; }); }
  function voltar(c, b) { b.tx = c.x - c.w / 2; b.ty = PILE_Y - c.h * 0.5; b.dying = true; soltas.push(b); }
  function por(c, b) {
    if (total() + c.val > 999) {                       // o QVL vai até 999
      sfx.drop();
      voltar(c, b);
      return false;
    }
    c.blocks.push(b);
    reorganiza(c);
    sfx.pop();
    atualiza();
    setTimeout(agrupa, 450);
    return true;
  }

  // 10 de uma coluna viram 1 da coluna da esquerda
  function agrupa() {
    if (busy) return;
    const i = COLS.findIndex((c, k) => k > 0 && c.blocks.length >= 10);
    if (i < 0) return;
    busy = true;
    const c = COLS[i], esq = COLS[i - 1];
    const dez = c.blocks.splice(c.blocks.length - 10, 10);
    pend = esq.val;
    // juntam numa fileira no meio da coluna
    dez.forEach((b, k) => {
      if (c.kind === 'cubo') { b.tx = c.x - 9; b.ty = BOTTOM - 180 + k * 18; }
      else { b.tx = c.x - 90 + k * 18; b.ty = BOTTOM - 180; }
      b.spr.zIndex = 110;
    });
    reorganiza(c);
    sfx.magic();
    setTimeout(() => {
      const x = dez[0].tx, y = dez[0].ty;
      dez.forEach((b) => b.spr.destroy());
      burst(c.x, BOTTOM - 100, { n: 18, colors: [0xfcbd1e, 0xffffff, c.color], spread: [60, 60], vy: [-260, -120], gravity: 500, z: 2000 });
      const nova = novaPeca(esq, x, y);
      if (esq.kind === 'barra') nova.spr.position.set(c.x - 9, BOTTOM - 180);
      esq.blocks.push(nova);
      pend = 0;
      reorganiza(esq);
      for (const ch of ctx.chars) if (!ch.swim && Math.abs(ch.root.x - P.x) < 700) ch.cheer();
      atualiza();
      busy = false;
      setTimeout(agrupa, 500);
    }, 750);
  }

  // Mesinha com o material dourado (pilhas infinitas)
  const MESA_Y = 840;
  place('au_mesinha', P.x, MESA_Y, 830);
  const PILE_Y = MESA_Y - 100;                           // tampo
  COLS.forEach((c) => {
    const pile = new Container();
    pile.position.set(c.x, PILE_Y);
    pile.zIndex = 831;
    const k = c.kind === 'cubo' ? 1 : 0.5;
    if (c.kind === 'cubo') {
      [[-27, 0], [-9, 0], [9, 0], [-18, -18], [0, -18], [-9, -36], [18, -18], [27, 0]].forEach(([x, y]) => { const s = sprite('au_cubo', 0, 1); s.position.set(x, y); pile.addChild(s); });
    } else {
      for (let j = 0; j < 3; j++) { const s = sprite(c.file, 0.5, 1); s.scale.set(k); s.position.set((j - 1) * (c.kind === 'barra' ? 22 : 12), -j * (c.kind === 'placa' ? 4 : 0)); pile.addChild(s); }
    }
    pile.hitArea = new Rectangle(-100, -110, 200, 140);
    actors.addChild(pile);
    let fly = null;
    ctx.onDrag(pile, {
      tap() { por(c, novaPeca(c, c.x - c.w / 2, PILE_Y - c.h * 0.5)); },
      start(wp) { fly = novaPeca(c, wp.x - c.w / 2, wp.y - c.h / 2); fly.spr.zIndex = 100001; sfx.pick(); },
      move(wp) { fly.spr.position.set(wp.x - c.w / 2, wp.y - c.h / 2); },
      end(wp) { soltar(c, fly, wp); fly = null; },
    });
  });

  // Tocar numa coluna tira uma peça; arrastar leva a peça para outro lugar
  COLS.forEach((c) => {
    const hit = new Container();
    hit.hitArea = new Rectangle(c.x - 100, TOP_BODY, 200, P.y - TOP_BODY);
    hit.zIndex = 105;
    actors.addChild(hit);
    let fly = null;
    ctx.onDrag(hit, {
      tap() { if (c.blocks.length) { voltar(c, c.blocks.pop()); reorganiza(c); sfx.drop(); atualiza(); } },
      start(wp) {
        if (!c.blocks.length) return;
        fly = c.blocks.pop();
        reorganiza(c);
        fly.spr.zIndex = 100001;
        fly.tx = null;
        sfx.pick();
        atualiza(false);
        this.move(wp);
      },
      move(wp) { if (fly) fly.spr.position.set(wp.x - c.w / 2, wp.y - c.h / 2); },
      end(wp) { if (fly) soltar(c, fly, wp); fly = null; },
    });
  });

  function soltar(c, b, wp) {
    const dentro = wp.y > TOP_BODY - 60 && wp.y < P.y + 20;
    const col = dentro && COLS.find((k) => Math.abs(wp.x - k.x) < 105);
    if (col === c) { por(c, b); return; }
    if (col) {                                           // coluna errada: a coluna "balança" e a peça volta
      sfx.drop();
      shake = { col, t: 0.5 };
    }
    voltar(c, b);
    atualiza(false);
  }

  let shake = null;
  const soltas = [];
  ctx.updaters.push((dt, time) => {
    const k = Math.min(1, dt * 12);
    for (const c of COLS) for (const b of c.blocks) {
      if (b.tx == null) continue;
      b.spr.x += (b.tx - b.spr.x) * k;
      b.spr.y += (b.ty - b.spr.y) * k;
      if (shake && shake.col === c) b.spr.x += Math.sin(time * 60) * 3;
    }
    for (let i = soltas.length - 1; i >= 0; i--) {
      const b = soltas[i];
      b.spr.x += (b.tx - b.spr.x) * k;
      b.spr.y += (b.ty - b.spr.y) * k;
      b.spr.zIndex = 100000;
      b.spr.alpha -= dt * 2.2;
      if (b.spr.alpha <= 0) { b.spr.destroy(); soltas.splice(i, 1); }
    }
    if (shake && (shake.t -= dt) <= 0) shake = null;
    for (const d of digits) d.scale.set(d.scale.x + (1 - d.scale.x) * Math.min(1, dt * 8));
    if (falaT > 0 && (falaT -= dt) <= 0) speak(extenso(total()));
  });
  atualiza(false);
  ctx.qvl = { COLS, total }; // para testes
}

// ---------------------------------------------------------------- números
const UNI = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const CEM = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
export function extenso(n) {
  if (n < 20) return UNI[n];
  if (n === 100) return 'cem';
  const partes = [];
  const c = Math.floor(n / 100), r = n % 100;
  if (c) partes.push(CEM[c]);
  if (r >= 20) { partes.push(DEZ[Math.floor(r / 10)]); if (r % 10) partes.push(UNI[r % 10]); }
  else if (r) partes.push(UNI[r]);
  return partes.join(' e ');
}

// Voz do aparelho (quando houver) falando em português
function falar(texto) { speak(texto); }
function speak(texto) {
  const s = window.speechSynthesis;
  if (!s || !window.SpeechSynthesisUtterance) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = 'pt-BR';
  u.rate = 0.9;
  const voz = s.getVoices().find((v) => /^pt[-_]BR/i.test(v.lang)) || s.getVoices().find((v) => /^pt/i.test(v.lang));
  if (voz) u.voice = voz;
  s.speak(u);
}

function tap(ctx, spr, fn) {
  spr.eventMode = 'static';
  spr.cursor = 'pointer';
  ctx.onTap(spr, fn);
}
