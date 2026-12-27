// Objetos da Escola Arvense que as crianças pegam, combinam e usam, na sala de aula, no
// laboratório e na horta. Cada um reage de dois jeitos: solto (toque nele) e na mão
// (toque em quem está segurando). Alguns combinam: solte um em cima do outro.
import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import { speak } from '../profissoes.js';

export const FONT = 'Baloo 2, ui-rounded, system-ui, sans-serif';
const COMIDA = ['maca', 'paodequeijo', 'caldo'];
const VERDURAS = ['cenoura', 'alface', 'tomate', 'morango', 'milho'];

const DEFS = {
  lapis: { file: 'eo_lapis', grip: [0.5, 0.75], icon: '✏️' },
  pincel: { file: 'eo_pincel', grip: [0.5, 0.75], icon: '🖌️' },
  tesoura: { file: 'eo_tesoura', grip: [0.5, 0.8], icon: '✂️' },
  regua: { file: 'eo_regua', grip: [0.5, 0.8], icon: '📏' },
  papel: { file: 'eo_papel', grip: [0.5, 0.7], icon: '📄' },
  desenho: { file: 'eo_desenho', grip: [0.5, 0.7], icon: '🖼️' },
  aviaozinho: { file: 'eo_aviaozinho', grip: [0.45, 0.75], icon: '✈️' },
  bolinha: { file: 'eo_bolinha', grip: [0.5, 0.5], icon: '⚪', ball: true },
  bandeirinha: { file: 'eo_bandeirinha', grip: [0.5, 0.2], icon: '🎏' },
  tinta: { file: 'eo_tinta', grip: [0.5, 0.6], icon: '🎨' },
  lupa: { file: 'eo_lupa', grip: [0.5, 0.85], icon: '🔍' },
  calculadora: { file: 'eo_calculadora', grip: [0.5, 0.8], icon: '🧮' },
  maca: { file: 'eo_maca', grip: [0.5, 0.6], icon: '🍎', food: true },
  lancheira: { file: 'eo_lancheira', grip: [0.5, 0.15], icon: '🍱' },
  mochila: { file: 'eo_mochila', grip: [0.5, 0.08], icon: '🎒' },
  cesta: { file: 'eo_cesta', grip: [0.5, 0.08], icon: '🧺' },
  flauta: { file: 'eo_flauta', grip: [0.5, 0.6], icon: '🪈' },
  pandeiro: { file: 'eo_pandeiro', grip: [0.5, 0.8], icon: '🪘' },
  regador: { file: 'eo_regador', grip: [0.75, 0.6], icon: '🚿' },
  ima: { file: 'eo_ima', grip: [0.5, 0.2], icon: '🧲' },
};

// Misturas de tinta (a ordem não importa)
const VERMELHO = 0xe63946, AZUL = 0x2f8fd6, AMARELO = 0xffd23f;
export const CORES = {
  [VERMELHO]: 'vermelho', [AZUL]: 'azul', [AMARELO]: 'amarelo',
  0x3fae6a: 'verde', 0x8a4fb8: 'roxo', 0xf28c28: 'laranja', 0x7a5230: 'marrom',
};
export const PRIMARIAS = [VERMELHO, AMARELO, AZUL];
export function mistura(a, b) {
  if (a === b) return a;
  const tem = (x, y) => (a === x && b === y) || (a === y && b === x);
  if (tem(AZUL, AMARELO)) return 0x3fae6a;
  if (tem(AZUL, VERMELHO)) return 0x8a4fb8;
  if (tem(VERMELHO, AMARELO)) return 0xf28c28;
  return 0x7a5230;
}

