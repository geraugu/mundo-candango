import { state, save, uid } from './state.js';
import { avatarSVG, ageScale, randomLook, AGES, SKINS, HAIR_STYLES, HAIR_COLORS, EYES, MOUTHS, OUTFITS, ACCESSORIES, NAMES } from './avatar.js';
import { SCENES, SCENE_MAP, ITEMS, IPE_COLORS } from './scenes.js';
import { mapSVG } from './map.js';
import { sfx } from './sound.js';

const app = document.getElementById('app');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CHAR_W = 9.5; // largura de um adulto, em % da largura do cenário
const zOf = (y) => Math.round(y * 10) + 10;
const charById = (id) => state.characters.find((c) => c.id === id);

function setScreen(html) {
  app.innerHTML = html;
  return app.firstElementChild;
}

const nightBtn = () => `<button class="btn round" data-act="night" aria-label="Dia ou noite">${state.night ? '☀️' : '🌙'}</button>`;

function toggleNight(root) {
  state.night = !state.night;
  save();
  root.classList.toggle('night', state.night);
  root.querySelectorAll('[data-act=night]').forEach((b) => { b.textContent = state.night ? '☀️' : '🌙'; });
  sfx.magic();
}

// ===================================================================== MAPA
function showMap() {
  const root = setScreen(`<div class="screen map-screen ${state.night ? 'night' : ''}">
    <header class="topbar">
      <h1 class="logo">Mundo <span>Candango</span></h1>
      <div class="spacer"></div>
      <button class="btn" data-act="chars">👥 <span class="hide-sm">Personagens</span></button>
      ${nightBtn()}
    </header>
    <main class="stage-wrap"><div class="stage map">${mapSVG(state.characters)}</div></main>
    <p class="hint">Toque num lugar de Brasília para visitar!</p>
  </div>`);
  root.addEventListener('click', (e) => {
    const m = e.target.closest('[data-scene]');
    if (m) { sfx.click(); showScene(m.dataset.scene); return; }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'chars') { sfx.click(); showCharacters(showMap); }
    if (a.dataset.act === 'night') toggleNight(root);
  });
}

// ================================================================= CENÁRIO
function ensureProps(id) {
  if (!state.props[id]) {
    state.props[id] = (SCENE_MAP[id].props || []).map((p) => ({ id: uid(), type: p.type, x: p.x, y: p.y, heldBy: null }));
  }
  return state.props[id];
}
const spawnY = (scene) => scene.spawn[0] + Math.random() * (scene.spawn[1] - scene.spawn[0]);

function charBox(c) {
  const w = CHAR_W * ageScale(c.look.age);
  return { w, h: w * (170 / 100) * (16 / 9) }; // altura em % da altura do cenário
}

function propPos(p) {
  if (p.heldBy) {
    const c = charById(p.heldBy);
    if (c) {
      const { w, h } = charBox(c);
      const it = ITEMS[p.type];
      const handX = c.flip ? 0.26 : 0.75;
      const handY = c.y - h * (1 - 119 / 170);
      return { x: c.x + (handX - 0.5) * w, y: handY + it.s * 0.4 * (16 / 9), z: zOf(c.y) + 1 };
    }
    p.heldBy = null;
  }
  return { x: p.x, y: p.y, z: zOf(p.y) };
}

function placeProp(el, p) {
  const pos = propPos(p);
  el.style.left = `${pos.x}%`;
  el.style.top = `${pos.y}%`;
  if (!el.classList.contains('dragging')) el.style.zIndex = pos.z;
}

function renderLayer(ctx) {
  const id = ctx.scene.id;
  let html = '';
  for (const c of state.characters) {
    if (c.scene !== id) continue;
    const { w } = charBox(c);
    html += `<div class="char" data-id="${c.id}" style="left:${c.x}%;top:${c.y}%;width:${w}%;z-index:${zOf(c.y)}">
      <div class="char-hop"><div class="char-inner${c.flip ? ' flip' : ''}">${avatarSVG(c.look)}</div></div></div>`;
  }
  for (const p of ensureProps(id)) {
    const it = ITEMS[p.type];
    if (!it) continue;
    const pos = propPos(p);
    html += `<div class="prop${p.heldBy ? ' held' : ''}" data-id="${p.id}" style="left:${pos.x}%;top:${pos.y}%;font-size:${it.s}cqw;z-index:${pos.z}" title="${it.n}">${it.e}</div>`;
  }
  ctx.layer.innerHTML = html;
}

