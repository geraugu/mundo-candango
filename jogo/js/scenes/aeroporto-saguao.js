// Cena (por dentro): o saguão do Aeroporto de Brasília. Entra-se pela porta EMBARQUE da
// fachada; no fim, à direita, o elevador sobe para o raio-x e a sala de embarque.
// Painel de voos, balcão de check-in (o computador imprime o cartão de embarque; quem
// fica atrás do balcão é o atendente), balança que despacha a mala, esteira de malas
// (as malas despachadas voltam por ela) e fileiras de cadeiras.
import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { PORTA } from './aeroporto-portas.js';

const WALK = { top: 790, bottom: 985, left: 60, right: 3240 };
const COUNTER = { x: 1650, y: 840 };           // atrás do balcão (y<840) fica o atendente
const SCALE = { x: 1180, y: 905 };             // balança de malas
const BELT = { x: 2480, y: 905, top: 905 - 120, left: 2190, right: 2760 }; // esteira de malas
const CURTAIN = 2100;
const BOARD_Y = 150;            // painel de voos (topo)
const SIGN_Y = 460;             // placas penduradas
const DEST = ['SÃO PAULO', 'RIO DE JANEIRO', 'SALVADOR', 'MANAUS', 'PORTO ALEGRE', 'RECIFE', 'BELÉM', 'FLORIANÓPOLIS', 'FORTALEZA', 'GOIÂNIA', 'BELO HORIZONTE', 'CUIABÁ'];
const STATUS = [['EMBARQUE', 0x7dff9a], ['NO HORÁRIO', 0xffffff], ['ATRASADO', 0xff8a8a], ['CONFIRMADO', 0xffd166]];

