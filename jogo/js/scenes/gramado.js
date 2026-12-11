// Minijogo: descendo o gramado do Congresso num papelão!
// A criança desce a ladeira; toque acima ou abaixo dela (ou deslize) para mudar de
// faixa, desviar dos obstáculos e pegar os prêmios (a Constituição vale mais).
// Tem motor próprio (bem mais simples que o das cenas) para rodar leve no tablet.
import { Application, Container, Graphics, Sprite, Text, Texture, TilingSprite } from 'pixi.js';
import { loadAll, sprite } from '../assets.js';
import { Character, SKINS, HAIR_COLORS, HIP_Y } from '../rig.js';
import { sfx } from '../sound.js';

const VIEW_H = 900;            // altura "lógica" da tela
const ANG = 0.1;               // inclinação da ladeira (radianos)
const TOP = 270;               // onde começa o gramado (borda de cima, na esquerda)
const LANES = [150, 300, 450]; // faixas (y dentro da ladeira)
const KID_X = 330;             // a criança fica parada; o gramado é que passa
const LIVES = 3;
const BEST_KEY = 'mundo-candango-gramado-recorde';
const RETURN = '?cena=esplanada&x=1150';
const KIDS = {
  Isabela: { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' },
  Theo: { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' },
};

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const savedLooks = () => { try { return JSON.parse(localStorage.getItem('mundo-candango-looks')) || {}; } catch { return {}; } };
const lerp = (a, b, k) => a + (b - a) * k;

// --------------------------------------------------------------- desenhos
function cardboard() {
  const g = new Graphics();
  g.roundRect(-92, -16, 184, 30, 6).fill(0xc8955a).stroke({ width: 4, color: 0x8a5a2b });
  g.roundRect(-92, -16, 184, 9, 4).fill(0xdcae74);
  for (const x of [-60, -20, 20, 60]) g.moveTo(x, -10).lineTo(x + 6, 10).stroke({ width: 2, color: 0x9c6a36, alpha: 0.5 });
  g.roundRect(74, -30, 22, 40, 6).fill(0xc8955a).stroke({ width: 4, color: 0x8a5a2b }); // pontinha dobrada
  return g;
}

// A Constituição: livro verde com a faixa amarela e o losango.
function constituicao() {
  const c = new Container();
  const g = new Graphics();
  g.roundRect(-38, -96, 76, 96, 8).fill(0x0b7a3a).stroke({ width: 5, color: 0x064d24 });
  g.rect(28, -92, 8, 88).fill(0xf7f1dc);
  g.rect(-38, -70, 76, 14).fill(0xffd23f);
  g.poly([0, -48, 22, -30, 0, -12, -22, -30]).fill(0xffd23f);
  g.circle(0, -30, 9).fill(0x1f3a8a);
  const t = new Text({ text: 'CF', style: { fontFamily: 'Baloo 2, sans-serif', fontSize: 16, fontWeight: '800', fill: 0x064d24 } });
  t.anchor.set(0.5);
  t.position.set(0, -63);
  c.addChild(glowDisk(70), g, t);
  return c;
}
function glowDisk(r) {
  const g = new Graphics().circle(0, -r * 0.7, r).fill({ color: 0xfff3a0, alpha: 0.35 });
  g.label = 'glow';
  return g;
}
function cone() {
  const g = new Graphics();
  g.roundRect(-42, -10, 84, 14, 4).fill(0xe2641c);
  g.poly([-28, -8, 28, -8, 8, -96, -8, -96]).fill(0xf28c28);
  g.poly([-20, -40, 20, -40, 15, -58, -15, -58]).fill(0xffffff);
  return g;
}
function pedra() {
  const g = new Graphics();
  g.ellipse(0, -2, 64, 12).fill({ color: 0x000000, alpha: 0.15 });
  g.poly([-58, 0, -48, -40, -12, -62, 30, -56, 56, -24, 60, 0]).fill(0x9a9a9a).stroke({ width: 4, color: 0x6c6c6c });
  g.poly([-30, -40, -8, -54, 14, -50, -4, -38]).fill({ color: 0xffffff, alpha: 0.35 });
  return g;
}
// Irrigador de grama: base e jatinhos d'água que balançam.
function irrigador() {
  const c = new Container();
  const base = new Graphics().ellipse(0, -2, 40, 10).fill({ color: 0x000000, alpha: 0.15 })
    .roundRect(-9, -40, 18, 40, 5).fill(0x3b3b4a).circle(0, -42, 12).fill(0xffd23f);
  const water = new Graphics();
  water.label = 'water';
  c.addChild(water, base);
  return c;
}

// ------------------------------------------------------------------ jogo
export default {
  id: 'gramado',
  title: 'Gramado do Congresso',
  emoji: '📦',
  hidden: true,
  art: ['es'], // usa a arte da Esplanada (Congresso e prédios ao fundo)
  tip: 'Toque acima ou abaixo da criança para desviar · pegue a Constituição, a pipoca e o picolé!',

  async play() {
    for (const id of ['scenes', 'spawn', 'night']) document.getElementById(id).style.display = 'none';
    const hud = document.querySelector('.hud');
    const back = document.createElement('a');
    back.className = 'btn';
    back.href = RETURN;
    back.innerHTML = '🏛️ <span class="hide-sm">Esplanada</span>';
    hud.insertBefore(back, hud.children[1]);
    const scoreEl = document.getElementById('score');
    const cheerEl = document.getElementById('cheer');

    const bar = document.querySelector('#loading .bar i');
    // aparelho fraco (tablet antigo): menos nitidez e sem antialias
    const LOW = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3 || /[?&]leve\b/.test(location.search);
    const app = new Application();
    await app.init({ resizeTo: window, background: '#8fd0f6', antialias: !LOW, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, LOW ? 1.25 : 1.5) });
    document.getElementById('game').appendChild(app.canvas);
    const gl = app.renderer.gl;
    const maxTex = Math.min(4096, gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 4096);
    await loadAll('./assets/', (p) => { bar.style.width = `${Math.round(p * 100)}%`; }, maxTex, { art: this.art, maxRes: LOW ? 1.5 : 3 });

    // --------------------------------------------------------- camadas
    const skyS = sprite('sky_day');
    const root = new Container();       // tudo em coordenadas lógicas (altura 900)
    app.stage.addChild(skyS, root);
    app.stage.eventMode = 'static';
    const far = new Container();
    const slope = new Container();      // a ladeira (inclinada)
    root.addChild(far, slope);
    slope.rotation = ANG;
    slope.y = TOP;

    const clouds = Array.from({ length: 4 }, (_, i) => {
      const c = sprite('cloud', 0.5, 0.5);
      c.position.set(i * 520 + rand(0, 200), rand(60, 200));
      c.scale.set(rand(0.5, 0.9));
      far.addChild(c);
      return c;
    });
    // Esplanada ao fundo (repete) e o Congresso lá em cima, de onde a criança saiu
    const skyline = [sprite('es_far', 0, 1), sprite('es_far', 0, 1)];
    for (const s of skyline) { s.scale.set(s.scale.x * 0.7, s.scale.y * 0.7); s.y = TOP + 140; far.addChild(s); }
    const congresso = new Container();
    const cg = sprite('es_congresso', 0.5, 1);
    const pr = sprite('es_prato', 0.5, 1); pr.position.set(-270, -158);
    const cu = sprite('es_cupula', 0.5, 1); cu.position.set(310, -158);
    congresso.addChild(cg, pr, cu);
    congresso.scale.set(0.62);
    far.addChild(congresso);

    // gramado listrado (cortado em faixas, como no Congresso)
    const lawnTex = (() => {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 128;
      const g = cv.getContext('2d');
      g.fillStyle = '#7cc04f'; g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#6cb244'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(40,110,30,.35)';
      for (let i = 0; i < 26; i++) { const x = Math.random() * 256, y = Math.random() * 128; g.fillRect(x, y, 3, 8); }
      return Texture.from(cv);
    })();
    const lawn = new TilingSprite({ texture: lawnTex, width: 6000, height: 1600 });
    lawn.position.set(-1500, 0);
    const edge = new Graphics().rect(-1500, -14, 6000, 18).fill(0x9fd86a).rect(-1500, 0, 6000, 6).fill(0x5a9e3a);
    const actors = new Container();
    actors.sortableChildren = true;
    slope.addChild(lawn, edge, actors);

    // ----------------------------------------------------------- criança
    let kid = null;
    let board = null;
    const sled = new Container();      // papelão + criança andam juntos
    actors.addChild(sled);
    const kidsIdle = [];
    for (const [i, name] of Object.keys(KIDS).entries()) {
      const c = new Character(name, { ...KIDS[name], ...savedLooks()[name] }, 0, 0);
      c.hit.eventMode = 'none';
      c.root.rotation = -ANG;
      c.root.position.set(KID_X - 70 + i * 170, LANES[0] - 10);
      c.root.zIndex = 1;
      actors.addChild(c.root);
      kidsIdle.push(c);
    }

    // ----------------------------------------------------------- estado
    const objs = [];
    const bits = [];                    // pedacinhos de grama voando
    let state = 'menu';
    let speed = 0, dist = 0, nextAt = 600, lane = 1, laneY = LANES[1];
    let lives = LIVES, points = 0, hurt = 0, tumble = 0, combo = 0;
    let best = Number(localStorage.getItem(BEST_KEY)) || 0;
    let time = 0;
    let viewW = 1600;

    function hudText() {
      scoreEl.hidden = state !== 'run';
      scoreEl.textContent = `${'❤️'.repeat(lives)}${'🤍'.repeat(LIVES - lives)}  ⭐ ${points}`;
    }
    function cheer(text, x, y) {
      cheerEl.textContent = text;
      cheerEl.style.left = `${x}px`;
      cheerEl.style.top = `${y}px`;
      cheerEl.classList.remove('go');
      void cheerEl.offsetWidth;
      cheerEl.classList.add('go');
    }

    // --------------------------------------------------------------- menu
    const menu = document.createElement('div');
    menu.id = 'mg-menu';
    document.body.appendChild(menu);
    function showMenu(over) {
      state = over ? 'over' : 'menu';
      hudText();
      const names = Object.keys(KIDS);
      menu.innerHTML = `<div class="card">
        <h2>${over ? (points > 0 && points >= best ? '🏆 Recorde!' : 'Que descida!') : '📦 Descendo o gramado'}</h2>
        <p>${over ? `Você fez <b>⭐ ${points}</b> pontos.` : 'Toque <b>acima</b> ou <b>abaixo</b> da criança para desviar.<br>Pegue a <b>Constituição</b> (5 ⭐), a pipoca e o picolé!'}${best ? `<br><small>Recorde: ⭐ ${best}</small>` : ''}</p>
        <p class="who">${over ? '' : 'Quem vai descer?'}</p>
        <div class="row">${names.map((n) => `<button class="btn big" data-kid="${n}">${over ? '🔁 ' : '📦 '}${n}</button>`).join('')}</div>
        <a class="btn" href="${RETURN}">🏛️ Voltar para a Esplanada</a>
      </div>`;
      menu.hidden = false;
    }
    menu.addEventListener('click', (e) => {
      const b = e.target.closest('[data-kid]');
      if (!b) return;
      sfx.magic();
      start(b.dataset.kid);
    });

    function start(name) {
      menu.hidden = true;
      for (const o of objs) o.node.destroy({ children: true });
      objs.length = 0;
      for (const c of kidsIdle) c.root.visible = false;
      if (kid) { kid.root.destroy({ children: true }); board.destroy(); }
      kid = new Character(name, { ...KIDS[name], ...savedLooks()[name] }, 0, 0);
      kid.hit.eventMode = 'none';
      kid.pose = 'sit';
      kid.seat = { kind: 'papelao' };
      kid.root.y = -HIP_Y * kid.size - 8;
      board = cardboard();
      sled.addChild(board, kid.root);
      state = 'run';
      speed = 380; dist = 0; nextAt = 700; lane = 1; laneY = LANES[1];
      lives = LIVES; points = 0; hurt = 0; tumble = 0; combo = 0;
      hudText();
    }

    // ------------------------------------------------------------ controle
    const go = (d) => {
      if (state !== 'run' || tumble > 0.3) return;
      const n = Math.max(0, Math.min(LANES.length - 1, lane + d));
      if (n !== lane) { lane = n; sfx.hop(); }
    };
    app.stage.on('pointerdown', (e) => {
      if (state !== 'run') return;
      const p = slope.toGlobal({ x: KID_X, y: laneY - 60 });
      go(e.global.y < p.y ? -1 : 1);
    });
    addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w') go(-1);
      if (e.key === 'ArrowDown' || e.key === 's') go(1);
    });

    // ------------------------------------------------------------ objetos
    const voo = [sprite('pombo_voo1').texture, sprite('pombo_voo2').texture];
    const OBST = ['cone', 'pedra', 'arbusto', 'pombos', 'irrigador'];
    function make(kind) {
      switch (kind) {
        case 'cone': return cone();
        case 'pedra': return pedra();
        case 'irrigador': return irrigador();
        case 'arbusto': { const s = sprite('bush', 0.5, 0.95); s.scale.set(s.scale.x * 0.7, s.scale.y * 0.7); return s; }
        case 'pombos': {
          const c = new Container();
          for (const [x, y] of [[-34, -4], [30, 6], [0, 14]]) {
            const p = sprite('pombo_a', 0.5, 0.95);
            p.width = 64; p.height = 56;
            if (Math.random() < 0.5) p.scale.x *= -1;
            p.position.set(x, y);
            c.addChild(p);
          }
          return c;
        }
        case 'constituicao': return constituicao();
        case 'pipoca': { const c = new Container(); const s = sprite('item_pipoca', 0.5, 1); s.scale.set(s.scale.x * 1.1); c.addChild(glowDisk(44), s); return c; }
        case 'picole': { const c = new Container(); const s = sprite('item_picole', 0.5, 1); c.addChild(glowDisk(44), s); return c; }
      }
      return new Graphics();
    }
    function spawn(kind, ln, x) {
      const node = make(kind);
      const ground = new Container();
      ground.addChild(node);
      node.rotation = -ANG;                     // fica em pé, apesar da ladeira
      const sc = 0.9 + ln * 0.1;                // faixa de cima parece mais longe
      ground.scale.set(sc);
      ground.position.set(x, LANES[ln]);
      ground.zIndex = LANES[ln];
      actors.addChild(ground);
      objs.push({ kind, lane: ln, x, node: ground, inner: node, prize: !OBST.includes(kind), done: false, t: rand(0, 6), fly: 0 });
    }
    function spawnRow() {
      const lvl = Math.min(1, dist / 30000);
      const x = viewW / Math.cos(ANG) + 200;
      const free = [0, 1, 2];
      const nObst = Math.random() < 0.15 + lvl * 0.4 ? 2 : 1;
      for (let i = 0; i < nObst; i++) {
        const ln = free.splice(Math.floor(Math.random() * free.length), 1)[0];
        spawn(pick(OBST), ln, x + rand(-30, 30));
      }
      if (Math.random() < 0.75) {
        const ln = pick(free);
        const r = Math.random();
        if (r < 0.18) spawn('constituicao', ln, x + rand(-40, 40));
        else if (r < 0.55) { for (let k = 0; k < 3; k++) spawn('pipoca', ln, x - 160 + k * 110); }
        else spawn(r < 0.75 ? 'picole' : 'pipoca', ln, x + rand(-40, 40));
      }
      nextAt = dist + rand(520, 780) - lvl * 180;
    }

    function hit(o) {
      sfx.trash();
      lives--;
      hurt = 1.6;
      tumble = 0.6;
      combo = 0;
      speed *= 0.7;
      kid.squash = 1;
      if (o.kind === 'pombos') { o.fly = 1; sfx.whoosh(); }
      hudText();
      if (lives <= 0) {
        state = 'ending';
        setTimeout(() => {
          if (points > best) { best = points; localStorage.setItem(BEST_KEY, String(best)); }
          showMenu(true);
        }, 900);
      }
    }
    const VALUE = { constituicao: 5, picole: 2, pipoca: 1 };
    function collect(o) {
      o.done = true;
      points += VALUE[o.kind];
      combo++;
      kid.cheer();
      if (o.kind === 'constituicao') {
        sfx.magic();
        const p = slope.toGlobal({ x: KID_X, y: laneY - 200 });
        cheer('Constituição! +5', p.x, p.y);
      } else sfx.pick();
      hudText();
    }

    // ---------------------------------------------------------- tela
    function layout() {
      const W = app.screen.width, H = app.screen.height;
      const s = H / VIEW_H;
      root.scale.set(s);
      viewW = W / s;
      skyS.width = W; skyS.height = H;
    }

    // ------------------------------------------------------------- loop
    app.ticker.add((tk) => {
      const dt = Math.min(tk.deltaMS / 1000, 0.05);
      time += dt;
      layout();

      if (state === 'run') {
        speed = Math.min(950, speed + dt * (speed < 380 ? 260 : 9));
        dist += speed * dt;
        if (dist >= nextAt) spawnRow();
      } else if (state === 'ending') {
        speed = Math.max(0, speed - dt * 500);
        dist += speed * dt;
      }

      // fundo com paralaxe
      const fx = dist * 0.06;
      congresso.position.set(380 - dist * 0.12, TOP + 70);
      congresso.visible = congresso.x > -500;
      const sw = skyline[0].width;
      skyline[0].x = -(fx % sw) - 200;
      skyline[1].x = skyline[0].x + sw - 2;
      for (const c of clouds) { c.x -= (8 + speed * 0.02) * dt; if (c.x < -200) c.x = viewW + 200; }
      lawn.tilePosition.x = -dist;

      // criança no papelão
      if (kid) {
        laneY = lerp(laneY, LANES[lane], Math.min(1, dt * 12));
        const sc = 1 + ((laneY - LANES[0]) / (LANES[1] - LANES[0])) * 0.1;
        sled.position.set(KID_X, laneY);
        sled.scale.set(sc);
        sled.zIndex = laneY + 0.5;
        const bump = state === 'run' ? Math.abs(Math.sin(time * speed / 60)) * 3 : 0;
        tumble = Math.max(0, tumble - dt);
        hurt = Math.max(0, hurt - dt);
        sled.rotation = tumble > 0 ? Math.sin(tumble * 30) * 0.35 * tumble : 0;
        kid.root.y = -HIP_Y * kid.size - 8 - bump;
        sled.alpha = hurt > 0 && state === 'run' ? (Math.sin(time * 30) > 0 ? 1 : 0.35) : 1;
        kid.update(dt);
        // grama voando atrás do papelão
        if (state === 'run' && Math.random() < speed / 900) {
          const g = new Graphics().rect(-3, -3, 6, 6).fill(Math.random() < 0.5 ? 0x5a9e3a : 0x9fd86a);
          g.position.set(KID_X - 90, laneY - 4);
          g.vx = rand(-260, -120); g.vy = rand(-260, -120); g.life = rand(0.4, 0.7);
          g.zIndex = laneY;
          actors.addChild(g);
          bits.push(g);
        }
      } else {
        for (const c of kidsIdle) c.update(dt);
      }
      for (let i = bits.length - 1; i >= 0; i--) {
        const g = bits[i];
        g.life -= dt; g.vy += 900 * dt;
        g.x += (g.vx - speed) * dt; g.y += g.vy * dt;
        g.alpha = Math.min(1, g.life * 3);
        if (g.life <= 0) { g.destroy(); bits.splice(i, 1); }
      }

      // objetos
      for (let i = objs.length - 1; i >= 0; i--) {
        const o = objs[i];
        o.x -= speed * dt;
        o.t += dt;
        o.node.x = o.x;
        if (o.prize) {
          o.inner.y = Math.sin(o.t * 4) * 6;
          if (o.done) { o.node.alpha -= dt * 4; o.node.scale.set(o.node.scale.x + dt * 2); o.inner.y -= 40; }
        }
        if (o.kind === 'irrigador') {
          const w = o.inner.getChildByLabel('water');
          const a = Math.sin(o.t * 3) * 0.9;
          w.clear();
          for (let k = -1; k <= 1; k++) {
            const dx = Math.sin(a + k * 0.5) * 70;
            w.moveTo(0, -48).quadraticCurveTo(dx * 0.6, -110, dx, -20).stroke({ width: 4, color: 0x8fd3ff, alpha: 0.8 });
          }
        }
        if (o.kind === 'pombos' && o.fly > 0) {
          o.fly += dt;
          o.inner.children.forEach((p, k) => {
            p.texture = Math.sin(time * 26 + k) > 0 ? voo[0] : voo[1];
            p.y -= dt * (260 + k * 60);
            p.x += dt * (k - 1) * 120;
          });
        }
        // colisão: mesma faixa (pela altura real) e perto em x
        if (!o.done && state === 'run' && Math.abs(o.x - KID_X) < (o.prize ? 70 : 62) && Math.abs(LANES[o.lane] - laneY) < 60) {
          if (o.prize) collect(o);
          else if (hurt <= 0) { o.done = true; hit(o); }
        }
        if (o.x < -300 || (o.done && o.prize && o.node.alpha <= 0)) {
          o.node.destroy({ children: true });
          objs.splice(i, 1);
        }
      }
    });

    layout();
    document.getElementById('loading').remove();
    showMenu(false);
    window.__gramado = { get state() { return state; }, get points() { return points; }, start, objs };
  },
};
