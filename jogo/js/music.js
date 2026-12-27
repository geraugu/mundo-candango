// Música de fundo "Passeio Candango" — composição original deste jogo, tocada
// na hora com Web Audio (sem arquivo de áudio, nada para baixar, funciona offline).
// Ritmo de baião (zabumba no baixo, cavaquinho nos contratempos, ganzá e triângulo)
// e uma melodia alegre em Dó maior, 16 compassos em loop (~37 s).
// Botão 🎵/🔇 no topo; a escolha fica salva no aparelho. O navegador só deixa
// tocar som depois do primeiro toque na tela, então ela começa nesse toque.
import { ac } from './sound.js';

const KEY = 'mundo-candango-musica';
const POS = 'mundo-candango-musica-pos';
const BPM = 104;
const STEP = 60 / BPM / 4; // duração de uma semicolcheia (s)
const VOL = 0.3;            // volume geral da música (os efeitos ficam por cima)

// notas MIDI
const n = { G3: 55, A3: 57, B3: 59, C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71, C5: 72, D5: 74, E5: 76 };
// acordes (fundamental do baixo + tríade do cavaquinho)
const CH = {
  C: [36, [60, 64, 67]], Am: [45, [57, 60, 64]], F: [41, [57, 60, 65]], G: [43, [55, 59, 62]],
  Dm: [38, [57, 62, 65]], G7: [43, [53, 59, 62]],
};
// Cada compasso: [acordes (1 ou 2, um por meio compasso), melodia [passo, nota, duração em passos]]
const SONG = [
  // Parte A
  [['C'], [[0, 'E4', 2], [3, 'G4', 1], [4, 'E4', 2], [6, 'C4', 2], [8, 'D4', 2], [11, 'E4', 1], [12, 'G4', 4]]],
  [['Am'], [[0, 'A4', 3], [3, 'G4', 1], [4, 'E4', 2], [6, 'C4', 2], [8, 'E4', 4]]],
  [['F'], [[0, 'F4', 2], [3, 'A4', 1], [4, 'F4', 2], [6, 'C4', 2], [8, 'D4', 2], [11, 'F4', 1], [12, 'A4', 4]]],
  [['G'], [[0, 'G4', 3], [3, 'F4', 1], [4, 'E4', 2], [6, 'D4', 2], [8, 'B3', 4], [12, 'D4', 4]]],
  [['C'], [[0, 'E4', 2], [3, 'G4', 1], [4, 'E4', 2], [6, 'C4', 2], [8, 'D4', 2], [11, 'E4', 1], [12, 'G4', 4]]],
  [['Am'], [[0, 'C5', 3], [3, 'B4', 1], [4, 'A4', 2], [6, 'G4', 2], [8, 'E4', 4]]],
  [['Dm', 'G'], [[0, 'F4', 2], [2, 'E4', 2], [4, 'D4', 2], [6, 'F4', 2], [8, 'B3', 2], [10, 'D4', 2], [12, 'G4', 4]]],
  [['C'], [[0, 'E4', 3], [3, 'D4', 1], [4, 'C4', 8]]],
  // Parte B
  [['F'], [[0, 'A4', 1], [1, 'A4', 1], [2, 'C5', 2], [4, 'A4', 2], [6, 'F4', 2], [8, 'C4', 4]]],
  [['G'], [[0, 'B4', 1], [1, 'B4', 1], [2, 'D5', 2], [4, 'B4', 2], [6, 'G4', 2], [8, 'D4', 4]]],
  [['C'], [[0, 'C5', 2], [2, 'G4', 2], [4, 'E4', 2], [6, 'G4', 2], [8, 'C5', 4], [12, 'D5', 2], [14, 'C5', 2]]],
  [['Am'], [[0, 'A4', 6], [8, 'E4', 4]]],
  [['F'], [[0, 'A4', 1], [1, 'A4', 1], [2, 'C5', 2], [4, 'A4', 2], [6, 'F4', 2], [8, 'C4', 4]]],
  [['G'], [[0, 'B4', 1], [1, 'B4', 1], [2, 'D5', 2], [4, 'B4', 2], [6, 'G4', 2], [8, 'D4', 4]]],
  [['C', 'Am'], [[0, 'E4', 2], [2, 'G4', 2], [4, 'C5', 4], [8, 'B4', 2], [10, 'A4', 2], [12, 'G4', 4]]],
  [['Dm', 'G7'], [[0, 'F4', 2], [2, 'E4', 2], [4, 'D4', 2], [6, 'B3', 2], [8, 'G3', 8]]],
];

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let on = localStorage.getItem(KEY) !== 'off';
let a, out, shakerBuf, shakerHp, timer = null, nextT = 0, step = 0;
// continua do compasso onde parou ao trocar de lugar
step = (Number(sessionStorage.getItem(POS)) || 0) * 16;

