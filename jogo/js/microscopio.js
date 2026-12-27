// Olhar no microscópio: tela cheia com o que se vê pela lente. A criança escolhe a lâmina,
// gira o foco até a imagem ficar nítida, aumenta (40×, 100×, 400×), arrasta para passear
// e toca nos bichinhos para saber o nome. É um <canvas> comum: o jogo fica parado atrás.
import { sfx } from './sound.js';
import { speak } from './profissoes.js';

const M = 1000;              // a lâmina tem 1000 x 1000
const PX = 480;              // nitidez do desenho (a tela estica com CSS)
const ZOOMS = [[40, 900], [100, 480], [400, 210]]; // [aumento, quanto da lâmina aparece]

function sorte(seed) {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
const bola = (g, x, y, r, cor) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

// ------------------------------------------------------------- lâminas
function lago() {
  const r = sorte(5);
  const ALGAS = Array.from({ length: 16 }, () => ({ x: r() * M, y: r() * M, a: r() * 6, n: 4 + Math.floor(r() * 5) }));
  const TIPOS = ['Paramécio', 'Paramécio', 'Paramécio', 'Ameba', 'Ameba', 'Euglena', 'Euglena', 'Euglena', 'Rotífero', 'Rotífero'];
  const seres = TIPOS.map((nome) => ({ nome, x: 150 + r() * 700, y: 150 + r() * 700, a: r() * 6, v: { Paramécio: 60, Ameba: 9, Euglena: 45, Rotífero: 22 }[nome], t: r() * 9 }));
  // o primeiro sempre começa no meio, para já ter o que ver
  Object.assign(seres[0], { x: 470, y: 480 });
  Object.assign(seres[3], { x: 640, y: 600 });
  return {
    vivo: true,
    seres,
    anda(dt) {
      for (const b of seres) {
        b.t += dt;
        b.a += Math.sin(b.t * 0.9) * dt * 0.8;
        b.x += Math.cos(b.a) * b.v * dt;
        b.y += Math.sin(b.a) * b.v * dt;
        if (b.x < 70 || b.x > M - 70 || b.y < 70 || b.y > M - 70) { b.a = Math.atan2(M / 2 - b.y, M / 2 - b.x); }
      }
    },
    pinta(g) {
      g.fillStyle = '#dff3ec'; g.fillRect(0, 0, M, M);
      for (const a of ALGAS) {
        g.save(); g.translate(a.x, a.y); g.rotate(a.a);
        for (let i = 0; i < a.n; i++) { g.fillStyle = '#8fcf6a'; g.strokeStyle = '#4f9a3c'; g.lineWidth = 3; g.beginPath(); g.rect(i * 30, -11, 30, 22); g.fill(); g.stroke(); bola(g, i * 30 + 15, 0, 5, '#3f8a35'); }
        g.restore();
      }
      for (const b of seres) {
        g.save(); g.translate(b.x, b.y);
        if (b.nome === 'Paramécio') {
          g.rotate(b.a);
          g.strokeStyle = '#6a9ab8'; g.lineWidth = 2;
          for (let i = 0; i < 26; i++) { const q = (i / 26) * Math.PI * 2, w = Math.sin(b.t * 14 + i) * 0.16; g.beginPath(); g.moveTo(Math.cos(q) * 58, Math.sin(q) * 25); g.lineTo(Math.cos(q + w) * 69, Math.sin(q + w) * 36); g.stroke(); }
          g.fillStyle = 'rgba(150,200,226,.85)'; g.strokeStyle = '#3f7898'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 60, 27, 0, 0, 7); g.fill(); g.stroke();
          g.fillStyle = '#5a6fb0'; g.beginPath(); g.ellipse(6, -2, 17, 11, 0.3, 0, 7); g.fill();
          bola(g, -32, 3, 6 + Math.sin(b.t * 3) * 2.5, '#eefaff'); bola(g, 36, -3, 6 - Math.sin(b.t * 3) * 2.5, '#eefaff');
        } else if (b.nome === 'Ameba') {
          g.fillStyle = 'rgba(236,190,150,.85)'; g.strokeStyle = '#b07848'; g.lineWidth = 4; g.beginPath();
          for (let i = 0; i <= 40; i++) { const q = (i / 40) * Math.PI * 2, R = 60 + Math.sin(q * 3 + b.t) * 17 + Math.sin(q * 5 - b.t * 1.4) * 9; g.lineTo(Math.cos(q) * R, Math.sin(q) * R); }
          g.closePath(); g.fill(); g.stroke();
          bola(g, 8, -6, 15, '#a85a68'); bola(g, -22, 18, 8, '#f8e4d0'); bola(g, 25, 24, 6, '#8fcf6a'); bola(g, -26, -20, 5, '#8fcf6a');
        } else if (b.nome === 'Euglena') {
          g.rotate(b.a);
          g.strokeStyle = '#4f9a3c'; g.lineWidth = 3; g.beginPath(); g.moveTo(42, 0);
          for (let i = 1; i < 12; i++) g.lineTo(42 + i * 5, Math.sin(b.t * 12 + i * 0.8) * i * 0.9);
          g.stroke();
          g.fillStyle = '#7cc863'; g.lineWidth = 4; g.beginPath(); g.moveTo(44, 0); g.quadraticCurveTo(8, -26, -52, 0); g.quadraticCurveTo(8, 26, 44, 0); g.fill(); g.stroke();
          bola(g, 28, -2, 5, '#e63946'); bola(g, -8, 0, 7, '#3f8a35'); bola(g, 8, 3, 4, '#3f8a35');
        } else {
          g.rotate(b.a + Math.PI / 2);
          g.fillStyle = 'rgba(240,214,120,.9)'; g.strokeStyle = '#a8842a'; g.lineWidth = 4;
          g.beginPath(); g.moveTo(-20, -36); g.quadraticCurveTo(-34, 16, -6, 40); g.lineTo(-9, 64); g.lineTo(9, 64); g.lineTo(6, 40); g.quadraticCurveTo(34, 16, 20, -36); g.closePath(); g.fill(); g.stroke();
          for (const s of [-1, 1]) { g.save(); g.translate(s * 13, -40); g.rotate(b.t * 7 * s); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 13); g.stroke(); } g.restore(); }
          bola(g, 0, 4, 9, '#c9553a'); bola(g, 0, -22, 4, '#e63946');
        }
        g.restore();
      }
    },
  };
}

