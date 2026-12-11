// Cena: Planetário de Brasília (Eixo Monumental, perto da Torre de TV). Cúpula branca;
// a porta leva para dentro da cúpula. Lá fora: telescópio e a Torre ao fundo.
import { Container, Rectangle } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2540 };
export const PLANETARIO_DOOR = 1300;

export default {
  id: 'planetario',
  title: 'Planetário',
  emoji: '🔭',
  art: ['ar', 'pl', 'tv'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 2600,
  walk: WALK,
  camX: 700,
  items: ['balao', 'picole', 'pipoca', 'camera'],
  tip: 'Toque na porta para entrar na cúpula e ver as estrelas · toque no telescópio',

  async build(ctx) {
    const { sprite, place, far, backdrop, addGlow, burst, sfx, rand, actors } = ctx;
    const farArt = sprite('tv_far');
    farArt.y = 330;
    const torre = sprite('tv_torre', 0.5, 1);
    torre.scale.set(torre.scale.x * 0.5, torre.scale.y * 0.5);
    torre.position.set(260, 640);
    far.addChild(farArt, torre, ...ctx.clouds);
    const ground = sprite('tv_ground');
    ground.y = 670;
    backdrop.addChild(ground);

    place('pl_placa', 330, 840, 700);
    place('ar_arvore', 620, 830, 690);
    place('pl_predio', 1300, 830, 600);
    ctx.addDoor({ x: PLANETARIO_DOOR, y: 830, w: 170, h: 170, to: 'planetario-cupula', arriveX: 260 });
    for (const x of [760, 1880, 2450]) { place('lamp', x, 830, 820); addGlow(x + 25, 830 - 330 + 31, 320); }
    addGlow(1300, 560, 700, 0.35);

    // Telescópio: toque e ele aponta para outro lugar do céu
    const T = { x: 2120, y: 905 };
    place('pl_telescopio', T.x, T.y, 890);
    const tubo = place('pl_tubo', T.x, T.y - 280 + 160, 891, 0.45, 0.5);
    tubo.rotation = -0.6;
    let aim = -0.6;
    const hit = new Container();
    hit.position.set(T.x, T.y);
    hit.hitArea = new Rectangle(-110, -320, 220, 330);
    hit.zIndex = 892;
    actors.addChild(hit);
    ctx.onTap(hit, () => {
      aim = -rand(0.3, 1.2);
      sfx.magic();
      setTimeout(() => {
        const tip = { x: T.x + Math.cos(aim) * 110, y: T.y - 120 + Math.sin(aim) * 110 };
        burst(tip.x + Math.cos(aim) * 60, tip.y + Math.sin(aim) * 60, { n: 16, colors: [0xffd166, 0xffffff, 0x8fd3ff], spread: [30, 30], vy: [-160, -40], gravity: 0, life: [0.8, 1.2] });
      }, 450);
    });
    ctx.updaters.push((dt) => { tubo.rotation += (aim - tubo.rotation) * Math.min(1, dt * 4); });

    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 1000, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1600, 955);
    lia.hold(ctx.spawnItem('balao', 0, 0));
  },
};