function setup() {
  if (out) return true;
  a = ac();
  if (!a) return false;
  out = a.createGain();
  out.gain.value = 0;
  out.connect(a.destination);
  shakerBuf = a.createBuffer(1, Math.floor(a.sampleRate * 0.05), a.sampleRate);
  const d = shakerBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  shakerHp = a.createBiquadFilter();
  shakerHp.type = 'highpass';
  shakerHp.frequency.value = 6000;
  shakerHp.connect(out);
  return true;
}

function note(freq, t, dur, type, vol, attack = 0.008) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function shaker(t, vol) {
  const s = a.createBufferSource();
  const g = a.createGain();
  s.buffer = shakerBuf;
  g.gain.value = vol;
  s.connect(g).connect(shakerHp);
  s.start(t);
}

function playStep(s, t) {
  const bar = SONG[Math.floor(s / 16) % SONG.length];
  const i = s % 16;
  const chord = CH[bar[0][i < 8 || bar[0].length === 1 ? 0 : 1]];
  const ci = i % 8;
  // zabumba/baixo do baião: TUM . . tum TUM . . .
  if (ci === 0) note(hz(chord[0]), t, STEP * 2.6, 'triangle', 0.32);
  if (ci === 3) note(hz(chord[0]), t, STEP * 0.9, 'triangle', 0.22);
  if (ci === 4) note(hz(chord[0] + 7), t, STEP * 2.6, 'triangle', 0.26);
  // cavaquinho nos contratempos
  if (ci === 2 || ci === 6) chord[1].forEach((m, k) => note(hz(m), t + k * 0.012, STEP * 1.1, 'square', 0.022));
  // ganzá em toda semicolcheia, mais forte no contratempo
  shaker(t, ci % 2 ? 0.05 : 0.11);
  // triângulo: aberto no fim de cada tempo
  if (ci === 3 || ci === 7) note(2637, t, STEP * (ci === 7 ? 2.5 : 0.6), 'sine', 0.025, 0.002);
  // melodia (flautinha)
  for (const [p, nm, len] of bar[1]) {
    if (p === i) { note(hz(n[nm]), t, STEP * len * 0.92, 'triangle', 0.2, 0.02); note(hz(n[nm] + 12), t, STEP * len * 0.6, 'sine', 0.04, 0.02); }
  }
}

function tick() {
  while (nextT < a.currentTime + 0.35) {
    playStep(step, nextT);
    step = (step + 1) % (SONG.length * 16);
    nextT += STEP;
  }
}

// o toca-discos do apartamento pede silêncio enquanto toca (evento 'musica-pausa')
let emprestada = false;
addEventListener('musica-pausa', (e) => { emprestada = e.detail; if (emprestada) stop(); else start(); });

function start() {
  if (!on || emprestada || timer || document.hidden || !setup()) return;
  if (a.state === 'suspended') a.resume();
  if (a.state !== 'running') return; // ainda sem toque na tela: tenta de novo no próximo toque
  step -= step % 16; // recomeça no início do compasso
  nextT = a.currentTime + 0.08;
  out.gain.cancelScheduledValues(a.currentTime);
  out.gain.setValueAtTime(0.0001, a.currentTime);
  out.gain.exponentialRampToValueAtTime(VOL, a.currentTime + 1.2);
  tick();
  timer = setInterval(tick, 120);
}

function stop() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
  out.gain.cancelScheduledValues(a.currentTime);
  out.gain.setValueAtTime(out.gain.value, a.currentTime);
  out.gain.linearRampToValueAtTime(0, a.currentTime + 0.3);
}

// botão no topo da tela
const btn = document.createElement('button');
btn.id = 'musica';
btn.className = 'btn round';
const paint = () => {
  btn.textContent = on ? '🎵' : '🔇';
  btn.setAttribute('aria-label', on ? 'Desligar a música' : 'Ligar a música');
  btn.title = btn.getAttribute('aria-label');
  btn.classList.toggle('off', !on);
};
paint();
btn.addEventListener('click', (e) => {
  e.stopPropagation();
  on = !on;
  localStorage.setItem(KEY, on ? 'on' : 'off');
  paint();
  if (on) start(); else stop();
});
const hud = document.querySelector('.hud');
if (hud) {
  const night = document.getElementById('night');
  if (night) hud.insertBefore(btn, night);
  else { btn.style.marginLeft = 'auto'; hud.appendChild(btn); }
}

// primeiro toque na tela libera o som
const kick = () => start();
for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, kick, { capture: true, passive: true });
// aba escondida ou tela apagada: pausa; ao voltar, continua
document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
addEventListener('pagehide', () => sessionStorage.setItem(POS, String(Math.floor(step / 16) % SONG.length)));
start();
