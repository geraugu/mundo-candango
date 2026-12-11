// Cena: Parque Nacional de Brasília — Água Mineral.
// Trilha de terra vermelha no cerrado, bicicletas, piscina de água corrente,
// buritis, quiosque e os bichos do parque (macaco-prego, capivara).
import { SKINS, HAIR_COLORS } from '../rig.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2940 };
const TRAIL = { top: 892, bottom: 980, left: 60, right: 2940 }; // bicicleta só anda na trilha
const POOL = { x: 2130, y: 880, w: 700 };                        // pé da borda da frente

export default {
  id: 'agua-mineral',
  title: 'Água Mineral',
  emoji: '🚲',
  art: ['am'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 3000,
  walk: WALK,
  camX: 300,
  tip: 'Solte uma criança na bicicleta e toque na trilha para pedalar · leve até a piscina para nadar · cuidado com o macaco: ele adora picolé! · toque na placa da Trilha para o passeio de bicicleta',

  async build(ctx) {
    const { sprite, place, far, backdrop, lights, addGlow, rand } = ctx;

    const farArt = sprite('am_far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    const ground = sprite('am_ground');
    ground.y = 670;
    backdrop.addChild(ground);

    // Entrada
    place('am_portal', 250, 800, 790);
    place('am_quiosque', 610, 805, 795);
    place('lamp', 420, 820);
    place('bike_rack', 860, 905, 880);
    place('am_placa_macaco', 1020, 820);

    // Trilha no cerrado
    place('arvore_torta', 1230, 800, 780);
    place('cupinzeiro', 1380, 840);
    place('am_trilha', 1480, 828);
    // A placa da trilha abre o minijogo de pedalar na trilha do cerrado
    ctx.addDoor({ x: 1480, y: 860, w: 200, h: 240, to: 'trilha', icon: '🚲', label: 'Trilha' });
    place('pequizeiro', 1640, 790, 770);
    place('canela_ema', 1110, 845);
    place('canela_ema', 1560, 860);
    for (const [x, y] of [[180, 1000], [700, 995], [1300, 1000], [1900, 998], [2620, 1000], [2880, 996]]) place('capim', x, y, 1000);

    // Piscina com buritis em volta
    place('buriti', 1720, 815, 760);
    place('buriti', 2540, 812, 760);
    place('buriti', 1800, 800, 750).scale.set(0.8);
    place('am_pool', POOL.x, POOL.y, 790);
    place('am_pool_front', POOL.x, POOL.y + 4, 874);
    ctx.addPool({ x1: POOL.x - POOL.w / 2 + 30, x2: POOL.x + POOL.w / 2 - 30, top: 806, bottom: 868, exitY: 905 });
    // a água corrente brilha
    const shine = ctx.sprite('am_pool', 0.5, 1);
    shine.position.set(POOL.x, POOL.y);
    shine.zIndex = 791;
    shine.alpha = 0;
    shine.eventMode = 'none';
    ctx.actors.addChild(shine);
    ctx.updaters.push((dt, time) => { shine.alpha = 0.18 + Math.sin(time * 2.2) * 0.12; shine.x = POOL.x + Math.sin(time * 1.3) * 6; });

    // Mais cerrado depois da piscina
    place('arvore_torta', 2760, 800, 780).scale.set(-1, 1);
    place('cupinzeiro', 2900, 845);
    place('lamp', 2620, 830);

    // Bicicletas no bicicletário
    const bikes = [ctx.addBike(800, 935, 0xe63946, TRAIL), ctx.addBike(960, 945, 0x1f8fd6, TRAIL)];

    // Luzes noturnas
    addGlow(420 + 25, 820 - 330 + 31, 320);
    addGlow(2620 + 25, 830 - 330 + 31, 320);
    addGlow(610, 650, 300, 0.4); // quiosque
    addGlow(POOL.x, 840, 700, 0.18); // reflexo na água

    // Crianças
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 640, 930);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 960, 945);
    theo.sitOn(bikes[1].seat);
    lia.hold(ctx.spawnItem('picole', 0, 0));
    ctx.spawnItem('bola', 2000, 960);

    // Bichos do cerrado (desenhados no Figma, página "Água Mineral")
    const frames = (dir) => ctx.loadFrames([1, 2, 3, 4, 5, 6].map((i) => `assets/${dir}/andar_0${i}.png`));
    const [fMacaco, fCapivara] = await Promise.all([frames('macaco'), frames('capivara')]);
    ctx.addAnimal({ name: 'Capivara', frames: fCapivara, width: 340, footY: 0.92, x: 2300, y: 960, speed: 60, swims: true,
      area: { top: 800, bottom: 985, left: 1600, right: 2940 } });
    const macaco = ctx.addAnimal({ name: 'Macaco-prego', frames: fMacaco, width: 220, footY: 0.92, x: 1150, y: 900, speed: 120, fps: 12,
      area: { top: 810, bottom: 985, left: 80, right: 1750 } });
    monkeyThief(ctx, macaco, { tree: { x: 1235, y: 905 } });
  },
};

