// A cozinha da Pastelaria (x > 2200): montar o pastel (massa + recheios), fritar e entregar
// para quem pediu. Também cuida dos pedidos dos fregueses e da máquina de suco do salão.
import { Container, Graphics } from 'pixi.js';
import { speak } from '../profissoes.js';
import { prepararObjetos } from './arvense-objetos.js';
import { prepararCozinha, piaFixa } from './cozinha.js';

export const COZINHA_X = 2200;
const TRAS = 780;                 // móveis encostados na parede: todos passam na frente
const RECHEIOS = ['queijo', 'carne', 'frango', 'palmito', 'tomate', 'chocolate'];
const SABORES = ['queijo', 'carne', 'frango', 'palmito', 'chocolate', 'pizza'];
const SUCOS = [['caju', 0xffb066], ['uva', 0xb98ae0], ['manga', 0xffd45e]];

// queijo com tomate é pastel de pizza, como no cardápio
const ingredientes = (sabor) => (sabor === 'pizza' ? ['queijo', 'tomate'] : [sabor]);
function nomeSabor(l) {
  const u = [...new Set(l)];
  if (u.length === 2 && u.includes('queijo') && u.includes('tomate')) return 'pizza';
  return u.join(' com ');
}
const servePara = (it, sabor) => ingredientes(sabor).every((i) => it.recheio?.includes(i));

