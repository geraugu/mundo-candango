// Cena (por dentro): o controle de segurança do aeroporto, no 1º andar. Solte a mala (ou
// qualquer coisa) na esteira: ela vai numa bandeja para dentro da máquina de raio-x, o
// monitor mostra o que tem dentro e ela sai do outro lado. As crianças passam pelo
// portal detector de metais: sem nada na mão, luz verde ("Pode passar!"); segurando
// alguma coisa, "píí!" e luz vermelha. Depois, o corredor leva aos portões de embarque.
import { ColorMatrixFilter, Container, Graphics, Sprite, Text } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { PORTA } from './aeroporto-portas.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2940 };
const BELT = { x: 1600, y: 900, left: 850, right: 2350 };   // ax_esteira (1500 de largura)
const SURF = BELT.y - 180 + 52;                              // superfície onde as coisas andam
const MACH = { x: 1600, left: 1390, right: 1810 };           // túnel da máquina
const MON = { x: 1100, y: 840 };                             // pé do monitor
const SCREEN = { x: MON.x, y: MON.y - 480 + 140, w: 300, h: 220 };
const GATE = { x: 2550, y: 900 };                            // portal detector de metais
// O que o raio-x "vê" dentro de cada coisa
const DENTRO = { mala: '👕 🧸 👟', passagem: '✈', livro: '📄', camera: '🔋', balao: '💨', picole: '🍦', paodequeijo: '🧀' };

