// Cozinha de faz-de-conta, usada no apartamento e na pastelaria: ingredientes, panela,
// frigideira, liquidificador, torradeira, pratos (serve, come, suja, lava) e molhos.
// Precisa dos ajudantes de prepararObjetos (K). Soltar um objeto em cima do outro combina.
import { Container, Graphics } from 'pixi.js';
import { speak } from '../profissoes.js';

const DEFS = {
  ovo: { file: 'co_ovo', grip: [0.5, 0.6], icon: '🥚' },
  leite: { file: 'co_leite', grip: [0.5, 0.6], icon: '🥛', food: true, drink: true },
  queijo: { file: 'co_queijo', grip: [0.5, 0.6], icon: '🧀', food: true },
  banana: { file: 'co_banana', grip: [0.3, 0.6], icon: '🍌', food: true },
  morango: { file: 'co_morango', grip: [0.5, 0.6], icon: '🍓', food: true },
  cenoura: { file: 'co_cenoura', grip: [0.5, 0.5], icon: '🥕', food: true },
  tomate: { file: 'co_tomate', grip: [0.5, 0.6], icon: '🍅', food: true },
  milho: { file: 'co_milho', grip: [0.5, 0.7], icon: '🌽', food: true },
  chocolate: { file: 'co_chocolate', grip: [0.5, 0.7], icon: '🍫', food: true },
  carne: { file: 'co_carne', grip: [0.5, 0.6], icon: '🥩', food: true },
  frango: { file: 'co_frango', grip: [0.8, 0.8], icon: '🍗', food: true },
  palmito: { file: 'co_palmito', grip: [0.5, 0.6], icon: '🌴', food: true },
  sopa: { file: 'co_sopa', grip: [0.5, 0.8], icon: '🍲', food: true },
  ovofrito: { file: 'co_ovofrito', grip: [0.5, 0.6], icon: '🍳', food: true },
  tapioca: { file: 'co_tapioca', grip: [0.5, 0.7], icon: '🫓', food: true },
  brigadeiro: { file: 'co_brigadeiro', grip: [0.5, 0.7], icon: '🍫', food: true },
  torrada: { file: 'co_torrada', grip: [0.5, 0.7], icon: '🍞', food: true },
  suco: { file: 'co_suco', grip: [0.5, 0.7], icon: '🧃', food: true, drink: true },
  prato: { file: 'co_prato', grip: [0.2, 0.6], icon: '🍽️' },
  panela: { file: 'co_panela', grip: [0.1, 0.5], icon: '🍲' },
  frigideira: { file: 'co_frigideira', grip: [0.88, 0.45], icon: '🍳' },
  liquidificador: { file: 'co_liquidificador', grip: [0.85, 0.35], icon: '🥤' },
  torradeira: { file: 'co_torradeira', grip: [0.5, 0.7], icon: '🍞' },
  ketchup: { file: 'co_ketchup', grip: [0.5, 0.7], icon: '🍅' },
  mostarda: { file: 'co_mostarda', grip: [0.5, 0.7], icon: '🌭' },
};
// o que vai no liquidificador e a cor que dá
const BATE = {
  morango: 0xff7f9c, banana: 0xffe58a, maca: 0xf7c9a0, leite: 0xffffff, chocolate: 0x9a6240, cenoura: 0xffa84d, tomate: 0xf0665a,
};
const NOMES = { maca: 'maçã', paodequeijo: 'pão de queijo', picole: 'picolé', caldo: 'caldo de cana', ovofrito: 'ovo frito' };
export const nome = (t) => NOMES[t] || t;
const lista = (l, e = 'com') => [...new Set(l)].map(nome).join(` ${e} `);
const media = (cores) => [16, 8, 0].reduce((a, s) => a | (Math.round(cores.reduce((x, c) => x + ((c >> s) & 255), 0) / cores.length) << s), 0);