function celulas({ fundo, parede, nucleo, dentro, w = 128, h = 66, bolinhas = 0 }) {
  const r = sorte(9);
  const C = [];
  for (let y = -1; y < M / h + 1; y++) for (let x = -1; x < M / w + 1; x++) C.push({ x: x * w + (y % 2 ? w / 2 : 0), y: y * h, k: r() * 0.14, nx: 0.25 + r() * 0.5, ny: 0.3 + r() * 0.4, f: r() * 6 });
  let t = 0;
  return {
    vivo: bolinhas > 0,
    anda(dt) { t += dt; },
    pinta(g) {
      g.fillStyle = parede; g.fillRect(0, 0, M, M);
      for (const c of C) {
        g.fillStyle = fundo; g.beginPath();
        const m = 4, x = c.x + m, y = c.y + m, W = w - m * 2, H = h - m * 2;
        g.moveTo(x + 14, y); g.lineTo(x + W - 14, y); g.lineTo(x + W, y + H / 2); g.lineTo(x + W - 14, y + H); g.lineTo(x + 14, y + H); g.lineTo(x, y + H / 2); g.closePath(); g.fill();
        g.fillStyle = dentro; g.globalAlpha = 0.25 + c.k * 2; g.fill(); g.globalAlpha = 1;
        // cloroplastos passeando pela borda da célula
        for (let i = 0; i < bolinhas; i++) { const q = (i / bolinhas) * Math.PI * 2 + t * 0.35 + c.f; bola(g, x + W / 2 + Math.cos(q) * (W / 2 - 17), y + H / 2 + Math.sin(q) * (H / 2 - 12), 7, '#3f8a35'); }
        if (nucleo) { bola(g, x + W * c.nx, y + H * c.ny, 10, nucleo); bola(g, x + W * c.nx + 2, y + H * c.ny - 2, 3.5, '#fff'); }
      }
    },
  };
}

