// Cena: Superquadra (SQS 308) — bloco com pilotis, parquinho, ipê, cesta de basquete.
import { Container, Rectangle } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';

const IPE_COLORS = [0xf7c815, 0xf06cb4, 0xffffff, 0xa77ae6];

export default {
  id: 'superquadra',
  title: 'Superquadra',
  emoji: '🏢',
  worldW: 2600,
  walk: { top: 800, bottom: 985, left: 60, right: 2540 },
  camX: 520,

  async build(ctx) {
    const { sprite, place, actors, far, backdrop, lights, addGlow, burst, sfx } = ctx;

    const farArt = sprite('far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    const ground = sprite('ground');
    ground.y = 670;
    const building = sprite('building');
    building.position.set(200, 160);
    backdrop.addChild(ground, building);

    place('sign', 110, 805);
    place('lamp', 760, 830);
    place('lamp', 1660, 830);
    place('bench', 1150, 900);
    place('slide', 2130, 805);
    place('swing_frame', 2420, 820);
    place('bush', 640, 1000);
    place('bush', 2260, 1000);
    ctx.addHoop(440, 840);

    // Ipê (toque troca a cor das flores)
    const ipe = new Container();
    ipe.position.set(1900, 765);
    ipe.zIndex = 765;
    const ipeFlowers = sprite('ipe_flowers', 0.5, 1);
    ipeFlowers.tint = IPE_COLORS[0];
    ipe.addChild(sprite('ipe_trunk', 0.5, 1), ipeFlowers);
    ipe.hitArea = new Rectangle(-200, -460, 400, 460);
    actors.addChild(ipe);
    let ipeIndex = 0;
    ctx.onTap(ipe, () => {
      ipeIndex = (ipeIndex + 1) % IPE_COLORS.length;
      ipeFlowers.tint = IPE_COLORS[ipeIndex];
      burst(1900, 465, { colors: [IPE_COLORS[ipeIndex]], spread: [170, 80] });
      sfx.magic();
    });

    // Balanço (o assento é animado e dá para sentar nele)
    const SWING_LEN = 156;
    const swing = new Container();
    swing.position.set(2420, 512);
    swing.zIndex = 821;
    swing.addChild(sprite('swing_seat', 0.5, 0));
    swing.hitArea = new Rectangle(-45, 0, 90, 180);
    actors.addChild(swing);
    let swingAmp = 0.1;
    ctx.onTap(swing, () => { swingAmp = 0.5; sfx.whoosh(); });

    const swingSeat = { kind: 'swing', x: 2420, hipY: 512 + SWING_LEN, z: 822, standY: 860, who: null, onSit: () => { swingAmp = Math.max(swingAmp, 0.3); } };
    ctx.seats.push(
      { kind: 'bench', x: 1105, hipY: 826, z: 901, standY: 915, who: null },
      { kind: 'bench', x: 1195, hipY: 826, z: 901, standY: 915, who: null },
      swingSeat,
    );
    ctx.updaters.push((dt, time) => {
      if (swingSeat.who) swingAmp += (0.32 - swingAmp) * dt;
      else swingAmp *= Math.exp(-dt * 0.5);
      swing.rotation = Math.sin(time * 1.9) * swingAmp;
      swingSeat.x = swing.x - Math.sin(swing.rotation) * SWING_LEN;
      swingSeat.hipY = swing.y + Math.cos(swing.rotation) * SWING_LEN;
      swingSeat.rot = swing.rotation;
    });

    // Luzes noturnas
    const winLights = sprite('building_lights');
    winLights.position.copyFrom(building.position);
    lights.addChild(winLights);
    addGlow(760 + 25, 830 - 330 + 31, 320);
    addGlow(1660 + 25, 830 - 330 + 31, 320);
    addGlow(905, 520, 420, 0.35); // portaria iluminada

    // Atores
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 880, 905);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1380, 950);

    // Tamanduá-bandeira desenhado no Figma (6 quadros de caminhada)
    const tamandua = await ctx.loadFrames([1, 2, 3, 4, 5, 6].map((i) => `assets/tamandua/andar_0${i}.png`));
    ctx.addAnimal({ name: 'Tamanduá', frames: tamandua, width: 330, footY: 0.905, x: 1560, y: 960 });

    ctx.spawnItem('bola', 720, 960);
    ctx.spawnItem('basquete', 600, 975);
    ctx.spawnItem('picole', 1290, 930);
    lia.hold(ctx.spawnItem('balao', 0, 0));
  },
};