const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** Prepara os objetos da escola numa cena e devolve ajudantes para ela. */
export function prepararObjetos(ctx) {
  const { actors, burst, sfx, rand, clamp, world, WALK, WORLD_W } = ctx;
  Object.assign(ctx.itemDefs, DEFS);

  // -------------------------------------------------------------- ajudantes
  // posição do objeto na cena, na mão de alguém ou não
  const pos = (it) => {
    const p = it.holder ? world.toLocal(it.sprite.getGlobalPosition()) : it.sprite;
    return { x: p.x, y: p.y };
  };
  const soltos = (type) => ctx.items.filter((i) => i.type === type && !i.holder && i !== ctx.dragItem);
  const perto = (it, wp, d) => {
    const s = it.sprite;
    return Math.abs(s.x - wp.x) < d && wp.y > s.y - s.height - 30 && wp.y < s.y + 40;
  };
  const vizinho = (c, d = 700, livre = false) => ctx.chars
    .filter((o) => o !== c && !o.swim && o.pose !== 'held' && (!livre || !o.item) && Math.abs(o.root.x - c.root.x) < d)
    .sort((a, b) => Math.abs(a.root.x - c.root.x) - Math.abs(b.root.x - c.root.x))[0];

  // letras, números e figurinhas que sobem e somem
  const voando = [];
  function flutua(texto, x, y, { size = 60, cor = 0xe63946, life = 1.4 } = {}) {
    const t = new Text({ text: texto, style: { fontFamily: FONT, fontSize: size, fontWeight: '800', fill: cor, stroke: { color: 0xffffff, width: 8 } } });
    t.anchor.set(0.5);
    t.position.set(x, y);
    t.zIndex = 99000;
    t.eventMode = 'none';
    t.life = life;
    actors.addChild(t);
    voando.push(t);
  }

  function muda(it, tipo) {                    // troca um objeto por outro, no mesmo lugar (ou na mesma mão)
    const { holder, landY, z } = it;
    const { x, y } = it.sprite;
    ctx.removeItem(it);
    const novo = ctx.spawnItem(tipo, x, y, landY, z);
    if (holder) ctx.giveItem(holder, novo);
    burst(pos(novo).x, pos(novo).y - 30, { n: 8, colors: [0xffffff, 0xffd166], spread: [24, 20], vy: [-160, -60], gravity: 300, life: [0.4, 0.7] });
    return novo;
  }
  // sai voando de (x, y) e cai no chão ali perto
  function pula(tipo, x, y, cor) {
    limita(tipo);
    const nx = clamp(x + rand(-110, 110), WALK.left, WALK.right);
    const it = ctx.spawnItem(tipo, nx, y, rand(Math.max(WALK.top + 60, 880), WALK.bottom - 5));
    it.vy = -500;
    if (cor != null) { it.cor = cor; it.sprite.tint = cor; }
    return it;
  }
  // no máximo 6 iguais soltos na cena: o mais antigo some (tablet leve e chão arrumado)
  function limita(tipo, max = 6) {
    const l = soltos(tipo);
    while (l.length >= max) ctx.removeItem(l.shift());
  }
  /** Põe um objeto já em cima de um tampo. */
  function poe(tipo, x, tampo, cor) {
    const it = ctx.spawnItem(tipo, x, tampo.y, tampo.y, tampo.z);
    if (cor != null) { it.cor = cor; it.sprite.tint = cor; }
    return it;
  }
  function tampo(x1, x2, y, z) {
    const t = { x1, x2, y, z };
    ctx.surfaces.push(t);
    return t;
  }
  function toque(x, y, w, h, z, fn) {
    const hit = new Container();
    hit.hitArea = new Rectangle(x, y, w, h);
    hit.zIndex = z;
    actors.addChild(hit);
    if (fn) ctx.onTap(hit, fn);
    return hit;
  }

  // Lente redonda que aparece ao lado da criança, com um bichinho andando dentro
  const lentes = [];
  function lente(x, y, emoji) {
    const box = new Container();
    const bicho = new Text({ text: emoji, style: { fontSize: 84 } });
    bicho.anchor.set(0.5);
    box.addChild(new Graphics().circle(0, 0, 92).fill(0xdff3d0).stroke({ width: 14, color: 0xfcbd1e }).circle(0, 0, 100).stroke({ width: 5, color: 0x2b2340 }), bicho);
    box.position.set(x, y);
    box.zIndex = 99980;
    box.eventMode = 'none';
    actors.addChild(box);
    lentes.push({ box, bicho, life: 2.8 });
  }
  // Fita métrica do lado de quem está sendo medido
  function mede(c) {
    const alt = (250 + c.tall) * c.size;
    const g = new Graphics();
    g.roundRect(-16, -alt, 32, alt, 6).fill(0xfcbd1e).stroke({ width: 4, color: 0x2b2340 });
    for (let y = 12; y < alt - 6; y += 16) g.moveTo(-14, -y).lineTo(y % 5 === 4 ? 6 : -2, -y).stroke({ width: 3, color: 0x2b2340 });
    g.position.set(c.root.x + 95, c.root.y);
    g.zIndex = 99970;
    g.eventMode = 'none';
    actors.addChild(g);
    lentes.push({ box: g, life: 2.6 });
    // centímetros de mentirinha, mas sempre os mesmos para a mesma pessoa
    const n = [...c.name].reduce((a, l) => a + l.charCodeAt(0), 0);
    return c.look.body === 'crianca' ? 105 + (n % 30) : 158 + (n % 25);
  }

  // Música: toca uma melodia curtinha, com notas subindo
  const tocando = [];
  function toca(quem, notas, som) {
    if (tocando.some((m) => m.quem === quem)) return;
    tocando.push({ quem, notas, som, i: 0, t: 0 });
  }
  const BAIAO = [587, 659, 740, 880, 740, 659, 587, 659, 740, 587];

  ctx.updaters.push((dt, time) => {
    for (let i = voando.length - 1; i >= 0; i--) {
      const t = voando[i];
      t.life -= dt;
      t.y -= dt * 70;
      t.alpha = clamp(t.life * 2, 0, 1);
      if (t.life <= 0) { t.destroy(); voando.splice(i, 1); }
    }
    for (let i = lentes.length - 1; i >= 0; i--) {
      const l = lentes[i];
      l.life -= dt;
      l.box.alpha = clamp(l.life * 3, 0, 1);
      if (l.bicho) { l.bicho.x = Math.sin(time * 2.2) * 34; l.bicho.y = Math.sin(time * 5) * 8; l.bicho.rotation = Math.sin(time * 7) * 0.15; }
      if (l.life <= 0) { l.box.destroy({ children: true }); lentes.splice(i, 1); }
    }
    for (let i = tocando.length - 1; i >= 0; i--) {
      const m = tocando[i];
      m.t -= dt;
      if (m.t > 0) continue;
      if (m.i >= m.notas.length || !ctx.chars.includes(m.quem)) { tocando.splice(i, 1); continue; }
      m.som(m.notas[m.i]);
      m.quem.bite = m.sopra ? 0.2 : 0;
      flutua(pick(['♪', '♫']), m.quem.root.x + rand(-50, 90), m.quem.root.y - (250 + m.quem.tall) * m.quem.size, { size: 56, cor: pick([VERMELHO, AZUL, 0x3fae6a, 0xf28c28]) });
      if (m.i % 5 === 0) { const v = vizinho(m.quem); if (v) v.cheer(); }
      m.i++;
      m.t = 0.24;
    }
    // aviãozinho de papel: plana de verdade, balançando, até pousar
    for (const it of ctx.items) {
      if (it.type !== 'aviaozinho') continue;
      if (it.flying) { it.flying = false; it.falling = false; it.plana = { vx: Math.sign(it.vx || 1) * clamp(Math.abs(it.vx), 380, 900), vy: clamp(it.vy, -420, 60), t: 0 }; }
      const p = it.plana;
      if (!p) continue;
      if (it.holder || ctx.dragItem === it) { it.plana = null; it.sprite.scale.x = Math.abs(it.sprite.scale.x); continue; }
      const s = it.sprite;
      p.t += dt;
      p.vx *= Math.exp(-dt * 0.35);
      p.vy += (90 + Math.sin(p.t * 5) * 130 - p.vy) * Math.min(1, dt * 2.2);
      s.x += p.vx * dt;
      s.y += p.vy * dt;
      if (s.x < 60 || s.x > WORLD_W - 60) { p.vx = -p.vx; s.x = clamp(s.x, 60, WORLD_W - 60); }
      s.scale.x = Math.abs(s.scale.x) * Math.sign(p.vx);
      s.rotation = Math.atan2(p.vy, Math.abs(p.vx)) * Math.sign(p.vx) * 0.7;
      s.zIndex = 99900;
      if (s.y >= clamp(it.landY, WALK.top + 20, WALK.bottom)) {
        const y = clamp(s.y, WALK.top + 20, WALK.bottom);
        it.plana = null;
        ctx.dropItemAt(it, s.x, y, y);
      }
    }
  });

  // ------------------------------------------------------ mochila e cesta
  // Guardam o que for solto em cima; cada toque tira uma coisa.
  const guarda = (it) => (it.guarda ??= it.type === 'mochila' ? ['maca', 'livro', 'lapis'].map((tipo) => ({ tipo })) : []);
  function tira(it) {
    const g = guarda(it);
    const p = pos(it);
    if (!g.length) { flutua(it.type === 'cesta' ? '🧺 0' : 'Vazia!', p.x, p.y - 120, { size: 44, cor: 0x2b2340 }); sfx.drop(); return; }
    const o = g.pop();
    pula(o.tipo, p.x, p.y - 90, o.cor);
    sfx.pop();
    flutua(String(g.length), p.x, p.y - 130, { size: 44, cor: 0x2b2340, life: 0.9 });
  }
  ctx.onItemDrop.push((it, wp) => {
    if (it.type === 'mochila' || it.type === 'cesta') return false;
    const saco = ctx.items.find((o) => (o.type === 'mochila' || o.type === 'cesta') && o !== it && (o.holder
      ? Math.hypot(pos(o).x - wp.x, pos(o).y + 40 - wp.y) < 60 : perto(o, wp, 62)));
    if (!saco) return false;
    const g = guarda(saco);
    if (g.length >= 20) return false;
    g.push({ tipo: it.type, cor: it.cor });
    ctx.removeItem(it);
    sfx.grab();
    const p = pos(saco);
    flutua(String(g.length), p.x, p.y - 130, { size: 50, cor: 0x3fae6a, life: 1 });
    return true;
  });
  for (const t of ['mochila', 'cesta']) {
    ctx.itemTaps[t] = (it) => { tira(it); return true; };
    ctx.itemActions[t] = (c, it) => tira(it);
  }

  // Lancheira: hora do lanche! Quem está perto e sem nada na mão ganha um.
  function lanche(it) {
    const p = pos(it);
    const tipo = pick(COMIDA);
    if (ctx.items.filter((i) => COMIDA.includes(i.type)).length >= 8) { flutua('😋', p.x, p.y - 110); sfx.pop(); return; }
    const novo = pula(tipo, p.x, p.y - 80);
    const quem = ctx.chars.filter((c) => !c.item && !c.swim && c.pose !== 'held' && c.pose !== 'fall' && Math.abs(c.root.x - p.x) < 260)[0];
    if (quem) ctx.giveItem(quem, novo);
    sfx.magic();
  }
  ctx.itemTaps.lancheira = (it) => { lanche(it); return true; };
  ctx.itemActions.lancheira = (c, it) => lanche(it);

  // ----------------------------------------------- papel, lápis e tesoura
  // papel → aviãozinho → bolinha → papel; com lápis vira desenho, com tesoura, bandeirinhas
  const dobra = (de, para) => { ctx.itemTaps[de] = (it) => { muda(it, para); sfx.whoosh(); return true; }; };
  dobra('papel', 'aviaozinho');
  dobra('aviaozinho', 'bolinha');
  dobra('bolinha', 'papel');
  ctx.itemActions.papel = (c, it) => { muda(it, 'aviaozinho'); sfx.whoosh(); c.cheer(); };
  ctx.itemActions.aviaozinho = (c, it) => {
    const p = pos(it);
    const chao = c.seat ? c.seat.standY : c.root.y;
    c.releaseItem();
    ctx.launch(it, p.x, p.y - 40, c.facing * 720, -260, chao);
    sfx.whoosh();
  };
  ctx.itemActions.bolinha = (c, it) => {
    const p = pos(it);
    const alvo = ctx.cesto && Math.abs(ctx.cesto.x - p.x) < 1100 ? ctx.cesto : null;
    const chao = c.seat ? c.seat.standY : c.root.y;
    c.releaseItem();
    const T = 0.85;
    if (alvo) { c.facing = alvo.x < c.root.x ? -1 : 1; ctx.launch(it, p.x, p.y, (alvo.x + rand(-14, 14) - p.x) / T, (alvo.y - p.y - 0.5 * 2200 * T * T) / T, chao); } else ctx.launch(it, p.x, p.y, c.facing * 600, -700, chao);
    sfx.whoosh();
  };
  ctx.itemActions.desenho = (c) => {
    ctx.say(c, pick(['Olha o meu desenho!', 'Fui eu que fiz!', 'É a minha casa!']));
    const v = vizinho(c);
    if (v) setTimeout(() => { v.cheer(); ctx.say(v, pick(['Que lindo!', 'Uau, adorei!']), { voz: false }); }, 1300);
  };
  ctx.itemActions.bandeirinha = (c) => { ctx.say(c, 'Viva São João!'); burst(c.root.x, c.root.y - 260, { n: 24, shape: 'rect', size: [7, 5], colors: [VERMELHO, AMARELO, 0x3fae6a, AZUL], spread: [90, 20], vy: [-260, -80], gravity: 420, life: [1, 1.6] }); c.cheer(); };
  const risca = (x, y) => { flutua(pick(['⭐', '❤️', '🌈', '🌻', '🦋', '🐟', '☀️']), x, y, { size: 74, life: 1.8 }); sfx.risca(); };
  ctx.itemActions.lapis = (c, it) => { const p = pos(it); risca(p.x + c.facing * 30, p.y - 70); c.bite = 0; };
  ctx.itemTaps.lapis = (it) => { risca(it.sprite.x, it.sprite.y - 130); };
  const corta = (x, y) => { sfx.tesoura(); burst(x, y, { n: 12, shape: 'rect', size: [6, 5], colors: [0xffffff, 0xff8fb1, 0x8fd3ff, AMARELO], spread: [22, 12], vy: [-200, -60], gravity: 700, life: [0.7, 1.1] }); };
  ctx.itemActions.tesoura = (c, it) => {
    const papel = soltos('papel').find((o) => Math.abs(o.sprite.x - c.root.x) < 260);
    const p = pos(it);
    corta(p.x, p.y - 30);
    if (papel) muda(papel, 'bandeirinha');
  };
  ctx.itemTaps.tesoura = (it) => { corta(it.sprite.x, it.sprite.y - 60); };
  ctx.itemActions.regua = (c) => {
    const quem = vizinho(c, 320) || c;
    const cm = mede(quem);
    sfx.magic();
    ctx.say(c, `${quem === c ? 'Eu tenho' : `${quem.name} tem`} ${Math.floor(cm / 100)} metro e ${cm % 100}!`);
  };

  // --------------------------------------------------- pincel e tintas
  const respinga = (x, y, cor) => burst(x, y, { n: 14, colors: [cor, cor, 0xffffff], size: [8, 7], spread: [16, 10], vx: [-150, 150], vy: [-300, -120], gravity: 900, life: [0.6, 0.9] });
  ctx.itemTaps.tinta = (it) => { respinga(it.sprite.x, it.sprite.y - 60, it.cor ?? VERMELHO); };
  ctx.itemActions.tinta = (c, it) => { const p = pos(it); respinga(p.x, p.y - 40, it.cor ?? VERMELHO); ctx.say(c, `Tinta ${CORES[it.cor ?? VERMELHO]}!`); };
  ctx.itemActions.pincel = (c, it) => {
    if (ctx.pinta?.(c)) return;
    const p = pos(it);
    respinga(p.x, p.y - 60, pick(PRIMARIAS));
    sfx.risca();
  };

  // --------------------------------------------- lupa, calculadora e ímã
  const BICHOS = [['🐜', 'Achei uma formiga!'], ['🐞', 'Achei uma joaninha!'], ['🐌', 'Achei um caracol!'], ['🐛', 'Achei uma lagarta!'], ['🐝', 'Achei uma abelha!']];
  let nb = 0;
  ctx.itemActions.lupa = (c) => {
    const [e, fala] = BICHOS[nb++ % BICHOS.length];
    lente(c.root.x + c.facing * 170, c.root.y - 130, e);
    sfx.magic();
    ctx.say(c, fala);
  };
  ctx.itemTaps.lupa = (it) => { lente(it.sprite.x, it.sprite.y - 200, BICHOS[nb++ % BICHOS.length][0]); };
  const conta = () => { const a = 1 + Math.floor(rand(0, 9)), b = 1 + Math.floor(rand(0, 9)); return { t: `${a} + ${b} = ${a + b}`, f: `${a} mais ${b} é ${a + b}` }; };
  ctx.itemActions.calculadora = (c) => { const k = conta(); sfx.click(); ctx.say(c, k.t, { voz: false }); speak(k.f); };
  ctx.itemTaps.calculadora = (it) => { const k = conta(); sfx.click(); flutua(k.t, it.sprite.x, it.sprite.y - 130, { size: 48, cor: 0x5e5a9e, life: 2 }); speak(k.f); return true; };

  // --------------------------------------------------------------- música
  const flauta = (f) => sfx.note(f * 2, 0.24);
  ctx.itemActions.flauta = (c) => { toca(c, BAIAO, flauta); const m = tocando.find((o) => o.quem === c); if (m) m.sopra = true; };
  ctx.itemTaps.flauta = (it) => { flauta(pick(BAIAO)); flutua('♪', it.sprite.x, it.sprite.y - 140); };
  ctx.itemActions.pandeiro = (c) => toca(c, [1, 0, 1, 1, 0, 1, 0, 1, 1], (n) => (n ? sfx.pandeiro() : sfx.click()));
  ctx.itemTaps.pandeiro = (it) => { sfx.pandeiro(); flutua('♫', it.sprite.x, it.sprite.y - 110, { cor: AZUL }); };

  // ------------------------------------------------ combinar dois objetos
  ctx.onItemDrop.push((it, wp) => {
    const outro = ctx.items.find((o) => o !== it && !o.holder && !o.falling && !o.plana && perto(o, wp, 56));
    if (!outro) return false;
    const par = (a, b) => (it.type === a && outro.type === b ? [it, outro] : it.type === b && outro.type === a ? [outro, it] : null);
    const aoLado = () => ctx.dropItemAt(it, clamp(wp.x + 70, WALK.left, WALK.right), wp.y, outro.landY, outro.z);
    let p;
    if (it.type === 'tinta' && outro.type === 'tinta') {
      const a = it.cor ?? VERMELHO, b = outro.cor ?? VERMELHO, c = mistura(a, b);
      if (a === b) return false;
      ctx.removeItem(it);
      outro.cor = c;
      outro.sprite.tint = c;
      respinga(outro.sprite.x, outro.sprite.y - 60, c);
      sfx.bolhas();
      flutua(CORES[c], outro.sprite.x, outro.sprite.y - 130, { size: 48, cor: c, life: 2 });
      speak(`${CORES[a]} com ${CORES[b]} dá ${CORES[c]}!`);
      return true;
    }
    if ((p = par('papel', 'lapis')) || (p = par('papel', 'pincel'))) { aoLado(); muda(p[0], 'desenho'); sfx.risca(); return true; }
    if ((p = par('papel', 'tesoura'))) { aoLado(); corta(outro.sprite.x, outro.sprite.y - 50); muda(p[0], 'bandeirinha'); return true; }
    return false;
  });

  return { pos, soltos, perto, vizinho, flutua, muda, pula, limita, poe, tampo, toque, respinga, lente, toca, pick, VERDURAS, BAIAO };
}
