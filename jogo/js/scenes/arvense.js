// Cena: Colégio Arvense (SGAN 914, Asa Norte). Prédio de tijolinho terracota com o
// letreiro "arvense". A porta amarela leva ao berçário (estruturas de madeira, biblioteca,
// teatrinho); a porta lilás, à sala de aula (lousa, tabuada, QVL); a porta azul, ao
// laboratório (microscópio, experiências); e o portão de madeira, à horta.
// Lá fora: árvores e as lixeiras do projeto Lixo Zero (solte itens nelas).
import { SKINS, HAIR_COLORS } from '../rig.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2540 };
export const ARVENSE_DOOR = 1100;
export const ARVENSE_AULA_DOOR = 1585; // porta lilás da sala de aula
export const ARVENSE_LAB_DOOR = 620;   // porta azul do laboratório
export const ARVENSE_HORTA_DOOR = 260; // portão da horta
const BINS = [
  { x: 2150, file: 'ar_lixeira_recicla', kind: 'recicla' },
  { x: 2300, file: 'ar_lixeira_organico', kind: 'organico' },
  { x: 2450, file: 'ar_lixeira_rejeito', kind: 'rejeito' },
];
// em qual lixeira vai cada coisa
const binFor = (it) => (it.def.food ? 'organico' : it.type === 'balao' ? 'rejeito' : 'recicla');

export default {
  id: 'arvense',
  title: 'Escola Arvense',
  emoji: '🏫',
  art: ['ar', 'hp'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 2600,
  walk: WALK,
  camX: 600,
  items: ['livro', 'bola', 'balao', 'picole', 'pipoca', 'camera'],
  tip: 'Toque nas portas: horta, laboratório, berçário ou sala de aula · Lixo Zero: arraste as coisas para a lixeira certa (comida no orgânico!)',

  async build(ctx) {
    const { sprite, place, far, backdrop, addGlow, burst, sfx, chars } = ctx;
    const farArt = sprite('far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    const ground = sprite('ground');
    ground.y = 670;
    backdrop.addChild(ground);

    place('ar_arvore', 70, 840, 700);
    place('hp_portao', ARVENSE_HORTA_DOOR, 832, 760);
    place('ar_arvore', 1950, 830, 700);
    place('ar_escola', 1100, 830, 600);
    ctx.addDoor({ x: ARVENSE_DOOR, y: 830, w: 180, h: 250, to: 'arvense-sala', arriveX: 260, label: 'Berçário', icon: '🧸' });
    ctx.addDoor({ x: ARVENSE_AULA_DOOR, y: 830, w: 170, h: 260, to: 'arvense-aula', arriveX: 260, label: 'Sala de aula', icon: '✏️' });
    ctx.addDoor({ x: ARVENSE_LAB_DOOR, y: 830, w: 170, h: 260, to: 'arvense-lab', arriveX: 330, label: 'Laboratório', icon: '🔬' });
    ctx.addDoor({ x: ARVENSE_HORTA_DOOR, y: 830, w: 210, h: 290, to: 'arvense-horta', arriveX: 380, label: 'Horta', icon: '🥕' });
    place('bush', 440, 1000);
    place('bush', 1650, 1000);
    for (const x of [420, 1850]) { place('lamp', x, 830, 820); addGlow(x + 25, 830 - 330 + 31, 320); }
    addGlow(1100, 640, 420, 0.4);

    // Lixo Zero
    place('ar_placa_lixo', 2300, 730, 740);
    for (const b of BINS) {
      const spr = place(b.file, b.x, 905, 900);
      b.spr = spr;
      b.wob = 0;
      ctx.dropZones.push({
        x1: b.x - 75, x2: b.x + 75, y1: 905 - 230, y2: 905 + 40,
        onDrop: (it) => {
          ctx.removeItem(it);
          b.wob = 1;
          if (binFor(it) === b.kind) {
            sfx.magic();
            burst(b.x, 905 - 220, { n: 22, colors: [0x3fae6a, 0xfcbd1e, 0xffffff], spread: [40, 10], vy: [-380, -200], gravity: 700 });
            for (const c of chars) if (!c.seat && !c.swim) c.cheer();
          } else {
            sfx.drop();
            burst(b.x, 905 - 200, { n: 8, colors: [0xcccccc], spread: [30, 10] });
          }
        },
      });
    }
    ctx.updaters.push((dt, time) => {
      for (const b of BINS) { b.wob *= Math.exp(-dt * 4); b.spr.rotation = Math.sin(time * 30) * 0.06 * b.wob; }
    });

    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 760, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1450, 955);
    lia.hold(ctx.spawnItem('livro', 0, 0));
    ctx.spawnItem('bola', 1700, 960);
    ctx.spawnItem('picole', 2000, 950);
  },
};
