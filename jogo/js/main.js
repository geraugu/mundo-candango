// Escolhe a cena pelo endereço (?cena=agua-mineral) e liga o motor.
import { startScene } from './engine.js';
import superquadra from './scenes/superquadra.js';
import aguaMineral from './scenes/agua-mineral.js';
import esplanada from './scenes/esplanada.js';
import lago from './scenes/lago.js';
import catedral from './scenes/catedral.js';
import parque from './scenes/parque.js';

const SCENES = [superquadra, esplanada, catedral, lago, parque, aguaMineral];
const id = new URLSearchParams(location.search).get('cena') || SCENES[0].id;
const scene = SCENES.find((s) => s.id === id) || SCENES[0];

document.title = `${scene.title} · Mundo Candango`;
document.querySelector('.hud h1').innerHTML = `${scene.emoji} ${scene.title} <small>Mundo Candango</small>`;
document.querySelector('#loading strong').textContent = `Indo para ${scene.title}…`;
document.getElementById('scenes').innerHTML = SCENES
  .map((s) => `<a class="btn round ${s === scene ? 'on' : ''}" href="?cena=${s.id}" title="${s.title}" aria-label="${s.title}">${s.emoji}</a>`).join('');
if (scene.tip) document.querySelector('.tip').textContent = scene.tip;

startScene(scene);
