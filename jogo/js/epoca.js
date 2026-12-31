// Época do ano: diz qual decoração o jogo usa hoje. Troca sozinha pela data do aparelho:
//   natal   = 1º a 27 de dezembro        (js/natal.js)
//   anonovo = 28 de dezembro a 10 de janeiro (js/anonovo.js)
// Para ver outra época em qualquer dia: ?epoca=natal, ?epoca=anonovo ou ?epoca=nenhuma
// (?natal=1 e ?natal=0 continuam valendo).
export function epocaDe(dia) {
  const m = dia.getMonth() + 1, d = dia.getDate();
  if (m === 12) return d <= 27 ? 'natal' : 'anonovo';
  if (m === 1 && d <= 10) return 'anonovo';
  return null;
}
function epocaAtual() {
  const q = new URLSearchParams(location.search);
  const e = q.get('epoca');
  if (e) return e === 'natal' || e === 'anonovo' ? e : null;
  if (q.get('natal') === '1') return 'natal';
  if (q.get('natal') === '0') return null;
  return epocaDe(new Date());
}
export const EPOCA = epocaAtual();
