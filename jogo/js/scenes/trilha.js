// Minijogo: pedalando na trilha do cerrado (Água Mineral)!
// A criança pedala sozinha. Toque na tela para pular raízes, poças e cupinzeiros.
// Quando um bicho cruza a trilha: toque em PARAR, depois em FOTO. Cada bicho
// fotografado vale pontos e vai para o álbum. A trilha termina na piscina.
// Tem motor próprio (bem mais simples que o das cenas) para rodar leve no tablet.
import { AnimatedSprite, Application, Assets, Container, Graphics, Texture, TilingSprite } from 'pixi.js';
import { loadAll, sprite } from '../assets.js';
import { Character, SKINS, HAIR_COLORS, HIP_Y } from '../rig.js';
import { sfx } from '../sound.js';

const VIEW_H = 900;           // altura "lógica" da tela
const HORIZON = 640;          // onde o cerrado encontra o céu
const TRAIL_Y = 790;          // onde as rodas tocam a trilha
const BIKE_X = 360;           // a bicicleta fica parada na tela; a trilha é que passa
const TRAIL_LEN = 26000;      // comprimento da trilha até a piscina
const LIVES = 3;
const SPEED = 430;
const GRAV = 2600;
const JUMP_V = 1020;          // pulo de ~200 de altura
const BIKE = { saddleX: -22, saddleY: 80, wheelR: 34, wheelX: 50, wheelY: 36 };
const BEST_KEY = 'mundo-candango-trilha-recorde';
const ALBUM_KEY = 'mundo-candango-trilha-album';
const RETURN = '?cena=agua-mineral&x=1480';
const KIDS = {
  Isabela: { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco', bike: 0xe63946 },
  Theo: { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone', bike: 0x1f8fd6 },
};
// Bichos que cruzam a trilha (desenhados no Figma). `pts`: quanto vale a foto.
// PALPITE: lobo-guará, tatu e seriema ainda não têm desenho; entram aqui quando tiverem.
const BICHOS = {
  tamandua: { nome: 'Tamanduá-bandeira', curto: 'Tamanduá', dir: 'tamandua', n: 6, width: 300, footY: 0.905, fps: 9, pts: 10 },
  capivara: { nome: 'Capivara', curto: 'Capivara', dir: 'capivara', n: 6, width: 300, footY: 0.92, fps: 9, pts: 6 },
  macaco: { nome: 'Macaco-prego', curto: 'Macaco', dir: 'macaco', n: 6, width: 200, footY: 0.92, fps: 12, pts: 6 },
  queroquero: { nome: 'Quero-quero', curto: 'Quero-quero', dir: 'queroquero', n: 4, width: 150, footY: 0.9, fps: 10, pts: 4 },
  arara: { nome: 'Arara-canindé', curto: 'Arara', dir: 'arara', n: 4, width: 190, footY: 0.92, fps: 12, pts: 8, voa: true },
};

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const savedLooks = () => { try { return JSON.parse(localStorage.getItem('mundo-candango-looks')) || {}; } catch { return {}; } };
const loadAlbum = () => { try { return JSON.parse(localStorage.getItem(ALBUM_KEY)) || {}; } catch { return {}; } };
const lerp = (a, b, k) => a + (b - a) * k;

// --------------------------------------------------------------- desenhos
// Raiz atravessada na trilha (arco de madeira saindo da terra).
function raiz() {
  const g = new Graphics();
  g.ellipse(0, 2, 80, 10).fill({ color: 0x000000, alpha: 0.14 });
  g.moveTo(-78, 4).bezierCurveTo(-50, -52, 40, -56, 76, 4).stroke({ width: 20, color: 0x7a4a26, cap: 'round' });
  g.moveTo(-70, -2).bezierCurveTo(-44, -42, 30, -46, 64, -6).stroke({ width: 5, color: 0xa36a3c, cap: 'round' });
  g.moveTo(10, -38).quadraticCurveTo(26, -60, 46, -58).stroke({ width: 8, color: 0x7a4a26, cap: 'round' });
  return { node: g, hw: 52, h: 46 };
}
// Poça d'água barrenta (não dá para ver o fundo: melhor pular!)
function poca() {
  const c = new Container();
  const g = new Graphics();
  g.ellipse(0, 0, 96, 20).fill(0x6b4a33);
  g.ellipse(0, -1, 86, 16).fill(0x6fa9c9);
  g.ellipse(-24, -5, 36, 5).fill({ color: 0xffffff, alpha: 0.45 });
  const ring = new Graphics();
  ring.label = 'ring';
  c.addChild(g, ring);
  return { node: c, hw: 70, h: 14 };
}
function cupinzeiro() {
  const s = sprite('cupinzeiro', 0.5, 0.97);
  s.scale.set(s.scale.x * 0.72, s.scale.y * 0.72);
  return { node: s, hw: 40, h: 112 };
}
// Pequi: fruto do cerrado, para pegar no ar.
function pequi() {
  const c = new Container();
  const g = new Graphics();
  g.circle(0, -60, 44).fill({ color: 0xfff3a0, alpha: 0.35 });
  g.ellipse(0, -60, 24, 22).fill(0x6c8f2a).stroke({ width: 4, color: 0x45611a });
  g.ellipse(-7, -67, 8, 6).fill({ color: 0xffffff, alpha: 0.35 });
  g.rect(-2, -88, 4, 10).fill(0x5a3a1c);
  g.ellipse(7, -86, 9, 4).fill(0x3f8a2a);
  c.addChild(g);
  return c;
}

// Céu e chão desenhados numa imagem pequena que se repete (leve no tablet).
function groundTex() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 280;
  const g = cv.getContext('2d');
  g.fillStyle = '#c9b45a'; g.fillRect(0, 0, 512, 280);       // capim seco do cerrado
  g.fillStyle = '#b6a24c';
  for (let i = 0; i < 60; i++) g.fillRect(Math.random() * 512, Math.random() * 90, 3, 10);
  // trilha de terra vermelha
  g.fillStyle = '#b5532a'; g.fillRect(0, 96, 512, 128);
  g.fillStyle = '#c96a3a'; g.fillRect(0, 104, 512, 108);
  g.fillStyle = 'rgba(120,50,20,.35)';
  for (let i = 0; i < 70; i++) g.fillRect(Math.random() * 512, 106 + Math.random() * 104, rand(3, 9), 3);
  g.fillStyle = '#a7c35a'; g.fillRect(0, 224, 512, 56);       // capim na frente
  g.fillStyle = '#8fb04a';
  for (let i = 0; i < 70; i++) g.fillRect(Math.random() * 512, 226 + Math.random() * 50, 3, 9);
  return Texture.from(cv);
}

// ------------------------------------------------------------------ jogo
export default {
  id: 'trilha',
  title: 'Trilha do cerrado',
  emoji: '🚲',
  hidden: true,
  art: ['am'], // usa a arte da Água Mineral (cerrado ao fundo)
  tip: 'Toque na tela para pular · quando um bicho cruzar, toque em PARAR e depois em FOTO!',

  async play() {
    for (const id of ['scenes', 'spawn', 'night']) document.getElementById(id).style.display = 'none';
    const hud = document.querySelector('.hud');
    const back = document.createElement('a');
    back.className = 'btn';
    back.href = RETURN;
    back.innerHTML = '🏞️ <span class="hide-sm">Água Mineral</span>';
    hud.insertBefore(back, hud.children[1]);
    const scoreEl = document.getElementById('score');
    const cheerEl = document.getElementById('cheer');

    const bar = document.querySelector('#loading .bar i');
    // aparelho fraco (tablet antigo): menos nitidez, sem antialias e menos enfeites
    const LOW = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3 || /[?&]leve\b/.test(location.search);
    const app = new Application();
    await app.init({ resizeTo: window, background: '#8fd0f6', antialias: !LOW, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, LOW ? 1.25 : 1.5) });
    document.getElementById('game').appendChild(app.canvas);
    const gl = app.renderer.gl;
    const maxTex = Math.min(4096, gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 4096);
    const frameUrls = Object.values(BICHOS).flatMap((b) => Array.from({ length: b.n }, (_, i) => `assets/${b.dir}/${b.voa ? 'voo' : 'andar'}_0${i + 1}.png`));
    frameUrls.push('assets/queroquero/alerta.png', 'assets/arara/pousada.png');
    await loadAll('./assets/', (p) => { bar.style.width = `${Math.round(p * 90)}%`; }, maxTex, { art: this.art, maxRes: LOW ? 1.5 : 3 });
    const tex = await Assets.load(frameUrls);
    bar.style.width = '100%';
    for (const b of Object.values(BICHOS)) b.frames = Array.from({ length: b.n }, (_, i) => tex[`assets/${b.dir}/${b.voa ? 'voo' : 'andar'}_0${i + 1}.png`]);
    BICHOS.queroquero.parado = tex['assets/queroquero/alerta.png'];
    BICHOS.arara.parado = tex['assets/arara/pousada.png'];

    // --------------------------------------------------------- camadas
    const skyS = sprite('sky_day');
    const root = new Container();       // tudo em coordenadas lógicas (altura 900)
    app.stage.addChild(skyS, root);
    app.stage.eventMode = 'static';
    const far = new Container();
    const mid = new Container();        // árvores atrás da trilha
    const ground = new TilingSprite({ texture: groundTex(), width: 4000, height: 280 });
    ground.position.set(0, HORIZON - 10);
    const actors = new Container();
    actors.sortableChildren = true;
    const front = new Container();      // capim na frente
    root.addChild(far, mid, ground, actors, front);

    const clouds = Array.from({ length: LOW ? 2 : 4 }, (_, i) => {
      const c = sprite('cloud', 0.5, 0.5);
      c.position.set(i * 520 + rand(0, 200), rand(60, 200));
      c.scale.set(rand(0.5, 0.9));
      far.addChild(c);
      return c;
    });
    // cerrado ao fundo (a mesma arte da Água Mineral, repetida)
    const hills = [sprite('am_far', 0, 1), sprite('am_far', 0, 1)];
    for (const s of hills) { s.scale.set(s.scale.x * 0.8, s.scale.y * 0.8); s.y = HORIZON + 6; far.addChild(s); }

    // árvores e enfeites que passam (reciclados quando saem da tela)
    const TREES = ['buriti', 'pequizeiro', 'arvore_torta', 'canela_ema', 'cupinzeiro', 'canela_ema'];
    const decor = [];
    function addDecor(layer, name, x, y, sc, par) {
      const s = sprite(name, 0.5, 0.97);
      s.scale.set(s.scale.x * sc, s.scale.y * sc);
      if (Math.random() < 0.5) s.scale.x *= -1;
      s.position.set(x, y);
      layer.addChild(s);
      decor.push({ s, par, layer, y, sc });
    }
    for (let i = 0; i < (LOW ? 4 : 7); i++) addDecor(mid, pick(TREES), i * 420 + rand(0, 200), HORIZON + rand(20, 50), rand(0.45, 0.65), 0.7);
    for (let i = 0; i < (LOW ? 3 : 6); i++) addDecor(front, 'capim', i * 380 + rand(0, 200), VIEW_H + 20, rand(0.9, 1.2), 1.15);

    // ----------------------------------------------------------- criança
    let kid = null;
    let bike = null;
    const kidsIdle = [];
    for (const [i, name] of Object.keys(KIDS).entries()) {
      const c = new Character(name, { ...KIDS[name], ...savedLooks()[name] }, BIKE_X - 60 + i * 180, TRAIL_Y - 10);
      c.hit.eventMode = 'none';
      c.root.zIndex = 1;
      actors.addChild(c.root);
      kidsIdle.push(c);
    }
    function makeBike(color) {
      const r = new Container();
      const wheels = [-1, 1].map((s) => {
        const w = sprite('bike_wheel', 0.5, 0.5);
        w.position.set(s * BIKE.wheelX, -BIKE.wheelY);
        return w;
      });
      const frame = sprite('bike_frame', 0.5, 1);
      frame.tint = color;
      r.addChild(wheels[0], wheels[1], frame);
      return { r, wheels };
    }
    const shadow = new Graphics().ellipse(0, 0, 92, 12).fill({ color: 0x000000, alpha: 0.18 });
    shadow.visible = false;
    actors.addChild(shadow);

    // ----------------------------------------------------------- estado
    const objs = [];
    const bits = [];                    // terra e água voando
    let state = 'menu';
    let speed = 0, dist = 0, nextAt = 800, air = 0, vy = 0, braking = false;
    let lives = LIVES, points = 0, hurt = 0, tumble = 0, fotos = [];
    let best = Number(localStorage.getItem(BEST_KEY)) || 0;
    let time = 0;
    let viewW = 1600;
    let queue = [];                     // bichos que ainda vão aparecer nesta volta
    let bichoAt = 0;                    // distância do próximo bicho
    let bicho = null;                   // bicho cruzando agora
    let finish = null;                  // piscina no fim da trilha
    const seat = { kind: 'bike', pedal: 0 };

    function hudText() {
      scoreEl.hidden = state !== 'run' && state !== 'stop';
      scoreEl.textContent = `${'❤️'.repeat(lives)}${'🤍'.repeat(LIVES - lives)}  ⭐ ${points}  📷 ${fotos.length}`;
    }
    function cheer(text, x, y) {
      const s = root.scale.x;
      cheerEl.textContent = text;
      cheerEl.style.left = `${x * s}px`;
      cheerEl.style.top = `${y * s}px`;
      cheerEl.classList.remove('go');
      void cheerEl.offsetWidth;
      cheerEl.classList.add('go');
    }
    function flash() {
      let el = document.getElementById('flash');
      if (!el) {
        el = document.createElement('div');
        el.id = 'flash';
        el.style.cssText = 'position:fixed;inset:0;background:#fff;pointer-events:none;opacity:0;z-index:50';
        document.body.appendChild(el);
      }
      el.style.transition = 'none';
      el.style.opacity = '0.9';
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = 'opacity .45s ease-out'; el.style.opacity = '0'; }));
      sfx.click();
    }

    // ------------------------------------------------ botões PARAR / FOTO
    const acts = document.createElement('div');
    acts.id = 'mg-acts';
    acts.innerHTML = '<button class="btn big" data-a="parar">🛑 Parar</button><button class="btn big" data-a="foto">📷 Foto</button><button class="btn big" data-a="seguir">🚲 Seguir</button>';
    document.body.appendChild(acts);
    const btn = (a) => acts.querySelector(`[data-a="${a}"]`);
    function showActs() {
      const near = bicho && !bicho.gone && bicho.x - BIKE_X < 1300 && bicho.x > BIKE_X;
      btn('parar').hidden = !(state === 'run' && near && !braking);
      btn('foto').hidden = !(state === 'stop' && bicho && !bicho.foto && bicho.phase !== 'enter' && !bicho.gone);
      btn('seguir').hidden = !(state === 'stop');
      acts.hidden = btn('parar').hidden && btn('foto').hidden && btn('seguir').hidden;
    }
    acts.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'parar') brake();
      if (a === 'foto') photo();
      if (a === 'seguir') pedal();
    });
    function brake() {
      if (state !== 'run' || air > 0) return;
      braking = true;
      sfx.bell(1400);
    }
    function pedal() {
      if (state !== 'stop') return;
      state = 'run';
      braking = false;
      if (bicho && bicho.phase === 'stay') { bicho.phase = 'leave'; }
      hudText();
    }
    function photo() {
      if (state !== 'stop' || !bicho || bicho.foto) return;
      const b = BICHOS[bicho.kind];
      bicho.foto = true;
      flash();
      points += b.pts;
      fotos.push(bicho.kind);
      const album = loadAlbum();
      const novo = !album[bicho.kind];
      album[bicho.kind] = (album[bicho.kind] || 0) + 1;
      localStorage.setItem(ALBUM_KEY, JSON.stringify(album));
      kid.cheer();
      setTimeout(() => sfx.magic(), 150);
      if (bicho.kind === 'queroquero') sfx.queroquero();
      cheer(`📸 ${b.curto}! +${b.pts}${novo ? ' ✨' : ''}`, viewW / 2, 300);
      hudText();
      setTimeout(() => { if (state === 'stop') pedal(); }, 1400);
    }

    // --------------------------------------------------------------- menu
    const menu = document.createElement('div');
    menu.id = 'mg-menu';
    document.body.appendChild(menu);
    function albumHtml(dessa) {
      const album = loadAlbum();
      return `<div class="album">${Object.entries(BICHOS).map(([k, b]) => {
        const tem = album[k];
        const img = `assets/${b.dir}/${b.voa ? 'pousada' : 'andar_01'}.png`;
        return `<span class="${tem ? 'tem' : ''} ${dessa?.includes(k) ? 'agora' : ''}" title="${tem ? b.nome : ''}">${tem ? `<img src="${img}" alt="">` : '❔'}<small>${tem ? b.curto : '???'}</small></span>`;
      }).join('')}</div>`;
    }
    function showMenu(over) {
      state = over ? 'over' : 'menu';
      hudText();
      showActs();
      const names = Object.keys(KIDS);
      const title = over === 'fim' ? (points > 0 && points >= best ? '🏆 Recorde!' : '🏊 Chegou na piscina!') : over ? 'Ops! Fim do passeio' : '🚲 Trilha do cerrado';
      const text = over
        ? `Você fez <b>⭐ ${points}</b> pontos e tirou <b>📷 ${fotos.length}</b> ${fotos.length === 1 ? 'foto' : 'fotos'}.`
        : 'Toque na tela para <b>pular</b> raízes e poças.<br>Quando um bicho cruzar: <b>🛑 Parar</b> e <b>📷 Foto</b>!';
      menu.innerHTML = `<div class="card">
        <h2>${title}</h2>
        <p>${text}${best ? `<br><small>Recorde: ⭐ ${best}</small>` : ''}</p>
        <p class="who">Álbum do cerrado</p>
        ${albumHtml(over ? fotos : null)}
        <p class="who">${over ? '' : 'Quem vai pedalar?'}</p>
        <div class="row">${names.map((n) => `<button class="btn big" data-kid="${n}">${over ? '🔁 ' : '🚲 '}${n}</button>`).join('')}</div>
        <a class="btn" href="${RETURN}">🏞️ Voltar para a Água Mineral</a>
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
      if (bicho) { bicho.node.destroy({ children: true }); bicho = null; }
      if (finish) { finish.destroy({ children: true }); finish = null; }
      for (const c of kidsIdle) c.root.visible = false;
      if (kid) { bike.r.destroy({ children: true }); }
      kid = new Character(name, { ...KIDS[name], ...savedLooks()[name] }, 0, 0);
      kid.hit.eventMode = 'none';
      kid.pose = 'sit';
      kid.seat = seat;
      bike = makeBike(KIDS[name].bike);
      kid.root.position.set(BIKE.saddleX, -BIKE.saddleY - HIP_Y * kid.size);
      bike.r.addChild(kid.root);
      bike.r.position.set(BIKE_X, TRAIL_Y);
      bike.r.zIndex = TRAIL_Y + 1;
      actors.addChild(bike.r);
      shadow.visible = true;
      state = 'run';
      speed = 0; dist = 0; nextAt = 900; air = 0; vy = 0; braking = false;
      lives = LIVES; points = 0; hurt = 0; tumble = 0; fotos = [];
      queue = shuffle(Object.keys(BICHOS));
      bichoAt = 2600;
      hudText();
    }

    // ------------------------------------------------------------ controle
    const jump = () => {
      if (state === 'stop') { pedal(); return; }
      if (state !== 'run' || air > 0 || tumble > 0.2) return;
      vy = -JUMP_V;
      air = 0.001;
      braking = false;
      sfx.hop();
    };
    app.stage.on('pointerdown', jump);
    addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); jump(); }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'p') brake();
      if (e.key === 'f') photo();
    });

    // ------------------------------------------------------------ objetos
    const OBST = { raiz, poca, cupinzeiro };
    function spawn(kind, x) {
      const o = { kind, x, done: false, t: 0 };
      if (kind === 'pequi') { o.node = pequi(); o.prize = true; o.y = TRAIL_Y - rand(60, 170); o.hw = 40; }
      else { Object.assign(o, OBST[kind]()); o.y = TRAIL_Y + 4; }
      o.node.position.set(x, o.y);
      o.node.zIndex = kind === 'poca' ? 0 : TRAIL_Y;
      actors.addChild(o.node);
      objs.push(o);
    }
    function spawnRow() {
      const lvl = Math.min(1, dist / TRAIL_LEN);
      const x = viewW + 200;
      const r = Math.random();
      const kind = r < 0.45 ? 'raiz' : r < 0.8 ? 'poca' : 'cupinzeiro';
      spawn(kind, x);
      if (Math.random() < 0.6) {            // pequis em arco por cima do obstáculo (pule e pegue!)
        const n = Math.random() < 0.5 ? 1 : 3;
        for (let k = 0; k < n; k++) {
          spawn('pequi', x - (n - 1) * 60 + k * 120);
          objs[objs.length - 1].y = TRAIL_Y - 200 - (n === 3 && k === 1 ? 50 : 0);
        }
      }
      nextAt = dist + rand(650, 1000) - lvl * 200;
    }

    // Bicho cruzando: sai do capim do fundo, para no meio da trilha e espera um pouco.
    function spawnBicho() {
      const kind = queue.shift();
      if (!kind) return;
      const b = BICHOS[kind];
      const node = new Container();
      const spr = new AnimatedSprite(b.frames);
      spr.anchor.set(0.5, b.footY);
      spr.animationSpeed = b.fps / 60;
      spr.play();
      spr.scale.set(b.width / b.frames[0].width);
      const sh = new Graphics().ellipse(0, 0, b.width * 0.35, b.width * 0.045).fill({ color: 0x000000, alpha: 0.16 });
      node.addChild(sh, spr);
      actors.addChild(node);
      const x = viewW + 500;
      // a arara chega voando do alto; os outros saem do capim lá atrás
      const y0 = b.voa ? TRAIL_Y - 420 : HORIZON + 40;
      bicho = { kind, node, spr, sh, x, y: y0, y0, phase: 'enter', t: 0, foto: false, gone: false, face: Math.random() < 0.5 ? -1 : 1, stay: rand(3.5, 5) };
      bichoAt = dist + rand(3200, 4200);
    }
    function updateBicho(dt) {
      const B = bicho;
      const b = BICHOS[B.kind];
      B.t += dt;
      B.x -= speed * dt;
      const midY = TRAIL_Y - 6;
      if (B.phase === 'enter') {
        // só começa a atravessar quando estiver chegando perto
        if (B.x - BIKE_X < 1150) B.y = lerp(B.y, midY, Math.min(1, dt * (b.voa ? 2.2 : 1.6)));
        if (Math.abs(B.y - midY) < 6) { B.y = midY; B.phase = 'stay'; B.t = 0; }
      } else if (B.phase === 'stay') {
        if (b.parado) { B.spr.stop(); B.spr.texture = b.parado; } else B.spr.gotoAndStop(0);
        // espera um pouco; se a criança parou, espera até a foto
        if (state !== 'stop' && B.t > B.stay) B.phase = 'leave';
      } else if (B.phase === 'leave' || B.phase === 'run') {
        if (B.spr.textures !== b.frames) { B.spr.textures = b.frames; }
        if (!B.spr.playing) B.spr.play();
        const fast = B.phase === 'run' ? 3 : 1;
        if (b.voa) { B.y -= 380 * fast * dt; B.x += 120 * B.face * dt; }
        else { B.y += 260 * fast * dt; B.x += 60 * B.face * fast * dt; }
        B.node.alpha = Math.max(0, B.node.alpha - dt * (B.y > VIEW_H || B.y < 0 ? 4 : 0));
        if (B.y > VIEW_H + 160 || B.y < -200) B.gone = true;
      }
      // perspectiva: mais longe = menor
      const k = Math.max(0, Math.min(1, (B.y - HORIZON) / (TRAIL_Y - HORIZON)));
      const sc = b.voa && B.phase !== 'stay' ? 1 : 0.55 + 0.45 * k + (B.y > TRAIL_Y ? (B.y - TRAIL_Y) / 600 : 0);
      B.node.scale.set(sc);
      B.spr.scale.x = Math.abs(B.spr.scale.x) * B.face;
      B.sh.visible = !b.voa || B.phase === 'stay';
      B.node.position.set(B.x, B.y);
      B.node.zIndex = B.y;
      // trombou no bicho (no chão, sem parar): ele foge assustado
      if (state === 'run' && !B.foto && B.phase === 'stay'
        && Math.abs(B.x - BIKE_X) < b.width * 0.3 + 60 && air < 60) {
        B.phase = 'run';
        sfx.whoosh();
        if (B.kind === 'queroquero') sfx.queroquero();
        hit(B.kind);
      }
      if (B.gone || B.x < -400) { B.node.destroy({ children: true }); bicho = null; }
    }

    const hits = [];
    function hit(why) {
      if (hurt > 0) return;
      hits.push(`${why} @${Math.round(dist)} air=${Math.round(air)}`);
      sfx.trash();
      lives--;
      hurt = 1.6;
      tumble = 0.6;
      speed *= 0.5;
      kid.squash = 1;
      hudText();
      if (lives <= 0) end(false);
    }
    function end(chegou) {
      state = 'ending';
      braking = false;
      showActs();
      if (chegou) { sfx.magic(); kid.cheer(); }
      setTimeout(() => {
        if (points > best) { best = points; localStorage.setItem(BEST_KEY, String(best)); }
        showMenu(chegou ? 'fim' : true);
      }, chegou ? 1600 : 900);
    }
    function collect(o) {
      o.done = true;
      points += 1;
      sfx.pick();
      hudText();
    }
    function splash(x, y, color, n) {
      if (LOW) n = Math.ceil(n / 2);
      for (let i = 0; i < n; i++) {
        const g = new Graphics().circle(0, 0, rand(3, 6)).fill(color);
        g.position.set(x + rand(-30, 30), y);
        g.vx = rand(-200, 200); g.vy = rand(-520, -220); g.life = rand(0.4, 0.8);
        g.zIndex = TRAIL_Y + 2;
        actors.addChild(g);
        bits.push(g);
      }
    }

    // ---------------------------------------------------------- tela
    function layout() {
      const W = app.screen.width, H = app.screen.height;
      const s = H / VIEW_H;
      root.scale.set(s);
      viewW = W / s;
      skyS.width = W; skyS.height = H;
      ground.width = viewW + 20;
    }

    // ------------------------------------------------------------- loop
    app.ticker.add((tk) => {
      const dt = Math.min(tk.deltaMS / 1000, 0.05);
      time += dt;
      layout();

      if (state === 'run') {
        if (braking && bicho && !bicho.gone && bicho.x - BIKE_X > 740) {
          speed = lerp(speed, 170, Math.min(1, dt * 4));   // vai devagarinho até chegar perto do bicho
        } else if (braking) {
          speed = Math.max(0, speed - dt * 1100);
          if (speed === 0) { state = 'stop'; braking = false; hudText(); }
        } else speed = Math.min(SPEED + Math.min(1, dist / TRAIL_LEN) * 120, speed + dt * 500);
        dist += speed * dt;
        // enquanto um bicho cruza, não aparecem obstáculos (dá para frear e pedalar de novo com calma)
        const clear = !objs.some((o) => !o.prize && o.x > BIKE_X - 120);
        if (!bicho && dist >= bichoAt && dist < TRAIL_LEN - 2000 && clear) spawnBicho();
        if (dist >= nextAt && dist < TRAIL_LEN - 1200 && !bicho && !(dist >= bichoAt - 300)) spawnRow();
        else if (dist >= nextAt) nextAt = dist + 300;
        if (!finish && dist > TRAIL_LEN - viewW) {
          finish = new Container();
          const pool = sprite('am_pool', 0, 1);
          const front = sprite('am_pool_front', 0, 1);
          front.y = 4;
          const placa = sprite('am_trilha', 0.5, 1);
          placa.position.set(780, 10);
          finish.addChild(pool, front, placa);
          finish.position.set(viewW + 300, TRAIL_Y + 60);
          finish.zIndex = TRAIL_Y + 50;
          actors.addChild(finish);
        }
        if (finish && finish.x < BIKE_X + 380) end(true);   // freia na beira da piscina
      } else if (state === 'ending' || state === 'stop') {
        speed = Math.max(0, speed - dt * 700);
        dist += speed * dt;
      }

      // fundo com paralaxe
      const fx = dist * 0.08;
      const hw = hills[0].width;
      hills[0].x = -(fx % hw);
      hills[1].x = hills[0].x + hw - 2;
      for (const c of clouds) { c.x -= (8 + speed * 0.02) * dt; if (c.x < -200) c.x = viewW + 200; }
      ground.tilePosition.x = -dist;
      for (const d of decor) {
        d.s.x -= speed * d.par * dt;
        if (d.s.x < -260) {
          d.s.x = viewW + rand(150, 500);
          if (d.layer === mid) {
            const name = pick(TREES);
            const s2 = sprite(name, 0.5, 0.97);
            s2.scale.set(s2.scale.x * d.sc * (Math.random() < 0.5 ? -1 : 1), s2.scale.y * d.sc);
            s2.position.set(d.s.x, d.y);
            mid.addChildAt(s2, mid.getChildIndex(d.s));
            d.s.destroy();
            d.s = s2;
          }
        }
      }
      if (finish) finish.x -= speed * dt;

      // criança na bicicleta
      if (kid) {
        if (air > 0) {
          vy += GRAV * dt;
          air -= vy * dt;
          if (air <= 0) {
            air = 0; vy = 0;
            kid.squash = 0.7;
            splash(BIKE_X, TRAIL_Y, 0xb5532a, 6);
          }
        }
        tumble = Math.max(0, tumble - dt);
        hurt = Math.max(0, hurt - dt);
        const bump = state === 'run' && air === 0 ? Math.abs(Math.sin(dist / 22)) * 2 : 0;
        bike.r.position.set(BIKE_X, TRAIL_Y - air - bump);
        bike.r.rotation = tumble > 0 ? Math.sin(tumble * 30) * 0.3 * tumble : air > 0 ? Math.max(-0.25, Math.min(0.2, vy / 3000)) : 0;
        bike.r.alpha = hurt > 0 && state === 'run' ? (Math.sin(time * 30) > 0 ? 1 : 0.35) : 1;
        for (const w of bike.wheels) w.rotation = dist / BIKE.wheelR;
        seat.pedal = dist / 16;
        shadow.position.set(BIKE_X, TRAIL_Y + 2);
        shadow.scale.set(1 - Math.min(0.5, air / 400));
        kid.update(dt);
        kid.root.rotation = 0;
        if (state === 'run' && speed > 200 && !LOW && Math.random() < 0.25) splash(BIKE_X - 60, TRAIL_Y, 0xc96a3a, 1);
      } else {
        for (const c of kidsIdle) c.update(dt);
      }
      for (let i = bits.length - 1; i >= 0; i--) {
        const g = bits[i];
        g.life -= dt; g.vy += 1600 * dt;
        g.x += (g.vx - speed) * dt; g.y = Math.min(TRAIL_Y + 6, g.y + g.vy * dt);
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
          o.node.y = o.y + Math.sin(o.t * 4 + o.x * 0.01) * 6;
          if (o.done) { o.node.alpha -= dt * 4; o.node.y -= 60 * o.t; }
          const top = TRAIL_Y - air - 230, bottom = TRAIL_Y - air;  // corpo da criança
          if (!o.done && state === 'run' && Math.abs(o.x - BIKE_X) < 70 && o.y - 60 > top && o.y - 60 < bottom) collect(o);
        } else if (!o.done && state === 'run' && Math.abs(o.x - BIKE_X) < o.hw + 40 && air < o.h) {
          o.done = true;
          if (o.kind === 'poca') splash(o.x, TRAIL_Y, 0x6fa9c9, 14);
          hit(o.kind);
        }
        if (o.x < -300 || (o.prize && o.done && o.node.alpha <= 0)) {
          o.node.destroy({ children: true });
          objs.splice(i, 1);
        }
      }
      if (bicho) updateBicho(dt);
      showActs();
    });

    layout();
    document.getElementById('loading').remove();
    showMenu(false);
    window.__trilha = { get state() { return state; }, get points() { return points; }, get dist() { return dist; }, get bicho() { return bicho; }, start, brake, photo, objs, hits };
  },
};