function renderTray(ctx) {
  ctx.tray.innerHTML = state.characters.map((c) => `<button class="head-btn ${c.scene === ctx.scene.id ? 'here' : ''}" data-char="${c.id}">
      <span class="face">${avatarSVG(c.look, { head: true })}</span><span class="nm">${esc(c.name)}</span></button>`).join('') +
    '<button class="head-btn" data-act="new"><span class="face add">➕</span><span class="nm">Novo</span></button>';
}

function applyScenery(ctx) {
  const s = state.scenery[ctx.scene.id] || {};
  ctx.bg.querySelectorAll('.ipe').forEach((g) => g.style.setProperty('--ipe', IPE_COLORS[s.ipe || 0]));
}

function restartAnim(el, cls) {
  el.classList.remove(cls);
  void el.getBoundingClientRect();
  el.classList.add(cls);
}

function sceneryTap(ctx, t) {
  const kind = t.dataset.tap;
  if (kind === 'daynight') return toggleNight(ctx.root);
  if (kind === 'ipe') {
    const s = (state.scenery[ctx.scene.id] ||= {});
    s.ipe = ((s.ipe || 0) + 1) % IPE_COLORS.length;
    save();
    applyScenery(ctx);
    sfx.magic();
    return;
  }
  if (kind === 'bell') { sfx.bell(Number(t.dataset.pitch) || 392); return restartAnim(t, 'ring'); }
  if (kind === 'boat') { t.classList.toggle('sailing'); return sfx.whoosh(); }
  if (kind === 'wheel' || kind === 'carousel') { sfx.magic(); return restartAnim(t, 'boing'); }
  if (kind === 'swing') { sfx.whoosh(); return restartAnim(t.querySelector('.swing'), 'swinging'); }
  sfx.pop();
  restartAnim(t, 'boing');
}

let lastTap = { id: null, t: 0 };
function tapChar(ctx, c, el) {
  const now = performance.now();
  if (lastTap.id === c.id && now - lastTap.t < 380) {
    lastTap = { id: null, t: 0 };
    showCreator(c.id, () => showScene(ctx.scene.id));
    return;
  }
  lastTap = { id: c.id, t: now };
  sfx.hop();
  const inner = el.querySelector('.char-inner');
  inner.innerHTML = avatarSVG(c.look, { happy: true });
  restartAnim(el, 'hop');
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    if (inner.isConnected) inner.innerHTML = avatarSVG(c.look);
    el.classList.remove('hop');
  }, 1100);
}

function tapProp(ctx, p, el) {
  if (p.heldBy) {
    const c = charById(p.heldBy);
    const pos = propPos(p);
    p.heldBy = null;
    p.x = clamp(pos.x + (c && c.flip ? -3 : 3), 2, 98);
    p.y = c ? c.y : pos.y;
    save();
    sfx.drop();
    renderLayer(ctx);
    return;
  }
  sfx.pop();
  restartAnim(el, 'wiggle');
}

function toPct(ctx, e) {
  const r = ctx.stage.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
}

function overTrash(ctx, e) {
  const r = ctx.trash.getBoundingClientRect();
  const pad = 20;
  return e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
}

