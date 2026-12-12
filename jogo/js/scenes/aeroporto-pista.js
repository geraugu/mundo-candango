// Cena (última etapa do aeroporto): a pista. Quem vem da sala de embarque já entra
// sentado no avião de janelões (o piloto vai para a cabine). Toque em "Decolar": o
// avião corre pela faixa, sobe, dá a volta e pousa de novo. Terminal de vidro, torre
// de controle e biruta ao fundo. A porta do terminal volta para a sala de embarque.
import { Container, Rectangle, Graphics, Text } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { PORTA } from './aeroporto-portas.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 3340 };
const GROUND = 790;            // faixa amarela: onde as rodas do avião andam
const GATE = PORTA.pista;      // centro do avião parado no portão
const PLANE = { w: 1600, h: 560, px: 800, py: 556 }; // pivô (rodas) no arquivo
// Assentos no avião (coordenadas do arquivo): janelões e a cabine do piloto.
const SEATS = [430, 630, 830, 1030].map((x) => ({ x, y: 405 })).concat([{ x: 1440, y: 358, pilot: true }]);
const TERMINAL_DOOR = 700;     // portas de vidro do terminal (voltam para a sala de embarque)
const STAIR = { x: 2304, y: 800 }; // escada encostada na porta (porta em x≈1278 do arquivo)

