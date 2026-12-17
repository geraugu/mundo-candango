// Cena: Torre de TV Digital — a "Flor do Cerrado", no alto do Colorado, ao norte
// do Lago Norte. Fuste branco, duas cúpulas de vidro e, do lado, a rampa de
// asa-delta: tocar na asa abre o minijogo de voar até a Esplanada.
import { Container, Rectangle } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2740 };
const TOWER = { x: 980, base: 830 };
export const RAMPA = { x: 2200 };     // onde a turma aparece ao voltar do voo

export default {
  id: 'torre-digital',
  title: 'Torre Digital',
  emoji: '🪂',
  art: ['td'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 2800,
  walk: WALK,
  camX: 500,
  items: ['balao', 'picole', 'pipoca', 'camera'],
  tip: 'Toque na asa-delta para voar até a Esplanada · toque nas cúpulas da torre para acender as luzes',

  async build(ctx) {
    const { sprite, place, far, backdrop, lights, addGlow, burst, sfx, actors } = ctx;

    const farArt = sprite('td_far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    const ground = sprite('td_ground');
    ground.y = 670;
    const torre = sprite('td_torre', 0.5, 1);
    torre.position.set(TOWER.x, TOWER.base);
    torre.scale.set(torre.scale.x * 0.82, torre.scale.y * 0.82);   // as cúpulas cabem na tela
    backdrop.addChild(ground, torre);
    const luz = sprite('td_torre_luz', 0.5, 1);
    luz.position.copyFrom(torre.position);
    luz.scale.copyFrom(torre.scale);
    lights.addChild(luz);

    place('td_placa', 260, 850, 700);
    place('td_ipe', 560, 820, 780);
    place('td_ipe', 1560, 815, 775).scale.x *= -1;
    place('cupinzeiro', 1760, 845);
    place('canela_ema', 420, 860);
    for (const [x, y] of [[150, 1000], [820, 996], [1400, 1000], [1950, 998], [2650, 1000]]) place('capim', x, y, 1000);
    for (const x of [1240, 1880]) { place('lamp', x, 830, 820); addGlow(x + 25, 830 - 330 + 31, 320); }

    // Toque nas cúpulas: elas brilham e soltam estrelinhas
    let flash = 0;
    const domes = new Container();
    domes.position.set(TOWER.x, TOWER.base);
    domes.hitArea = new Rectangle(-320, -740 + 160, 640, 260);
    domes.zIndex = 1;
    actors.addChild(domes);
    ctx.onTap(domes, () => {
      flash = 1.2;
      sfx.magic();
      for (const [dx, dy] of [[-172, -460], [180, -540]]) {
        burst(TOWER.x + dx, TOWER.base + dy, { n: 18, colors: [0xffd166, 0xffffff, 0x8fd3ff], spread: [90, 40], vy: [-160, -40], life: [0.8, 1.4] });
      }
    });
    ctx.updaters.push((dt) => {
      flash = Math.max(0, flash - dt);
      torre.tint = flash > 0 && Math.sin(flash * 20) > 0 ? 0xfff2b0 : 0xffffff;
    });

    // Rampa de asa-delta, com a asa pronta para sair
    place('td_rampa', 2380, 845, 760);
    const asa = place('td_asa', 2170, 672, 770, 0.5, 1);
    asa.rotation = 0.1;
    ctx.updaters.push((dt, time) => { asa.rotation = 0.1 + Math.sin(time * 1.6) * 0.02; });
    ctx.addDoor({ x: 2170, y: 700, w: 340, h: 260, to: 'asadelta', icon: '🪂', label: 'Voar' });

    // Crianças
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 1300, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1650, 950);
    lia.hold(ctx.spawnItem('balao', 0, 0));
  },
};
