// Cena (por dentro): o apartamento 302 do bloco da Superquadra. Entra-se pela
// portaria do bloco. As crianças decoram: botão 🛋️ adiciona móveis, arrastar muda
// de lugar, jogar na lixeira tira, 🎨 troca a cor da parede e do piso. Fica salvo.
import { Container, Rectangle, Graphics, Text } from 'pixi.js';
import { SKINS, HAIR_COLORS } from '../rig.js';

const W = 5200;
const WALK = { top: 800, bottom: 985, left: 60, right: W - 60 };
// Cômodos, da porta de entrada para o fundo. Cada um tem sua cor de parede e piso.
const ROOMS = [
  { id: 'sala', label: '🛋️ Sala', x1: 0, x2: 2000, windows: [700, 1500] },
  { id: 'cozinha', label: '🍳 Cozinha', x1: 2000, x2: 3400, windows: [2700] },
  { id: 'quarto', label: '🛏️ Quarto', x1: 3400, x2: W, windows: [3950, 4750] },
];
const KEY = 'mundo-candango-apto';
const WALLS = ['#fff1c9', '#ffd6e0', '#d6ecff', '#d9f2d0', '#e6dcff', '#ffffff', '#ffd9b3', '#bfe3e0'];
const FLOORS = ['#d9a066', '#b07a4a', '#e8d5b0', '#9aa6b2', '#f2f2f2', '#c96f5a'];

// seats: [dx, dy] do quadril em relação à base do móvel. wall: vai na parede.
// beds: [cabeceira dx, colchão dy] — quem é solto ali deita com a cabeça no travesseiro.
const FURN = {
  sofa: { label: '🛋️ Sofá', file: 'ap_sofa', seats: [[-80, -110], [80, -110]] },
  poltrona: { label: '💺 Poltrona', file: 'ap_poltrona', seats: [[0, -94]] },
  cama: { label: '🛏️ Cama', file: 'ap_cama', beds: [[-162, -130], [-132, -88]] },
  beliche: { label: '🪜 Beliche', file: 'ap_beliche', beds: [[-118, -76], [-118, -248]] },
  mesa: { label: '🍽️ Mesa', file: 'ap_mesa' },
  cadeira: { label: '🪑 Cadeira', file: 'ap_cadeira', seats: [[0, -96]] },
  tv: { label: '📺 TV', file: 'ap_tv' },
  estante: { label: '📚 Estante', file: 'ap_estante' },
  geladeira: { label: '🧊 Geladeira', file: 'ap_geladeira' },
  fogao: { label: '🍳 Fogão', file: 'ap_fogao' },
  aquario: { label: '🐠 Aquário', file: 'ap_aquario' },
  bau: { label: '🧸 Baú', file: 'ap_bau' },
  planta: { label: '🪴 Planta', file: 'ap_planta' },
  abajur: { label: '💡 Abajur', file: 'ap_abajur' },
  tapete: { label: '🟣 Tapete', file: 'ap_tapete', rug: true },
  quadro: { label: '🖼️ Quadro', file: 'ap_quadro', wall: true },
  relogio: { label: '🕰️ Relógio', file: 'ap_relogio', wall: true },
};
const START_COLORS = { sala: { wall: WALLS[0], floor: FLOORS[0] }, cozinha: { wall: WALLS[3], floor: FLOORS[4] }, quarto: { wall: WALLS[4], floor: FLOORS[2] } };
const START = {
  list: [
    { k: 'tapete', x: 1100, y: 900 }, { k: 'sofa', x: 1100, y: 860 }, { k: 'tv', x: 1500, y: 830 },
    { k: 'planta', x: 1800, y: 820 }, { k: 'quadro', x: 1100, y: 520 }, { k: 'relogio', x: 1100, y: 330 },
    { k: 'geladeira', x: 2200, y: 830 }, { k: 'fogao', x: 2420, y: 830 }, { k: 'mesa', x: 2950, y: 880 },
    { k: 'cadeira', x: 2800, y: 880 }, { k: 'cadeira', x: 3100, y: 880 },
    { k: 'tapete', x: 4300, y: 910 }, { k: 'cama', x: 3800, y: 860 }, { k: 'beliche', x: 4700, y: 840 },
    { k: 'abajur', x: 3560, y: 840 }, { k: 'bau', x: 4300, y: 900 }, { k: 'quadro', x: 3800, y: 520 },
  ],
};
// o salvo antigo (apartamento de uma sala só) vira a sala; cozinha e quarto ganham móveis
const load = () => {
  let st;
  try { st = JSON.parse(localStorage.getItem(KEY)); } catch { st = null; }
  if (!st) return { colors: structuredClone(START_COLORS), list: START.list };
  if (!st.colors) {
    st.colors = structuredClone(START_COLORS);
    if (st.wall) st.colors.sala = { wall: st.wall, floor: st.floor };
    st.list = [...st.list.filter((i) => i.x < 2000), ...START.list.filter((i) => i.x >= 2000)];
  }
  return st;
};
const roomAt = (x) => ROOMS.find((r) => x >= r.x1 && x < r.x2) || ROOMS[0];
const hex = (c) => parseInt(c.slice(1), 16);