function onPointerDown(ctx, e) {
  const el = e.target.closest('.char, .prop');
  if (!el || (e.button !== undefined && e.button !== 0)) return;
  e.preventDefault();
  const isChar = el.classList.contains('char');
  const obj = isChar ? charById(el.dataset.id) : ctx.props().find((p) => p.id === el.dataset.id);
  if (!obj) return;

  const start = toPct(ctx, e);
  const anchor = isChar ? { x: obj.x, y: obj.y } : propPos(obj);
  const off = { x: anchor.x - start.x, y: anchor.y - start.y };
  const sx = e.clientX;
  const sy = e.clientY;
  let moved = false;
  try { el.setPointerCapture(e.pointerId); } catch { /* ok */ }

  const heldEls = () => (isChar ? ctx.props().filter((p) => p.heldBy === obj.id)
    .map((p) => [ctx.layer.querySelector(`.prop[data-id="${p.id}"]`), p]).filter(([pe]) => pe) : []);

  const move = (ev) => {
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
    if (!moved) {
      moved = true;
      el.classList.add('dragging');
      el.style.zIndex = 9999;
      sfx.pick();
      if (!isChar) {
        obj.heldBy = null;
        ctx.stage.classList.add('dragging-prop');
      }
    }
    const p = toPct(ctx, ev);
    const nx = clamp(p.x + off.x, 2, 98);
    const ny = clamp(p.y + off.y, isChar ? 25 : 6, 100);
    if (isChar) {
      if (nx < obj.x - 0.4) obj.flip = true;
      else if (nx > obj.x + 0.4) obj.flip = false;
      el.querySelector('.char-inner').classList.toggle('flip', !!obj.flip);
      obj.x = nx;
      obj.y = ny;
      el.style.left = `${nx}%`;
      el.style.top = `${ny}%`;
      for (const [pe, pp] of heldEls()) { placeProp(pe, pp); pe.style.zIndex = 10000; }
    } else {
      obj.x = nx;
      obj.y = ny;
      el.style.left = `${nx}%`;
      el.style.top = `${ny}%`;
      ctx.trash.classList.toggle('hot', overTrash(ctx, ev));
    }
  };

  const up = (ev) => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    if (!moved) {
      if (isChar) tapChar(ctx, obj, el); else tapProp(ctx, obj, el);
      return;
    }
    // Verifica o que está embaixo ANTES de reativar os cliques no item arrastado.
    const under = document.elementFromPoint(ev.clientX, ev.clientY);
    el.classList.remove('dragging');
    ctx.stage.classList.remove('dragging-prop');
    ctx.trash.classList.remove('hot');
    if (!isChar) {
      if (overTrash(ctx, ev)) {
        const list = ctx.props();
        list.splice(list.indexOf(obj), 1);
        sfx.trash();
      } else {
        const target = under && under.closest('.char');
        if (target) { obj.heldBy = target.dataset.id; sfx.grab(); } else sfx.drop();
      }
    } else sfx.drop();
    save();
    renderLayer(ctx);
  };

  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

function bringChar(ctx, c) {
  const id = ctx.scene.id;
  if (c.scene === id) {
    const el = ctx.layer.querySelector(`.char[data-id="${c.id}"]`);
    if (el) tapChar(ctx, c, el);
    return;
  }
  const from = state.props[c.scene];
  if (from) {
    const held = from.filter((p) => p.heldBy === c.id);
    state.props[c.scene] = from.filter((p) => p.heldBy !== c.id);
    ensureProps(id).push(...held);
  }
  c.scene = id;
  c.x = 25 + Math.random() * 50;
  c.y = spawnY(ctx.scene);
  save();
  sfx.magic();
  renderLayer(ctx);
  renderTray(ctx);
}

function openBag(ctx) {
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `<div class="sheet"><div class="sheet-head"><h2>🎒 Baú de itens</h2><button class="btn round" data-close aria-label="Fechar">✖️</button></div>
    <div class="item-grid">${Object.entries(ITEMS).map(([k, it]) => `<button class="item-btn" data-item="${k}"><span>${it.e}</span><small>${it.n}</small></button>`).join('')}</div></div>`;
  ctx.root.appendChild(ov);
  ov.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target === ov || e.target.closest('[data-close]')) { ov.remove(); return; }
    const b = e.target.closest('[data-item]');
    if (!b) return;
    ctx.props().push({ id: uid(), type: b.dataset.item, x: 35 + Math.random() * 30, y: spawnY(ctx.scene), heldBy: null });
    save();
    sfx.magic();
    renderLayer(ctx);
    ov.remove();
  });
}

