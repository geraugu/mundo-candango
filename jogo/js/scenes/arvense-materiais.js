// Sala de aula da Arvense, parte de dentro (x > 2600): cantinho dos materiais (caixas de
// onde sai lápis, papel…), xilofone, cesto de papel e cavalete de pintura.
import { Graphics } from 'pixi.js';
import { speak } from '../profissoes.js';
import { prepararObjetos, PRIMARIAS } from './arvense-objetos.js';

const TRAS = 780; // móveis encostados na parede: as crianças sempre passam na frente

export function materiais(ctx) {
  const { sprite, place, backdrop, actors, burst, sfx, rand, clamp } = ctx;
  const K = prepararObjetos(ctx);
  const f2 = sprite('au_fundo2');
  f2.x = 2600;
  backdrop.addChild(f2);

  // ------------------------------------------- bancada, caixas e prateleira
  const B = { x: 2965, y: 838 };
  place('au_bancada', B.x, B.y, TRAS);
  const topo = B.y - 186;
  const CAIXAS = [['regua', 0x8888c2], ['tesoura', 0xff8fb1], ['lapis', 0xf28c28], ['papel', 0x8fd3ff], ['pincel', 0xfcbd1e]];
  CAIXAS.forEach(([tipo, cor], i) => {
    const x = B.x - 264 + i * 132;
    place('au_caixa_tras', x, topo - 42, TRAS + 1).tint = cor;
    const largo = tipo === 'tesoura' || tipo === 'papel' ? 0.45 : 1; // para não sobrar dos lados da caixa
    const amostras = [-26, 4, 30].map((dx, k) => {
      const s = place(ctx.itemDefs[tipo].file, x + dx * largo, topo - 26 - (k % 2) * 10, TRAS + 2);
      s.rotation = (k - 1) * 0.16;
      return s;
    });
    place('au_caixa', x, topo, TRAS + 3).tint = cor;
    let pulo = 0;
    const base = amostras.map((s) => s.y);
    ctx.updaters.push((dt, time) => {
      if (pulo <= 0) return;
      pulo = Math.max(0, pulo - dt * 2);
      amostras.forEach((s, k) => { s.y = base[k] - Math.abs(Math.sin(time * 14 + k)) * 16 * pulo; });
    });
    const hit = K.toque(x - 62, topo - 150, 124, 152, TRAS + 4);
    // arrastou: sai um novo no dedo; tocou: um pula para o chão
    ctx.addSource(hit, (wp) => { pulo = 1; K.limita(tipo); return ctx.spawnItem(tipo, wp.x, wp.y); }, () => { pulo = 1; sfx.pop(); K.pula(tipo, x, topo - 120); });
    // devolver para a caixa certa guarda o objeto
    ctx.dropZones.push({
      x1: x - 62, x2: x + 62, y1: topo - 130, y2: topo + 20,
      onDrop: (it) => {
        if (it.type === tipo) { ctx.removeItem(it); pulo = 1; sfx.grab(); K.flutua('👍', x, topo - 140); } else { ctx.dropItemAt(it, x, topo - 60, rand(880, 940)); sfx.drop(); }
      },
    });
  });

  place('au_prateleira', B.x, 480, TRAS);
  const prat = K.tampo(B.x - 300, B.x + 300, 434, TRAS + 5);
  K.poe('calculadora', B.x - 240, prat);
  K.poe('lupa', B.x - 150, prat);
  PRIMARIAS.forEach((c, i) => K.poe('tinta', B.x - 50 + i * 66, prat, c));
  K.poe('pandeiro', B.x + 175, prat);
  K.poe('flauta', B.x + 255, prat);

  // --------------------------------------------- xilofone no tapete redondo
  const X = { x: 3050, y: 978 };
  place('au_xilofone', X.x, X.y, X.y - 6);
  const NOTAS = [523, 587, 659, 698, 784, 880, 988, 1047];
  const TINTAS = [0xe63946, 0xf28c28, 0xffd23f, 0x3fae6a, 0x2f8fd6, 0x5e5a9e, 0xb05ac8, 0xff8fb1];
  const NOMES = ['dó', 'ré', 'mi', 'fá', 'sol', 'lá', 'si', 'dó'];
  const barras = NOTAS.map((n, i) => {
    const h = 74 - i * 5;
    const g = new Graphics().roundRect(-14, -h / 2, 28, h, 7).fill(TINTAS[i]).stroke({ width: 4, color: 0x2b2340 }).circle(0, -h / 2 + 9, 3).fill(0x2b2340).circle(0, h / 2 - 9, 3).fill(0x2b2340);
    g.position.set(X.x - 121 + i * 34.6, X.y - 80);
    g.zIndex = X.y - 5;
    g.eventMode = 'none';
    g.bate = 0;
    actors.addChild(g);
    return g;
  });
  const bate = (i) => {
    barras[i].bate = 1;
    sfx.note(NOTAS[i], 0.6);
    K.flutua(NOMES[i], barras[i].x, X.y - 150, { size: 40, cor: TINTAS[i], life: 0.9 });
  };
  const qual = (wp) => clamp(Math.floor((wp.x - (X.x - 138)) / 34.6), 0, 7);
  const xHit = K.toque(X.x - 145, X.y - 135, 290, 110, X.y - 4);
  let ultima = -1;
  // toca já no encostar do dedo; deslizando, toca uma tecla de cada vez
  xHit.on('pointerdown', (e) => { ultima = qual(ctx.world.toLocal(e.global)); bate(ultima); });
  ctx.onDrag(xHit, { move(wp) { const i = qual(wp); if (i !== ultima) { ultima = i; bate(i); } }, end() {} });
  ctx.updaters.push((dt) => { for (const b of barras) { b.bate = Math.max(0, b.bate - dt * 5); b.y = X.y - 80 + b.bate * 6; } });
  for (const [x, cor] of [[2820, 0xff8fb1], [3290, 0x8fd3ff]]) {
    place('au_pufe', x, 972, 950).tint = cor;
    ctx.seats.push({ kind: 'bench', x, hipY: 906, z: 951, standY: 980, who: null });
  }

  // ------------------------------------------------ cesto de papel (cesta!)
  const C = { x: 3420, y: 850 };
  const cesto = place('au_cesto', C.x, C.y, TRAS);
  ctx.cesto = { x: C.x, y: C.y - 118 };
  let treme = 0, cestas = 0;
  const jogaFora = (it) => { ctx.removeItem(it); treme = 1; };
  ctx.dropZones.push({ x1: C.x - 65, x2: C.x + 65, y1: C.y - 200, y2: C.y + 10, onDrop: (it) => { jogaFora(it); sfx.trash(); } });
  ctx.onTap(cesto, () => { treme = 1; sfx.drop(); });
  const antes = new WeakMap();
  ctx.updaters.push((dt, time) => {
    treme *= Math.exp(-dt * 4);
    cesto.rotation = Math.sin(time * 30) * 0.06 * treme;
    for (const it of [...ctx.items]) {
      if (it.type !== 'bolinha' || !it.flying) continue;
      const y0 = antes.get(it) ?? it.sprite.y;
      antes.set(it, it.sprite.y);
      if (!(it.vy > 0 && y0 < ctx.cesto.y && it.sprite.y >= ctx.cesto.y && Math.abs(it.sprite.x - C.x) < 70)) continue;
      jogaFora(it);
      cestas++;
      sfx.magic();
      K.flutua(`Cesta! ${cestas}`, C.x, C.y - 190, { size: 64, cor: 0x3fae6a, life: 1.8 });
      burst(C.x, C.y - 150, { n: 22, colors: [0x8fd3ff, 0xfcbd1e, 0xffffff, 0xe63946], spread: [40, 10], vy: [-420, -200], gravity: 700 });
      for (const c of ctx.chars) if (!c.swim && Math.abs(c.root.x - C.x) < 900) c.cheer();
    }
  });

  // --------------------------------------------------- cavalete de pintura
  const V = { x: 3620, y: 862 };
  place('au_cavalete', V.x, V.y, TRAS);
  const TELAS = [['au_tela1', 'Um ipê-amarelo!'], ['au_tela2', 'A Catedral de Brasília!'], ['au_tela3', 'A Ponte JK!'], ['au_tela4', 'Um lobo-guará!']];
  const quadros = TELAS.map(([n]) => {
    const s = place(n, V.x - 100, V.y - 320, TRAS + 1, 0, 0);
    s.visible = false;
    return s;
  });
  const mascara = new Graphics();
  mascara.position.set(V.x - 100, V.y - 320);
  mascara.zIndex = TRAS + 1;
  actors.addChild(mascara);
  let atual = -1, prog = -1, pintor = null;
  ctx.pinta = (c) => {
    if (c && Math.abs(c.root.x - V.x) > 700) return false;
    if (prog >= 0) return true;
    if (atual >= 0) { quadros[atual].visible = false; quadros[atual].mask = null; }
    atual = (atual + 1) % TELAS.length;
    quadros[atual].visible = true;
    quadros[atual].mask = mascara;
    mascara.clear().rect(0, 0, 1, 1).fill(0xffffff);
    prog = 0;
    pintor = c || ctx.chars.filter((o) => !o.seat && !o.swim && (o.pose === 'idle' || o.pose === 'walk') && Math.abs(o.root.x - V.x) < 800)
      .sort((a, b) => Math.abs(a.root.x - V.x) - Math.abs(b.root.x - V.x))[0] || null;
    if (pintor && !pintor.seat) { pintor.walkTo(V.x - 170, 880); pintor.afterWalk = () => { pintor.facing = 1; }; }
    sfx.risca();
    return true;
  };
  // pinceladas em zigue-zague vão mostrando o quadro
  const L = 6;
  let faixa = 0;
  ctx.updaters.push((dt) => {
    if (prog < 0) return;
    const a = Math.min(L, prog);
    prog += dt * 2.6;
    const b = Math.min(L, prog);
    for (let q = a; q < b; q += 0.12) {
      const l = Math.floor(q), t = q - l;
      const x = (l % 2 ? 1 - t : t) * 200;
      mascara.circle(x, l * 26 + 10, 22).fill(0xffffff);
    }
    if (Math.floor(b) !== faixa) {
      faixa = Math.floor(b);
      sfx.risca();
      burst(V.x + rand(-80, 80), V.y - 320 + faixa * 24, { n: 5, colors: PRIMARIAS, spread: [20, 8], vy: [-140, -40], gravity: 700, life: [0.4, 0.7], z: 2000 });
    }
    if (b < L) return;
    prog = -1;
    faixa = 0;
    quadros[atual].mask = null;
    mascara.clear();
    sfx.magic();
    if (pintor && ctx.chars.includes(pintor)) { ctx.say(pintor, TELAS[atual][1]); pintor.cheer(); } else { K.flutua('🎨', V.x, V.y - 370); speak(TELAS[atual][1]); }
  });
  K.toque(V.x - 125, V.y - 350, 250, 200, TRAS + 2, () => ctx.pinta());
  ctx.dropZones.push({
    x1: V.x - 125, x2: V.x + 125, y1: V.y - 350, y2: V.y - 120,
    onDrop: (it) => { const y = rand(885, 940); ctx.dropItemAt(it, V.x + 60, V.y - 140, y); if (it.type === 'pincel' || it.type === 'tinta' || it.type === 'lapis') ctx.pinta(); },
  });
  place('au_banquinho', 3825, 850, TRAS);
  const banq = K.tampo(3700, 3950, 744, TRAS + 3);
  PRIMARIAS.forEach((c, i) => K.poe('tinta', 3745 + i * 64, banq, c));
  K.poe('pincel', 3918, banq);

  return K;
}
