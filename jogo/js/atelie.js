// 🧵 Ateliê: a tela onde a criança cria camisas e vestidos, desenha a estampa com o
// dedo e veste nos personagens. Abre por cima de qualquer cena (botão na aba Roupa do
// editor) ou sozinha, pelo mapa (cena `atelie`). A pintura e o salvamento ficam em roupas.js.
import { Application } from 'pixi.js';
import { Character, normalizeLook } from './rig.js';
import { sfx } from './sound.js';
import { turma, lookOf, saveLook } from './turma.js';
import { CORES, MODELOS, GOLAS, ENFEITES, TECIDOS, CARIMBOS, ESPACO, PREFIXO, MAX_ROUPAS, MAX_PONTOS, novaRoupa, roupas, guardaRoupa, apagaRoupa, ehMinha, pintaRoupa, pintaOp, tela, telaDoTecido, telaDaEstampa, miniatura } from './roupas.js';

const ABAS = ['✂️ Modelo', '🎨 Cores', '🖍️ Desenho', '👫 Vestir'];
const DESENHO = 2;
const VESTIR = 3;
const TAMANHOS = { p: { label: 'Fino', traco: 3, forma: 18 }, m: { label: 'Médio', traco: 6, forma: 30 }, g: { label: 'Grosso', traco: 12, forma: 46 } };
const LEVE = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
const ESCALA = LEVE ? 4 : 6;
const pick = (a) => a[Math.floor(Math.random() * a.length)];

let el = null;              // a tela (criada na primeira vez)
let r = null;               // roupa aberta
let aba = 0;
let opcoes = {};            // { quem, aoFechar }
let tecido = null;          // telas prontas da roupa aberta, para desenhar sem refazer tudo
let estampa = null;
let traco = null;           // o que o dedo está desenhando agora
let quadro = 0;
const lapis = { tipo: 'pincel', forma: 'coracao', cor: '#e63946', tam: 'm', texto: '' };
const antes = new Map();    // o que cada um vestia, para poder tirar a roupa
const minis = new Map();    // miniaturas já feitas: id → { v, url }
const boneco = { app: null, quem: null, doll: null };

/** Miniatura guardada de uma roupa do guarda-roupa. */
export function fotoRoupa(x) {
  let m = minis.get(x.id);
  if (m?.v !== x.v) minis.set(x.id, m = { v: x.v, url: miniatura(x) });
  return m.url;
}

