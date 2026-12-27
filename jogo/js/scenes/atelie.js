// 🧵 Ateliê aberto pelo mapa: só a tela de criar roupas (js/atelie.js), sem cenário.
// Tem `play()` porque não usa o motor das cenas.
import { loadAll } from '../assets.js';
import { abreAtelie } from '../atelie.js';

// arte dos personagens (para vestir a turma)
const PERSONAGEM = /^(head|torso|arm|leg|hair|face|top|outfit|casaco|sleeve|bottom|saia|shoe|acc|bag)_/;

export default {
  id: 'atelie',
  title: 'Ateliê',
  emoji: '🧵',
  hidden: true,
  tip: '',
  async play() {
    const bar = document.querySelector('#loading .bar i');
    await loadAll('./assets/', (p) => { bar.style.width = `${Math.round(p * 100)}%`; }, 4096, { only: (k) => PERSONAGEM.test(k), maxRes: 2 });
    document.getElementById('loading').remove();
    document.querySelector('.hud').hidden = true;
    abreAtelie({ aoFechar: () => { location.href = '../'; } });
  },
};