export default {
  id: 'aeroporto-saguao',
  title: 'Saguão do Aeroporto',
  emoji: '🧳',
  hidden: true,                // não aparece nos botões de cena: entra-se pela porta
  art: ['ai'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 3300,
  walk: WALK,
  camX: 0,
  items: ['mala', 'passagem', 'picole', 'livro', 'camera'],
  tip: 'Toque no computador do check-in para imprimir o cartão de embarque · solte a mala na balança para despachar · depois pegue o elevador (lá no fim, à direita) para o raio-x e o embarque',

  async build(ctx) {
    const { sprite, place, backdrop, actors, addGlow, burst, sfx, rand } = ctx;
    backdrop.addChild(sprite('ai_fundo'));
    for (let x = 100; x < 2800; x += 400) addGlow(x, 70, 360, 0.5);

    // Porta de vidro (volta para fora, na frente do terminal)
    const door = new Graphics()
      .rect(90, 480, 180, 310).fill(0xbfe6ff).stroke({ width: 8, color: 0x2b5d8a })
      .moveTo(180, 480).lineTo(180, 790).stroke({ width: 6, color: 0x2b5d8a })
      .rect(80, 452, 200, 32).fill(0x2b5d8a);
    door.zIndex = 600;
    door.eventMode = 'none';
    actors.addChild(door);
    ctx.addDoor({ x: 180, y: 790, w: 200, h: 310, to: 'aeroporto', arriveX: PORTA.fachadaEmbarque, label: 'Sair' });

    // Elevador para o 1º andar (raio-x e embarque)
    place('ai_elevador', PORTA.saguaoElevador, 790, 600);
    ctx.addDoor({ x: PORTA.saguaoElevador, y: 790, w: 320, h: 420, to: 'aeroporto-elevador', arriveX: PORTA.elevadorTerreo, label: 'Elevador', icon: '🛗' });

    // Cadeiras de espera
    for (const cx of [440, 860]) {
      place('ai_cadeiras', cx, 830, 829);
      for (const dx of [-140, 0, 140]) ctx.seats.push({ kind: 'bench', x: cx + dx, hipY: 752, z: 830, standY: 870, who: null });
    }
    place('ai_planta', 2160, 985, 990);

    // Painel de voos
    const board = place('ai_painel', 1000, BOARD_Y, 100, 0.5, 0);
    const font = { fontFamily: 'ui-monospace, Menlo, monospace', fontWeight: '800' };
    const head = new Text({ text: 'HORA   DESTINO          SITUAÇÃO', style: { ...font, fontSize: 24, fill: 0xffffff } });
    head.position.set(1000 - 330, BOARD_Y + 52);
    const rows = [0, 1, 2, 3].map((i) => {
      const t = new Text({ text: '', style: { ...font, fontSize: 26, fill: 0xffd166 } });
      t.position.set(1000 - 330, BOARD_Y + 102 + i * 48);
      const st = new Text({ text: '', style: { ...font, fontSize: 26, fill: 0xffffff } });
      st.anchor.set(1, 0);
      st.position.set(1000 + 330, BOARD_Y + 102 + i * 48);
      return { t, st };
    });
    const boardBox = new Container();
    boardBox.zIndex = 101;
    boardBox.eventMode = 'none';
    boardBox.addChild(head, ...rows.flatMap((r) => [r.t, r.st]));
    actors.addChild(boardBox);
    let first = 0;
    const fill = () => {
      rows.forEach((r, i) => {
        const d = DEST[(first + i) % DEST.length];
        const h = 10 + ((first + i) % 12);
        r.t.text = `${String(h).padStart(2, '0')}:${i % 2 ? '30' : '05'}  ${d}`;
        const [s, c] = i === 0 ? STATUS[0] : STATUS[1 + ((first + i) % 3)];
        r.st.text = s;
        r.st.style.fill = c;
      });
    };
    fill();
    let flipping = 0;
    ctx.onTap(board, () => {
      if (flipping > 0) return;
      flipping = 0.6;
      for (let i = 0; i < 6; i++) setTimeout(() => sfx.click(), i * 70);
      setTimeout(() => { first = (first + 1) % DEST.length; fill(); sfx.aviso(); }, 450);
    });
    ctx.updaters.push((dt, time) => {
      flipping = Math.max(0, flipping - dt);
      rows[0].st.alpha = (time % 1) < 0.6 ? 1 : 0.25;
      boardBox.alpha = flipping > 0 ? 0.4 + Math.abs(Math.sin(time * 40)) * 0.6 : 1;
    });

    // Balcão de check-in, com o computador que imprime o cartão de embarque
    place('ai_balcao', COUNTER.x, COUNTER.y, COUNTER.y);
    const top = COUNTER.y - 300;
    const pc = new Container();
    pc.position.set(COUNTER.x, COUNTER.y);
    pc.hitArea = new Rectangle(-380 + 400, -300, 310, 110);
    pc.zIndex = COUNTER.y + 1;
    actors.addChild(pc);
    let printing = 0;
    ctx.onTap(pc, () => {
      if (printing > 0) return;
      printing = 0.8;
      for (let i = 0; i < 5; i++) setTimeout(() => sfx.pop(), i * 120);
      setTimeout(() => {
        sfx.caixa();
        if (ctx.items.filter((i) => i.type === 'passagem' && !i.holder).length < 5) ctx.spawnItem('passagem', COUNTER.x + 95, top + 40, rand(900, 960));
      }, 700);
    });
    ctx.updaters.push((dt) => { printing = Math.max(0, printing - dt); });

    // Balança: solte a mala e ela vai pela esteira do balcão até a cortina
    place('ai_balanca', SCALE.x, SCALE.y);
    place('ai_cortina', CURTAIN, 840, 836);
    const sign = place('ai_placa', 1180, SIGN_Y, 610, 0.5, 0);
    const signT = new Text({ text: '🧳 DESPACHE AQUI', style: { fontFamily: 'Baloo 2, sans-serif', fontSize: 34, fontWeight: '800', fill: 0x2b2340 } });
    signT.anchor.set(0.5);
    signT.position.set(1180, SIGN_Y + 70);
    signT.zIndex = 611;
    actors.addChild(signT);
    const sign2 = place('ai_placa', BELT.x, SIGN_Y, 610, 0.5, 0);
    const sign2T = new Text({ text: '🛄 BAGAGEM', style: { fontFamily: 'Baloo 2, sans-serif', fontSize: 34, fontWeight: '800', fill: 0x2b2340 } });
    sign2T.anchor.set(0.5);
    sign2T.position.set(BELT.x, SIGN_Y + 70);
    sign2T.zIndex = 611;
    actors.addChild(sign2T);
    void sign; void sign2;

    const sending = [];   // malas indo pelo balcão até a cortina
    const onBelt = new Set();
    ctx.dropZones.push({
      x1: SCALE.x - 130, x2: SCALE.x + 130, y1: SCALE.y - 260, y2: SCALE.y + 30,
      onDrop: (it) => {
        if (it.type !== 'mala') { ctx.dropItemAt(it, SCALE.x, SCALE.y - 70, SCALE.y + 10); sfx.drop(); return; }
        ctx.dropItemAt(it, SCALE.x, SCALE.y - 70, SCALE.y - 70);
        it.sprite.zIndex = SCALE.y + 1;
        sfx.caixa();
        burst(SCALE.x, SCALE.y - 130, { n: 10, colors: [0x7dff9a, 0xffffff], spread: [40, 10], vy: [-200, -80], gravity: 300, life: [0.5, 0.9] });
        sending.push({ it, t: 0.8 });
      },
    });
    // a esteira de malas lá na frente
    place('ai_esteira', BELT.x, BELT.y, BELT.y);
    ctx.dropZones.push({
      x1: BELT.left, x2: BELT.right, y1: BELT.top - 200, y2: BELT.top + 30,
      onDrop: (it) => { putOnBelt(it, clampBelt(it.sprite.x)); sfx.drop(); },
    });
    const clampBelt = (x) => Math.max(BELT.left + 50, Math.min(BELT.right - 60, x));
    function putOnBelt(it, x) {
      ctx.dropItemAt(it, x, BELT.top, BELT.top);
      it.sprite.zIndex = BELT.y + 1;
      onBelt.add(it);
    }

    ctx.updaters.push((dt) => {
      for (let i = sending.length - 1; i >= 0; i--) {
        const s = sending[i];
        const it = s.it;
        if (it.holder || it.flying || !it.sprite.parent) { sending.splice(i, 1); continue; }
        s.t -= dt;
        if (s.t > 0) continue;
        // sobe para o tampo do balcão e corre até a cortina
        if (!s.up) { s.up = true; ctx.dropItemAt(it, SCALE.x + 160, top + 96, top + 96); it.sprite.zIndex = COUNTER.y + 2; sfx.hop(); }
        it.sprite.x += 260 * dt;
        if (it.sprite.x > CURTAIN - 20) {
          sending.splice(i, 1);
          // some na cortina e reaparece na esteira de malas
          it.sprite.visible = false;
          setTimeout(() => { if (!it.sprite.destroyed) { it.sprite.visible = true; putOnBelt(it, BELT.left + 50); sfx.pop(); } }, 1800);
        }
      }
      for (const it of onBelt) {
        if (it.holder || it.flying || it.sprite.destroyed) { onBelt.delete(it); continue; }
        if (Math.abs(it.sprite.y - BELT.top) > 4) { onBelt.delete(it); continue; }
        it.sprite.zIndex = BELT.y + 1;
        it.sprite.x += 70 * dt;
        if (it.sprite.x > BELT.right - 60) it.sprite.x = BELT.left + 50;  // a esteira dá a volta
      }
    });

    // Crianças e uma mala já rodando na esteira
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 700, 930);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1000, 955);
    theo.hold(ctx.spawnItem('mala', 0, 0));
    // (ctx.dropItemAt só existe depois do build: põe a mala na esteira no primeiro quadro)
    const m = ctx.spawnItem('mala', BELT.left + 200, BELT.top);
    let placed = false;
    ctx.updaters.push(() => { if (!placed) { placed = true; putOnBelt(m, BELT.left + 200); } });
    void lia;
  },
};
