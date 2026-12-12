// Cena (por dentro): o elevador panorâmico do aeroporto. A parede do fundo é de vidro:
// lá fora passa o saguão (térreo) e depois o andar do embarque. Toque no ▲ do painel:
// a porta fecha, o elevador sobe (o mostrador vai de T para 1), toca o "plim" e abre a
// porta do outro lado, que leva ao raio-x. O ▼ desce de volta para o saguão.
import { Container, Graphics, Text } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { PORTA } from './aeroporto-portas.js';

const WALK = { top: 800, bottom: 985, left: 90, right: 1710 };
const WIN = { x: 300, y: 130, w: 1140, h: 560 };        // vidro do fundo (igual ao el_fundo)
const VISTA_X = 220;
const VISTA_Y = { T: WIN.y - 1240, 1: WIN.y - 120 };    // térreo: o saguão; 1º andar: o raio-x
const DOORS = { T: { x: 130 }, 1: { x: 1670 } };        // vãos das portas (208 de largura, de y=300 a 790)
const DOOR_W = 208, DOOR_TOP = 300, DOOR_BOT = 790;
const RIDE = 3.2;                                        // segundos de viagem

export default {
  id: 'aeroporto-elevador',
  title: 'Elevador do Aeroporto',
  emoji: '🛗',
  hidden: true,                // entra-se pelo saguão ou pelo raio-x
  art: ['el'],
  worldW: 1800,
  walk: WALK,
  camX: 0,
  figurantes: 1,
  items: ['mala', 'passagem', 'balao'],
  tip: 'Toque no ▲ do painel para subir até o raio-x · ▼ desce para o saguão · olhe pelo vidro enquanto o elevador anda',

  async build(ctx) {
    const { sprite, backdrop, actors, burst, sfx } = ctx;

    const vista = sprite('el_vista');
    const fundo = sprite('el_fundo');
    backdrop.addChild(vista, fundo);

    // Chegando pelo raio-x (porta da direita) o elevador já está lá em cima.
    const ax = Number(new URLSearchParams(location.search).get('x'));
    const E = { floor: ax > 900 ? '1' : 'T', state: 'open', t: 0, open: 1, shake: 0 };
    vista.position.set(VISTA_X, VISTA_Y[E.floor]);

    // Portas de aço (duas folhas que se abrem para os lados)
    const doorGfx = {};
    for (const k of ['T', '1']) {
      const half = DOOR_W / 2;
      const mk = (side) => {
        const g = new Graphics()
          .rect(0, 0, half, DOOR_BOT - DOOR_TOP).fill(0xc4ccd6).stroke({ width: 4, color: 0x5b6370 })
          .rect(side < 0 ? half - 14 : 6, 180, 8, 90).fill(0x8d939b);
        g.pivot.set(side < 0 ? 0 : half, 0);
        g.position.set(DOORS[k].x + side * half, DOOR_TOP);
        g.zIndex = 400;
        g.eventMode = 'none';
        actors.addChild(g);
        return g;
      };
      doorGfx[k] = [mk(-1), mk(1)];
    }
    const doorT = ctx.addDoor({ x: DOORS.T.x, y: DOOR_BOT, w: DOOR_W, h: 300, to: 'aeroporto-saguao', arriveX: PORTA.saguaoElevador - 120, label: 'Saguão', icon: '🧳' });
    const door1 = ctx.addDoor({ x: DOORS[1].x, y: DOOR_BOT, w: DOOR_W, h: 300, to: 'aeroporto-raiox', arriveX: PORTA.raioxElevador + 150, label: 'Raio-X', icon: '🛂' });

    // Mostrador do andar, no alto do painel
    const disp = new Container();
    disp.position.set(1503, 330);
    disp.zIndex = 501;
    disp.eventMode = 'none';
    const dispT = new Text({ text: '', style: { fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 34, fontWeight: '800', fill: 0x7dff9a } });
    dispT.anchor.set(0.5);
    disp.addChild(new Graphics().roundRect(-62, -30, 124, 60, 10).fill(0x1b2236).stroke({ width: 5, color: 0x3a3f47 }), dispT);
    actors.addChild(disp);
    const NOME = { T: 'T', 1: '1' };

    // Painel com os botões (entre o vidro e a porta da direita)
    const PANEL = { x: 1503, y: 290 };
    const panel = new Container();
    panel.position.set(PANEL.x, PANEL.y);
    panel.zIndex = 500;
    panel.addChild(new Graphics().roundRect(-66, 0, 132, 400, 16).fill(0xe6ebf0).stroke({ width: 5, color: 0x5b6370 }));
    actors.addChild(panel);
    const mkBtn = (y, label, sub) => {
      const b = new Container();
      b.position.set(0, y);
      const ring = new Graphics().circle(0, 0, 40).fill(0xfbf8ef).stroke({ width: 6, color: 0x3a3350 });
      const t = new Text({ text: label, style: { fontFamily: 'Baloo 2, ui-rounded, system-ui, sans-serif', fontSize: 40, fontWeight: '800', fill: 0x2b2340 } });
      t.anchor.set(0.5);
      const s = new Text({ text: sub, style: { fontFamily: 'Baloo 2, ui-rounded, system-ui, sans-serif', fontSize: 20, fontWeight: '800', fill: 0x5b6370 } });
      s.anchor.set(0.5);
      s.position.set(0, 56);
      b.addChild(ring, t, s);
      panel.addChild(b);
      return { b, ring };
    };
    const up = mkBtn(150, '▲', 'EMBARQUE');
    const down = mkBtn(285, '▼', 'SAGUÃO');
    const lightUp = (btn, on) => { btn.ring.tint = on ? 0xffd23f : 0xffffff; };
    const go = (to) => {
      if (E.state !== 'open' || E.floor === to) { sfx.click(); return; }
      sfx.click();
      E.to = to;
      E.state = 'closing';
      lightUp(to === '1' ? up : down, true);
    };
    ctx.onTap(up.b, () => go('1'));
    ctx.onTap(down.b, () => go('T'));

    ctx.updaters.push((dt, time) => {
      switch (E.state) {
        case 'closing':
          E.open = Math.max(0, E.open - dt * 1.6);
          if (E.open === 0) { E.state = 'ride'; E.t = 0; E.from = E.floor; E.floor = '·'; sfx.whoosh(); }
          break;
        case 'ride': {
          E.t += dt;
          const k = Math.min(1, E.t / RIDE);
          const s = k * k * (3 - 2 * k); // começa e termina devagar
          vista.y = VISTA_Y[E.from] + (VISTA_Y[E.to] - VISTA_Y[E.from]) * s;
          E.shake = k < 1 ? 0.5 : 0;
          if (k >= 1) {
            E.floor = E.to; E.state = 'opening';
            sfx.bell(880);
            lightUp(up, false); lightUp(down, false);
            ctx.chars.filter((c) => !c.figurante).forEach((c) => c.cheer());
            burst(DOORS[E.floor].x, DOOR_TOP + 60, { n: 16, colors: [0xffd23f, 0x7dff9a, 0xffffff], spread: [60, 20], vy: [-160, -40], gravity: 300, life: [0.6, 1] });
          }
          break;
        }
        case 'opening':
          E.open = Math.min(1, E.open + dt * 1.6);
          if (E.open === 1) E.state = 'open';
          break;
        default: break;
      }
      // folhas das portas: só a do andar atual abre; a outra fica fechada
      for (const k of ['T', '1']) {
        const op = k === E.floor ? E.open : 0;
        for (const g of doorGfx[k]) g.scale.x = 1 - 0.88 * op;
      }
      const atT = E.floor === 'T' && E.state === 'open';
      const at1 = E.floor === '1' && E.state === 'open';
      doorT.hit.visible = doorT.badge.visible = atT;
      door1.hit.visible = door1.badge.visible = at1;
      // mostrador: andar atual, ou a setinha andando
      dispT.text = E.state === 'ride' ? `${E.to === '1' ? '▲' : '▼'} ${E.t < RIDE / 2 ? NOME[E.from] : NOME[E.to]}` : `  ${NOME[E.floor]}  `;
      // o botão que leva para o outro andar pisca chamando
      const call = E.state === 'open' ? (E.floor === 'T' ? up : down) : null;
      up.b.scale.set(call === up ? 1 + Math.max(0, Math.sin(time * 5)) * 0.12 : 1);
      down.b.scale.set(call === down ? 1 + Math.max(0, Math.sin(time * 5)) * 0.12 : 1);
      // tremidinha da viagem
      const jig = E.shake ? Math.sin(time * 40) * 1.5 : 0;
      fundo.y = jig;
    });
    // Crianças (quem vem pela porta traz a turma; as outras ficam no 👫)
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 700, 930);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1000, 955);
    theo.hold(ctx.spawnItem('mala', 0, 0));
    void lia;
  },
};