function asa() {
  const CORES = ['#f28c28', '#e2641c', '#ffb347', '#f28c28', '#c9481a'];
  const r = sorte(21);
  const pinta = Array.from({ length: 24 * 15 }, () => Math.floor(r() * 5));
  return {
    pinta(g) {
      g.fillStyle = '#5e2a1a'; g.fillRect(0, 0, M, M);
      for (let y = 23; y >= 0; y--) for (let x = 0; x < 15; x++) {
        const X = x * 72 + (y % 2 ? 36 : 0) - 10, Y = y * 46 - 20;
        const mancha = Math.hypot(X - 620, Y - 380) < 170;
        const azul = Math.hypot(X - 620, Y - 380) < 80;
        g.fillStyle = azul ? '#3f8fe0' : mancha ? '#2b2340' : CORES[pinta[y * 15 + x]];
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(X - 26, Y); g.lineTo(X - 33, Y + 62); g.quadraticCurveTo(X - 16, Y + 84, X, Y + 68); g.quadraticCurveTo(X + 16, Y + 84, X + 33, Y + 62); g.lineTo(X + 26, Y); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2;
        for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(X + k * 9, Y + 6); g.lineTo(X + k * 11, Y + 62); g.stroke(); }
      }
    },
  };
}

function sal() {
  const r = sorte(33);
  const C = Array.from({ length: 46 }, () => ({ x: r() * M, y: r() * M, s: 34 + r() * 52, a: r() * 1.6 }));
  Object.assign(C[45], { x: 500, y: 500, s: 86 });
  return {
    pinta(g) {
      g.fillStyle = '#23304f'; g.fillRect(0, 0, M, M);
      for (const c of C) {
        g.save(); g.translate(c.x, c.y); g.rotate(c.a);
        const s = c.s, d = s * 0.32;
        g.lineWidth = 3; g.strokeStyle = '#fff';
        g.fillStyle = 'rgba(190,220,250,.95)'; g.fillRect(-s / 2, -s / 2, s, s); g.strokeRect(-s / 2, -s / 2, s, s);
        g.fillStyle = 'rgba(240,248,255,.95)'; g.beginPath(); g.moveTo(-s / 2, -s / 2); g.lineTo(-s / 2 + d, -s / 2 - d); g.lineTo(s / 2 + d, -s / 2 - d); g.lineTo(s / 2, -s / 2); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = 'rgba(130,170,215,.95)'; g.beginPath(); g.moveTo(s / 2, -s / 2); g.lineTo(s / 2 + d, -s / 2 - d); g.lineTo(s / 2 + d, s / 2 - d); g.lineTo(s / 2, s / 2); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.strokeRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.56);
        g.restore();
      }
    },
  };
}

function fibras() {
  const r = sorte(41);
  const F = Array.from({ length: 170 }, () => ({ x: r() * M, y: r() * M, a: r() * 6.3, l: 150 + r() * 330, c: (r() - 0.5) * 190, w: 7 + r() * 12, k: Math.floor(r() * 4) }));
  return {
    pinta(g) {
      g.fillStyle = '#b9a98a'; g.fillRect(0, 0, M, M);
      g.lineCap = 'round';
      for (const f of F) {
        const dx = Math.cos(f.a) * f.l / 2, dy = Math.sin(f.a) * f.l / 2;
        for (const [w, cor] of [[f.w + 5, 'rgba(90,70,40,.55)'], [f.w, ['#fffaf0', '#f4ead6', '#fff', '#eadfc6'][f.k]]]) {
          g.lineWidth = w; g.strokeStyle = cor; g.beginPath(); g.moveTo(f.x - dx, f.y - dy); g.quadraticCurveTo(f.x + f.c, f.y - f.c, f.x + dx, f.y + dy); g.stroke();
        }
      }
    },
  };
}

