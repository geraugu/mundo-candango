// Estado do jogo, salvo no navegador (localStorage).
const KEY = 'mundo-candango:v1';

export const uid = () => Math.random().toString(36).slice(2, 10);

function defaultState() {
  return {
    version: 1,
    night: false,
    characters: [
      {
        id: uid(), name: 'Lia', scene: 'quadra', x: 44, y: 90, flip: false,
        look: { age: 'crianca', skin: '#e3a679', hairStyle: 'chiquinhas', hairColor: '#231c1c', eyes: 'brilho', mouth: 'sorriso', outfit: 'brasil', accessory: 'laco' },
      },
      {
        id: uid(), name: 'Theo', scene: 'quadra', x: 57, y: 92, flip: false,
        look: { age: 'crianca', skin: '#94603d', hairStyle: 'blackpower', hairColor: '#231c1c', eyes: 'bolinha', mouth: 'aberto', outfit: 'escola', accessory: 'nenhum' },
      },
      {
        id: uid(), name: 'Vó Nina', scene: 'quadra', x: 70, y: 88, flip: false,
        look: { age: 'adulto', skin: '#f6c9a3', hairStyle: 'coque', hairColor: '#c9ccd3', eyes: 'feliz', mouth: 'sorriso', outfit: 'chita', accessory: 'oculos' },
      },
      {
        id: uid(), name: 'Bento', scene: 'quadra', x: 33, y: 94, flip: false,
        look: { age: 'bebe', skin: '#c4855a', hairStyle: 'cachos', hairColor: '#4e2e17', eyes: 'bolinha', mouth: 'o', outfit: 'pijama', accessory: 'nenhum' },
      },
    ],
    props: {},   // id do cenário -> [{ id, type, x, y, heldBy }]
    scenery: {}, // id do cenário -> estado de objetos do cenário (ex.: cor do ipê)
  };
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.version === 1) return s;
  } catch { /* sem armazenamento: começa do zero */ }
  return defaultState();
}

export const state = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignora */ }
}

export function resetAll() {
  try { localStorage.removeItem(KEY); } catch { /* ignora */ }
  location.reload();
}