function showScene(id) {
  const scene = SCENE_MAP[id] || SCENES[0];
  ensureProps(scene.id);
  const root = setScreen(`<div class="screen scene-screen ${state.night ? 'night' : ''}">
    <header class="topbar">
      <button class="btn" data-act="map">🗺️ <span class="hide-sm">Mapa</span></button>
      <h2 class="scene-title">${scene.icon} ${scene.name}</h2>
      <div class="spacer"></div>
      <button class="btn" data-act="bag">🎒 <span class="hide-sm">Itens</span></button>
      ${nightBtn()}
    </header>
    <main class="stage-wrap"><div class="stage">
      <div class="bg"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${scene.svg()}</svg></div>
      <div class="layer"></div>
      <div class="trash" aria-hidden="true">🗑️</div>
    </div></main>
    <footer class="tray"></footer>
  </div>`);
  const ctx = {
    scene, root,
    stage: root.querySelector('.stage'),
    layer: root.querySelector('.layer'),
    tray: root.querySelector('.tray'),
    bg: root.querySelector('.bg'),
    trash: root.querySelector('.trash'),
    props: () => ensureProps(scene.id),
  };
  applyScenery(ctx);
  renderLayer(ctx);
  renderTray(ctx);

  root.addEventListener('click', (e) => {
    const ch = e.target.closest('[data-char]');
    if (ch) { bringChar(ctx, charById(ch.dataset.char)); return; }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act;
    if (act === 'map') { sfx.click(); showMap(); }
    if (act === 'bag') { sfx.click(); openBag(ctx); }
    if (act === 'night') toggleNight(root);
    if (act === 'new') { sfx.click(); showCreator(null, () => showScene(scene.id), scene.id); }
  });
  ctx.bg.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tap]');
    if (t) sceneryTap(ctx, t);
  });
  ctx.layer.addEventListener('pointerdown', (e) => onPointerDown(ctx, e));
}

// ========================================================== PERSONAGENS
function showCharacters(onExit) {
  const root = setScreen(`<div class="screen chars-screen">
    <header class="topbar">
      <button class="btn" data-act="back">⬅️ <span class="hide-sm">Voltar</span></button>
      <h2 class="scene-title">👥 Personagens</h2>
      <div class="spacer"></div>
      <button class="btn primary" data-act="new">➕ Novo</button>
    </header>
    <div class="char-grid">${state.characters.map((c) => `<div class="char-card">
      <button class="card-avatar" data-edit="${c.id}" aria-label="Editar ${esc(c.name)}">${avatarSVG(c.look)}</button>
      <strong>${esc(c.name)}</strong>
      <button class="place" data-go="${c.scene}">${SCENE_MAP[c.scene]?.icon || '📍'} ${SCENE_MAP[c.scene]?.name || ''}</button>
    </div>`).join('')}</div>
  </div>`);
  root.addEventListener('click', (e) => {
    const ed = e.target.closest('[data-edit]');
    if (ed) { sfx.click(); showCreator(ed.dataset.edit, () => showCharacters(onExit)); return; }
    const go = e.target.closest('[data-go]');
    if (go) { sfx.click(); showScene(go.dataset.go); return; }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'back') { sfx.click(); onExit(); }
    if (a.dataset.act === 'new') { sfx.click(); showCreator(null, () => showCharacters(onExit)); }
  });
}

// ============================================================== CRIADOR
const TABS = [
  { id: 'age', label: 'Idade', icon: '🧒' },
  { id: 'skin', label: 'Pele', icon: '🎨' },
  { id: 'hairStyle', label: 'Cabelo', icon: '💇' },
  { id: 'hairColor', label: 'Cor do cabelo', icon: '🌈' },
  { id: 'eyes', label: 'Olhos', icon: '👀' },
  { id: 'mouth', label: 'Boca', icon: '👄' },
  { id: 'outfit', label: 'Roupa', icon: '👕' },
  { id: 'accessory', label: 'Acessório', icon: '🧢' },
];

function optionsFor(tab) {
  switch (tab) {
    case 'age': return AGES.map((a) => ({ value: a.id, label: a.label, kind: 'body' }));
    case 'skin': return SKINS.map((v) => ({ value: v, kind: 'color' }));
    case 'hairColor': return HAIR_COLORS.map((v) => ({ value: v, kind: 'color' }));
    case 'hairStyle': return HAIR_STYLES.map((h) => ({ value: h.id, label: h.label, kind: 'head' }));
    case 'eyes': return EYES.map((h) => ({ value: h.id, label: h.label, kind: 'head' }));
    case 'mouth': return MOUTHS.map((h) => ({ value: h.id, label: h.label, kind: 'head' }));
    case 'outfit': return OUTFITS.map((h) => ({ value: h.id, label: h.label, kind: 'body' }));
    case 'accessory': return ACCESSORIES.map((h) => ({ value: h.id, label: h.label, kind: 'head' }));
    default: return [];
  }
}