export const LAMINAS = {
  lago: { icone: '💧', nome: 'Gota do Lago Paranoá', fala: 'Uma gota do Lago Paranoá! Tem bichinhos nadando!', cria: lago },
  cebola: { icone: '🧅', nome: 'Casca de cebola', fala: 'Casca de cebola! Cada pedacinho é uma célula.', cria: () => celulas({ fundo: '#f6e6f4', parede: '#a05a9a', nucleo: '#7a2f78', dentro: '#e0a8dc' }) },
  folha: { icone: '🍃', nome: 'Folha de planta', fala: 'Uma folha! As bolinhas verdes fazem a comida da planta com a luz do sol.', cria: () => celulas({ fundo: '#dff5c8', parede: '#5f9a45', dentro: '#a8dc80', w: 150, h: 92, bolinhas: 11 }) },
  asa: { icone: '🦋', nome: 'Asa de borboleta', fala: 'Asa de borboleta! Ela é coberta de escaminhas coloridas.', cria: asa },
  sal: { icone: '🧂', nome: 'Grãos de sal', fala: 'Grãos de sal! Eles parecem caixinhas de vidro.', cria: sal },
  papel: { icone: '📄', nome: 'Folha de papel', fala: 'Papel! Ele é feito de fiozinhos de madeira.', cria: fibras },
};

