// Cena: Torre de TV — a Feira da Torre (barracas de artesanato e de caldo de cana),
// a pastelaria onde dá para ENTRAR, a torre com o elevador até o mirante e a
// Fonte Luminosa que muda de cor.
import { Container, Graphics, Rectangle } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { NATAL, pistaDePatinacao } from '../natal.js';

// No Natal a cena cresce para a direita: depois da fonte fica a pista de patinação no gelo.
const W = NATAL ? 4500 : 3000;
const PISTA_X = 3400;
const WALK = { top: 800, bottom: 985, left: 60, right: W - 60 };
const TOWER = { x: 1550, base: 830 };
const LIFT = { down: 822, up: 290 };          // base do elevador no chão e no mirante
const FONTE = { x: 2450, y: 740 };            // canto de cima da bacia (700x170)
export const PASTELARIA_DOOR = 820;           // x da porta da pastelaria (a cena de dentro volta para cá)

export default {
  id: 'torre',
  title: 'Torre de TV',
  emoji: '🗼',
  art: ['tv'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: W,
  walk: WALK,
  camX: 300,
  items: ['balao', 'pastel', 'caldo', 'picole', 'camera'],
  tip: `Toque na porta da pastelaria para entrar · solte uma criança no elevador da torre · toque na fonte para mudar as cores · toque nas barracas${NATAL ? ' · leve a turma até a pista de gelo (lá na direita) e toque no gelo para patinar' : ''}`,

  async build(ctx) {
    const { sprite, place, far, backdrop, lights, addGlow, burst, sfx, rand } = ctx;

    const farArt = sprite('tv_far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    const ground = sprite('tv_ground');
    ground.y = 670;
    const torre = sprite('tv_torre', 0.5, 1);
    torre.position.set(TOWER.x, TOWER.base);
    backdrop.addChild(ground, torre);
    const torreLuz = sprite('tv_torre_luz', 0.5, 1);
    torreLuz.position.copyFrom(torre.position);
    lights.addChild(torreLuz);

    place('tv_placa', 120, 840, 700);
    for (const x of [1990, 2880]) { place('lamp', x, 830, 820); addGlow(x + 25, 830 - 330 + 31, 320); }

    // Barraca de artesanato: capim dourado e sempre-vivas
    const art = place('tv_barraca_artesanato', 330, 840, 790);
    tapStall(ctx, art, () => {
      burst(330, 680, { n: 18, colors: [0xe2b13c, 0xffd166, 0xfff4e0], spread: [120, 30], vy: [-300, -120] });
      if (ctx.items.filter((i) => i.type === 'flor' && !i.holder).length < 4) ctx.spawnItem('flor', 330 + rand(-80, 80), 640, rand(900, 960));
    });
    // Barraca de caldo de cana
    const caldo = place('tv_barraca_caldo', 1130, 840, 790);
    tapStall(ctx, caldo, () => {
      burst(1170, 700, { n: 14, colors: [0xd7e87a, 0xb8c95a], spread: [40, 10], vy: [-260, -100] });
      if (ctx.items.filter((i) => i.type === 'caldo' && !i.holder).length < 4) ctx.spawnItem('caldo', 1130 + rand(-80, 80), 660, rand(900, 960));
    });

    // Pastelaria: a porta leva para dentro
    place('tv_pastelaria', 700, 830, 700);
    ctx.addDoor({ x: PASTELARIA_DOOR, y: 830, w: 150, h: 270, to: 'pastelaria', arriveX: 260 });
    addGlow(700, 620, 380, 0.4);

    elevador(ctx);
    fonteLuminosa(ctx);
    if (NATAL) pistaDePatinacao(ctx, PISTA_X);

    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 560, 930);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1000, 955);
    lia.hold(ctx.spawnItem('balao', 0, 0));
    ctx.spawnItem('pastel', 1300, 950);
  },
};

// tocar balança a barraca e chama fn
function tapStall(ctx, spr, fn) {
  spr.eventMode = 'static';
  spr.cursor = 'pointer';
  let wob = 0;
  ctx.onTap(spr, () => { wob = 1; ctx.sfx.pop(); fn(); });
  ctx.updaters.push((dt) => { wob *= Math.exp(-dt * 5); spr.rotation = Math.sin(wob * 20) * 0.03 * wob; });
}