export default {
  id: 'apartamento',
  title: 'Apartamento',
  emoji: '🛋️',
  hidden: true,
  figurantes: 0, // é a casa da família: sem gente desconhecida
  art: ['ap'], // prefixos da arte própria desta cena (o resto não é carregado)
  worldW: W,
  walk: WALK,
  camX: 300,
  tip: 'O apartamento tem sala, cozinha e quarto (arraste a tela ou use os botões) · toque em 🛋️ para pôr móveis · arraste os móveis para mudar de lugar · jogue na 🗑️ para tirar · 🎨 muda as cores · solte as crianças no sofá e na cama · toque na TV, geladeira, baú, abajur e aquário',

  async build(ctx) {
    const { sprite, place, backdrop, actors, lights, burst, sfx, rand, clamp } = ctx;
    const state = load();
    const save = () => localStorage.setItem(KEY, JSON.stringify({ colors: state.colors, list: pieces.map((p) => ({ k: p.k, x: Math.round(p.c.x), y: Math.round(p.c.y) })) }));

    // paredes e pisos de cada cômodo (esticados na largura dele)
    const paint = {};
    for (const r of ROOMS) {
      const wall = sprite('ap_parede');
      const floor = sprite('ap_piso');
      wall.x = floor.x = r.x1;
      wall.width = floor.width = r.x2 - r.x1;
      floor.y = 770;
      backdrop.addChild(wall, floor);
      paint[r.id] = { wall, floor };
      for (const x of r.windows) { place('ap_janela', x, 560, 40); ctx.addGlow(x, 400, 360, 0.3); }
      // plaquinha com o nome do cômodo
      const t = new Text({ text: r.label, style: { fontFamily: 'Baloo 2, ui-rounded, system-ui, sans-serif', fontSize: 40, fontWeight: '800', fill: 0x2b2340 } });
      t.anchor.set(0.5);
      const plate = new Container();
      plate.addChild(new Graphics().roundRect(-t.width / 2 - 24, -34, t.width + 48, 68, 20).fill(0xffffff).stroke({ width: 4, color: 0x2b2340 }), t);
      plate.position.set((r.x1 + r.x2) / 2, 200);
      backdrop.addChild(plate);
    }
    const applyColors = () => { for (const r of ROOMS) { const c = state.colors[r.id]; paint[r.id].wall.tint = hex(c.wall); paint[r.id].floor.tint = hex(c.floor); } };
    applyColors();
    // paredes entre os cômodos: um batente com passagem aberta
    for (const r of ROOMS.slice(1)) {
      const g = new Graphics();
      g.rect(r.x1 - 40, 0, 80, 790).fill(0xf7f3ea).stroke({ width: 4, color: 0xc9bfa8 });
      g.rect(r.x1 - 40, 760, 80, 30).fill(0xffffff);
      g.rect(r.x1 - 52, 140, 104, 24).fill(0xb07a4a);
      backdrop.addChild(g);
    }

    // porta: volta para a Superquadra, na portaria do bloco
    place('ap_porta', 140, 790, 600);
    ctx.addDoor({ x: 140, y: 790, w: 180, h: 320, to: 'superquadra', arriveX: 905, label: 'Sair' });

    // ----------------------------------------------------------- móveis
    const pieces = [];
    const lixo = document.createElement('div');
    lixo.id = 'apto-lixo';
    lixo.textContent = '🗑️';
    lixo.hidden = true;
    document.body.appendChild(lixo);
    const overLixo = (e) => {
      const r = lixo.getBoundingClientRect();
      const x = e.clientX ?? e.nativeEvent?.clientX, y = e.clientY ?? e.nativeEvent?.clientY;
      return x > r.left - 20 && x < r.right + 20 && y > r.top - 20 && y < r.bottom + 20;
    };
    const clampPos = (def, x, y) => [clamp(x, 120, W - 120), def.wall ? clamp(y, 200, 700) : clamp(y, WALK.top, WALK.bottom)];

    function addPiece(k, x, y) {
      const def = FURN[k];
      if (!def) return null;
      const c = new Container();
      const spr = sprite(def.file, 0.5, 1);
      c.addChild(spr);
      c.hitArea = new Rectangle(-spr.width / 2, -spr.height, spr.width, spr.height);
      actors.addChild(c);
      const p = { k, def, c, spr, seats: [
        ...(def.seats || []).map(([dx, dy]) => ({ kind: 'bench', dx, dy, x: 0, hipY: 0, z: 0, standY: 0, who: null })),
        // deitar: o ponto de soltar fica no meio do colchão; headX é onde vai a cabeça
        ...(def.beds || []).map(([hx, dy], i) => ({ kind: 'bed', lie: true, hx, dx: hx + 140, dy, x: 0, headX: 0, hipY: 0, z: 0, zk: i, standY: 0, who: null, facing: 1 })),
      ] };
      ctx.seats.push(...p.seats);
      extras(p);
      const setPos = (nx, ny) => {
        [c.x, c.y] = clampPos(def, nx, ny);
        c.zIndex = def.rug ? 700 : def.wall ? 50 : c.y;
        for (const s of p.seats) { s.x = c.x + s.dx; s.hipY = c.y + s.dy; s.z = c.zIndex + 1 + (s.zk || 0); s.standY = clamp(c.y + 25, WALK.top, WALK.bottom); if (s.lie) s.headX = c.x + s.hx; }
      };
      p.setPos = setPos;
      setPos(x, y);
      let off = null;
      ctx.onDrag(c, {
        start(wp) {
          off = { x: c.x - wp.x, y: c.y - wp.y };
          for (const s of p.seats) if (s.who) s.who.leaveSeat(true);
          c.zIndex = 100000;
          c.scale.set(1.06);
          lixo.hidden = false;
          sfx.pick();
        },
        move(wp, e) {
          c.x = wp.x + off.x; c.y = wp.y + off.y;
          lixo.classList.toggle('on', overLixo(e));
        },
        end(wp, e) {
          const fora = overLixo(e);     // antes de esconder a lixeira (escondida não tem tamanho)
          lixo.hidden = true;
          lixo.classList.remove('on');
          c.scale.set(1);
          if (fora) { removePiece(p); return; }
          setPos(wp.x + off.x, wp.y + off.y);
          sfx.drop();
          save();
        },
        tap() { (p.tap || (() => { c.scale.set(1.08); setTimeout(() => c.scale.set(1), 120); sfx.hop(); }))(); },
      });
      pieces.push(p);
      return p;
    }
    function removePiece(p) {
      for (const s of p.seats) { if (s.who) s.who.leaveSeat(true); ctx.seats.splice(ctx.seats.indexOf(s), 1); }
      pieces.splice(pieces.indexOf(p), 1);
      burst(p.c.x, p.c.y - 80, { n: 16, colors: [0xffffff, 0xcccccc] });
      p.c.destroy({ children: true });
      sfx.pop();
      save();
    }

    // o que cada móvel faz quando é tocado
    function extras(p) {
      const { c, k } = p;
      if (k === 'tv') {
        const tela = sprite('ap_tv_tela', 0, 0);
        tela.position.set(-108, -238);
        tela.visible = false;
        c.addChild(tela);
        p.tap = () => { tela.visible = !tela.visible; sfx.click(); };
        ctx.updaters.push((dt, time) => { if (tela.visible) tela.alpha = 0.85 + Math.sin(time * 9) * 0.15; });
      } else if (k === 'geladeira') {
        const aberta = sprite('ap_geladeira_aberta', 0.5, 1);
        aberta.visible = false;
        c.addChild(aberta);
        p.tap = () => {
          aberta.visible = !aberta.visible;
          p.spr.visible = !aberta.visible;
          sfx.click();
          if (aberta.visible) ctx.spawnItem(['picole', 'caldo', 'pipoca'][Math.floor(rand(0, 3))], c.x + 110, c.y - 200, clamp(c.y + 30, WALK.top, WALK.bottom));
        };
      } else if (k === 'fogao') {
        p.tap = () => { sfx.frita(); burst(c.x, c.y - 190, { n: 12, colors: [0xffffff, 0xdddddd], vy: [-160, -60], gravity: -40 }); setTimeout(() => ctx.spawnItem('pastel', c.x + 100, c.y - 170, clamp(c.y + 30, WALK.top, WALK.bottom)), 700); };
      } else if (k === 'bau') {
        p.tap = () => { sfx.pop(); ctx.spawnItem(['bola', 'basquete', 'balao'][Math.floor(rand(0, 3))], c.x, c.y - 140, clamp(c.y + 30, WALK.top, WALK.bottom)); burst(c.x, c.y - 120, { n: 10 }); };
      } else if (k === 'abajur') {
        const luz = new Graphics().circle(0, 0, 150).fill({ color: 0xfff2a8, alpha: 0.35 });
        luz.y = -200;
        luz.visible = false;
        c.addChildAt(luz, 0);
        p.tap = () => { luz.visible = !luz.visible; sfx.click(); };
      } else if (k === 'aquario') {
        const fish = [0, 1, 2].map((i) => { const f = sprite('ap_peixe', 0.5, 0.5); c.addChild(f); f.ph = i * 2.1; return f; });
        let fast = 0;
        p.tap = () => { fast = 2; sfx.pop(); burst(c.x, c.y - 200, { n: 10, colors: [0xffffff, 0x8fd3ff], vy: [-200, -80], gravity: -30 }); };
        ctx.updaters.push((dt, time) => {
          fast = Math.max(0, fast - dt);
          fish.forEach((f, i) => {
            const t = time * (0.6 + i * 0.2) * (1 + fast) + f.ph;
            f.x = Math.sin(t) * 70;
            f.y = -180 + i * 22 + Math.sin(t * 2) * 6;
            f.scale.x = Math.cos(t) > 0 ? -1 : 1;
          });
        });
      } else if (k === 'relogio') {
        const hands = [0, 1].map((i) => { const h = sprite('ap_ponteiro', 0.5, 1); h.position.set(0, -55); h.scale.y = i ? 0.7 : 1; c.addChild(h); return h; });
        p.tap = () => (sfx.sino || sfx.magic)();
        ctx.updaters.push((dt, time) => { hands[0].rotation = time * 0.6; hands[1].rotation = time * 0.05; });
      }
    }

    for (const it of state.list) addPiece(it.k, it.x, it.y);

    // ------------------------------------------------- botões e catálogo
    const bar = document.createElement('div');
    bar.id = 'apto-bar';
    bar.innerHTML = '<button class="btn" data-open="moveis">🛋️ Móveis</button><button class="btn" data-open="cores">🎨 Cores</button>'
      + ROOMS.map((r) => `<button class="btn" data-ir="${r.id}">${r.label}</button>`).join('');
    document.body.appendChild(bar);
    const sheet = document.createElement('div');
    sheet.id = 'apto-sheet';
    sheet.hidden = true;
    document.body.appendChild(sheet);
    const sw = (k, colors, cur) => colors.map((c) => `<button class="sw ${c === cur ? 'on' : ''}" style="background:${c}" data-${k}="${c}"></button>`).join('');
    let corRoom = 'sala';
    const viewCenter = () => { const P = window.__poc; return P.camX + P.app.screen.width / P.world.scale.x / 2; };
    function openSheet(kind, keepRoom) {
      if (kind === 'cores' && !keepRoom) corRoom = roomAt(viewCenter()).id;
      sheet.hidden = false;
      sheet.innerHTML = kind === 'moveis'
        ? `<div class="ap-head"><b>Toque num móvel para colocar</b><button class="x" data-fechar>✕</button></div><div class="ap-opts">${Object.entries(FURN).map(([k, d]) => `<button class="chip" data-add="${k}">${d.label}</button>`).join('')}</div>`
        : `<div class="ap-head"><b>Cores de qual cômodo?</b><button class="x" data-fechar>✕</button></div>
          <div class="ap-opts">${ROOMS.map((r) => `<button class="chip ${r.id === corRoom ? 'on' : ''}" data-room="${r.id}">${r.label}</button>`).join('')}</div>
          <b>Parede</b><div class="ap-opts">${sw('wall', WALLS, state.colors[corRoom].wall)}</div><b>Piso</b><div class="ap-opts">${sw('floor', FLOORS, state.colors[corRoom].floor)}</div>`;
    }
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-open]');
      if (b) { sfx.pop(); openSheet(b.dataset.open); return; }
      const ir = e.target.closest('[data-ir]');
      if (ir) {   // leva a câmera até o cômodo (e quem estiver solto vai junto)
        const r = ROOMS.find((x) => x.id === ir.dataset.ir);
        const P = window.__poc;
        const viewW = P.app.screen.width / P.world.scale.x;
        P.camX = clamp((r.x1 + r.x2) / 2 - viewW / 2, 0, W - viewW);
        ctx.chars.filter((c) => !c.seat && !c.swim && c.pose !== 'held' && roomAt(c.root.x) !== r)
          .forEach((c, i) => c.walkTo(clamp((r.x1 + r.x2) / 2 - 150 + i * 150, WALK.left, WALK.right), c.root.y));
        sfx.whoosh();
      }
    });
    sheet.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-fechar]')) { sheet.hidden = true; return; }
      const add = t.closest('[data-add]');
      if (add) {
        const def = FURN[add.dataset.add];
        const P = window.__poc;
        const viewW = P.app.screen.width / P.world.scale.x;
        const x = P.camX + viewW * rand(0.4, 0.6);
        const p = addPiece(add.dataset.add, x, def.wall ? rand(380, 560) : rand(WALK.top + 30, WALK.bottom - 40));
        burst(p.c.x, p.c.y - p.spr.height / 2, { n: 18 });
        sfx.magic();
        save();
        sheet.hidden = true;
        return;
      }
      if (t.dataset.room) { corRoom = t.dataset.room; sfx.click(); openSheet('cores', true); return; }
      if (t.dataset.wall) { state.colors[corRoom].wall = t.dataset.wall; applyColors(); sfx.pop(); save(); openSheet('cores', true); }
      if (t.dataset.floor) { state.colors[corRoom].floor = t.dataset.floor; applyColors(); sfx.pop(); save(); openSheet('cores', true); }
    });

    // luzinha da janela à noite
    void lights;

    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 500, 920);
    ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 700, 940);
    void lia;
  },
};