export function cozinhaDaPastelaria(ctx, { fritadeiraDaFrente, balcao, mesinha }) {
  const { sprite, place, backdrop, actors, burst, sfx, rand, clamp } = ctx;
  const K = prepararObjetos(ctx);
  const C = prepararCozinha(ctx, K);
  ctx.itemDefs.rolo = { file: 'co_rolo', grip: [0.1, 0.5], icon: '🥖' };
  ctx.itemDefs.pastelcru = { file: 'co_pastelcru', grip: [0.5, 0.6], icon: '🥟' };
  const fundo = sprite('pa_fundo2');
  fundo.x = COZINHA_X;
  backdrop.addChild(fundo);

  // ------------------------------------------------------ bancada e massa
  const B = { x: 2650, y: 850 };
  place('pa_bancada', B.x, B.y, TRAS);
  const tampo = K.tampo(B.x - 370, B.x + 370, B.y - 184, TRAS + 6);
  const T = { x: B.x, y: tampo.y };                       // a tábua fica no meio
  place('pa_tabua', T.x, T.y + 10, TRAS + 1);
  const massa = place('pa_massa', T.x, T.y - 2, TRAS + 2);
  const cheia = { x: massa.scale.x, y: massa.scale.y };
  massa.visible = false;
  let aberta = 0;                                         // 0 = sem massa; vai até 1 abrindo
  let recheio = [];
  let figuras = [];
  const farinha = (x, y) => burst(x, y, { n: 14, colors: [0xffffff, 0xfff6e0], size: [7, 6], spread: [70, 6], vx: [-60, 60], vy: [-120, -30], gravity: 120, life: [0.6, 1.1] });
  function abreMassa() {
    massa.visible = true;
    aberta = 0.2;
    sfx.whoosh();
    farinha(T.x, T.y - 20);
  }
  function poeRecheio(tipo) {
    if (!massa.visible) abreMassa();
    if (recheio.length >= 3) { K.flutua('Cheio!', T.x, T.y - 90, { size: 48 }); sfx.drop(); return false; }
    const f = place(ctx.itemDefs[tipo].file, T.x + [-46, 46, 0][recheio.length], T.y - 14, TRAS + 3);
    f.scale.set(f.scale.x * 0.62, f.scale.y * 0.62);
    figuras.push(f);
    recheio.push(tipo);
    sfx.grab();
    return true;
  }
  function fecha() {
    if (!massa.visible) { abreMassa(); return; }
    if (!recheio.length) { K.flutua('Escolhe o recheio!', T.x, T.y - 100, { size: 44, cor: 0xe63946 }); speak('Escolhe o recheio!'); return; }
    const l = recheio;
    recheio = [];
    figuras.forEach((f) => f.destroy());
    figuras = [];
    massa.visible = false;
    aberta = 0;
    const cru = recheado(ctx.spawnItem('pastelcru', T.x - 190, T.y - 60, tampo.y, tampo.z), l);
    cru.vy = -300;
    farinha(T.x, T.y - 30);
    sfx.pop();
    K.flutua(nomeSabor(l), T.x, T.y - 120, { size: 48, cor: 0xe2641c });
    speak(`Pastel de ${nomeSabor(l)}! Agora, fritar!`);
  }
  // o recheio aparece espiando na beirada do pastel
  function recheado(it, l) {
    it.recheio = l;
    it.sabor = nomeSabor(l);
    l.forEach((t, i) => C.enfeita(it, ctx.itemDefs[t].file, { fx: 0.5 + (i - (l.length - 1) / 2) * 0.26, fy: 0.92, w: 28 }));
    return it;
  }
  // por cima de todos: um adulto parado na frente não atrapalha o toque na massa
  K.toque(T.x - 135, T.y - 60, 270, 80, 99000, fecha);
  ctx.updaters.push((dt) => {
    if (!massa.visible) return;
    aberta = Math.min(1, aberta + dt * 2.4);
    massa.scale.set(cheia.x * aberta, cheia.y * (0.7 + aberta * 0.3));
  });

  // ------------------------------------------- prateleira com os potes
  const PR = { x: B.x, y: 510 };
  place('pa_suporte', PR.x, PR.y + 38, TRAS);
  RECHEIOS.forEach((tipo, i) => {
    const x = PR.x + (i - 2.5) * 120;
    const amostras = [-20, 18].map((dx, k) => {
      const s = place(ctx.itemDefs[tipo].file, x + dx, PR.y - 40 - k * 8, TRAS + 1);
      s.scale.set(s.scale.x * 0.8, s.scale.y * 0.8);
      s.rotation = (k ? 1 : -1) * 0.18;
      return s;
    });
    const base = amostras.map((s) => s.y);
    place('pa_pote', x, PR.y, TRAS + 2);
    let pulo = 0;
    ctx.updaters.push((dt, time) => {
      if (pulo <= 0) return;
      pulo = Math.max(0, pulo - dt * 2);
      amostras.forEach((s, k) => { s.y = base[k] - Math.abs(Math.sin(time * 14 + k)) * 14 * pulo; });
    });
    const hit = K.toque(x - 58, PR.y - 125, 116, 130, TRAS + 4);
    // arrastou: sai um no dedo; tocou: vai direto para a massa
    ctx.addSource(hit, (wp) => { pulo = 1; K.limita(tipo); return ctx.spawnItem(tipo, wp.x, wp.y); }, () => {
      pulo = 1;
      if (poeRecheio(tipo)) { K.flutua(tipo, x, PR.y - 140, { size: 44, cor: 0xe2641c, life: 1 }); speak(tipo); }
    });
  });

  // ------------------------------------------------------------ fritadeiras
  // `pronto(it)` põe o pastel frito no lugar certo
  const F = { x: 3155, y: 840 };
  place('pa_fritadeira', F.x, F.y, TRAS);
  const BD = { x: B.x + 285, y: tampo.y };                // bandeja de entrega
  const fritadeiras = [
    { ...F, x1: B.x + 170, tampo, cru: null, t: 0 },
    { ...fritadeiraDaFrente, x1: balcao.x1 + 60, tampo: balcao, cru: null, t: 0 },
  ];
  function frita(it, f) {
    if (f.cru) return false;
    const l = it.recheio;
    ctx.removeItem(it);
    f.cru = place('co_pastelcru', f.x, f.y - 196, TRAS + 1);
    f.l = l;
    f.t = 1.7;
    sfx.frita();
    return true;
  }
  ctx.updaters.push((dt, time) => {
    for (const f of fritadeiras) {
      if (!f.cru) continue;
      f.t -= dt;
      f.cru.y = f.y - 192 + Math.sin(time * 9) * 5;
      f.cru.rotation = Math.sin(time * 6) * 0.08;
      const k = clamp(1 - f.t / 1.7, 0, 1);               // vai ficando dourado
      f.cru.tint = (0xff << 16) | (Math.round(255 - 45 * k) << 8) | Math.round(255 - 135 * k);
      if (Math.random() < dt * 30) burst(f.x + rand(-70, 70), f.y - 204, { n: 2, colors: [0xffd166, 0xfff6c8], size: [5, 5], vy: [-160, -60], vx: [-40, 40], gravity: 300, life: [0.3, 0.6], spread: [10, 4] });
      if (f.t > 0) continue;
      f.cru.destroy();
      f.cru = null;
      K.limita('pastel');
      const it = recheado(ctx.spawnItem('pastel', f.x1, f.tampo.y - 90, f.tampo.y, f.tampo.z), f.l);
      it.vy = -300;
      sfx.magic();
      K.flutua('Prontinho!', f.x1, f.tampo.y - 130, { size: 46, cor: 0x3fae6a });
    }
  });
  K.toque(F.x - 120, F.y - 300, 240, 300, TRAS + 3, () => {
    if (fritadeiras[0].cru) return;
    const cru = ctx.items.filter((i) => i.type === 'pastelcru' && !i.holder && i.sprite.x > COZINHA_X)[0];
    if (cru) frita(cru, fritadeiras[0]);
    else { K.flutua('Cadê o pastel?', F.x, F.y - 330, { size: 44, cor: 0xe63946 }); speak('Cadê o pastel?'); }
  });

  // ---------------------------------------------------------------- pedidos
  // Um freguês pede um sabor (balãozinho em cima dele e comanda na parede da cozinha).
  const CM = { x: 3155, y: 505 };
  place('pa_comanda', CM.x, CM.y, TRAS);
  const naComanda = new Container();
  naComanda.position.set(CM.x, CM.y - 66);
  naComanda.zIndex = TRAS + 1;
  naComanda.eventMode = 'none';
  actors.addChild(naComanda);
  let pedido = null;            // { c, sabor, balao }
  let espera = 9;               // segundos até o próximo pedido
  let felizes = 0;
  // ingredientes do sabor, lado a lado, com o pé em (0, 0)
  function desenha(box, sabor, w) {
    const l = ingredientes(sabor);
    l.forEach((t, i) => {
      const s = sprite(ctx.itemDefs[t].file, 0.5, 0.5);
      const k = Math.min(w / s.width, w / s.height);
      s.scale.set(s.scale.x * k, s.scale.y * k);
      s.position.set((i - (l.length - 1) / 2) * w, 0);
      box.addChild(s);
    });
  }
  function fala(p) {
    const texto = `Quero um pastel de ${p.sabor}, por favor!`;
    const { app, world, camX } = window.__poc;
    const naTela = p.c.root.x > camX && p.c.root.x < camX + app.screen.width / world.scale.x;
    // freguês fora da tela: só a voz e a comanda (o balão ficaria em cima dos potes)
    if (naTela) { ctx.say(p.c, texto, { dur: 3.2 }); p.quieto = 3.2; } else speak(texto);
  }
  function limpa() {
    pedido?.balao.destroy({ children: true });
    naComanda.removeChildren().forEach((s) => s.destroy());
    pedido = null;
  }
  function novoPedido() {
    if (pedido) { fala(pedido); return; }
    const l = ctx.chars.filter((c) => c.look.job !== 'pasteleiro' && !c.item && c.root.x < COZINHA_X && (c.pose === 'idle' || c.pose === 'walk' || c.pose === 'sit'));
    if (!l.length) return;
    const c = K.pick(l), sabor = K.pick(SABORES);
    const balao = new Container();
    balao.addChild(new Graphics().circle(0, 0, 50).fill(0xffffff).stroke({ width: 5, color: 0x2b2340 }).circle(-26, 60, 9).fill(0xffffff).stroke({ width: 4, color: 0x2b2340 }));
    desenha(balao, sabor, sabor === 'pizza' ? 42 : 62);
    balao.eventMode = 'none';
    balao.zIndex = 99980;
    actors.addChild(balao);
    desenha(naComanda, sabor, 66);
    pedido = { c, sabor, balao, quieto: 0 };
    fala(pedido);
  }
  function atendido() {
    const { c } = pedido;
    limpa();
    espera = 10;
    felizes++;
    sfx.caixa();
    ctx.say(c, K.pick(['Oba, era esse mesmo!', 'Que pastel gostoso!', 'Adorei!']));
    c.cheer();
    burst(c.root.x, c.root.y - 200, { n: 16, colors: [0xff6b8a, 0xffd166, 0xff8fb1], size: [9, 8], spread: [50, 20], vy: [-260, -120], gravity: 200, life: [0.9, 1.5] });
    K.flutua(`⭐ ${felizes}`, c.root.x + 90, c.root.y - 250, { size: 64, cor: 0xe2a51c, life: 2 });
  }
  ctx.updaters.push((dt, time) => {
    if (!pedido) { espera -= dt; if (espera <= 0) { espera = 10; novoPedido(); } return; }
    const { c, balao, sabor } = pedido;
    if (!ctx.chars.includes(c)) { limpa(); espera = 5; return; }
    pedido.quieto = Math.max(0, pedido.quieto - dt);
    balao.visible = pedido.quieto <= 0 && c.pose !== 'held';
    balao.position.set(c.root.x + 70, c.root.y - (300 + c.tall) * c.size + Math.sin(time * 3) * 5);
    const it = c.item;
    if (!it) return;
    const quer = it.comida ? it.comida.tipo === 'pastel' && serveComida(it.comida, sabor) : it.type === 'pastel' && servePara(it, sabor);
    if (quer) { it.disse = true; atendido(); return; }
    if ((it.type === 'pastel' || it.comida?.tipo === 'pastel') && !it.reclamou) { it.reclamou = true; it.disse = true; ctx.say(c, `Humm, bom! Mas eu pedi de ${sabor}!`); }
  });
  // no prato só sobra o nome do sabor
  const serveComida = (m, sabor) => !!m.sabor && (m.sabor === sabor || m.sabor.split(' com ').includes(sabor));

  // bandeja: o pastel frito posto aqui vai voando para quem pediu
  place('pa_bandeja', BD.x, BD.y + 6, TRAS + 1);
  function envia(it) {
    if (!pedido) { K.flutua('Toque no sininho!', BD.x, BD.y - 110, { size: 40, cor: 0xe63946 }); return false; }
    const { c, sabor } = pedido;
    if (it.type !== 'pastel' || !servePara(it, sabor)) {
      K.flutua(it.type === 'pastelcru' ? 'Falta fritar!' : `O pedido é de ${sabor}!`, BD.x, BD.y - 120, { size: 44, cor: 0xe63946 });
      speak(it.type === 'pastelcru' ? 'Falta fritar!' : `O pedido é de ${sabor}!`);
      return false;
    }
    if (c.pose === 'held' || c.pose === 'fall') return false;
    if (c.item) { const o = c.releaseItem(); ctx.dropItemAt(o, c.root.x - c.facing * 60, c.root.y - 120, clamp(c.root.y, ctx.WALK.top, ctx.WALK.bottom)); }
    sfx.whoosh();
    ctx.giveItem(c, it);
    ctx.irPara?.(c.root.x);          // a câmera vai ver o freguês recebendo
    return true;
  }
  K.toque(BD.x - 72, BD.y - 20, 144, 44, TRAS + 3, () => {
    const it = ctx.items.find((i) => i.type === 'pastel' && !i.holder && i.sprite.x > COZINHA_X && pedido && servePara(i, pedido.sabor));
    if (it) envia(it); else { sfx.bell(880); if (pedido) K.flutua(`Pastel de ${pedido.sabor}!`, BD.x, BD.y - 100, { size: 44 }); else novoPedido(); }
  });

  // ------------------------------------------------- soltar as coisas no lugar
  ctx.onItemDrop.unshift((it, wp) => {
    if (it.type === 'pastelcru') {
      const f = fritadeiras.find((o) => Math.abs(wp.x - o.x) < 130 && wp.y > o.y - 330 && wp.y < o.y - 60);
      if (f && frita(it, f)) return true;
    }
    if (Math.abs(wp.x - BD.x) < 75 && wp.y > BD.y - 130 && wp.y < BD.y + 40 && (it.type === 'pastel' || it.type === 'pastelcru')) {
      if (envia(it)) return true;
    } else if (RECHEIOS.includes(it.type) && Math.abs(wp.x - T.x) < 140 && wp.y > T.y - 130 && wp.y < T.y + 45 && poeRecheio(it.type)) {
      ctx.removeItem(it);
      return true;
    }
    return false;
  });

  ctx.itemActions.rolo = (c) => { farinha(c.root.x + c.facing * 60, c.root.y - 120); sfx.whoosh(); if (c.root.x > COZINHA_X && !massa.visible) abreMassa(); };
  // tocar no pastel cru já põe na fritadeira da cozinha
  ctx.itemTaps.pastelcru = (it) => it.sprite.x > COZINHA_X && frita(it, fritadeiras[0]);
  ctx.itemActions.pastelcru = (c) => ctx.say(c, 'Falta fritar!');
  K.poe('rolo', B.x - 290, tampo);
  piaFixa(ctx, C, K, 3410, 840, TRAS);
  K.poe('prato', 3350, ctx.surfaces.at(-1));

  // ----------------------------------------------------- máquina de suco (salão)
  const S = { x: 370, y: 800 };
  place('pa_refresqueira', S.x, S.y, TRAS);
  let servindo = 0, qual = 0;
  const jato = new Graphics().roundRect(-5, 0, 10, 40, 5).fill(0xffffff);
  jato.zIndex = TRAS + 1;
  jato.visible = false;
  jato.eventMode = 'none';
  actors.addChild(jato);
  K.toque(S.x - 105, S.y - 330, 210, 330, TRAS + 2, (wp) => {
    if (servindo > 0) return;
    qual = clamp(Math.floor((wp.x - (S.x - 97)) / 65), 0, 2);
    servindo = 0.9;
    jato.tint = SUCOS[qual][1];
    jato.position.set(S.x - 65 + qual * 65, S.y - 186);
    sfx.gole();
  });
  ctx.updaters.push((dt) => {
    jato.visible = servindo > 0;
    if (servindo <= 0) return;
    servindo -= dt;
    if (servindo > 0) return;
    const [sabor, cor] = SUCOS[qual];
    K.limita('suco');
    const it = ctx.spawnItem('suco', K.pick([345, 540, 565]), mesinha.y - 60, mesinha.y, mesinha.z); // cai na mesinha
    it.cor = cor;
    it.sprite.tint = cor;
    sfx.pop();
    K.flutua(`Suco de ${sabor}!`, S.x, S.y - 360, { size: 44, cor: 0x2e9a4a });
    speak(`Suco de ${sabor}!`);
  });

  return { K, C, novoPedido, recheado, pedidoAberto: () => pedido };
}
export { ingredientes };