/** Abre a tela do microscópio. `lamina`: qual já vem colocada. `aoFechar` roda na saída. */
export function abreMicroscopio({ lamina = 'lago', aoFechar } = {}) {
  if (document.getElementById('micro')) return;
  const el = document.createElement('div');
  el.id = 'micro';
  el.innerHTML = `
    <div class="mi-visor"><canvas width="${PX}" height="${PX}"></canvas><div class="mi-borda"></div><div class="mi-nome"></div></div>
    <div class="mi-lado">
      <b>O que vamos olhar?</b>
      <div class="mi-laminas">${Object.entries(LAMINAS).map(([k, l]) => `<button class="btn" data-lam="${k}" aria-label="${l.nome}">${l.icone}</button>`).join('')}</div>
      <b>Gire o foco</b>
      <div class="mi-foco"><span>◀</span><input type="range" min="0" max="100" value="0" aria-label="Foco"><span>▶</span></div>
      <b>Aumentar</b>
      <div class="mi-zoom">${ZOOMS.map(([n], i) => `<button class="btn" data-zoom="${i}">${n}×</button>`).join('')}</div>
      <button class="btn ok" data-sair>✅ Pronto</button>
    </div>`;
  document.body.appendChild(el);
  const cv = el.querySelector('canvas');
  const g = cv.getContext('2d');
  const foco = el.querySelector('input');
  const nome = el.querySelector('.mi-nome');
  let atual = null, info = null, zoom = 0, vista = ZOOMS[0][1], cx = M / 2, cy = M / 2;
  let certo = 60, nitido = false, sujo = true, vivo = true, ultimo = 0, rotulo = null;

  const erro = () => Math.abs(Number(foco.value) - certo);
  function focar() {
    // PALPITE: até 6 de distância já conta como nítido (dedo de criança)
    const e = Math.max(0, erro() - 6);
    cv.style.filter = e ? `blur(${Math.min(22, e * 0.42).toFixed(1)}px)` : 'none';
    el.querySelector('.mi-visor').classList.toggle('nitido', !e);
    if (!e && !nitido) {
      nitido = true;
      nome.textContent = info.nome;
      sfx.magic();
      speak(info.fala);
    }
    if (e > 4) { nitido = false; nome.textContent = 'Está embaçado… gire o foco!'; }
  }
  function poe(k) {
    info = LAMINAS[k];
    atual = info.cria();
    cx = cy = M / 2;
    rotulo = null;
    nitido = false;
    // o ponto certo do foco muda a cada lâmina, sempre longe de onde o botão está
    const v = Number(foco.value);
    certo = v < 50 ? 62 + Math.random() * 26 : 12 + Math.random() * 26;
    el.querySelectorAll('[data-lam]').forEach((b) => b.classList.toggle('on', b.dataset.lam === k));
    sujo = true;
    focar();
  }
  function aumenta(i) {
    zoom = i;
    el.querySelectorAll('[data-zoom]').forEach((b) => b.classList.toggle('on', Number(b.dataset.zoom) === i));
    sujo = true;
  }
  const limita = () => { const m = Math.min(M / 2, vista / 2); cx = Math.max(m, Math.min(M - m, cx)); cy = Math.max(m, Math.min(M - m, cy)); };

  function quadro(t) {
    if (!vivo) return;
    requestAnimationFrame(quadro);
    if (t - ultimo < 38) return;                 // ~25 quadros por segundo bastam
    const dt = Math.min(0.1, (t - ultimo) / 1000);
    ultimo = t;
    const alvo = ZOOMS[zoom][1];
    if (Math.abs(alvo - vista) > 0.5) { vista += (alvo - vista) * Math.min(1, dt * 7); sujo = true; }
    if (atual.vivo) { atual.anda(dt); sujo = true; }
    if (rotulo && (rotulo.t -= dt) <= 0) { rotulo = null; sujo = true; }
    if (!sujo) return;
    sujo = false;
    limita();
    const k = PX / vista;
    g.setTransform(k, 0, 0, k, PX / 2 - cx * k, PX / 2 - cy * k);
    atual.pinta(g);
    if (rotulo) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      const X = (rotulo.b.x - cx) * k + PX / 2, Y = (rotulo.b.y - cy) * k + PX / 2 - Math.min(150, 70 * k) - 14;
      g.font = '800 30px "Baloo 2", ui-rounded, system-ui, sans-serif';
      g.textAlign = 'center';
      g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.strokeText(rotulo.b.nome, X, Math.max(70, Y));
      g.fillStyle = '#2b2340'; g.fillText(rotulo.b.nome, X, Math.max(70, Y));
    }
  }

  // arrastar passeia pela lâmina; tocar num bichinho diz o nome
  let dedo = null;
  const visor = el.querySelector('.mi-visor');
  visor.addEventListener('pointerdown', (e) => { dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, cx, cy, andou: false }; try { visor.setPointerCapture(e.pointerId); } catch { /* toque sintético */ } });
  visor.addEventListener('pointermove', (e) => {
    if (!dedo || dedo.id !== e.pointerId) return;
    const u = vista / cv.getBoundingClientRect().width;
    if (Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) > 12) dedo.andou = true;
    if (!dedo.andou) return;
    cx = dedo.cx - (e.clientX - dedo.x) * u;
    cy = dedo.cy - (e.clientY - dedo.y) * u;
    limita();
    sujo = true;
  });
  visor.addEventListener('pointerup', (e) => {
    const d = dedo;
    dedo = null;
    if (!d || d.andou || !atual.seres || erro() > 14) return;
    const r = cv.getBoundingClientRect();
    const x = cx + ((e.clientX - r.left) / r.width - 0.5) * vista, y = cy + ((e.clientY - r.top) / r.height - 0.5) * vista;
    const b = atual.seres.map((o) => [Math.hypot(o.x - x, o.y - y), o]).sort((a, c) => a[0] - c[0])[0];
    if (b[0] > 110) return;
    rotulo = { b: b[1], t: 2.6 };
    sfx.pop();
    speak(b[1].nome);
  });
  visor.addEventListener('pointercancel', () => { dedo = null; });
  foco.addEventListener('input', focar);
  el.addEventListener('click', (e) => {
    const l = e.target.closest('[data-lam]');
    if (l) { sfx.click(); poe(l.dataset.lam); return; }
    const z = e.target.closest('[data-zoom]');
    if (z) { sfx.click(); aumenta(Number(z.dataset.zoom)); return; }
    if (e.target.closest('[data-sair]')) {
      vivo = false;
      el.remove();
      aoFechar?.();
    }
  });
  aumenta(0);
  poe(LAMINAS[lamina] ? lamina : 'lago');
  requestAnimationFrame(quadro);
}