// Elevador panorâmico: solte uma criança nele (ou toque) e ele sobe até o mirante.
function elevador(ctx) {
  const { sprite, actors, sfx, burst } = ctx;
  const car = new Container();
  car.addChild(sprite('tv_elevador', 0.5, 1));
  car.position.set(TOWER.x, LIFT.down);
  car.zIndex = 805;
  car.hitArea = new Rectangle(-60, -135, 120, 140);
  actors.addChild(car);
  const cable = new Graphics();
  cable.zIndex = 804;
  actors.addChild(cable);
  let state = 'down';   // down | up | top | goingDown
  let wait = 0;
  const seat = { kind: 'bench', x: TOWER.x, hipY: LIFT.down - 26, z: 806, standY: 905, who: null, onSit: () => { if (state === 'down') { state = 'up'; wait = 0.5; } } };
  ctx.seats.push(seat);
  ctx.onTap(car, () => {
    if (state === 'down') { state = 'up'; wait = 0.2; sfx.whoosh(); }
    else if (state === 'top') { state = 'goingDown'; sfx.whoosh(); }
  });
  ctx.updaters.push((dt) => {
    if (wait > 0) { wait -= dt; } else if (state === 'up') {
      car.y -= 130 * dt;
      if (car.y <= LIFT.up) {
        car.y = LIFT.up; state = 'top'; wait = 5; sfx.magic();
        burst(TOWER.x, LIFT.up - 120, { n: 24, colors: [0xffd166, 0xffffff, 0x8fd3ff], spread: [200, 30], vy: [-200, -60], gravity: 200 });
      }
    } else if (state === 'top') {
      state = 'goingDown';
    } else if (state === 'goingDown') {
      car.y += 130 * dt;
      if (car.y >= LIFT.down) { car.y = LIFT.down; state = 'down'; sfx.drop(); }
    }
    seat.hipY = car.y - 26;
    cable.clear().moveTo(TOWER.x, 40).lineTo(TOWER.x, car.y - 128).stroke({ width: 4, color: 0x5b6b7a });
  });
}

// Fonte Luminosa: jatos que dançam e mudam de cor; dá para nadar na bacia.
function fonteLuminosa(ctx) {
  const { place, actors, sfx, burst, rand } = ctx;
  place('tv_fonte', FONTE.x + 350, FONTE.y + 170, 760);
  place('tv_fonte_frente', FONTE.x + 350, FONTE.y + 200, 905);
  ctx.addPool({ x1: FONTE.x + 60, x2: FONTE.x + 640, top: FONTE.y + 50, bottom: FONTE.y + 140, exitY: FONTE.y + 205 });
  const PALETTES = [[0x8fd3ff, 0xffffff], [0xff6b8a, 0xffd166], [0x9fe07a, 0x6be3ff], [0xa77ae6, 0xff8fd1], [0xffd166, 0xff8a3a]];
  let pal = 0, mode = 0, boost = 0;
  const jets = new Graphics();
  jets.zIndex = 770;
  actors.addChild(jets);
  const hit = new Container();
  hit.position.set(FONTE.x, FONTE.y);
  hit.hitArea = new Rectangle(0, -260, 700, 300);
  hit.zIndex = 765;
  actors.addChild(hit);
  ctx.onTap(hit, () => {
    pal = (pal + 1) % PALETTES.length;
    mode = (mode + 1) % 3;
    boost = 1;
    sfx.magic();
    burst(FONTE.x + 350, FONTE.y + 40, { n: 30, colors: PALETTES[pal], spread: [260, 20], vy: [-520, -260], gravity: 1200, life: [0.7, 1.1] });
  });
  const N = 7;
  ctx.updaters.push((dt, time) => {
    boost *= Math.exp(-dt * 1.5);
    jets.clear();
    const [c1, c2] = PALETTES[pal];
    for (let i = 0; i < N; i++) {
      const k = i - (N - 1) / 2;
      const bx = FONTE.x + 350 + k * 78;
      const by = FONTE.y + 70;
      let h = 150;
      if (mode === 0) h = 150 + Math.sin(time * 2 + i * 0.6) * 60;
      if (mode === 1) h = 120 + (Math.sin(time * 3) > 0 ? (i % 2 ? 140 : 40) : (i % 2 ? 40 : 140));
      if (mode === 2) h = 260 - Math.abs(k) * 55 + Math.sin(time * 4) * 20;
      h *= 1 + boost * 0.6;
      const lean = k * 10;
      jets.moveTo(bx, by).quadraticCurveTo(bx + lean, by - h * 1.6, bx + lean * 2, by - 6)
        .stroke({ width: 10, color: i % 2 ? c1 : c2, alpha: 0.75, cap: 'round' });
      jets.circle(bx + lean * 2 + rand(-6, 6), by - 4, 6).fill({ color: 0xffffff, alpha: 0.7 });
    }
  });
}