// O macaco-prego da Água Mineral rouba lanche! Chega de fininho em quem está com
// picolé, pega e foge para comer embaixo da árvore. Tocar nele faz largar.
function monkeyThief(ctx, m, { tree }) {
  const { sfx, clamp } = ctx;
  let state = 'roam';
  let prey = null;
  let loot = null;
  let timer = 10;   // dá um tempinho antes do primeiro roubo
  const holder = {
    get root() { return m.root; },
    get facing() { return m.facing; },
    releaseItem() {
      const it = loot;
      if (!it) return null;
      loot = null;
      it.holder = null;
      it.sprite.scale.set(it.baseScale);
      state = 'roam';
      timer = 8;
      return it;
    },
  };
  const dropLoot = () => {
    const it = holder.releaseItem();
    if (!it) return;
    ctx.dropItemAt(it, m.root.x + m.facing * 40, m.root.y - 80, clamp(m.root.y, ctx.WALK.top, ctx.WALK.bottom));
    sfx.drop();
  };
  m.onPoke = () => { if (loot) { dropLoot(); m.walkTo(clamp(m.root.x - m.facing * 400, m.area.left, m.area.right), m.root.y); } };
  m.onPickUp = dropLoot;

  ctx.updaters.push((dt) => {
    if (m.held) return;
    timer -= dt;
    if (state === 'roam' && timer <= 0) {
      timer = 2;
      prey = ctx.chars.find((c) => c.item?.def.food && !c.seat && !c.swim && c.pose !== 'held' && Math.abs(c.root.x - m.root.x) < 900);
      if (prey) { state = 'stalk'; m.speed = 230; }
    }
    if (state === 'stalk') {
      if (!prey.item?.def.food || prey.seat || prey.swim || prey.pose === 'held') { state = 'roam'; m.speed = 120; return; }
      const side = prey.root.x > m.root.x ? -1 : 1;
      m.walkTo(prey.root.x + side * 70, prey.root.y + 4);
      if (Math.hypot(prey.root.x + side * 70 - m.root.x, prey.root.y - m.root.y) < 30) {
        loot = prey.releaseItem();               // roubou!
        loot.holder = holder;
        loot.baseScale = loot.sprite.scale.x;
        loot.sprite.anchor.set(loot.def.grip[0], loot.def.grip[1]);
        m.root.addChild(loot.sprite);
        prey.cheer();
        sfx.whoosh(); sfx.pop();
        state = 'flee';
        m.speed = 320;
        m.walkTo(tree.x + (Math.random() - 0.5) * 120, tree.y);
      }
    }
    if (loot) {
      loot.sprite.scale.set(loot.baseScale * 0.75);
      loot.sprite.position.set(m.facing * m.width * 0.25, -m.width * 0.25 - m.spr.y * -1);
      loot.sprite.rotation = m.facing * 1.2;
      if (state === 'flee' && !m.target) { state = 'eat'; timer = 7; }
      if (state === 'eat') {
        m.target = null; m.rest = 1;             // sentado comendo
        m.hop = Math.max(m.hop, Math.sin(timer * 6) > 0.9 ? 0.3 : 0); // mastigando, todo feliz
        if (timer <= 0) {                        // comeu tudo
          const it = loot;
          holder.releaseItem();
          it.sprite.destroy();
          ctx.items.splice(ctx.items.indexOf(it), 1);
          sfx.magic();
          m.speed = 120;
        }
      }
    } else if (state !== 'stalk') { state = 'roam'; m.speed = 120; }
  });
}
