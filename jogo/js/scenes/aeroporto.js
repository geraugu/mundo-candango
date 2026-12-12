// Cena: Aeroporto de Brasília (Presidente Juscelino Kubitschek) visto de fora, na ponta
// do braço sul do Lago Paranoá. É por aqui que se chega pelo mapa: a calçada da
// fachada, a rua do embarque com o táxi (solte as crianças nas janelas e toque no
// carro: ele buzina, dá uma volta e para de novo) e aviõezinhos passando no céu.
// A porta EMBARQUE leva ao saguão (check-in); a DESEMBARQUE, à esteira de malas.
// Depois vêm: elevador → raio-x → sala de embarque → avião na pista.
import { Container, Rectangle } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { PORTA } from './aeroporto-portas.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 2940 };
const TAXI = { x: 470, y: 990, w: 760, h: 360, px: 380, py: 356 }; // pivô: entre as rodas, no chão
const TAXI_SEATS = [{ x: 285, y: 236 }, { x: 470, y: 236 }];

export default {
  id: 'aeroporto',
  title: 'Aeroporto',
  emoji: '✈️',
  art: ['af'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 3000,
  walk: WALK,
  camX: 500,
  items: ['mala', 'passagem', 'picole', 'balao', 'camera'],
  tip: 'Entre pela porta EMBARQUE para fazer o check-in · solte as crianças nas janelas do táxi e toque no carro · toque no aviãozinho no céu',

  async build(ctx) {
    const { sprite, place, far, backdrop, actors, lights, addGlow, burst, sfx, rand } = ctx;

    const farArt = sprite('af_far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    const ground = sprite('af_ground');
    ground.y = 670;
    backdrop.addChild(ground);

    // Fachada do terminal: portas EMBARQUE e DESEMBARQUE
    place('af_terminal', 1500, 790, 600);
    const luz = sprite('af_terminal_luz', 0.5, 1);
    luz.position.set(1500, 790);
    lights.addChild(luz);
    ctx.addDoor({ x: PORTA.fachadaEmbarque, y: 790, w: 220, h: 240, to: 'aeroporto-saguao', arriveX: PORTA.saguaoEntrada, label: 'Embarque', icon: '🛫' });
    ctx.addDoor({ x: PORTA.fachadaDesembarque, y: 790, w: 220, h: 240, to: 'aeroporto-saguao', arriveX: PORTA.saguaoMalas, label: 'Desembarque', icon: '🛬' });

    // Bancos, postes e a placa do táxi
    for (const x of [1600, 2600]) {
      place('bench', x, 880);
      ctx.seats.push(
        { kind: 'bench', x: x - 45, hipY: 806, z: 881, standY: 895, who: null },
        { kind: 'bench', x: x + 45, hipY: 806, z: 881, standY: 895, who: null },
      );
    }
    for (const x of [260, 1350, 2400]) { place('lamp', x, 860, 850); addGlow(x + 25, 860 - 330 + 31, 320); }
    place('af_placa_taxi', 900, 905, 905);

    // Malas na calçada, perto da porta
    for (let i = 0; i < 3; i++) ctx.spawnItem('mala', 1250 + i * 95, 880, 880 + i * 12);

    // ------------------------------------------------------------- o táxi
    const back = sprite('af_taxi_fundo', TAXI.px / TAXI.w, TAXI.py / TAXI.h);
    const front = sprite('af_taxi', TAXI.px / TAXI.w, TAXI.py / TAXI.h);
    back.zIndex = 990;
    front.zIndex = 992;
    back.eventMode = front.eventMode = 'none';
    actors.addChild(back, front);
    const seats = TAXI_SEATS.map((s) => ({ kind: 'taxi', x: 0, hipY: 0, z: 991, standY: WALK.bottom, who: null, lx: s.x - TAXI.px, ly: s.y - TAXI.py, facing: 1 }));
    ctx.seats.push(...seats);
    const hit = new Container();
    hit.hitArea = new Rectangle(-TAXI.px + 20, -TAXI.py + 150, TAXI.w - 40, TAXI.h - 150);
    hit.zIndex = 993;
    actors.addChild(hit);
    const T = { x: TAXI.x, v: 0, state: 'parked', shake: 0 };
    ctx.onTap(hit, () => {
      sfx.buzina();
      T.shake = 1;
      if (T.state === 'parked' && seats.some((s) => s.who)) { T.state = 'go'; seats.forEach((s) => s.who?.cheer?.()); }
    });

    // ------------------------------------------------- aviãozinho no céu
    const plane = sprite('af_aviaozinho', 0.5, 0.5);
    plane.zIndex = 40;
    actors.addChild(plane);
    const PL = { x: -400, y: 200, wait: 2 };
    ctx.onTap(plane, () => { sfx.jet(1.2); burst(plane.x - 150, plane.y + 20, { n: 10, colors: [0xffffff, 0xdddddd], spread: [20, 10], vx: [-200, -80], vy: [-20, 20], gravity: 0, life: [0.6, 1] }); });

    ctx.updaters.push((dt, time) => {
      // táxi: arranca, some pela direita, volta pela esquerda e para no ponto
      if (T.state === 'go') {
        T.v = Math.min(900, T.v + 500 * dt);
        T.x += T.v * dt;
        if (T.x > ctx.WORLD_W + TAXI.w) { T.state = 'back'; T.x = -TAXI.w; T.v = 900; }
      } else if (T.state === 'back') {
        const rest = TAXI.x - T.x;
        T.v = Math.max(60, Math.min(900, Math.sqrt(2 * 600 * Math.max(0, rest))));
        T.x = Math.min(TAXI.x, T.x + T.v * dt);
        if (T.x >= TAXI.x) { T.x = TAXI.x; T.v = 0; T.state = 'parked'; T.shake = 0.6; sfx.buzina(); seats.forEach((s) => s.who?.cheer?.()); }
      }
      T.shake = Math.max(0, T.shake - dt * 1.5);
      const jig = Math.sin(time * 50) * 2 * (T.shake + (T.state === 'parked' ? 0 : 0.5));
      for (const s of [back, front, hit]) s.position.set(T.x, TAXI.y + (s === hit ? 0 : jig));
      for (const s of seats) { s.x = T.x + s.lx; s.hipY = TAXI.y + jig + s.ly; s.standY = WALK.bottom; }

      // aviãozinho atravessando o céu de tempos em tempos
      if (PL.wait > 0) { PL.wait -= dt; plane.visible = false; return; }
      plane.visible = true;
      PL.x += 260 * dt;
      PL.y -= 18 * dt;
      plane.position.set(PL.x, PL.y + Math.sin(time * 1.5) * 6);
      if (PL.x > ctx.WORLD_W + 400) { PL.x = -400; PL.y = rand(150, 260); PL.wait = rand(4, 9); }
    });

    // Crianças (a cena começa vazia: elas entram pelo 👫)
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 900, 930);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1250, 955);
    theo.hold(ctx.spawnItem('mala', 0, 0));
    void lia;
  },
};