export function prepararCozinha(ctx, K) {
  const { sprite, burst, sfx, clamp } = ctx;
  Object.assign(ctx.itemDefs, DEFS);
  const { pos, flutua, pick } = K;
  const cuida = (it) => ctx.items.includes(it);
  const avisa = (it, texto, cor = 0x2b2340) => { const p = pos(it); flutua(texto, p.x, p.y - it.sprite.height - 40, { size: 44, cor, life: 1.6 }); };

  // ------------------------------------------------------------- enfeites
  // Figurinhas presas num objeto (comida no prato, recheio do pastel…). fx e fy são
  // frações do objeto; w é a largura na cena.
  const comEnfeite = new Set();
  function enfeita(it, file, { fx = 0.5, fy = 0.5, w, cor } = {}) {
    const s = sprite(file, 0.5, 1);
    const k = (w || s.width) / s.texture.orig.width / Math.abs(it.sprite.scale.x);
    s.scale.set(k);
    s.eventMode = 'none';
    if (cor != null) s.tint = cor;
    const e = { s, fx, fy };
    (it.enfeites ??= []).push(e);
    it.sprite.addChild(s);
    comEnfeite.add(it);
    ajeita(it);
    return e;
  }
  // o objeto muda de âncora quando vai para a mão: as figurinhas acompanham
  function ajeita(it) {
    const { anchor, texture } = it.sprite;
    for (const e of it.enfeites) e.s.position.set((e.fx - anchor.x) * texture.orig.width, (e.fy - anchor.y) * texture.orig.height);
  }
  function desenfeita(it) {
    for (const e of it.enfeites || []) e.s.destroy();
    it.enfeites = [];
    comEnfeite.delete(it);
  }

  // o que ficou pronto vai para o mesmo tampo; se não couber, para quem está perto ou para o chão
  function entrega(tipo, it, { cor, sabor } = {}) {
    const p = pos(it);
    const t = !it.holder && ctx.surfaces.find((s) => s.z === it.z && Math.abs(s.y - it.landY) < 3 && p.x >= s.x1 - 5 && p.x <= s.x2 + 5);
    // um lugar vazio ali do lado, para não cobrir outro objeto
    const vaga = t && [85, -85, 150, -150].map((d) => p.x + d).find((x) => x > t.x1 && x < t.x2
      && !ctx.items.some((o) => o !== it && !o.holder && o.z === t.z && Math.abs(o.sprite.x - x) < 62));
    let novo;
    if (vaga) {
      K.limita(tipo);
      novo = ctx.spawnItem(tipo, vaga, p.y - 70, t.y, t.z);
      novo.vy = -350;
      if (cor != null) { novo.cor = cor; novo.sprite.tint = cor; }
    } else {
      const quem = ctx.chars.filter((c) => !c.item && !c.swim && !c.seat?.lie && c.pose !== 'held' && c.pose !== 'fall' && Math.abs(c.root.x - p.x) < 320)
        .sort((a, b) => Math.abs(a.root.x - p.x) - Math.abs(b.root.x - p.x))[0];
      novo = K.pula(tipo, p.x, p.y - 80, cor);
      if (quem) ctx.giveItem(quem, novo);
    }
    if (sabor) novo.sabor = sabor;
    burst(p.x, p.y - 80, { n: 12, colors: [0xffffff, 0xffd166], spread: [24, 16], vy: [-200, -80], gravity: 300, life: [0.4, 0.8] });
    return novo;
  }

  // ------------------------------------------------- coisas que demoram um pouquinho
  const fazendo = [];
  function comeca(it, dur, tique, fim) { fazendo.push({ it, t: dur, tique, fim }); }
  const ocupado = (it) => fazendo.some((f) => f.it === it);
  const fumaca = (x, y, cor = 0xffffff) => burst(x, y, { n: 1, colors: [cor], size: [9, 9], spread: [22, 4], vx: [-15, 15], vy: [-130, -70], life: [0.5, 0.9], gravity: -20 });

  // --------------------------------------------------------------- fogão
  ctx.fogoes = [];           // tampos de fogão (também são ctx.surfaces)
  const noFogao = (it) => !it.holder && ctx.fogoes.some((f) => Math.abs(it.landY - f.y) < 3 && it.sprite.x > f.x1 - 5 && it.sprite.x < f.x2 + 5);
  function cozinha(it) {
    if (ocupado(it)) return true;
    const oQue = it.dentro || [];
    if (!oQue.length) { avisa(it, it.type === 'panela' ? '🥕 🌽 🍫 ?' : '🥚 🧀 ?'); sfx.drop(); return true; }
    if (!noFogao(it)) { avisa(it, 'Põe no fogão! 🔥', 0xe63946); speak('Põe no fogão!'); return true; }
    sfx.frita();
    comeca(it, 1.8, (p, dt) => { if (Math.random() < dt * 16) fumaca(p.x, p.y - 60); it.sprite.rotation = Math.sin(performance.now() / 40) * 0.03; }, () => {
      it.sprite.rotation = 0;
      it.dentro = [];
      desenfeita(it);
      const [tipo, fala] = it.type === 'frigideira'
        ? (oQue[0] === 'ovo' ? ['ovofrito', 'Ovo frito!'] : ['tapioca', 'Tapioca de queijo!'])
        : oQue.includes('milho') ? ['pipoca', 'Pipoca quentinha!']
          : oQue.includes('chocolate') ? ['brigadeiro', 'Brigadeiro!'] : ['sopa', oQue.every((t) => t === 'leite') ? 'Mingau!' : `Sopa de ${lista(oQue.filter((t) => t !== 'leite'), 'e')}!`];
      const p = pos(it);
      if (tipo === 'pipoca') burst(p.x, p.y - 60, { n: 26, colors: [0xffffff, 0xfff3c4], size: [9, 8], spread: [20, 6], vx: [-220, 220], vy: [-620, -300], gravity: 1200, life: [0.8, 1.3] });
      sfx.magic();
      entrega(tipo, it);
      avisa(it, fala, 0x3fae6a);
      speak(fala);
    });
    return true;
  }
  ctx.itemTaps.panela = ctx.itemTaps.frigideira = cozinha;
  ctx.itemActions.panela = ctx.itemActions.frigideira = (c, it) => cozinha(it);
  /** Tocar no fogão cozinha o que estiver em cima dele. Devolve true se havia o que cozinhar. */
  function acende(f) {
    const l = ctx.items.filter((i) => (i.type === 'panela' || i.type === 'frigideira') && i.dentro?.length && noFogao(i) && Math.abs(i.landY - f.y) < 3 && i.sprite.x > f.x1 - 5 && i.sprite.x < f.x2 + 5);
    l.forEach(cozinha);
    return l.length > 0;
  }

  // ------------------------------------------------- liquidificador e torradeira
  function liquidifica(it) {
    if (ocupado(it)) return true;
    const oQue = it.dentro || [];
    if (!oQue.length) { avisa(it, '🍓 🍌 🥛 ?'); sfx.drop(); return true; }
    const cor = media(oQue.map((t) => BATE[t]));
    desenfeita(it);
    enfeita(it, 'co_vitamina', { fx: 0.49, fy: 0.63, w: 50, cor });
    sfx.jet(1.4);
    comeca(it, 1.5, (p, dt) => { it.sprite.rotation = Math.sin(performance.now() / 18) * 0.035; if (Math.random() < dt * 14) burst(p.x, p.y - 100, { n: 1, colors: [cor], size: [5, 5], spread: [14, 14], vy: [-60, 20], life: [0.3, 0.5] }); }, () => {
      it.sprite.rotation = 0;
      it.dentro = [];
      desenfeita(it);
      const frutas = oQue.filter((t) => t !== 'leite');
      const fala = !frutas.length ? 'Leite geladinho!' : `${oQue.includes('leite') ? 'Vitamina' : 'Suco'} de ${lista(frutas, 'e')}!`;
      sfx.magic();
      entrega('suco', it, { cor });
      avisa(it, fala, 0xe0508a);
      speak(fala);
    });
    return true;
  }
  ctx.itemTaps.liquidificador = liquidifica;
  ctx.itemActions.liquidificador = (c, it) => liquidifica(it);
  function torra(it) {
    if (ocupado(it)) return true;
    sfx.click();
    comeca(it, 1.3, (p, dt) => { if (Math.random() < dt * 8) fumaca(p.x, p.y - 80, 0xe8d8c8); }, () => { sfx.bell(1200); entrega('torrada', it); });
    return true;
  }
  ctx.itemTaps.torradeira = torra;
  ctx.itemActions.torradeira = (c, it) => torra(it);

  // --------------------------------------------------------------- pratos
  const sujo = (it) => { it.sujo = true; enfeita(it, 'co_sujeira', { fy: 0.68, w: 54 }); };
  function serve(prato, it) {
    prato.comida = { tipo: it.type, sabor: it.sabor, n: 0 };
    prato.mordeT = 1.2;
    enfeita(prato, it.def.file, { fy: 0.6, w: Math.min(80, it.sprite.width), cor: it.cor });
    ctx.removeItem(it);
    sfx.grab();
  }
  function morde(c, it) {
    it.mordeT = 1.4;
    it.comida.n++;
    c.bite = 0.6;
    (ctx.itemDefs[it.comida.tipo].drink ? sfx.gole : sfx.nham)();
    const p = pos(it);
    burst(p.x, p.y - 40, { n: 7, colors: [0xf4c46a, 0xfff3c4], size: [5, 4], vx: [-90, 90], vy: [-140, -20], gravity: 900, life: [0.4, 0.7], spread: [14, 6] });
    if (it.comida.n < 3) { for (const e of it.enfeites) e.s.scale.set(e.s.scale.x * 0.78); return; }
    const { tipo, sabor } = it.comida;
    it.comida = null;
    desenfeita(it);
    sujo(it);
    ctx.say(c, `Hum! Que delícia de ${sabor ? `pastel de ${sabor}` : nome(tipo)}!`);
    c.cheer();
  }
  ctx.itemActions.prato = (c, it) => {
    if (it.comida) morde(c, it);
    else ctx.say(c, it.sujo ? 'Vou lavar o prato!' : 'Cadê a comida?');
  };

  // ----------------------------------------------------------------- pia
  // Cada pia: { x, y, z, agua, fio }, com (x, y) no pé do móvel co_pia. A bica fica em x + 32.
  const pias = [];
  const TAMPO_PIA = 168;
  function pia(parent, em) {
    const fio = new Graphics().roundRect(-6, 0, 12, 42, 6).fill(0x8fd3ff).roundRect(-2, 0, 4, 42, 2).fill(0xffffff);
    fio.visible = false;
    fio.eventMode = 'none';
    parent.addChild(fio);
    const p = { em, fio, agua: 0 };
    pias.push(p);
    return p;
  }
  function abre(p) {
    p.agua = p.agua > 0 ? 0 : 3;
    sfx.agua();
  }
  function lava(it, p) {
    const { x, y, z } = p.em();
    p.agua = 1.6;
    sfx.agua();
    sfx.bolhas();
    burst(x + 42, y - TAMPO_PIA - 20, { n: 18, colors: [0xffffff, 0xd8f1ff, 0xbfeaff], size: [9, 9], spread: [40, 14], vx: [-40, 40], vy: [-150, -40], gravity: -20, life: [0.8, 1.5] });
    if (['prato', 'panela', 'frigideira', 'liquidificador'].includes(it.type)) {
      const estava = it.sujo;
      it.sujo = false;
      it.comida = null;
      it.dentro = [];
      desenfeita(it);
      flutua(estava ? 'Limpinho! ✨' : '✨', x, y - 330, { size: 52, cor: 0x2f8fd6, life: 1.6 });
      if (estava) speak('Limpinho!');
    } else flutua('✨', x, y - 330);
    ctx.dropItemAt(it, x - 55, y - TAMPO_PIA - 40, y - TAMPO_PIA, z);
  }

  // ------------------------------------------------------ soltar em cima
  const RECEBE = {
    prato: { aceita: (o, it) => it.def.food && !o.comida && !o.sujo, poe: serve },
    panela: { aceita: (o, it) => ['cenoura', 'tomate', 'milho', 'chocolate', 'leite', 'queijo', 'carne', 'frango', 'palmito'].includes(it.type) && (o.dentro?.length || 0) < 3, poe: (o, it) => guarda(o, it, 0.3 + (o.dentro?.length || 0) * 0.2, 0.42, 34) },
    frigideira: { aceita: (o, it) => ['ovo', 'queijo'].includes(it.type) && !o.dentro?.length, poe: (o, it) => guarda(o, it, 0.35, 0.5, 40) },
    liquidificador: { aceita: (o, it) => it.type in BATE && (o.dentro?.length || 0) < 3, poe: (o, it) => guarda(o, it, [0.42, 0.56, 0.49][o.dentro?.length || 0], [0.62, 0.52, 0.38][o.dentro?.length || 0], 28) },
  };
  function guarda(o, it, fx, fy, w) {
    (o.dentro ??= []).push(it.type);
    enfeita(o, it.def.file, { fx, fy, w });
    ctx.removeItem(it);
    sfx.grab();
  }
  const encosta = (o, wp) => {
    if (o.holder) { const p = pos(o); return Math.hypot(p.x - wp.x, p.y - wp.y) < 75; }
    const s = o.sprite;
    return !o.falling && Math.abs(s.x - wp.x) < Math.max(52, s.width * 0.55) && wp.y > s.y - s.height - 45 && wp.y < s.y + 40;
  };
  const MOLHO = { ketchup: 0xe63946, mostarda: 0xfcbd1e };
  ctx.onItemDrop.push((it, wp) => {
    const p = pias.find((o) => { const { x, y } = o.em(); return Math.abs(wp.x - x - 42) < 72 && wp.y > y - TAMPO_PIA - 130 && wp.y < y - TAMPO_PIA + 45; });
    if (p) { lava(it, p); return true; }
    const perto = ctx.items.filter((o) => o !== it && encosta(o, wp)).sort((a, b) => Math.abs(pos(a).x - wp.x) - Math.abs(pos(b).x - wp.x));
    if (MOLHO[it.type]) {
      const o = perto.find((i) => i.comida || (i.def.food && !i.def.drink));
      if (!o) return false;
      enfeita(o, 'co_molho', { fx: 0.5, fy: o.comida ? 0.25 : 0.55, w: Math.min(56, o.sprite.width * 0.7), cor: MOLHO[it.type] });
      const { x, y } = pos(o);
      esguicha(x, y - 40, it.type);
      ctx.dropItemAt(it, wp.x + (o.holder ? 0 : 70), wp.y, o.holder ? clamp(o.holder.root.y, ctx.WALK.top, ctx.WALK.bottom) : o.landY, o.holder ? null : o.z);
      return true;
    }
    const o = perto.find((i) => RECEBE[i.type] && !ocupado(i) && RECEBE[i.type].aceita(i, it));
    if (!o) return false;
    RECEBE[o.type].poe(o, it);
    return true;
  });
  function esguicha(x, y, tipo) {
    sfx.pop();
    burst(x, y, { n: 10, colors: [MOLHO[tipo]], size: [7, 6], spread: [10, 6], vx: [-90, 90], vy: [-260, -120], gravity: 900, life: [0.5, 0.8] });
  }
  for (const t of ['ketchup', 'mostarda']) {
    ctx.itemActions[t] = (c, it) => { const p = pos(it); esguicha(p.x, p.y - 60, t); };
    ctx.itemTaps[t] = (it) => { esguicha(it.sprite.x, it.sprite.y - 100, t); };
  }
  ctx.itemActions.ovo = (c, it) => {
    const p = pos(it);
    ctx.removeItem(it);
    sfx.ossos();
    burst(p.x, p.y, { n: 14, colors: [0xffffff, 0xffc12e, 0xfff3e0], size: [8, 7], spread: [10, 8], vx: [-140, 140], vy: [-240, -80], gravity: 900, life: [0.6, 0.9] });
    ctx.say(c, pick(['Ops, quebrou!', 'Eita, o ovo!']));
  };

  ctx.updaters.push((dt, time) => {
    for (const it of comEnfeite) if (cuida(it)) ajeita(it); else comEnfeite.delete(it);
    for (let i = fazendo.length - 1; i >= 0; i--) {
      const f = fazendo[i];
      if (!cuida(f.it)) { fazendo.splice(i, 1); continue; }
      f.t -= dt;
      f.tique(pos(f.it), dt);
      if (f.t <= 0) { fazendo.splice(i, 1); f.fim(); }
    }
    for (const c of ctx.chars) {
      const it = c.item;
      if (!it || c.pose === 'held' || c.pose === 'fall') continue;
      // come do prato sozinho, uma mordida de cada vez
      if (it.comida) { it.mordeT -= dt; if (it.mordeT <= 0) morde(c, it); }
      // pastel com recheio: na primeira mordida conta de que é
      if (it.sabor && it.bites && !it.disse) { it.disse = true; ctx.say(c, `Hum! Pastel de ${it.sabor}!`); }
    }
    for (const p of pias) {
      p.agua = Math.max(0, p.agua - dt);
      if (p.fio.destroyed) { pias.splice(pias.indexOf(p), 1); break; }
      p.fio.visible = p.agua > 0;
      p.fio.scale.x = 1 + Math.sin(time * 30) * 0.12;
    }
  });

  return { enfeita, desenfeita, entrega, pia, abre, acende, nome, lista, fumaca, TAMPO_PIA };
}

/** Pia fixa na cena (na pastelaria). No apartamento a pia é um móvel que muda de lugar. */
export function piaFixa(ctx, C, K, x, y, z) {
  ctx.place('co_pia', x, y, z);
  const grupo = new Container();
  grupo.position.set(x + 32, y - 206);
  grupo.zIndex = z + 1;
  ctx.actors.addChild(grupo);
  const t = K.tampo(x - 112, x - 10, y - C.TAMPO_PIA, z + 2);
  const p = C.pia(grupo, () => ({ x, y, z: t.z }));
  K.toque(x - 115, y - 235, 230, 235, z + 1, () => C.abre(p));
  return p;
}
