// Cena: horta da Arvense. Três canteiros com quatro covinhas cada: a criança planta a
// semente, rega três vezes e colhe (a verdura vira um objeto que dá para comer, guardar
// na cesta ou pôr na banca). O que sobra vai para a composteira e vira adubo.
// O que está plantado fica guardado no aparelho para a próxima visita.
import { Text } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { ARVENSE_HORTA_DOOR } from './arvense.js';
import { prepararObjetos } from './arvense-objetos.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2840 };
const KEY = 'mundo-candango-horta';
const TRAS = 790;
const VERDURAS = {
  cenoura: { nome: 'Cenoura', grip: [0.5, 0.3], icon: '🥕' },
  alface: { nome: 'Alface', grip: [0.5, 0.6], icon: '🥬' },
  tomate: { nome: 'Tomate', grip: [0.5, 0.6], icon: '🍅' },
  morango: { nome: 'Morango', grip: [0.5, 0.4], icon: '🍓' },
  milho: { nome: 'Milho', grip: [0.5, 0.7], icon: '🌽' },
};
const TIPOS = Object.keys(VERDURAS);
const PRONTA = 3;                              // fases: 0 semente, 1 broto, 2 plantinha, 3 dá para colher

export default {
  id: 'arvense-horta',
  title: 'Horta da Escola',
  emoji: '🥕',
  hidden: true,
  art: ['ho', 'hp', 'eo'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 2900,
  walk: WALK,
  camX: 0,
  items: ['regador', 'cesta', 'lupa', 'flor', 'balao', 'camera'],
  tip: 'Leve a semente até a terra · passe o regador por cima · quando crescer, puxe para colher · restos de comida na composteira viram adubo',

  async build(ctx) {
    const { sprite, place, far, backdrop, actors, burst, sfx, rand, clamp } = ctx;
    const farArt = sprite('far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    // o gramado tem 2600: um segundo pedaço espelhado completa a largura
    const g1 = sprite('ground'), g2 = sprite('ground', 1, 0);
    g1.y = g2.y = 670;
    g2.x = 2600;
    g2.scale.x *= -1;
    backdrop.addChild(g1, g2);

    const K = prepararObjetos(ctx);
    for (const [k, v] of Object.entries(VERDURAS)) {
      ctx.itemDefs[k] = { file: `ho_${k}`, grip: v.grip, icon: v.icon, food: true };
      ctx.itemDefs[`semente_${k}`] = { file: `ho_semente_${k}`, grip: [0.5, 0.7], icon: '🌱' };
    }

    place('pequizeiro', 2010, 812, 720);
    for (let i = 0; i < 6; i++) place('ho_cerca', 260 + i * 520, 812, 740);
    place('hp_portao', 160, 830, 760);
    ctx.addDoor({ x: 160, y: 830, w: 210, h: 290, to: 'arvense', arriveX: ARVENSE_HORTA_DOOR, label: 'Sair' });

    // ---------------------------------------------------------- canteiros
    let salvo = [];
    try { salvo = JSON.parse(localStorage.getItem(KEY)) || []; } catch { salvo = []; }
    const salva = () => { try { localStorage.setItem(KEY, JSON.stringify(covas.map((c) => (c.tipo ? [c.tipo, c.fase] : 0)))); } catch { /* sem armazenamento */ } };
    const covas = [];
    const BASE = 950;
    [740, 1290, 1840].forEach((bx) => {
      place('ho_canteiro', bx, BASE, BASE - 6);
      for (let i = 0; i < 4; i++) {
        const c = { x: bx - 250 + 85 + i * 110, y: BASE - 130 + 46, tipo: null, fase: 0, spr: null, cresce: 1, espera: 0, treme: 0 };
        covas.push(c);
        const hit = K.toque(c.x - 54, c.y - 120, 108, 150, BASE - 3);
        ctx.addSource(hit, (wp) => (c.fase === PRONTA ? colhe(c, wp) : null), () => {
          if (!c.tipo) planta(c, ultima); else if (c.fase < PRONTA) rega(c, true); else { const it = colhe(c, { x: c.x, y: c.y - 70 }); ctx.dropItemAt(it, c.x + rand(-30, 30), c.y - 110, 978); it.vy = -420; it.falling = true; }
        });
      }
    });
    // a primeira visita já começa com plantinhas de vários tamanhos
    const inicio = salvo.length ? salvo : [['cenoura', 3], ['cenoura', 2], ['cenoura', 1], 0, ['tomate', 3], 0, ['alface', 2], 0, 0, ['morango', 3], 0, ['milho', 2]];
    let ultima = 'cenoura';
    covas.forEach((c, i) => { const s = inicio[i]; if (s && VERDURAS[s[0]]) { c.tipo = s[0]; c.fase = clamp(s[1] | 0, 0, PRONTA); veste(c); } });

    function veste(c) {
      c.spr?.destroy();
      c.spr = null;
      if (!c.tipo) return;
      const n = ['ho_broto1', 'ho_broto1', 'ho_broto2', `ho_pe_${c.tipo}`][c.fase];
      c.spr = place(n, c.x, c.y, BASE - 5);
      c.esc = { x: c.spr.scale.x * (c.fase ? 1 : 0.4), y: c.spr.scale.y * (c.fase ? 1 : 0.4) };
      c.spr.scale.set(0.01);
      c.cresce = 0;
    }
    const terra = (c) => burst(c.x, c.y - 8, { n: 12, colors: [0x6b4326, 0x8a5a36, 0x4a2c17], size: [6, 5], spread: [24, 4], vx: [-110, 110], vy: [-260, -100], gravity: 1100, life: [0.4, 0.7], z: 2000 });
    function planta(c, tipo) {
      if (c.tipo) return false;
      c.tipo = tipo;
      c.fase = 0;
      c.espera = 0.5;
      ultima = tipo;
      veste(c);
      terra(c);
      sfx.pop();
      K.flutua(VERDURAS[tipo].icon, c.x, c.y - 90, { size: 60, life: 1.1 });
      salva();
      return true;
    }
    function sobe(c) {
      c.fase++;
      veste(c);
      if (c.fase === PRONTA) {
        sfx.magic();
        K.flutua(`${VERDURAS[c.tipo].nome}!`, c.x, c.y - 200, { size: 46, cor: 0x3fae6a, life: 1.6 });
        burst(c.x, c.y - 90, { n: 12, colors: [0xffe066, 0xffffff], spread: [44, 50], vy: [-120, -30], life: [0.7, 1.1], z: 2000 });
      }
      salva();
    }
    function rega(c, nuvem) {
      if (c.espera > 0) return;
      c.espera = 0.9;
      c.treme = 1;
      if (nuvem) K.flutua('🌧️', c.x, c.y - 200, { size: 76, life: 1 });
      burst(c.x, c.y - (nuvem ? 170 : 120), { n: 12, colors: [0x8fd3ff, 0x2f8fd6], size: [4, 8], spread: [30, 10], vx: [-8, 8], vy: [150, 260], gravity: 500, life: [0.35, 0.5], z: 2000 });
      sfx.agua();
      if (c.tipo && c.fase < PRONTA) sobe(c);
    }
    let colhidas = 0;
    function colhe(c, wp) {
      const tipo = c.tipo;
      c.tipo = null;
      c.fase = 0;
      veste(c);
      terra(c);
      sfx.grab();
      salva();
      colhidas++;
      for (const o of ctx.chars) if (Math.abs(o.root.x - c.x) < 420 && !o.seat) o.cheer();
      if (colhidas % 5 === 0) { sfx.bell(784); K.flutua(`${colhidas} colhidas! 🎉`, c.x, c.y - 260, { size: 54, cor: 0xf28c28, life: 2.2 }); }
      K.limita(tipo, 8);
      return ctx.spawnItem(tipo, wp.x, wp.y);
    }
    const covaEm = (wp, ok) => covas.filter((c) => ok(c) && Math.abs(c.x - wp.x) < 62 && wp.y > c.y - 190 && wp.y < c.y + 90)
      .sort((a, b) => Math.abs(a.x - wp.x) - Math.abs(b.x - wp.x))[0];

    ctx.updaters.push((dt, time) => {
      const it = ctx.dragItem;
      for (const c of covas) {
        c.espera = Math.max(0, c.espera - dt);
        // o bico do regador fica à esquerda do desenho
        if (it?.type === 'regador' && Math.abs(it.sprite.x - 46 - c.x) < 52 && it.sprite.y > c.y - 330 && it.sprite.y < c.y + 40) rega(c);
        if (!c.spr) continue;
        if (c.cresce < 1) c.cresce = Math.min(1, c.cresce + dt * 2.2);
        const e = c.cresce, pulo = e < 1 ? 1 + Math.sin(e * Math.PI) * 0.18 : 1;
        c.spr.scale.set(c.esc.x * e * pulo, c.esc.y * e * pulo);
        c.treme *= Math.exp(-dt * 3);
        c.spr.rotation = Math.sin(time * 1.6 + c.x) * 0.025 + Math.sin(time * 24) * 0.06 * c.treme;
      }
    });

    // -------------------------------------------------- banca das sementes
    const N = { x: 2340, y: 868 };
    place('ho_banca', N.x, N.y, TRAS);
    const topo = N.y - 146;
    const banca = K.tampo(N.x - 275, N.x + 275, topo + 3, TRAS + 5);
    TIPOS.forEach((k, i) => {
      const x = N.x - 225 + i * 86;
      const s = place(`ho_semente_${k}`, x, topo + 3, TRAS + 2);
      let p = 0;
      const hit = K.toque(x - 43, topo - 110, 86, 116, TRAS + 3);
      const nova = (x0, y0, chao) => { K.limita(`semente_${k}`, 3); ultima = k; return ctx.spawnItem(`semente_${k}`, x0, y0, chao); };
      ctx.addSource(hit, (wp) => nova(wp.x, wp.y, wp.y), () => { p = 1; sfx.pop(); const it = nova(x, topo - 40, rand(900, 960)); it.vy = -400; K.flutua(VERDURAS[k].icon, x, topo - 140); });
      ctx.updaters.push((dt, time) => { if (p > 0) { p = Math.max(0, p - dt * 2); s.rotation = Math.sin(time * 26) * 0.12 * p; } });
    });
    K.poe('cesta', N.x + 215, banca);

    // semente solta numa cova: planta; se a cova está cheia, ela fica ali do lado
    ctx.onItemDrop.push((it, wp) => {
      if (!it.type.startsWith('semente_')) return false;
      const c = covaEm(wp, (o) => !o.tipo);
      if (!c) return false;
      planta(c, it.type.slice(8));
      // o saquinho continua cheio: cai na frente do canteiro para plantar mais
      ctx.dropItemAt(it, clamp(c.x + 60, WALK.left, WALK.right), c.y - 40, 982);
      return true;
    });
    for (const k of TIPOS) {
      ctx.itemActions[`semente_${k}`] = (c) => {
        const cova = covas.filter((o) => !o.tipo && Math.abs(o.x - c.root.x) < 420).sort((a, b) => Math.abs(a.x - c.root.x) - Math.abs(b.x - c.root.x))[0];
        if (cova) planta(cova, k); else ctx.say(c, `Semente de ${VERDURAS[k].nome.toLowerCase()}!`);
      };
      // tocar num saquinho solto planta na cova mais perto dele
      ctx.itemTaps[`semente_${k}`] = (it) => {
        const cova = covas.filter((o) => !o.tipo && Math.abs(o.x - it.sprite.x) < 300).sort((a, b) => Math.abs(a.x - it.sprite.x) - Math.abs(b.x - it.sprite.x))[0];
        if (cova) planta(cova, k);
      };
    }
    // quem está com o regador molha as plantas em volta, uma por vez
    ctx.itemActions.regador = (c, it) => {
      const l = covas.filter((o) => o.tipo && o.fase < PRONTA && Math.abs(o.x - c.root.x) < 330).sort((a, b) => Math.abs(a.x - c.root.x) - Math.abs(b.x - c.root.x));
      if (l.length) { l.slice(0, 4).forEach((o, i) => setTimeout(() => { if (o.tipo && o.fase < PRONTA) rega(o); }, i * 260)); return; }
      const p = K.pos(it);
      burst(p.x - 40, p.y, { n: 12, colors: [0x8fd3ff, 0x2f8fd6], size: [4, 7], spread: [16, 6], vy: [40, 160], gravity: 700, life: [0.4, 0.7] });
      sfx.agua();
    };

    // -------------------------------------------------------- composteira
    // Comida solta aqui vira adubo: a minhoca aparece e tudo cresce um pouquinho.
    const Q = { x: 2720, y: 880 };
    const comp = place('ho_composteira', Q.x, Q.y, TRAS);
    const min = place('ho_minhoca', Q.x + 14, Q.y - 140, TRAS - 1);
    let m = 0, treme = 0;
    ctx.onTap(comp, () => { m = 1.6; treme = 0.6; sfx.pop(); });
    ctx.dropZones.push({
      x1: Q.x - 95, x2: Q.x + 95, y1: Q.y - 260, y2: Q.y + 20,
      onDrop: (it) => {
        if (!it.def.food && it.type !== 'flor') {
          ctx.dropItemAt(it, Q.x - 140, Q.y - 120, 950);
          sfx.drop();
          K.flutua('❌', Q.x, Q.y - 230);
          return;
        }
        ctx.removeItem(it);
        m = 2.6; treme = 1;
        sfx.nham();
        K.flutua('Adubo! 💚', Q.x, Q.y - 250, { size: 56, cor: 0x3fae6a, life: 2 });
        covas.filter((c) => c.tipo && c.fase < PRONTA).forEach((c, i) => setTimeout(() => {
          if (!c.tipo || c.fase >= PRONTA) return;
          burst(c.x, c.y - 60, { n: 8, colors: [0xa6e3a1, 0xffe066], spread: [30, 30], vy: [-120, -30], life: [0.6, 1], z: 2000 });
          sobe(c);
        }, 500 + i * 160));
      },
    });
    ctx.updaters.push((dt, time) => {
      m = Math.max(0, m - dt);
      treme *= Math.exp(-dt * 3);
      comp.rotation = Math.sin(time * 28) * 0.03 * treme;
      const alvo = m > 0 ? Q.y - 156 : Q.y - 70;
      min.y += (alvo - min.y) * Math.min(1, dt * 8);
      min.rotation = Math.sin(time * 6) * 0.14;
    });

    // --------------------------------------------------------- espantalho
    const esp = place('ho_espantalho', 1015, 835, TRAS);
    let gira = 0;
    const ex = esp.scale.x;
    ctx.onTap(esp, () => {
      gira = 1.6;
      sfx.whoosh();
      sfx.queroquero();
      K.flutua('Xô, passarinho!', 1015, 440, { size: 48, cor: 0xe63946, life: 1.8 });
      for (const p of passaros) p.medo = 5;
    });
    // passarinhos na cerca: fogem do espantalho (ou de um toque) e voltam depois
    const passaros = [[620, 0], [1160, 1], [1560, 2]].map(([x, i]) => {
      const t = new Text({ text: '🐦', style: { fontSize: 58 } });
      t.anchor.set(0.5, 1);
      t.position.set(x, 704);
      t.zIndex = 741;
      actors.addChild(t);
      const p = { t, x, i, medo: 0 };
      ctx.onTap(t, () => { p.medo = 5; sfx.queroquero(); });
      return p;
    });
    ctx.updaters.push((dt, time) => {
      gira = Math.max(0, gira - dt);
      esp.scale.x = ex * (gira ? Math.cos(gira * 12) : 1);
      esp.rotation = Math.sin(time * 1.3) * 0.03;
      for (const p of passaros) {
        p.medo = Math.max(0, p.medo - dt);
        const y = p.medo > 0 ? 120 : 704 - Math.max(0, Math.sin(time * 3 + p.i * 2) - 0.8) * 60;
        const x = p.medo > 0 ? p.x + 420 : p.x;
        const k = Math.min(1, dt * (p.medo > 0 ? 2.4 : 3));
        p.t.x += (x - p.t.x) * k;
        p.t.y += (y - p.t.y) * k;
        p.t.rotation = p.medo > 0 || p.t.y < 640 ? Math.sin(time * 20) * 0.25 : 0;
      }
    });

    // regadores e cesta espalhados, prontos para usar
    ctx.spawnItem('regador', 430, 950);
    ctx.spawnItem('semente_tomate', 1030, 980);
    ctx.spawnItem('regador', 1580, 982);
    for (const [x, y] of [[330, 1000], [2120, 1000], [2560, 1000]]) place('capim', x, y, 1000);

    ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 520, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1020, 930);
    ctx.horta = { covas, planta, rega }; // para testes
  },
};
