// Efeitos sonoros sintetizados (sem arquivos de áudio).
let ctx;
export function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.12, type = 'sine', vol = 0.14, slide = 0, delay = 0) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  click: () => tone(880, 0.05, 'triangle', 0.08),
  pick: () => tone(520, 0.09, 'triangle', 0.12, 260),
  drop: () => tone(340, 0.1, 'triangle', 0.12, -120),
  grab: () => { tone(520, 0.08, 'sine', 0.12); tone(780, 0.12, 'sine', 0.12, 0, 0.07); },
  trash: () => tone(260, 0.25, 'sawtooth', 0.05, -180),
  hop: () => tone(380, 0.18, 'sine', 0.14, 420),
  pop: () => tone(660, 0.07, 'square', 0.05, -200),
  whoosh: () => tone(200, 0.5, 'sawtooth', 0.03, 300),
  magic: () => [660, 830, 990, 1320].forEach((f, i) => tone(f, 0.16, 'sine', 0.09, 0, i * 0.06)),
  note: (freq, dur = 0.45) => { tone(freq, dur, 'triangle', 0.1); tone(freq * 2, dur * 0.6, 'sine', 0.03); },
  queroquero: () => [0, 0.16, 0.42, 0.58].forEach((d, i) => tone(i % 2 ? 1450 : 1900, 0.11, 'square', 0.045, -500, d)),
  siren: () => [0, 0.5, 1].forEach((d) => { tone(500, 0.45, 'sawtooth', 0.035, 500, d); }),
  caixa: () => { tone(1318, 0.12, 'triangle', 0.12); tone(1760, 0.5, 'sine', 0.12, 0, 0.1); },
  frita: () => { for (let i = 0; i < 14; i++) tone(2600 + Math.random() * 2400, 0.05, 'square', 0.02, -800, i * 0.08); },
  nham: () => { tone(220, 0.08, 'square', 0.05, -60); tone(180, 0.09, 'square', 0.05, -50, 0.12); },
  gole: () => [0, 0.14, 0.28].forEach((d) => tone(300, 0.1, 'sine', 0.12, 400, d)),
  // motor do avião: ronco que sobe (dur em segundos)
  jet: (dur = 2) => { tone(70, dur, 'sawtooth', 0.05, 160); tone(900, dur, 'sine', 0.02, 1400); },
  // "dim-dom" do aviso do aeroporto
  eletrico: () => { tone(220, 1.1, 'sine', 0.05, 880); tone(330, 1.1, 'triangle', 0.025, 1320, 0.08); },
  buzina: () => [0, 0.24].forEach((d) => { tone(392, 0.17, 'square', 0.05, 0, d); tone(494, 0.17, 'square', 0.04, 0, d); }),
  aviso: () => { tone(784, 0.5, 'sine', 0.12); tone(622, 0.8, 'sine', 0.12, 0, 0.35); },
  // apito do guarda: dois trinados
  apito: () => [0, 0.32].forEach((d) => { for (let i = 0; i < 6; i++) tone(2900 + (i % 2) * 260, 0.045, 'square', 0.035, 0, d + i * 0.045); }),
  tesoura: () => [0, 0.16, 0.32].forEach((d) => { tone(3200, 0.04, 'square', 0.03, -1200, d); tone(1900, 0.05, 'square', 0.025, -900, d + 0.05); }),
  risca: () => { for (let i = 0; i < 6; i++) tone(1500 + Math.random() * 900, 0.06, 'sawtooth', 0.015, 500, i * 0.07); },
  pandeiro: () => { tone(150, 0.12, 'sine', 0.16, -60); [0, 0.03, 0.06].forEach((d) => tone(5200 + Math.random() * 1500, 0.07, 'square', 0.018, -900, d)); },
  agua: () => { for (let i = 0; i < 8; i++) tone(700 + Math.random() * 900, 0.07, 'sine', 0.05, 350, i * 0.06); },
  bolhas: () => { for (let i = 0; i < 9; i++) tone(260 + Math.random() * 500, 0.09, 'sine', 0.08, 420, i * 0.09); },
  // fogos sem estampido: assobio fininho e um brilho de sininhos
  fogueteSobe: () => tone(500, 0.7, 'sine', 0.025, 900),
  fogueteAbre: () => [1320, 1760, 2093, 2637].forEach((f, i) => tone(f, 0.35, 'sine', 0.03, -200, i * 0.05)),
  estouro: () => { tone(120, 0.5, 'sawtooth', 0.07, -70); tone(90, 0.7, 'square', 0.04, -40, 0.05); },
  ossos: () => [0, 0.09, 0.18, 0.3, 0.39, 0.48].forEach((d, i) => tone([900, 1200, 760, 1050, 1350, 840][i], 0.05, 'square', 0.05, -200, d)),
  // canto da seriema: gargalhada que vai descendo
  seriema: () => { for (let i = 0; i < 9; i++) tone(1500 - i * 70, 0.12, 'triangle', 0.09, -260, i * 0.13); },
  latido: () => [0, 0.2].forEach((d) => { tone(420, 0.1, 'sawtooth', 0.07, -200, d); tone(260, 0.08, 'square', 0.04, -90, d + 0.02); }),
  sapo: () => [0, 0.13, 0.26].forEach((d) => tone(190, 0.1, 'sawtooth', 0.06, 90, d)),
  mu: () => { tone(170, 0.9, 'sawtooth', 0.05, -50); tone(255, 0.8, 'sine', 0.05, -80); },
  nave: (dur = 1.4) => { tone(260, dur, 'sine', 0.09, 700); tone(390, dur, 'triangle', 0.05, 1000, 0.05); },
  bip: () => [880, 1320, 1100, 1560].forEach((f, i) => tone(f, 0.08, 'square', 0.035, 0, i * 0.09)),
  freada: () => tone(1500, 0.35, 'sawtooth', 0.03, -700),
  bell: (base = 392) => [1, 2.4, 3.9].forEach((m, i) => tone(base * m, 1.6 - i * 0.4, 'sine', 0.14 / (i + 1))),
};