function cria() {
  el = document.createElement('div');
  el.id = 'atelie';
  el.hidden = true;
  el.innerHTML = `<section class="at-guarda">
      <header><h2>🧵 Ateliê</h2><button class="btn ok" data-sair>✅ Pronto</button></header>
      <div class="at-grade"></div>
    </section>
    <section class="at-editor" hidden>
      <div class="at-esq"><div class="at-palco"><canvas class="at-tela"></canvas><div class="at-boneco" hidden></div></div>
        <div class="at-acoes"><button class="btn" data-desfaz aria-label="Desfazer">↩️</button><button class="btn" data-surpresa>🎲 Surpresa</button><button class="btn del" data-apaga aria-label="Apagar a roupa">🗑️</button><button class="btn ok" data-volta>✅ Pronto</button></div></div>
      <div class="at-dir"><div class="at-abas"></div><div class="at-linhas"></div></div>
    </section>
    <div class="at-aviso" hidden></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', aoTocar);
  el.addEventListener('input', (e) => { if (e.target.matches('.at-texto')) lapis.texto = e.target.value; });
  const cv = el.querySelector('.at-tela');
  cv.width = Math.round(ESPACO.w * ESCALA);
  cv.height = Math.round(ESPACO.h * ESCALA);
  cv.addEventListener('pointerdown', comeca);
  cv.addEventListener('pointermove', continua);
  cv.addEventListener('pointerup', termina);
  cv.addEventListener('pointercancel', termina);
}
const q = (s) => el.querySelector(s);
let avisoT;
function aviso(txt) {
  const a = q('.at-aviso');
  a.textContent = txt;
  a.hidden = false;
  clearTimeout(avisoT);
  avisoT = setTimeout(() => { a.hidden = true; }, 2600);
}

// ----------------------------------------------------------------- abrir e fechar
/** Abre o ateliê. `quem`: nome de quem vai ganhar a roupa nova; `aoFechar`: chamada na saída. */
export function abreAtelie({ quem = null, aoFechar = null } = {}) {
  if (!el) cria();
  opcoes = { quem, aoFechar };
  el.hidden = false;
  mostraGuarda();
  if (!roupas().length) abreRoupa(novaRoupa());   // primeira visita: direto para criar
}
function sai() {
  boneco.app?.ticker.stop();
  el.hidden = true;
  sfx.magic();
  opcoes.aoFechar?.();
}
function mostraGuarda() {
  r = null;
  boneco.app?.ticker.stop();
  q('.at-editor').hidden = true;
  q('.at-guarda').hidden = false;
  q('.at-grade').innerHTML = `<button class="at-card nova" data-nova><i>➕</i><b>Criar roupa</b></button>${roupas().map((x) => `<button class="at-card" data-abre="${x.id}" aria-label="Abrir roupa"><img src="${fotoRoupa(x)}" alt=""></button>`).join('')}`;
}
function abreRoupa(roupa, naAba = 0) {
  r = structuredClone(roupa);
  aba = naAba;
  q('.at-guarda').hidden = true;
  q('.at-editor').hidden = false;
  refazTelas();
  resetaApagar();
  linhas();
}
function salva() {
  if (!guardaRoupa(r)) aviso('O aparelho está sem espaço para guardar. Apague uma roupa antiga.');
}

// ------------------------------------------------------------------ tela de desenho
function refazTelas() {
  tecido = telaDoTecido(r, ESCALA);
  estampa = telaDaEstampa(r, ESCALA);
  repinta();
}
function repinta() {
  if (quadro) return;
  quadro = requestAnimationFrame(() => {
    quadro = 0;
    if (!r) return;
    const c = q('.at-tela').getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ESCALA, 0, 0, ESCALA, -ESPACO.x * ESCALA, -ESPACO.y * ESCALA);
    let e = estampa.cv;
    if (traco && traco.op.k !== 't') {       // carimbo seguindo o dedo: ainda não faz parte da estampa
      const t = tela(ESCALA);
      t.c.drawImage(estampa.cv, ESPACO.x, ESPACO.y, ESPACO.w, ESPACO.h);
      pintaOp(t.c, traco.op);
      e = t.cv;
    }
    pintaRoupa(c, r, tecido, e);
  });
}
function ponto(e) {
  const b = q('.at-tela').getBoundingClientRect();
  const meio = (v) => Math.round(v * 2) / 2;      // guarda de meio em meio, para ocupar pouco
  return [meio(ESPACO.x + (e.clientX - b.left) / b.width * ESPACO.w), meio(ESPACO.y + (e.clientY - b.top) / b.height * ESPACO.h)];
}
const pontos = () => r.ops.reduce((n, o) => n + (o.p?.length || 8), 0);
function comeca(e) {
  if (traco) return;
  e.preventDefault();
  if (aba !== DESENHO) { aba = DESENHO; linhas(); }
  if (pontos() > MAX_PONTOS) { aviso('Essa estampa já está cheia de desenho!'); return; }
  const [x, y] = ponto(e);
  const T = TAMANHOS[lapis.tam];
  let op;
  if (lapis.tipo === 'carimbo') op = { k: 's', f: lapis.forma, c: lapis.cor, x, y, e: T.forma };
  else if (lapis.tipo === 'texto') {
    const t = lapis.texto.trim();
    if (!t) { aviso('Escreva o nome ou número na caixinha primeiro.'); q('.at-texto')?.focus(); return; }
    op = { k: 'x', t, c: lapis.cor, x, y, e: T.forma };
  } else op = { k: 't', c: lapis.tipo === 'borracha' ? '' : lapis.cor, w: T.traco * (lapis.tipo === 'borracha' ? 1.5 : 1), p: [x, y] };
  try { e.target.setPointerCapture(e.pointerId); } catch { /* o dedo já saiu */ }
  traco = { id: e.pointerId, op };
  if (op.k === 't') pintaOp(estampa.c, op);
  repinta();
}
function continua(e) {
  if (!traco || e.pointerId !== traco.id) return;
  const { op } = traco;
  if (op.k !== 't') { [op.x, op.y] = ponto(e); repinta(); return; }
  const de = op.p.length / 2;
  for (const ev of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
    const [x, y] = ponto(ev);
    if (Math.hypot(x - op.p.at(-2), y - op.p.at(-1)) >= 1.5) op.p.push(x, y);
  }
  if (op.p.length / 2 > de) { pintaOp(estampa.c, op, de); repinta(); }
}
function termina(e) {
  if (!traco || e.pointerId !== traco.id) return;
  const { op } = traco;
  traco = null;
  r.ops.push(op);
  if (op.k !== 't') { pintaOp(estampa.c, op); sfx.pop(); }
  repinta();
  salva();
}

// ------------------------------------------------------------------ opções à direita
const linha = (titulo, corpo) => `<div class="ed-row"><b>${titulo}</b><div class="ed-opts">${corpo}</div></div>`;
const chips = (o, k, atual) => Object.entries(o).map(([v, l]) => `<button class="chip ${atual === v ? 'on' : ''}" data-r="${k}" data-v="${v}">${l}</button>`).join('');
const cores = (k, atual) => CORES.map((c) => `<button class="sw ${atual === c ? 'on' : ''}" style="background:${c}" data-r="${k}" data-v="${c}" aria-label="${c}"></button>`).join('');
const fotos = (o, k, atual) => Object.entries(o).map(([v, x]) => `<button class="at-foto ${atual === v ? 'on' : ''}" data-r="${k}" data-v="${v}"><img src="${miniatura({ ...r, [k]: v, ops: [] }, 0.9)}" alt=""><small>${x.label}</small></button>`).join('');
const icones = {};
function icone(f) {
  if (CARIMBOS[f].cor || !icones[f]) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 88;
    const c = cv.getContext('2d');
    c.setTransform(2, 0, 0, 2, 44, 44);
    pintaOp(c, { k: 's', f, c: lapis.cor, x: 0, y: 0, e: 40 });
    icones[f] = cv.toDataURL('image/png');
  }
  return icones[f];
}
function linhas() {
  const M = MODELOS[r.modelo];
  q('.at-abas').innerHTML = ABAS.map((a, i) => `<button class="tab ${i === aba ? 'on' : ''}" data-aba="${i}">${a}</button>`).join('');
  let h = '';
  if (aba === 0) {
    h = linha('Que roupa você vai fazer?', fotos(MODELOS, 'modelo', r.modelo));
    if (M.gola) h += linha('Gola', chips(GOLAS, 'gola', r.gola));
    h += linha('Enfeite', chips(ENFEITES, 'enfeite', r.enfeite));
    if (r.enfeite !== 'nada') h += linha('Cor do enfeite', cores('corEnfeite', r.corEnfeite));
  } else if (aba === 1) {
    h = linha('Cor da roupa', cores('cor', r.cor));
    if (M.manga) h += linha(M.gola && r.gola === 'polo' ? 'Cor das mangas e da gola' : 'Cor das mangas', cores('corManga', r.corManga));
    h += linha('Tecido', fotos(TECIDOS, 'tecido', r.tecido));
    if (r.tecido !== 'liso') h += linha(`Cor do tecido (${TECIDOS[r.tecido].label.toLowerCase()})`, cores('corTecido', r.corTecido));
  } else if (aba === DESENHO) {
    h = linha('Desenhe na roupa com o dedo', `${[['pincel', '🖍️ Pincel'], ['borracha', '🧽 Borracha'], ['texto', '🔤 Escrever']].map(([v, l]) => `<button class="chip ${lapis.tipo === v ? 'on' : ''}" data-l="tipo" data-v="${v}">${l}</button>`).join('')}<button class="chip" data-limpa>🧼 Limpar tudo</button>`);
    if (lapis.tipo === 'texto') h += linha('Nome ou número (depois toque na roupa)', '<input class="at-texto" type="text" maxlength="8" placeholder="Ex.: 10" autocomplete="off" enterkeyhint="done">');
    if (lapis.tipo !== 'borracha') h += linha('Cor', CORES.map((c) => `<button class="sw ${lapis.cor === c ? 'on' : ''}" style="background:${c}" data-l="cor" data-v="${c}" aria-label="${c}"></button>`).join(''));
    h += linha('Tamanho', Object.entries(TAMANHOS).map(([v, t]) => `<button class="chip ${lapis.tam === v ? 'on' : ''}" data-l="tam" data-v="${v}">${{ p: 'Pequeno', m: 'Médio', g: 'Grande' }[v]}</button>`).join(''));
    h += linha('Carimbos (escolha e toque na roupa)', Object.entries(CARIMBOS).map(([f, x]) => `<button class="at-carimbo ${lapis.tipo === 'carimbo' && lapis.forma === f ? 'on' : ''}" data-carimbo="${f}" aria-label="${x.label}"><img src="${icone(f)}" alt=""></button>`).join(''));
  } else {
    h = linha('Quem vai usar? Toque para vestir ou tirar', `<div class="at-turma">${turma().map((t, i) => `<button class="at-pessoa ${veste(t.name) ? 'on' : ''}" data-veste="${i}"><i></i><b>${t.name}</b></button>`).join('')}</div>`);
  }
  q('.at-linhas').innerHTML = h;
  if (aba === DESENHO && lapis.tipo === 'texto') q('.at-texto').value = lapis.texto;
  q('.at-tela').hidden = aba === VESTIR;
  q('.at-boneco').hidden = aba !== VESTIR;
  q('[data-desfaz]').disabled = !r.ops.length;
  if (aba === VESTIR) mostraBoneco(); else boneco.app?.ticker.stop();
}

// ------------------------------------------------------------------ vestir
const veste = (nome) => !!r && lookOf(nome).top === PREFIXO + r.id;
function vesteEm(nome, sim) {
  const look = normalizeLook(lookOf(nome));
  if (sim) {
    if (!veste(nome)) antes.set(nome, { top: look.top, jacket: look.jacket });
    Object.assign(look, { top: PREFIXO + r.id, jacket: 'nenhum' });    // sem casaco, para a estampa aparecer
  } else Object.assign(look, antes.get(nome) || { top: 'camiseta', topColor: r.cor });
  saveLook(nome, look);
}
async function mostraBoneco() {
  if (!boneco.app) {
    const app = new Application();
    boneco.app = app;
    boneco.pronto = app.init({ width: 320, height: 400, backgroundAlpha: 0, antialias: true, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, 2) }).then(() => {
      q('.at-boneco').appendChild(app.canvas);
      app.ticker.add((t) => boneco.doll?.update(t.deltaMS / 1000));
    });
  }
  await boneco.pronto;
  if (!r || aba !== VESTIR) return;          // já trocou de aba enquanto abria
  const nomes = turma().map((t) => t.name);
  if (!nomes.includes(boneco.quem)) boneco.quem = nomes.includes(opcoes.quem) ? opcoes.quem : nomes[0];
  boneco.app.ticker.start();
  boneco.doll?.root.destroy({ children: true });
  const d = new Character(boneco.quem, { ...lookOf(boneco.quem) }, 160, 385);
  d.size = 1.45 * 250 / (250 + d.tall);
  boneco.doll = d;
  boneco.app.stage.addChild(d.root);
  // retratos da turma, tirados do próprio boneco
  el.querySelectorAll('.at-pessoa').forEach((b, i) => {
    const c = new Character(nomes[i], { ...lookOf(nomes[i]) }, 0, 0);
    try { b.querySelector('i').innerHTML = `<img src="${boneco.app.renderer.extract.canvas({ target: c.body, resolution: 0.6, antialias: true }).toDataURL('image/png')}" alt="">`; } catch { b.querySelector('i').textContent = '🧒'; }
    c.root.destroy({ children: true });
  });
}

// ------------------------------------------------------------------ toques
function resetaApagar() {
  const b = q('[data-apaga]');
  b.classList.remove('sure');
  b.textContent = '🗑️';
}
function surpresa() {
  Object.assign(r, {
    modelo: pick(Object.keys(MODELOS)), gola: pick(Object.keys(GOLAS)), cor: pick(CORES), corManga: pick(CORES),
    tecido: pick(Object.keys(TECIDOS)), corTecido: pick(CORES), enfeite: Math.random() < 0.4 ? pick(Object.keys(ENFEITES)) : 'nada', corEnfeite: pick(CORES),
  });
  while (r.corTecido === r.cor) r.corTecido = pick(CORES);
  // só troca a estampa se ela estiver vazia ou também veio do sorteio: desenho da criança não se perde
  if (r.ops.every((o) => o.sorteio)) r.ops = [{ k: 's', f: pick(Object.keys(CARIMBOS)), c: pick(CORES.filter((c) => c !== r.cor && c !== r.corTecido)), x: 0, y: -76, e: 40, sorteio: 1 }];
}
function aoTocar(e) {
  const b = e.target.closest('button');
  if (!b || traco) return;
  const d = b.dataset;
  if (!('apaga' in d) && r) resetaApagar();
  if ('sair' in d) { sai(); return; }
  if ('nova' in d) {
    if (roupas().length >= MAX_ROUPAS) { aviso(`O guarda-roupa está cheio (${MAX_ROUPAS}). Abra uma roupa e toque em 🗑️.`); return; }
    sfx.magic();
    abreRoupa(novaRoupa());
    return;
  }
  if (d.abre) { sfx.pop(); abreRoupa(roupas().find((x) => x.id === d.abre)); return; }
  if ('volta' in d) {
    // veio do editor de alguém com roupa nova: já sai vestindo
    const existe = roupas().some((x) => x.id === r.id);
    if (opcoes.quem && existe) { vesteEm(opcoes.quem, true); sai(); return; }
    if (existe && aba !== VESTIR) { sfx.pop(); aba = VESTIR; linhas(); return; }
    sfx.pop();
    mostraGuarda();
    return;
  }
  if ('apaga' in d) {
    // primeiro toque pergunta, o segundo apaga (igual ao editor de personagem)
    if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = '🗑️ Apagar?'; sfx.click(); return; }
    for (const t of turma()) if (veste(t.name)) vesteEm(t.name, false);
    apagaRoupa(r.id);
    sfx.trash();
    mostraGuarda();
    return;
  }
  if ('desfaz' in d) { r.ops.pop(); sfx.drop(); salva(); refazTelas(); linhas(); return; }
  if ('limpa' in d) { if (r.ops.length) { r.ops = []; sfx.whoosh(); salva(); refazTelas(); linhas(); } return; }
  if ('surpresa' in d) { surpresa(); sfx.magic(); salva(); refazTelas(); linhas(); return; }
  if (d.aba) {
    aba = Number(d.aba);
    sfx.click();
    if (aba === VESTIR && !roupas().some((x) => x.id === r.id)) salva();
    linhas();
    return;
  }
  if (d.veste) {
    const nome = turma()[Number(d.veste)].name;
    vesteEm(nome, !veste(nome));
    boneco.quem = nome;
    sfx.magic();
    linhas();
    return;
  }
  if (d.r) {
    // a manga acompanha a cor da roupa enquanto as duas forem iguais
    if (d.r === 'cor' && r.corManga === r.cor) r.corManga = d.v;
    r[d.r] = d.v;
    if (d.r === 'tecido' && r.corTecido === r.cor) r.corTecido = r.cor === '#ffffff' ? '#e63946' : '#ffffff';
    sfx.pop();
    salva();
    refazTelas();
  } else if (d.l) {
    lapis[d.l] = d.v;
    if (d.l === 'cor' && lapis.tipo === 'borracha') lapis.tipo = 'pincel';
    sfx.click();
  } else if (d.carimbo) {
    lapis.tipo = 'carimbo';
    lapis.forma = d.carimbo;
    sfx.click();
  } else return;
  const rolagem = q('.at-linhas').scrollTop;
  linhas();
  q('.at-linhas').scrollTop = rolagem;
}

/** Botões com as roupas criadas, para a aba Roupa do editor de personagem. */
export function botoesRoupas(L) {
  return `<button class="chip at-abrir" data-atelie>🧵 Ateliê: criar roupa</button>${roupas().map((x) => `<button class="at-foto ${L.top === PREFIXO + x.id ? 'on' : ''}" data-k="top" data-v="${PREFIXO}${x.id}" aria-label="Roupa do ateliê"><img src="${fotoRoupa(x)}" alt=""></button>`).join('')}`;
}

/** Depois do ateliê: atualiza quem já está na cena com o visual guardado. */
export function atualizaTurma(chars) {
  for (const c of chars) {
    const s = normalizeLook(lookOf(c.name));
    if (s.top !== c.look.top || s.jacket !== c.look.jacket || ehMinha(s.top)) c.setLook({ top: s.top, topColor: s.topColor, jacket: s.jacket });
  }
}