function showCreator(charId, onExit, sceneId = 'quadra') {
  const existing = charId ? charById(charId) : null;
  const draft = existing ? { ...existing.look } : randomLook();
  const name = existing ? existing.name : NAMES[Math.floor(Math.random() * NAMES.length)];
  let tab = 'hairStyle';
  const root = setScreen(`<div class="screen creator-screen">
    <header class="topbar">
      <button class="btn" data-act="back">⬅️ <span class="hide-sm">Voltar</span></button>
      <h2 class="scene-title">${existing ? 'Editar' : 'Novo'} personagem</h2>
      <div class="spacer"></div>
      <button class="btn" data-act="random">🎲 <span class="hide-sm">Sortear</span></button>
      <button class="btn primary" data-act="done">✔️ Pronto</button>
    </header>
    <div class="creator">
      <section class="preview">
        <div class="big"></div>
        <input class="name-input" maxlength="14" value="${esc(name)}" aria-label="Nome do personagem">
        ${existing ? '<button class="link-danger" data-act="delete">Apagar personagem</button>' : ''}
      </section>
      <section class="panel"><nav class="tabs"></nav><div class="options"></div></section>
    </div>
  </div>`);
  const big = root.querySelector('.big');
  const tabsEl = root.querySelector('.tabs');
  const optsEl = root.querySelector('.options');
  const input = root.querySelector('.name-input');

  const renderPreview = () => { big.innerHTML = avatarSVG(draft); };
  const renderTabs = () => {
    tabsEl.innerHTML = TABS.map((t) => `<button class="tab ${t.id === tab ? 'on' : ''}" data-tab="${t.id}">${t.icon} ${t.label}</button>`).join('');
  };
  const renderOpts = () => {
    optsEl.innerHTML = optionsFor(tab).map((o) => {
      const on = draft[tab] === o.value;
      const inner = o.kind === 'color'
        ? `<span class="swatch" style="background:${o.value}"></span>`
        : `<span class="mini ${o.kind}">${avatarSVG({ ...draft, [tab]: o.value }, { head: o.kind === 'head' })}</span>`;
      return `<button class="opt ${on ? 'on' : ''}" data-val="${o.value}">${inner}${o.label ? `<small>${o.label}</small>` : ''}</button>`;
    }).join('');
  };
  renderPreview(); renderTabs(); renderOpts();

  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]');
    if (t) { tab = t.dataset.tab; sfx.click(); renderTabs(); renderOpts(); return; }
    const o = e.target.closest('[data-val]');
    if (o) { draft[tab] = o.dataset.val; sfx.pop(); renderPreview(); renderOpts(); return; }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act;
    if (act === 'back') { sfx.click(); onExit(); }
    if (act === 'random') { Object.assign(draft, randomLook()); sfx.magic(); renderPreview(); renderOpts(); }
    if (act === 'done') {
      const nm = input.value.trim() || 'Amigo';
      if (existing) {
        existing.look = { ...draft };
        existing.name = nm;
      } else {
        const sc = SCENE_MAP[sceneId] || SCENES[0];
        state.characters.push({ id: uid(), name: nm, look: { ...draft }, scene: sc.id, x: 30 + Math.random() * 40, y: spawnY(sc), flip: false });
      }
      save();
      sfx.magic();
      onExit();
    }
    if (act === 'delete' && existing) {
      if (!confirm(`Apagar ${existing.name}?`)) return;
      for (const list of Object.values(state.props)) {
        for (const p of list) {
          if (p.heldBy === existing.id) { p.heldBy = null; p.x = existing.x; p.y = existing.y; }
        }
      }
      state.characters.splice(state.characters.indexOf(existing), 1);
      save();
      sfx.trash();
      onExit();
    }
  });
}

// Evita zoom/rolagem acidental em tablets durante o jogo.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => { if (e.target.closest('.stage')) e.preventDefault(); });

showMap();