export default {
  id: 'aeroporto-pista',
  title: 'Pista do Aeroporto',
  emoji: '✈️',
  hidden: true,                // entra-se pela porta do portão 7, na sala de embarque
  art: ['ae'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: 3400,
  walk: WALK,
  camX: 1500,
  items: ['mala', 'camera', 'picole', 'balao', 'livro'],
  tip: 'Todo mundo a bordo! Toque em Decolar · arraste as crianças para outras janelas (ou para a cabine do piloto!) · toque na torre e na biruta · a porta do terminal volta para o embarque',

  async build(ctx) {
    const { sprite, place, far, backdrop, actors, lights, addGlow, burst, sfx, rand, clamp } = ctx;

    const farArt = sprite('ae_far');
    farArt.y = 330;
    far.addChild(farArt, ...ctx.clouds);
    const ground = sprite('ae_ground');
    ground.y = 670;
    backdrop.addChild(ground);

    // Terminal e torre de controle
    place('ae_terminal', 700, 800, 600);
    ctx.addDoor({ x: TERMINAL_DOOR, y: 800, w: 180, h: 180, to: 'aeroporto-embarque', arriveX: PORTA.embarquePortao - 150, label: 'Voltar' });
    const termLight = sprite('ae_terminal_luz', 0.5, 1);
    termLight.position.set(700, 800);
    lights.addChild(termLight);
    const TOWER = { x: 3120, y: 790 };
    const tower = place('ae_torre', TOWER.x, TOWER.y, 590);
    const towerTop = { x: TOWER.x, y: TOWER.y - 820 + 16 };
    const towerGlow = addGlow(towerTop.x, towerTop.y, 220, 0.8);
    const towerHit = new Container();
    towerHit.position.set(TOWER.x, TOWER.y);
    towerHit.hitArea = new Rectangle(-130, -830, 260, 830);
    towerHit.zIndex = 591;
    actors.addChild(towerHit);
    let towerBlink = 0;
    ctx.onTap(towerHit, () => {
      towerBlink = 1.6;
      sfx.aviso();
      burst(towerTop.x, towerTop.y, { n: 12, colors: [0xff5a5a, 0xffffff], spread: [20, 20], vy: [-120, -20], gravity: 0, life: [0.6, 1] });
    });
    void tower;

    // Placa do portão, bancos, postes
    place('ae_placa', 1250, 850);
    place('bench', 300, 905);
    place('bench', 950, 905);
    ctx.seats.push(
      { kind: 'bench', x: 255, hipY: 831, z: 906, standY: 920, who: null },
      { kind: 'bench', x: 345, hipY: 831, z: 906, standY: 920, who: null },
      { kind: 'bench', x: 905, hipY: 831, z: 906, standY: 920, who: null },
      { kind: 'bench', x: 995, hipY: 831, z: 906, standY: 920, who: null },
    );
    for (const x of [150, 1180]) { place('lamp', x, 830, 820); addGlow(x + 25, 830 - 330 + 31, 320); }

    // Carrinho de bagagem com malas
    place('ae_carrinho', 520, 960, 955);
    for (let i = 0; i < 3; i++) ctx.spawnItem('mala', 420 + i * 100, 860, 930);

    // Biruta: balança com o vento; toque e vem uma rajada
    const BIR = { x: 3290, y: 820 };
    place('ae_biruta_poste', BIR.x, BIR.y, 800);
    const sock = place('ae_biruta', BIR.x, BIR.y - 420 + 30, 801, 6 / 220, 40 / 80);
    sock.scale.x *= -1; // aponta para a esquerda (o vento vem do leste)
    const sockSX = sock.scale.x;
    let gust = 0;
    const birHit = new Container();
    birHit.position.set(BIR.x, BIR.y);
    birHit.hitArea = new Rectangle(-240, -440, 300, 440);
    birHit.zIndex = 802;
    actors.addChild(birHit);
    ctx.onTap(birHit, () => { gust = 1; sfx.whoosh(); });

    // ------------------------------------------------------------- o avião
    const back = sprite('ae_aviao_fundo', PLANE.px / PLANE.w, PLANE.py / PLANE.h);
    const front = sprite('ae_aviao', PLANE.px / PLANE.w, PLANE.py / PLANE.h);
    back.zIndex = 770;
    front.zIndex = 780;
    back.eventMode = front.eventMode = 'none';
    actors.addChild(back, front);
    const seats = SEATS.map((s) => ({ kind: 'plane', x: 0, hipY: 0, z: 775, standY: 0, who: null, lx: s.x - PLANE.px, ly: s.y - PLANE.py, pilot: s.pilot }));
    ctx.seats.push(...seats);
    seats.find((s) => s.pilot).onSit = (c) => { if (c.look.job === 'piloto') setTimeout(() => comandante(c), 400); };
    // luz que pisca na cauda (à noite)
    const strobe = addGlow(0, 0, 160, 0);
    const stair = place('ae_escada', STAIR.x, STAIR.y, 785);
    const stairX0 = STAIR.x;
    let stairX = stairX0;
    let stairTarget = stairX0;

    // Botão "Decolar"
    const badge = new Container();
    const t = new Text({ text: '✈️ Decolar!', style: { fontFamily: 'Baloo 2, ui-rounded, system-ui, sans-serif', fontSize: 38, fontWeight: '800', fill: 0x2b2340 } });
    t.anchor.set(0.5);
    const bw = t.width + 48;
    badge.addChild(new Graphics().roundRect(-bw / 2, -34, bw, 68, 34).fill(0xffd23f).stroke({ width: 5, color: 0x2b2340 }), t);
    badge.zIndex = 99990;
    actors.addChild(badge);

    const P = { x: GATE, y: GROUND, rot: 0, v: 0, state: 'gate', t: 0, shake: 0 };
    const takeOff = () => {
      if (P.state !== 'gate') return;
      sfx.aviso();
      P.state = 'push';
      P.t = 1.2;
      stairTarget = stairX0 - 420;
      badge.visible = false;
    };
    ctx.onTap(badge, takeOff);
    // Profissão: o piloto na cabine avisa os passageiros e decola sozinho;
    // fora da cabine, pede para ser levado até lá.
    const cabine = () => seats.find((s) => s.pilot);
    const comandante = (c) => {
      if (P.state !== 'gate') { ctx.say(c, 'Estamos voando! Olhem pela janela!'); return; }
      ctx.say(c, 'Aqui fala o comandante! Apertem os cintos!');
      sfx.aviso();
      setTimeout(() => { if (cabine().who === c) takeOff(); }, 2600);
    };
    ctx.jobActions.piloto = (c) => {
      if (c.seat === cabine()) comandante(c);
      else { ctx.say(c, 'Me leve para a cabine do avião!'); sfx.aviso(); }
    };
    // tocar na cauda ou no nariz: o avião "liga" os motores
    for (const [x0, w] of [[60, 280], [1340, 240]]) {
      const hit = new Container();
      hit.hitArea = new Rectangle(x0 - PLANE.px, (x0 < 400 ? 10 : 170) - PLANE.py, w, x0 < 400 ? 180 : 280);
      hit.zIndex = 781;
      actors.addChild(hit);
      ctx.onTap(hit, () => { P.shake = 1; sfx.jet(0.6); });
      ctx.updaters.push(() => { hit.position.set(P.x, P.y); hit.rotation = P.rot; });
    }

    const kids = () => seats.filter((s) => s.who).map((s) => s.who);
    ctx.updaters.push((dt, time) => {
      switch (P.state) {
        case 'push':      // a escada sai e os motores ligam
          P.t -= dt;
          P.shake = 0.4;
          if (P.t <= 0) { P.state = 'roll'; sfx.jet(2.4); }
          break;
        case 'roll':      // corrida na pista
          P.v = Math.min(1100, P.v + 320 * dt);
          P.x += P.v * dt;
          if (P.x > GATE + 650) { P.state = 'climb'; kids().forEach((c) => c.cheer?.()); }
          break;
        case 'climb':     // sobe e vai embora pelo céu
          P.v = Math.min(1200, P.v + 200 * dt);
          P.rot += (-0.2 - P.rot) * Math.min(1, dt * 2);
          P.x += P.v * dt * Math.cos(P.rot);
          P.y += P.v * dt * Math.sin(P.rot);
          if (P.x - PLANE.px > ctx.WORLD_W + 200 || P.y < -400) { P.state = 'away'; P.t = 2.2; }
          break;
        case 'away':      // dando a volta lá longe
          P.t -= dt;
          if (P.t <= 0) { P.state = 'approach'; P.x = -PLANE.w; P.y = 260; P.v = 850; P.rot = 0.12; sfx.jet(2); }
          break;
        case 'approach': { // vem descendo da esquerda e toca o chão
          const TOUCH = 900;
          const k = clamp((P.x + PLANE.w) / (TOUCH + PLANE.w), 0, 1);
          P.x += P.v * dt;
          P.y = 260 + (GROUND - 260) * k; // reta até a pista
          P.rot = 0.12 * (1 - k) - 0.06 * Math.sin(k * Math.PI);
          if (P.x >= TOUCH) { P.state = 'rollout'; P.y = GROUND; P.rot = 0; P.shake = 1; sfx.drop(); burst(P.x - 40, GROUND, { n: 14, colors: [0xdddddd, 0xffffff], size: [10, 6], vy: [-80, -10], vx: [-200, -40], gravity: 0, life: [0.6, 1.1], spread: [40, 6] }); }
          break;
        }
        case 'rollout': { // freia até parar no portão
          const rest = GATE - P.x;
          P.v = Math.max(40, Math.min(P.v, Math.sqrt(2 * 260 * Math.max(0, rest))));
          P.x = Math.min(GATE, P.x + P.v * dt);
          if (P.x >= GATE) {
            P.x = GATE; P.v = 0; P.state = 'gate'; stairTarget = stairX0; badge.visible = true;
            sfx.magic();
            kids().forEach((c) => c.cheer?.());
            burst(GATE, GROUND - 420, { n: 30, colors: [0x14984a, 0xffd23f, 0x2f56c4, 0xffffff], spread: [500, 80], vy: [-40, 60] });
          }
          break;
        }
        default: break;
      }
      // posição das camadas e dos assentos
      P.shake = Math.max(0, P.shake - dt * 1.5);
      const jig = P.state === 'gate' && !P.shake ? 0 : Math.sin(time * 60) * 1.5 * (P.shake + (P.state === 'roll' || P.state === 'rollout' ? 0.6 : 0));
      for (const s of [back, front]) { s.position.set(P.x, P.y + jig); s.rotation = P.rot; }
      const cos = Math.cos(P.rot), sin = Math.sin(P.rot);
      for (const s of seats) {
        s.x = P.x + s.lx * cos - s.ly * sin;
        s.hipY = P.y + jig + s.lx * sin + s.ly * cos;
        s.rot = P.rot;
        s.facing = 1;
        s.standY = clamp(GROUND + 40, WALK.top, WALK.bottom);
      }
      const tail = { x: P.x + (120 - PLANE.px) * cos - (20 - PLANE.py) * sin, y: P.y + (120 - PLANE.px) * sin + (20 - PLANE.py) * cos };
      strobe.position.set(tail.x, tail.y);
      strobe.alpha = (time % 1.2) < 0.12 ? 1 : 0;
      badge.position.set(P.x + 478, P.y - 420 + Math.sin(time * 3) * 8);
      // escada
      stairX += (stairTarget - stairX) * Math.min(1, dt * 2.5);
      stair.x = stairX;
      // torre: luz piscando (mais rápido quando tocada)
      towerBlink = Math.max(0, towerBlink - dt);
      towerGlow.alpha = towerBlink > 0 ? ((time * 8) % 1 < 0.5 ? 1 : 0.2) : ((time % 1.5) < 0.75 ? 0.9 : 0.25);
      // biruta
      gust = Math.max(0, gust - dt * 0.5);
      sock.rotation = -0.25 + Math.sin(time * 2.2) * 0.08 * (1 - gust) - gust * 0.2 + Math.sin(time * 18) * 0.06 * gust;
      sock.scale.x = sockSX * (0.92 + Math.sin(time * 3.1) * 0.05 + gust * 0.12);
    });

    // Crianças
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 1100, 930);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1500, 955);
    theo.hold(ctx.spawnItem('mala', 0, 0));
    lia.sitOn(seats[1]);
    // Quem chega pela porta do portão já entra sentado no avião (o piloto na cabine).
    let aBordo = !new URLSearchParams(location.search).get('x');
    ctx.updaters.push(() => {
      if (aBordo) return;
      aBordo = true;
      const turma = ctx.chars.filter((c) => !c.figurante && !c.seat);
      const piloto = turma.find((c) => c.look.job === 'piloto');
      if (piloto && !cabine().who) { piloto.sitOn(cabine()); setTimeout(() => comandante(piloto), 900); }
      for (const c of turma) {
        if (c === piloto) continue;
        const s = seats.find((x) => !x.who && !x.pilot);
        if (s) c.sitOn(s);
      }
    });
    ctx.aeroporto = { P, seats, takeOff };
    void rand;
  },
};