export default {
  id: 'aeroporto-raiox',
  title: 'Raio-X do Aeroporto',
  emoji: '🛂',
  hidden: true,                // entra-se pelo elevador
  art: ['ax'],
  worldW: 3000,
  walk: WALK,
  camX: 0,
  items: ['mala', 'passagem', 'camera', 'livro', 'balao'],
  tip: 'Solte a mala na esteira e veja o raio-x no monitor · passe as crianças pelo portal sem nada na mão · depois siga para os portões de embarque',

  async build(ctx) {
    const { sprite, place, backdrop, actors, addGlow, burst, sfx, say } = ctx;
    backdrop.addChild(sprite('ax_fundo'));
    for (let x = 100; x < 3000; x += 400) addGlow(x, 70, 360, 0.5);

    // Elevador (volta para o elevador, já no 1º andar) e corredor dos portões
    ctx.addDoor({ x: PORTA.raioxElevador, y: 790, w: 260, h: 330, to: 'aeroporto-elevador', arriveX: PORTA.elevadorEmbarque, label: 'Elevador', icon: '🛗' });
    ctx.addDoor({ x: PORTA.raioxSaida, y: 790, w: 240, h: 330, to: 'aeroporto-embarque', arriveX: PORTA.embarqueEntrada + 150, label: 'Portões', icon: '✈️' });
    const placa = new Text({ text: 'PORTÕES ➜', style: { fontFamily: 'Baloo 2, sans-serif', fontSize: 30, fontWeight: '800', fill: 0xffd166 } });
    placa.anchor.set(0.5);
    placa.position.set(2820, 220);
    placa.zIndex = 300;
    actors.addChild(placa);

    // Fita da fila
    place('ax_fita', 640, 850, 850);

    // Esteira, máquina e monitor
    place('ax_esteira', BELT.x, BELT.y, 880);
    place('ax_maquina', MACH.x, BELT.y, 890);
    const mon = place('ax_monitor', MON.x, MON.y, 700);
    void mon;
    const screen = new Container();
    screen.position.set(SCREEN.x, SCREEN.y);
    screen.zIndex = 701;
    screen.eventMode = 'none';
    const scanLine = new Graphics().rect(-SCREEN.w / 2, -2, SCREEN.w, 4).fill({ color: 0x7dff9a, alpha: 0.7 });
    const ghost = new Sprite();
    ghost.anchor.set(0.5);
    // "negativo" azulado: o que é escuro fica claro, como no raio-x de verdade
    const xray = new ColorMatrixFilter();
    xray.matrix = [-0.09, -0.177, -0.033, 0, 0.35, -0.27, -0.531, -0.099, 0, 0.95, -0.3, -0.59, -0.11, 0, 1, 0, 0, 0, 1, 0];
    ghost.filters = [xray];
    ghost.alpha = 0.9;
    const dentro = new Text({ text: '', style: { fontFamily: 'sans-serif', fontSize: 34 } });
    dentro.anchor.set(0.5);
    dentro.alpha = 0.75;
    const vazio = new Text({ text: 'RAIO-X', style: { fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 30, fontWeight: '800', fill: 0x2f56c4 } });
    vazio.anchor.set(0.5);
    screen.addChild(ghost, dentro, vazio, scanLine);
    actors.addChild(screen);

    const onBelt = [];   // { it, tray }
    ctx.dropZones.push({
      x1: BELT.left, x2: MACH.left - 20, y1: SURF - 260, y2: BELT.y,
      onDrop: (it) => {
        const x = Math.max(BELT.left + 60, Math.min(MACH.left - 90, it.sprite.x));
        ctx.dropItemAt(it, x, SURF - 6, SURF - 6);
        const tray = place('ax_bandeja', x, SURF + 2, 881);
        it.sprite.zIndex = 882;
        onBelt.push({ it, tray });
        sfx.drop();
      },
    });

    // Portal detector de metais
    place('ax_portal', GATE.x, GATE.y, GATE.y + 5);
    const lamp = new Graphics().circle(0, 0, 22).fill(0xffffff);
    lamp.position.set(GATE.x, GATE.y - 500 + 70);
    lamp.zIndex = GATE.y + 6;
    lamp.eventMode = 'none';
    actors.addChild(lamp);
    const glow = new Graphics().circle(0, 0, 70).fill({ color: 0xffffff, alpha: 0.35 }).circle(0, 0, 44).fill({ color: 0xffffff, alpha: 0.4 });
    glow.position.copyFrom(lamp.position);
    glow.zIndex = GATE.y + 5.5;
    glow.eventMode = 'none';
    actors.addChild(glow);
    const G = { color: 0x7dff9a, t: 0 };
    const lastX = new Map();
    const cool = new Map();
    const portal = (c) => {
      if ((cool.get(c) || 0) > 0) return;
      cool.set(c, 2.5);
      if (c.item) {
        G.color = 0xff4d4d; G.t = 2;
        [0, 0.15, 0.3, 0.45].forEach((d) => setTimeout(() => sfx.pop(), d * 1000));
        say(c, 'Píííí! Coloque as coisas na esteira!');
      } else {
        G.color = 0x7dff9a; G.t = 1.5;
        sfx.caixa();
        c.cheer();
        say(c, 'Pode passar! Boa viagem!');
        burst(GATE.x, GATE.y - 420, { n: 12, colors: [0x7dff9a, 0xffffff], spread: [60, 20], vy: [-140, -40], gravity: 300, life: [0.5, 0.9] });
      }
    };

    let scanning = null;
    let beep = 0;
    ctx.updaters.push((dt, time) => {
      // esteira: bandejas andando para a direita, entrando e saindo da máquina
      scanning = null;
      for (let i = onBelt.length - 1; i >= 0; i--) {
        const b = onBelt[i];
        const it = b.it;
        if (it.holder || it.flying || it.sprite.destroyed || Math.abs(it.sprite.y - (SURF - 6)) > 4) {
          b.tray.destroy();
          it.sprite.visible = true;
          onBelt.splice(i, 1);
          continue;
        }
        // não encosta na bandeja da frente
        const ahead = onBelt.filter((o) => o !== b && o.it.sprite.x > it.sprite.x).reduce((m, o) => Math.min(m, o.it.sprite.x), Infinity);
        const stop = Math.min(BELT.right - 80, ahead - 160);
        if (it.sprite.x < stop) it.sprite.x = Math.min(stop, it.sprite.x + 150 * dt);
        it.sprite.zIndex = 882;
        b.tray.x = it.sprite.x;
        const inside = it.sprite.x > MACH.left && it.sprite.x < MACH.right;
        it.sprite.visible = b.tray.visible = !inside;
        if (inside) scanning = it;
      }
      // monitor
      if (scanning) {
        if (ghost.texture !== scanning.sprite.texture) {
          ghost.texture = scanning.sprite.texture;
          const s = Math.min(SCREEN.w * 0.7 / scanning.sprite.width, SCREEN.h * 0.75 / scanning.sprite.height, 2.2);
          ghost.width = scanning.sprite.width * s;
          ghost.height = scanning.sprite.height * s;
          dentro.text = DENTRO[scanning.type] || '';
        }
        ghost.visible = dentro.visible = true;
        vazio.visible = false;
        scanLine.visible = true;
        scanLine.y = Math.sin(time * 4) * SCREEN.h * 0.42;
        beep -= dt;
        if (beep <= 0) { beep = 0.5; sfx.click(); }
      } else {
        ghost.visible = dentro.visible = scanLine.visible = false;
        vazio.visible = true;
        vazio.alpha = 0.5 + Math.sin(time * 2) * 0.2;
      }
      // portal: quem atravessa (andando ou carregado) acende a luz
      for (const c of ctx.chars) {
        cool.set(c, Math.max(0, (cool.get(c) || 0) - dt));
        const x = c.root.x;
        const prev = lastX.get(c);
        lastX.set(c, x);
        if (prev == null || c.seat) continue;
        if ((prev - GATE.x) * (x - GATE.x) < 0 && c.root.y > GATE.y - 140 && c.root.y < GATE.y + 70) portal(c);
      }
      G.t = Math.max(0, G.t - dt);
      lamp.tint = G.t > 0 ? G.color : 0x9aa6b2;
      glow.tint = G.color;
      glow.visible = G.t > 0 && (time * 6) % 1 < 0.7;
    });

    // uma mala esperando na esteira
    const m = ctx.spawnItem('mala', BELT.left + 120, SURF - 6);
    let placed = false;
    ctx.updaters.push(() => {
      if (placed) return;
      placed = true;
      ctx.dropItemAt(m, BELT.left + 120, SURF - 6, SURF - 6);
      onBelt.push({ it: m, tray: place('ax_bandeja', BELT.left + 120, SURF + 2, 881) });
    });
    // Crianças (quem vem pela porta traz a turma; as outras ficam no 👫)
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 500, 930);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 800, 955);
    theo.hold(ctx.spawnItem('mala', 0, 0));
    void lia;
  },
};
