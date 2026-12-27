// Cena (por dentro): a Pastelaria da Feira da Torre. Entra-se pela porta da pastelaria
// na cena da Torre de TV. Fritadeira que solta pastel, moenda de caldo de cana,
// caixa registradora, sininho do balcão, freezer de picolé, mesa e banquetas. Mais para
// dentro fica a cozinha (pastelaria-cozinha.js): montar, fritar e entregar os pedidos.
import { Container, Rectangle } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { PASTELARIA_DOOR } from './torre.js';
import { cozinhaDaPastelaria, ingredientes, COZINHA_X } from './pastelaria-cozinha.js';

const W = 3540;
const WALK = { top: 790, bottom: 985, left: 60, right: W - 60 };
const COUNTER = { x: 1000, y: 840, s: 0.8 };   // balcão: quem fica atrás (y<840) é o pasteleiro
const COUNTER_TOP = COUNTER.y - 250 * COUNTER.s;

export default {
  id: 'pastelaria',
  title: 'Pastelaria',
  emoji: '🥟',
  hidden: true,                // não aparece nos botões de cena: entra-se pela porta
  // prefixos (ou nomes) da arte desta cena (o resto não é carregado)
  art: ['pa', 'co_queijo', 'co_carne', 'co_frango', 'co_palmito', 'co_tomate', 'co_chocolate', 'co_prato', 'co_sujeira', 'co_molho',
    'co_ketchup', 'co_mostarda', 'co_rolo', 'co_pastelcru', 'co_suco', 'co_pia'],
  worldW: W,
  walk: WALK,
  camX: 0,
  passeio: { right: COZINHA_X - 60 }, // os fregueses ficam no salão, sem tampar a bancada
  items: ['pastel', 'caldo', 'picole', 'balao', 'camera'],
  tip: 'Na 👩‍🍳 Cozinha: toque nos potes para rechear, toque na massa para fechar, frite e ponha na bandeja para quem pediu · o sininho chama um pedido · no salão tem suco, caldo de cana, picolé, ketchup e mostarda',

  async build(ctx) {
    const { sprite, place, backdrop, actors, burst, sfx, rand } = ctx;
    backdrop.addChild(sprite('pa_fundo'));

    place('pa_janela', 480, 470, 100);
    place('pa_cardapio', 1000, 440, 100);
    place('pa_prateleira', 1500, 440, 100);

    // Porta de saída (volta para a Torre de TV, na frente da pastelaria)
    place('pa_porta', 160, 790, 600);
    ctx.addDoor({ x: 160, y: 790, w: 190, h: 310, to: 'torre', arriveX: PASTELARIA_DOOR, label: 'Sair' });

    // Ventilador de teto e luminárias (tocar faz girar / balançar)
    const fan = place('pa_ventilador', 1000, 34, 50, 0.5, 0);
    let fanSpeed = 4;
    tap(ctx, fan, () => { fanSpeed = 18; sfx.whoosh(); });
    const lamps = [700, 1300].map((x) => {
      const l = place('pa_luminaria', x, 34, 60, 0.5, 0);
      const st = { l, swing: 0 };
      tap(ctx, l, () => { st.swing = 0.35; sfx.click(); });
      return st;
    });
    ctx.updaters.push((dt, time) => {
      fanSpeed += (4 - fanSpeed) * dt * 0.4;
      fan.scale.x = Math.cos(time * fanSpeed) * Math.abs(fan.scale.y);
      for (const st of lamps) { st.swing *= Math.exp(-dt * 0.8); st.l.rotation = Math.sin(time * 3) * st.swing; }
    });

    // Fritadeira (atrás do balcão): toque, chia e sai um pastel
    const fry = place('pa_fritadeira', 760, 800, 790);
    let frying = 0;
    let sabor = null;   // sabor pedido por esse freguês
    let entrega = null; // pastel feito pelo pasteleiro vai direto para a mão do freguês
    const salao = { x: 760, y: 800 };
    tap(ctx, fry, () => {
      if (frying > 0) return;
      frying = 1.3;
      sfx.frita();
    });
    // Profissão: tocar no pasteleiro frita um pastel e ele entrega para o freguês mais perto
    ctx.jobActions.pasteleiro = (c) => {
      if (frying > 0) return;
      const pedido = cozinha.pedidoAberto();
      const fregues = pedido && pedido.c !== c && !pedido.c.item ? pedido.c : ctx.chars.filter((o) => o !== c && !o.item && !o.swim && o.pose !== 'held')
        .sort((a, b) => Math.abs(a.root.x - c.root.x) - Math.abs(b.root.x - c.root.x))[0];
      sabor = pedido && fregues === pedido.c ? pedido.sabor : null;
      ctx.say(c, fregues ? `Um pastel ${sabor ? `de ${sabor} ` : ''}para ${fregues.name}!` : 'Pastel saindo!');
      frying = 1.3;
      entrega = fregues || null;
      sfx.frita();
    };
    ctx.updaters.push((dt) => {
      if (frying <= 0) return;
      frying -= dt;
      if (Math.random() < dt * 30) burst(760 + rand(-70, 70), 800 - 300 + 96, { n: 2, colors: [0xffd166, 0xfff6c8], size: [5, 5], vy: [-160, -60], vx: [-40, 40], gravity: 300, life: [0.3, 0.6], spread: [10, 4] });
      if (frying <= 0) {
        sfx.pop();
        const quem = entrega;
        entrega = null;
        if (quem && !quem.item && ctx.chars.includes(quem)) {
          const it = ctx.spawnItem('pastel', 760, 560, rand(900, 960));
          if (sabor) cozinha.recheado(it, ingredientes(sabor));
          ctx.giveItem(quem, it);
          sfx.grab();
          burst(quem.root.x, quem.root.y - 160, { n: 10, colors: [0xffd166, 0xfff6c8], spread: [20, 20], vy: [-160, -60], gravity: 300, life: [0.4, 0.7] });
          quem.cheer();
        } else if (ctx.items.filter((i) => i.type === 'pastel' && !i.holder).length < 6) ctx.spawnItem('pastel', 760, 560, rand(900, 960));
      }
    });

    // Balcão com vitrine; caixa registradora e sininho em cima
    const balcao = place('pa_balcao', COUNTER.x, COUNTER.y, COUNTER.y);
    balcao.scale.set(balcao.scale.x * COUNTER.s, balcao.scale.y * COUNTER.s);
    const caixa = place('pa_caixa', 1180, COUNTER_TOP + 4, COUNTER.y + 2);
    const gaveta = place('pa_gaveta', 1180, COUNTER_TOP + 12, COUNTER.y + 1);
    let drawer = 0;
    tap(ctx, caixa, () => {
      drawer = 1;
      sfx.caixa();
      burst(1180, COUNTER_TOP - 60, { n: 12, colors: [0xffd166, 0xe2b13c], spread: [30, 10], vy: [-420, -220], gravity: 1300, life: [0.6, 0.9] });
    });
    ctx.updaters.push((dt) => { drawer = Math.max(0, drawer - dt * 0.5); gaveta.y = COUNTER_TOP + 12 + Math.min(1, drawer * 3) * 22; });
    const sino = place('pa_sino', 880, COUNTER_TOP + 4, COUNTER.y + 2);
    let ding = 0;
    tap(ctx, sino, () => { ding = 1; sfx.bell(880); cozinha.novoPedido(); });
    ctx.updaters.push((dt, time) => { ding *= Math.exp(-dt * 3); sino.rotation = Math.sin(time * 30) * 0.15 * ding; });

    // Banquetas na frente do balcão (dá para sentar)
    for (const x of [800, 1000, 1200]) {
      place('pa_banqueta', x, 965, 950);
      ctx.seats.push({ kind: 'bench', x, hipY: 965 - 170 + 14, z: 951, standY: 975, who: null });
    }

    // Moenda de caldo de cana: os rolos giram e sai um copo de caldo
    place('pa_moenda', 1640, 830, 820);
    const rolo = place('pa_rolo', 1640, 830 - 380 + 150, 821, 0.5, 0.5);
    let grind = 0;
    const moendaHit = new Container();
    moendaHit.position.set(1640, 830);
    moendaHit.hitArea = new Rectangle(-140, -380, 280, 380);
    moendaHit.zIndex = 822;
    actors.addChild(moendaHit);
    ctx.onTap(moendaHit, () => {
      if (grind > 0) return;
      grind = 1.6;
      sfx.whoosh();
    });
    ctx.updaters.push((dt) => {
      if (grind <= 0) return;
      grind -= dt;
      rolo.rotation += dt * 8;
      if (Math.random() < dt * 25) burst(1640, 830 - 380 + 290, { n: 2, colors: [0xd7e87a, 0xb8c95a], size: [6, 6], vy: [40, 120], vx: [-10, 10], gravity: 900, life: [0.3, 0.5], spread: [6, 2] });
      if (grind <= 0) {
        sfx.pop();
        if (ctx.items.filter((i) => i.type === 'caldo' && !i.holder).length < 6) ctx.spawnItem('caldo', 1640, 700, rand(900, 960));
      }
    });

    // Freezer de picolé: toque abre/fecha a tampa; aberto, sai um picolé
    const FZ = { x: 1960, y: 880 };
    place('pa_freezer', FZ.x, FZ.y, 870);
    const tampa = place('pa_tampa', FZ.x - 150, FZ.y - 300 + 74, 871, 0, 0.9);
    let open = false;
    const fzHit = new Container();
    fzHit.position.set(FZ.x, FZ.y);
    fzHit.hitArea = new Rectangle(-150, -330, 300, 330);
    fzHit.zIndex = 872;
    actors.addChild(fzHit);
    ctx.onTap(fzHit, () => {
      open = !open;
      sfx[open ? 'pick' : 'drop']();
      if (open && ctx.items.filter((i) => i.type === 'picole' && !i.holder).length < 5) {
        ctx.spawnItem('picole', FZ.x + rand(-60, 60), FZ.y - 360, rand(930, 975));
        burst(FZ.x, FZ.y - 260, { n: 10, colors: [0xffffff, 0xbfe8ff], spread: [100, 10], vy: [-200, -80], gravity: 200 });
      }
    });
    ctx.updaters.push((dt) => { tampa.rotation += ((open ? -1.25 : 0) - tampa.rotation) * Math.min(1, dt * 8); });

    // Tampos do balcão e da mesinha: dá para pôr pratos, sucos e pastéis em cima
    const noBalcao = { x1: 700, x2: 1290, y: COUNTER_TOP + 4, z: COUNTER.y + 3 };
    const mesinha = { x1: 315, x2: 585, y: 975 - 168, z: 976 };
    ctx.surfaces.push(noBalcao, mesinha);
    const cozinha = cozinhaDaPastelaria(ctx, { fritadeiraDaFrente: salao, balcao: noBalcao, mesinha });
    cozinha.K.poe('ketchup', 420, mesinha);
    cozinha.K.poe('mostarda', 480, mesinha);
    cozinha.K.poe('prato', 1040, noBalcao);

    // botões para ir do salão para a cozinha e voltar
    const bar = document.createElement('div');
    bar.id = 'apto-bar';
    bar.innerHTML = '<button class="btn" data-ir="1000">🥟 Salão</button><button class="btn" data-ir="2850">👩‍🍳 Cozinha</button>';
    document.body.appendChild(bar);
    ctx.irPara = (x) => {
      const P = window.__poc;
      const viewW = P.app.screen.width / P.world.scale.x;
      P.camX = ctx.clamp(x - viewW / 2, 0, W - viewW);
    };
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ir]');
      if (!b) return;
      const x = Number(b.dataset.ir);
      ctx.irPara(x);
      // a turma solta vai junto; os fregueses ficam no salão
      const lado = (c) => c.root.x > COZINHA_X;
      ctx.chars.filter((c) => !c.figurante && !c.seat && c.pose !== 'held' && c !== cozinha.pedidoAberto()?.c && lado(c) !== x > COZINHA_X)
        .forEach((c, i) => c.walkTo(x - 220 + i * 150, 970));
      sfx.whoosh();
    });

    // Mesinha com duas cadeiras
    const chairL = place('pa_cadeira', 330, 960, 940);
    const chairR = place('pa_cadeira', 570, 960, 940);
    chairR.scale.x *= -1;
    void chairL;
    place('pa_mesa', 450, 975, 975);
    ctx.seats.push(
      { kind: 'bench', x: 335, hipY: 960 - 200 + 96, z: 941, standY: 975, who: null, facing: 1 },
      { kind: 'bench', x: 565, hipY: 960 - 200 + 96, z: 941, standY: 975, who: null, facing: -1 },
    );

    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 760, 815);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1000, 960);
    void lia;
    ctx.spawnItem('pastel', 1300, 960);
  },
};

// decoração que reage ao toque
function tap(ctx, spr, fn) {
  spr.eventMode = 'static';
  spr.cursor = 'pointer';
  ctx.onTap(spr, fn);
}
