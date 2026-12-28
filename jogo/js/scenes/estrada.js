// Minijogo: a viagem de carro entre Brasília e Alto Paraíso (BR-020 e GO-118)!
// O carro acelera sozinho; o carro vai para onde o dedo estiver. Pegue os cristais,
// ultrapasse os caminhões, desvie dos buracos e de quem vem na outra mão. Quando um
// bicho atravessa a pista o carro freia: a BUZINA faz ele passar mais depressa.
// Não tem "perdeu": as batidas só atrasam a viagem e tiram estrelas.
// Endereço: ?cena=estrada (Brasília → Alto Paraíso) ou ?cena=estrada&volta=1 (a volta).
//
// A estrada é um "falso 3D": fatias de LADO unidades projetadas de longe para perto.
// O asfalto inteiro é uma malha só (Mesh), refeita a cada quadro: leve no tablet.
import { AnimatedSprite, Application, Assets, Container, Graphics, Mesh, MeshGeometry, Text, Texture, TilingSprite } from 'pixi.js';
import { loadAll, sprite } from '../assets.js';
import { Character } from '../rig.js';
import { turma } from '../turma.js';
import { sfx } from '../sound.js';

const VOLTA = new URLSearchParams(location.search).get('volta') === '1';
const VIEW_H = 900;          // altura "lógica" da tela
const HORIZONTE = 400;       // linha do horizonte na tela
const LADO = 200;            // comprimento de cada fatia da estrada
const PISTA = 1500;          // meia largura do asfalto (duas faixas)
const FOCO = 377;            // "zoom" da câmera
const CAM_H = 1100;          // altura da câmera
const CARRO_Z = 1000;        // distância da câmera até o carro (escala FOCO/CARRO_Z)
const FATIAS = 1950;         // comprimento da viagem (uns 80 segundos)
const FIM = FATIAS * LADO;
const VEL = 5200;            // velocidade de cruzeiro (unidades por segundo)
const KM = 230;
const RECORDE = 'mundo-candango-estrada-recorde';
const MAPA_ALTO = '../?mapa=alto-paraiso';
const MAPA_BSB = '../';
const DESTINO = VOLTA ? { nome: 'Brasília', mapa: MAPA_BSB, icone: '🏛️' } : { nome: 'Alto Paraíso', mapa: MAPA_ALTO, icone: '⛰️' };
const ORIGEM = VOLTA ? { nome: 'Alto Paraíso', mapa: MAPA_ALTO, icone: '⛰️' } : { nome: 'Brasília', mapa: MAPA_BSB, icone: '🏛️' };
const CORES = [0xe63946, 0x2f8fd6, 0xffd23f, 0x3fae6a, 0xff8fb1, 0xffffff];
// Carros para escolher (vistos de trás): arte = lataria tingível, arte_det = o que vai por cima
const MODELOS = [
  { id: 'hatch', nome: 'Carrinho', arte: 'ed_carro' },
  { id: 'eletrico', nome: 'Elétrico ⚡', arte: 'ed_eletrico', eletrico: true },
  { id: 'fusca', nome: 'Fusquinha', arte: 'ed_fusca' },
  { id: 'picape', nome: 'Picape', arte: 'ed_picape' },
  { id: 'kombi', nome: 'Kombi', arte: 'ed_kombi' },
];
const GUARDA_COR = 'mundo-candango-carro', GUARDA_MODELO = 'mundo-candango-carro-modelo';
// Lugares do caminho, na ordem de quem vai de Brasília (fração da viagem)
const CIDADES = [[0.09, 'Sobradinho'], [0.17, 'Planaltina'], [0.4, 'São Gabriel'], [0.69, 'São João d’Aliança'], [0.92, 'Alto Paraíso']];

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const suave = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

// Trechos (sempre medidos a partir de Brasília): casas → soja → cerrado → chapada
const ida = (f) => (VOLTA ? 1 - f : f);
const regiao = (f) => { const k = ida(f); return k < 0.19 ? 0 : k < 0.45 ? 1 : k < 0.74 ? 2 : 3; };

// curva e altura de cada fatia (retas no começo e no fim)
const curva = new Float32Array(FATIAS + 200);
const altura = new Float32Array(FATIAS + 201);
for (let n = 0; n < curva.length; n++) {
  const pontas = suave(20, 120, n) * (1 - suave(FATIAS - 160, FATIAS - 60, n));
  curva[n] = pontas * (Math.sin(n / 61) * 1.5 + Math.sin(n / 143 + 1) * 1.5);
  const serra = 0.5 + suave(0.5, 0.9, ida(n / FATIAS)) * 0.9;
  altura[n] = pontas * serra * (Math.sin(n / 26) * 330 + Math.sin(n / 57 + 2) * 620);
}
const alturaEm = (z) => { const k = clamp(z / LADO, 0, altura.length - 2), n = Math.floor(k); return lerp(altura[n], altura[n + 1], k - n); };

// ------------------------------------------------------------------- malha
// Cores chapadas numa imagem de 1 linha; cada quadradinho da malha aponta para uma cor.
const PALETA = ['#9cc765', '#8fbb5a', '#a9c258', '#98b34b', '#c9bf62', '#bbb053', '#c2c565', '#b2b757', '#7c808c', '#747884', '#ffffff', '#ffd23f', '#c97b4e', '#ba6d43'];
const COR = { grama: 0, asfalto: 8, branco: 10, amarelo: 11, terra: 12 };
function paletaTex() {
  const cv = document.createElement('canvas');
  cv.width = PALETA.length * 8; cv.height = 8;
  const g = cv.getContext('2d');
  PALETA.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 8, 0, 8, 8); });
  return Texture.from(cv);
}
function criaMalha(quads) {
  const positions = new Float32Array(quads * 8), uvs = new Float32Array(quads * 8), indices = new Uint32Array(quads * 6);
  for (let i = 0; i < quads; i++) indices.set([0, 1, 2, 0, 2, 3].map((k) => k + i * 4), i * 6);
  const geometry = new MeshGeometry({ positions, uvs, indices });
  const mesh = new Mesh({ geometry, texture: paletaTex() });
  mesh.eventMode = 'none';
  let q = 0;
  return {
    mesh,
    comeca() { q = 0; },
    // trapézio: linha de cima (y1, x de a1 a b1) e linha de baixo (y2, de a2 a b2)
    quad(cor, y1, a1, b1, y2, a2, b2) {
      const o = q * 8, u = (cor + 0.5) / PALETA.length;
      positions[o] = a1; positions[o + 1] = y1; positions[o + 2] = b1; positions[o + 3] = y1;
      positions[o + 4] = b2; positions[o + 5] = y2; positions[o + 6] = a2; positions[o + 7] = y2;
      for (let k = 0; k < 8; k += 2) { uvs[o + k] = u; uvs[o + k + 1] = 0.5; }
      q++;
    },
    termina() {
      positions.fill(0, q * 8);
      geometry.getBuffer('aPosition').update();
      geometry.getBuffer('aUV').update();
    },
  };
}

// ------------------------------------------------------------------ desenhos
function placa(texto, { cor = 0x14803f, sub = '' } = {}) {
  const c = new Container();
  const t = new Text({ text: texto, style: { fontFamily: 'Baloo 2, sans-serif', fontSize: 62, fontWeight: '800', fill: 0xffffff } });
  t.anchor.set(0.5);
  const w = Math.max(300, t.width + 60);
  const g = new Graphics().rect(-w * 0.34, -170, 14, 170).rect(w * 0.34 - 14, -170, 14, 170).fill(0x9aa0b0)
    .roundRect(-w / 2, -330, w, 172, 20).fill(cor).stroke({ width: 9, color: 0xffffff });
  t.position.set(0, sub ? -270 : -244);
  c.addChild(g, t);
  if (sub) {
    const s = new Text({ text: sub, style: { fontFamily: 'Baloo 2, sans-serif', fontSize: 44, fontWeight: '800', fill: 0xffe28a } });
    s.anchor.set(0.5);
    s.position.set(0, -206);
    c.addChild(s);
  }
  return c;
}
function placaBicho() {
  return new Graphics().rect(-7, -190, 14, 190).fill(0x9aa0b0).poly([0, -370, 110, -260, 0, -150, -110, -260]).fill(0xffd23f).stroke({ width: 9, color: 0x2b2340 })
    .ellipse(0, -262, 44, 20).circle(44, -280, 15).rect(-34, -256, 9, 34).rect(22, -256, 9, 34).fill(0x2b2340);
}
function carro(cor, { arte = 'ed_carro', frente = false } = {}) {
  const c = new Container();
  const lata = sprite(arte, 0.5, 1);
  lata.tint = cor;
  c.addChild(new Graphics().ellipse(0, -4, 178, 16).fill({ color: 0x000000, alpha: 0.22 }), lata, sprite(frente ? 'ed_frente_det' : `${arte}_det`, 0.5, 1));
  return c;
}

// ---------------------------------------------------------------------- jogo
export default {
  id: 'estrada',
  title: `Estrada para ${DESTINO.nome}`,
  emoji: '🚗',
  hidden: true,
  art: ['ed', 'td_casa', 'td_ipe', 'cc_paredao', 'cc_pedrinha', 'nv_nave', 'nv_nave_fundo'],

  async play() {
    for (const id of ['spawn', 'night']) document.getElementById(id).style.display = 'none';
    document.querySelector('.tip').remove();   // o cartão do começo já explica
    const hud = document.querySelector('.hud');
    hud.querySelector('a.btn').href = ORIGEM.mapa;
    const direto = document.createElement('a');
    direto.className = 'btn';
    direto.href = DESTINO.mapa;
    direto.innerHTML = '⏩ <span class="hide-sm">Chegar direto</span>';
    hud.insertBefore(direto, hud.children[1]);
    const scoreEl = document.getElementById('score');
    const cheerEl = document.getElementById('cheer');

    const bar = document.querySelector('#loading .bar i');
    const LOW = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3 || /[?&]leve\b/.test(location.search);
    const VISTA = LOW ? 80 : 110;             // quantas fatias aparecem
    const app = new Application();
    await app.init({ resizeTo: window, background: '#8fd0f6', antialias: !LOW, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, LOW ? 1.25 : 1.5) });
    document.getElementById('game').appendChild(app.canvas);
    const gl = app.renderer.gl;
    const maxTex = Math.min(4096, gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 4096);
    await loadAll('./assets/', (p) => { bar.style.width = `${Math.round(p * 90)}%`; }, maxTex, { art: this.art, maxRes: LOW ? 1.5 : 2 });
    const bichos = {};
    for (const [nome, dir] of [['Tamanduá', 'tamandua'], ['Capivara', 'capivara']]) {
      const urls = [1, 2, 3, 4, 5, 6].map((i) => `assets/${dir}/andar_0${i}.png`);
      const tex = await Assets.load(urls);
      bichos[nome] = urls.map((u) => tex[u]);
    }

    // ----------------------------------------------------------- camadas
    const ceu = sprite('sky_day');
    const root = new Container();              // coordenadas lógicas (altura 900)
    app.stage.addChild(ceu, root);
    app.stage.eventMode = 'static';
    const nuvens = new Container();
    const serras = new TilingSprite({ texture: sprite('ed_serras').texture, width: 4000, height: 300 });
    const longe = new Graphics().rect(0, 0, 6000, 600).fill(0xb9c777);   // faixa de campo atrás de tudo
    const ovni = new Container();
    ovni.addChild(sprite('nv_nave_fundo', 0.5, 0.5), sprite('nv_nave', 0.5, 0.5));
    ovni.visible = false;
    const malha = criaMalha(VISTA * 8);
    const coisas = new Container();
    coisas.sortableChildren = true;
    const frente = new Container();
    const ui = new Container();
    root.addChild(nuvens, serras, ovni, longe, malha.mesh, coisas, frente, ui);
    for (let i = 0; i < 6; i++) {
      const c = sprite('cloud', 0.5, 0.5);
      c.scale.set(rand(0.5, 1));
      c.position.set(i * 380 + rand(0, 200), rand(130, 290));
      nuvens.addChild(c);
    }

    // ------------------------------------------------------ beira da estrada
    // Cada enfeite: { z, x (em meias-pistas), arte, u (unidades por pixel) }
    const beira = [];
    const poe = (n, lado, arte, u, dist = 0.25) => {
      const s = sprite(arte);
      const meia = (s.width * u) / 2 / PISTA;
      s.destroy();
      beira.push({ z: n * LADO, x: lado * (1.12 + dist + meia), arte, u, flip: lado > 0 });
    };
    for (let n = 6; n < FATIAS + 100; n += 2) {
      const f = clamp(n / FATIAS, 0, 1), r = regiao(f), lado = Math.random() < 0.5 ? -1 : 1;
      const cidade = CIDADES.some(([p]) => Math.abs(ida(f) - p) < 0.018);
      if (r === 0 || cidade) {
        if (n % 12 === 0) { poe(n, -1, 'lamp', 4.2, 0.05); poe(n, 1, 'lamp', 4.2, 0.05); }
        if (Math.random() < 0.5) poe(n, lado, 'td_casa', rand(6, 7.5), rand(0.35, 1.8));
        else if (Math.random() < 0.6) poe(n, lado, pick(['td_ipe', 'bush', 'td_ipe', 'pequizeiro']), 4.6, rand(0.2, 2));
      } else if (r === 1) {
        if (n % 4 === 0) for (const l of [-1, 1]) for (const d of [0.35, 2]) poe(n, l, 'ed_soja', 6, d);
        if (Math.random() < 0.08) poe(n, lado, 'pequizeiro', 4.4, rand(0.3, 1));
      } else if (r === 2) {
        const [arte, u] = pick([['arvore_torta', 4], ['arvore_torta', 3.6], ['cupinzeiro', 3.4], ['canela_ema', 3], ['td_ipe', 4.6], ['pequizeiro', 4], ['capim', 4], ['bush', 4]]);
        poe(n, lado, arte, u, rand(0.1, 2.6));
      } else {
        const [arte, u] = pick([['buriti', 4.4], ['buriti', 5], ['arvore_torta', 3.8], ['cc_pedrinha', 5], ['canela_ema', 3], ['capim', 4], ['cupinzeiro', 3.4]]);
        poe(n, lado, arte, u, rand(0.1, 2.6));
        if (n % 46 === 0) poe(n, (n / 46) % 2 ? 1 : -1, 'cc_paredao', 5.5, 1.1);
      }
    }
    // placas verdes (na chegada de cada cidade) e o portal do fim
    const letreiros = CIDADES.filter(([, nome]) => nome !== ORIGEM.nome).map(([p, nome]) => ({ z: ((VOLTA ? 1 - p : p) - 0.025) * FIM, nome }));
    if (VOLTA) letreiros.push({ z: 0.965 * FIM, nome: 'Brasília' });
    for (const l of letreiros) beira.push({ z: l.z, x: 1.62, faz: () => placa(l.nome, { sub: '⬆' }), u: 3.6 });
    beira.push({ z: FIM, x: 0, arte: VOLTA ? 'ed_portal_bsb' : 'ed_portal', u: 3.5, flip: false });
    const DISCO_EM = VOLTA ? 0.1 : 0.84;       // onde o disco voador passa no céu
    beira.push({ z: (DISCO_EM - 0.03) * FIM, x: 1.5, faz: () => placa('🛸 Naves', { cor: 0x6a4fc4, sub: 'olhe para o céu!' }), u: 3.4 });
    beira.sort((a, b) => a.z - b.z);

    // reaproveita os desenhos que saem da tela
    const guardados = {};
    const novo = (o) => {
      if (o.faz) return o.faz();
      const n = guardados[o.arte]?.pop() || sprite(o.arte, 0.5, 1);
      n.visible = true;
      n.base ||= { x: Math.abs(n.scale.x), y: n.scale.y };
      return n;
    };
    const larga = (o) => {
      if (!o.node) return;
      if (o.arte && !o.vivo) { o.node.visible = false; o.node.removeFromParent(); (guardados[o.arte] ||= []).push(o.node); } else o.node.destroy({ children: true });
      o.node = null;
    };

    // ------------------------------------------------------- carro e turma
    const meu = new Container();
    const rodas = new Container();             // poeira e estrelinhas atrás do carro
    frente.addChild(rodas, meu);
    let cor = CORES[Number(localStorage.getItem(GUARDA_COR)) || 0] ?? CORES[0];
    let modelo = MODELOS.find((m) => m.id === localStorage.getItem(GUARDA_MODELO)) || MODELOS[0];
    let lataria;
    const pintaCarro = () => { meu.removeChildren().forEach((c) => c.destroy({ children: true })); lataria = carro(cor, modelo); lataria.scale.set(2.5 * FOCO / CARRO_Z); meu.addChild(lataria); };
    pintaCarro();

    // espelho retrovisor: mostra a cara de quem vai no carro
    const espelho = new Container();
    const vidro = new Graphics(), mascara = new Graphics(), moldura = new Graphics();
    const bancos = new Container();
    espelho.addChild(vidro, bancos, mascara, moldura);
    bancos.mask = mascara;
    ui.addChild(espelho);
    let gente = [];
    function embarca(motorista) {
      for (const c of gente) c.root.destroy({ children: true });
      const t = turma();
      const lista = [t.find((p) => p.name === motorista) || t[0], ...t.filter((p) => p.name !== motorista)].slice(0, LOW ? 3 : 4);
      const w = lista.length * 112 + 36;
      for (const g of [vidro, mascara, moldura]) g.clear();
      vidro.roundRect(-w / 2, 0, w, 124, 40).fill(0xbfe6f7);
      mascara.roundRect(-w / 2, 0, w, 124, 40).fill(0xffffff);
      moldura.rect(-9, -40, 18, 42).fill(0x3a3f4c).roundRect(-w / 2, 0, w, 124, 40).stroke({ width: 10, color: 0x3a3f4c });
      gente = lista.map((p, i) => {
        const c = new Character(p.name, { ...p.look }, 0, 0);
        c.hit.eventMode = 'none';
        c.pose = 'sit';
        c.seat = { kind: 'bench', z: 0 };
        c.root.position.set((i - (lista.length - 1) / 2) * 112, 0);
        bancos.addChild(c.root);
        return c;
      });
    }
    const alegria = () => gente.forEach((c, i) => setTimeout(() => { if (!c.root.destroyed) c.cheer(); }, i * 110));

    // ------------------------------------------------------------- estado
    let estado = 'menu';                       // menu | dirige | chegou
    let pos = 0, vel = 0, px = 0.5, alvoX = 0.5, dedo = null, tecla = 0;
    let batidas = 0, susto = 0, cristais = 0, poeira = 0, time = 0, tremor = 0;
    let viewW = 1600, proxBeira = 0, proxEvento = 0, eventos = 0, bichoFeitos = 0, disco = 0, ultCidade = '';
    const naTela = [], vivos = [];
    let recorde = Number(localStorage.getItem(RECORDE)) || 0;

    const hudText = () => {
      scoreEl.hidden = estado === 'menu';
      const falta = Math.round(KM * clamp(1 - pos / (FIM - CARRO_Z), 0, 1));
      const txt = `💎 ${cristais}  ·  ${DESTINO.icone} ${falta} km`;
      if (scoreEl.textContent !== txt) scoreEl.textContent = txt;
    };
    const viva = (texto, y = 330) => {
      const p = root.toGlobal({ x: viewW / 2, y });
      cheerEl.textContent = texto;
      cheerEl.style.left = `${p.x}px`;
      cheerEl.style.top = `${p.y}px`;
      cheerEl.classList.remove('go');
      void cheerEl.offsetWidth;
      cheerEl.classList.add('go');
    };

    // -------------------------------------------------------------- menu
    const menu = document.createElement('div');
    menu.id = 'mg-menu';
    document.body.appendChild(menu);
    const acoes = document.createElement('div');
    acoes.id = 'mg-acts';
    acoes.innerHTML = '<button class="btn big" data-a="buzina">📣 Buzina</button>';
    acoes.hidden = true;
    document.body.appendChild(acoes);
    const estrelas = () => (batidas <= 1 ? 3 : batidas <= 3 ? 2 : 1);
    const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
    // antes da viagem: escolher o carro e a cor
    function mostraCarros() {
      menu.innerHTML = `<div class="card garagem" style="--lata:${hex(cor)}">
        <h2>Qual carro vai viajar?</h2>
        <div class="row">${MODELOS.map((m) => `<button class="carro ${m === modelo ? 'on' : ''}" data-modelo="${m.id}" aria-pressed="${m === modelo}">
          <span class="foto"><i style="--arte:url(${new URL(`assets/${m.arte}.svg`, location.href)})"></i><img src="assets/${m.arte}_det.svg" alt=""></span>${m.nome}</button>`).join('')}</div>
        <div class="row">${CORES.map((c, i) => `<button class="cor ${c === cor ? 'on' : ''}" data-cor="${i}" aria-label="Cor ${i + 1}" style="background:${hex(c)}"></button>`).join('')}</div>
        <button class="btn big" data-pronto>✅ Vou com este!</button>
      </div>`;
      menu.hidden = false;
      acoes.hidden = true;
    }
    function mostraMenu() {
      const fim = estado === 'chegou';
      const st = estrelas();
      menu.innerHTML = `<div class="card">
        <h2>${fim ? `${'⭐'.repeat(st)}${'☆'.repeat(3 - st)} Chegamos!` : `🚗 Rumo a ${DESTINO.nome}!`}</h2>
        <p>${fim ? `A turma viajou ${KM} km e pegou <b>${cristais} cristais</b> 💎${batidas ? `<br>${batidas === 1 ? 'Só um solavanco' : `${batidas} solavancos`} no caminho.` : '<br>Sem nenhum solavanco!'}` : 'O carro vai para onde o seu <b>dedo</b> estiver.<br>Pegue os <b>cristais</b> 💎, desvie dos <b>buracos</b> e ultrapasse os caminhões.<br>Bicho na pista? <b>Buzina</b> 📣!'}${recorde ? `<br><small>Recorde: ${recorde} 💎</small>` : ''}</p>
        ${fim ? `<a class="btn big" href="${DESTINO.mapa}">${DESTINO.icone} Passear em ${DESTINO.nome}</a>` : ''}
        <p class="who">${fim ? 'Viajar de novo:' : 'Quem dirige?'}</p>
        <div class="row">${turma().map((t) => `<button class="btn big" data-kid="${t.name}">🚗 ${t.name}</button>`).join('')}</div>
        <button class="btn" data-trocar>🚙 Trocar de carro</button>
      </div>`;
      menu.hidden = false;
      acoes.hidden = true;
    }
    const marca = (sel, b) => menu.querySelectorAll(sel).forEach((x) => x.classList.toggle('on', x === b));
    menu.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const { cor: c, modelo: m, kid } = b.dataset;
      if (c) {
        cor = CORES[Number(c)];
        localStorage.setItem(GUARDA_COR, c);
        menu.firstChild.style.setProperty('--lata', hex(cor));
        marca('.cor', b);
        pintaCarro();
        sfx.pop();
      } else if (m) {
        modelo = MODELOS.find((x) => x.id === m);
        localStorage.setItem(GUARDA_MODELO, m);
        marca('.carro', b);
        menu.querySelectorAll('.carro').forEach((x) => x.setAttribute('aria-pressed', x === b));
        pintaCarro();
        if (modelo.eletrico) sfx.eletrico(); else sfx.pop();
      } else if ('pronto' in b.dataset) { sfx.pop(); mostraMenu(); } else if ('trocar' in b.dataset) { sfx.pop(); mostraCarros(); } else if (kid) { sfx.magic(); comeca(kid); }
    });

    function comeca(motorista) {
      menu.hidden = true;
      acoes.hidden = false;
      for (const o of [...naTela, ...vivos]) larga(o);
      naTela.length = vivos.length = 0;
      embarca(motorista);
      estado = 'dirige';
      pos = 0; vel = 0; px = alvoX = 0.5; dedo = null;
      batidas = susto = cristais = tremor = 0;
      proxBeira = 0; proxEvento = 9000; eventos = 0; bichoFeitos = 0; disco = 0; ultCidade = '';
      if (modelo.eletrico) sfx.eletrico(); else sfx.jet(1.4);
      hudText();
    }

    // ------------------------------------------------------------ controle
    const mira = (gx) => { alvoX = clamp((gx / root.scale.x - viewW / 2) / (PISTA * FOCO / CARRO_Z * 0.6), -1.3, 1.3); };
    app.stage.on('pointerdown', (e) => { dedo = e.pointerId; mira(e.global.x); });
    app.stage.on('pointermove', (e) => { if (dedo === e.pointerId) mira(e.global.x); });
    const solta = (e) => { if (dedo === e.pointerId) { dedo = null; alvoX = clamp(px, -0.95, 0.95); } };
    app.stage.on('pointerup', solta);
    app.stage.on('pointerupoutside', solta);
    addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') tecla = -1;
      if (e.key === 'ArrowRight') tecla = 1;
      if (e.key === ' ' && estado === 'dirige' && !e.repeat) { e.preventDefault(); buzina(); }
    });
    addEventListener('keyup', (e) => { if (e.key.startsWith('Arrow')) tecla = 0; });
    acoes.addEventListener('click', () => buzina());

    function buzina() {
      if (estado !== 'dirige') return;
      sfx.buzina();
      for (const o of vivos) {
        const d = o.z - pos - CARRO_Z;
        if (d < 0 || d > 11000) continue;
        if (o.tipo === 'bicho' && !o.correu) { o.correu = true; viva(`Obrigado, ${o.nome}!`); }
        if (o.tipo === 'caminhao' && !o.saiu && d < 7000) { o.saiu = true; viva('Obrigado! 👍'); }
        if (o.tipo === 'vem' && !o.oi) { o.oi = true; setTimeout(() => sfx.buzina(), 350); }
      }
    }

    // ------------------------------------------------ coisas na pista
    const nasce = (o) => { o.vivo = true; vivos.push(o); return o; };
    function evento() {
      const z = pos + VISTA * LADO;
      const f = z / FIM;
      if (f > 0.965) { proxEvento = Infinity; return; }
      eventos++;
      const temCaminhao = vivos.some((o) => o.tipo === 'caminhao');
      // bichos: três vezes na viagem, avisados por uma placa amarela
      if (bichoFeitos < 3 && f > [0.25, 0.52, 0.78][bichoFeitos]) {
        const nome = bichoFeitos % 2 ? 'Capivara' : 'Tamanduá';
        bichoFeitos++;
        nasce({ tipo: 'placa', z: z - 1500, x: 1.45, u: 3.2, faz: placaBicho });
        const lado = Math.random() < 0.5 ? -1 : 1;
        nasce({ tipo: 'bicho', nome, z: z + 3000, x: lado * 1.75, dir: -lado, u: 3.1, faz: () => {
          const s = new AnimatedSprite(bichos[nome]);
          s.anchor.set(0.5, 0.91);
          s.animationSpeed = 0.15;
          s.play();
          const c = new Container();
          s.scale.set((330 / s.texture.width) * -lado, 330 / s.texture.width);
          c.addChild(s);
          return c;
        } });
        proxEvento = pos + 12000;
        return;
      }
      const tipo = pick(['cristais', 'cristais', 'buraco', 'buraco', 'vem', 'vem', temCaminhao ? 'cristais' : 'caminhao', 'caminhao'].filter((t) => !(temCaminhao && (t === 'vem' || t === 'caminhao'))));
      const faixa = Math.random() < 0.6 ? 0.5 : -0.5;
      if (tipo === 'cristais') for (let i = 0; i < 5; i++) nasce({ tipo: 'cristal', z: z + i * 620, x: faixa, u: 5, arte: 'item_cristal' });
      else if (tipo === 'buraco') { nasce({ tipo: 'buraco', z, x: faixa, u: 3.6, arte: 'ed_buraco', chato: true }); for (let i = 0; i < 3; i++) nasce({ tipo: 'cristal', z: z - 600 + i * 620, x: -faixa, u: 5, arte: 'item_cristal' }); }
      else if (tipo === 'vem') { const c = pick(CORES); nasce({ tipo: 'vem', z, x: -0.5, v: -1700, u: 2.5, faz: () => carro(c, { frente: true }) }); } else {
        nasce({ tipo: 'caminhao', z, x: 0.5, v: 2300, u: 2.9, arte: 'ed_caminhao' });
        for (let i = 0; i < 3; i++) nasce({ tipo: 'cristal', z: z + 2600 + i * 620, x: -0.5, u: 5, arte: 'item_cristal' });
      }
      proxEvento = pos + rand(5200, 7600) - f * 1200;
    }

    function solavanco(o) {
      o.pego = true;
      batidas++;
      susto = 1.5;
      tremor = 0.6;
      sfx.estouro();
      if (o.tipo === 'caminhao') o.saiu = true;
      if (o.tipo === 'vem') o.desvia = true;
      vel *= o.tipo === 'buraco' ? 0.55 : 0.3;
      viva(o.tipo === 'buraco' ? pick(['Buraco!', 'Eita, buraco!', 'Opa!']) : pick(['Opa! Foi sem querer!', 'Ufa!', 'Cuidado!']));
      gente.forEach((c) => { c.squash = 1; });
    }

    // ----------------------------------------------------------- medidor
    const medidor = new Graphics();
    const rotulo = (t, size) => { const x = new Text({ text: t, style: { fontFamily: 'Baloo 2, sans-serif', fontSize: size, fontWeight: '800', fill: 0x2b2340 } }); x.anchor.set(0.5); return x; };
    const iDe = rotulo(ORIGEM.icone, 32), iPara = rotulo(DESTINO.icone, 32), iEu = rotulo('🚗', 38);
    iEu.scale.x = -1;                          // o carrinho do emoji olha para a esquerda
    ui.addChild(medidor, iDe, iPara, iEu);
    let medidoW = 0;
    function desenhaMedidor() {
      const x0 = 120, x1 = viewW - 120, y = 118;
      if (medidoW !== viewW) {                 // a barra só é refeita quando a tela muda
        medidoW = viewW;
        medidor.clear().roundRect(x0, y - 9, x1 - x0, 18, 9).fill({ color: 0xffffff, alpha: 0.8 });
        const cores = [0xd0a06a, 0x7cae46, 0xc9b15a, 0xb98a6e], cortes = [0, 0.19, 0.45, 0.74, 1];
        for (let i = 0; i < 4; i++) {
          const [a, b] = VOLTA ? [1 - cortes[i + 1], 1 - cortes[i]] : [cortes[i], cortes[i + 1]];
          medidor.rect(lerp(x0 + 6, x1 - 6, a), y - 5, (x1 - x0 - 12) * (b - a), 10).fill(cores[i]);
        }
        iDe.position.set(x0 - 34, y); iPara.position.set(x1 + 34, y);
      }
      iEu.position.set(lerp(x0, x1, clamp(pos / (FIM - CARRO_Z), 0, 1)), y - 10);
    }

    // ------------------------------------------------------------- tela
    function layout() {
      const W = app.screen.width, H = app.screen.height;
      const s = H / VIEW_H;
      root.scale.set(s);
      viewW = W / s;
      ceu.width = W; ceu.height = H;
      app.stage.hitArea = app.screen;
    }

    // projeção de cada fatia visível
    const sx = new Float32Array(VISTA + 2), sy = new Float32Array(VISTA + 2), se = new Float32Array(VISTA + 2), wx = new Float32Array(VISTA + 2), corte = new Float32Array(VISTA + 2);
    let camY = 0, camX = 0, base = 0;
    function desenhaEstrada() {
      base = Math.floor(pos / LADO);
      const resto = (pos % LADO) / LADO;
      camX = px * PISTA * 0.4;
      camY = alturaEm(pos + CARRO_Z) + CAM_H;
      let x = 0, dx = -(curva[base] || 0) * resto;
      for (let i = 0; i <= VISTA; i++) {
        const n = base + i;
        const z = Math.max(n * LADO - pos, 60);
        const e = FOCO / z;
        wx[i] = x;
        se[i] = e;
        sx[i] = viewW / 2 + (x - camX) * e;
        sy[i] = HORIZONTE - (alturaEm(n * LADO) - camY) * e;
        x += dx;
        dx += curva[n] || 0;
      }
      // o que fica escondido atrás de um morro
      let topo = 2000;
      for (let i = 0; i <= VISTA; i++) { corte[i] = topo; topo = Math.min(topo, sy[i]); }
      malha.comeca();
      const L = -40, R = viewW + 40;
      for (let i = VISTA - 1; i >= 0; i--) {   // de longe para perto
        const y1 = sy[i + 1], y2 = sy[i];
        if (y1 >= y2 || y1 > VIEW_H + 300) continue;
        const n = base + i, par = (n >> 2) & 1;
        const a = PISTA * se[i + 1], b = PISTA * se[i], c1 = sx[i + 1], c2 = sx[i];
        const faixa = (cor, k1, k2) => malha.quad(cor, y1, c1 + a * k1, c1 + a * k2, y2, c2 + b * k1, c2 + b * k2);
        malha.quad(COR.grama + regiao(clamp(n / FATIAS, 0, 1)) * 2 + par, y1, L, R, y2, L, R);
        faixa(COR.terra + par, -1.12, 1.12);
        faixa(COR.asfalto + par, -1, 1);
        if (i < VISTA * 0.6) {
          faixa(COR.branco, -0.965, -0.93);
          faixa(COR.branco, 0.93, 0.965);
          if (par) faixa(COR.amarelo, -0.018, 0.018);
        }
      }
      malha.termina();
      longe.position.set(-60, Math.min(topo, HORIZONTE + 10) - 26);
    }

    // põe um desenho no lugar certo da estrada (z do mundo, x em meias-pistas)
    function coloca(o) {
      const d = o.z - pos;
      const k = d / LADO + (pos / LADO - base);
      const i = Math.floor(k);
      if (d < 130 || i < 0 || i >= VISTA) { if (o.node) o.node.visible = false; return; }
      if (!o.node) { o.node = novo(o); coisas.addChild(o.node); }
      const e = FOCO / d;
      const cx = lerp(wx[i], wx[i + 1], k - i);
      const y = HORIZONTE - (alturaEm(o.z) + (o.alto || 0) - camY) * e;
      const alt = 300 * o.u * e;
      const n = o.node;
      n.visible = y - corte[i] < alt * 0.5;
      if (!n.visible) return;
      const s = o.u * e, b = n.base || { x: 1, y: 1 };
      n.position.set(viewW / 2 + (cx + o.x * PISTA - camX) * e, y);
      n.scale.set(s * b.x * (o.flip ? -1 : 1), s * b.y);
      n.zIndex = -d + (o.chato ? -4000 : 0);
      n.alpha = clamp((VISTA - k) / 8, 0, 1);  // aparece devagarinho lá longe
    }

    // fumacinha, terra e brilho dos cristais
    const particulas = [];
    const solta1 = (x, y, corP, n = 1, forca = 1) => {
      for (let i = 0; i < n; i++) {
        const g = new Graphics().circle(0, 0, rand(7, 15)).fill({ color: corP, alpha: 0.85 });
        g.position.set(x + rand(-20, 20), y);
        g.vx = rand(-170, 170) * forca; g.vy = rand(-260, -50) * forca; g.vida = rand(0.35, 0.7);
        rodas.addChild(g);
        particulas.push(g);
      }
    };

    // --------------------------------------------------------------- loop
    app.ticker.add((tk) => {
      const dt = Math.min(tk.deltaMS / 1000, 0.05);
      time += dt;
      layout();
      const f = clamp(pos / FIM, 0, 1);

      if (estado === 'dirige') {
        // velocidade: freia sozinho antes de um bicho e anda devagar na terra
        let quer = VEL * (0.92 + f * 0.16);
        if (Math.abs(px) > 1.02) quer *= 0.5;
        let freando = false;
        for (const o of vivos) {
          if (o.tipo !== 'bicho' || Math.abs(o.x) > 1.35) continue;
          const d = o.z - pos - CARRO_Z;
          if (d < 0 || d > 5200) continue;
          quer = Math.min(quer, Math.max(0, (d - 900) * 1.5));
          freando = true;
          if (!o.freou) { o.freou = true; sfx.freada(); viva(`${o.nome} na pista! 📣`); }
        }
        vel += clamp(quer - vel, -9000 * dt, 2600 * dt);
        acoes.firstChild.classList.toggle('freando', freando);
        pos += vel * dt;
        // direção
        if (tecla) alvoX = clamp(px + tecla * 0.5, -1.3, 1.3);
        px += clamp(alvoX - px, -2.3 * dt, 2.3 * dt) * Math.min(1, vel / 1200);
        // placas anunciam a cidade
        for (const l of letreiros) if (l.nome !== ultCidade && pos + 3500 > l.z && pos < l.z) { ultCidade = l.nome; if (l.nome !== DESTINO.nome) { viva(l.nome); sfx.aviso(); } }
        if (pos > proxEvento) evento();
        if (!disco && f > DISCO_EM) { disco = 0.001; sfx.nave(2); viva('Um disco voador! 🛸'); alegria(); }
        // chegou!
        if (pos + CARRO_Z > FIM - 300) {
          estado = 'chegou';
          acoes.hidden = true;
          if (cristais > recorde) { recorde = cristais; localStorage.setItem(RECORDE, String(recorde)); }
          alegria();
          sfx.magic();
          viva(`${DESTINO.nome}! 🎉`);
          setTimeout(mostraMenu, 2300);
        }
        hudText();
      } else if (estado === 'chegou') {
        vel = Math.max(0, vel - 2400 * dt);
        pos = Math.min(FIM + 40 * LADO, pos + vel * dt);
      }
      susto = Math.max(0, susto - dt);
      tremor = Math.max(0, tremor - dt);

      desenhaEstrada();

      // beira da estrada: entra quando chega perto, sai quando passa
      while (proxBeira < beira.length && beira[proxBeira].z < pos + (VISTA - 1) * LADO) naTela.push(beira[proxBeira++]);
      for (let i = naTela.length - 1; i >= 0; i--) {
        const o = naTela[i];
        if (o.z < pos + 130) { larga(o); naTela.splice(i, 1); } else coloca(o);
      }
      for (let i = vivos.length - 1; i >= 0; i--) {
        const o = vivos[i];
        if (o.v && estado !== 'menu') o.z += o.v * dt;
        if (o.saiu) o.x += (1.45 - o.x) * Math.min(1, dt * 1.6);
        if (o.desvia) o.x += (-1.7 - o.x) * Math.min(1, dt * 3);
        if (o.tipo === 'bicho') {
          const d = o.z - pos;
          if (d < 9000 || o.correu) o.x += o.dir * dt * (o.correu ? 1.5 : 0.34);
          if (o.node) o.node.children[0].animationSpeed = o.correu ? 0.4 : 0.15;
        }
        if (o.tipo === 'cristal') o.alto = 90 + Math.sin(time * 4 + o.z) * 30;
        const d = o.z - pos - CARRO_Z;
        if (estado === 'dirige' && !o.pego && Math.abs(d) < (o.v ? 330 : 190)) {
          const dx = Math.abs(o.x - px);
          if (o.tipo === 'cristal' && dx < 0.42) {
            o.pego = true;
            cristais++;
            sfx.note(784 * 2 ** ((cristais % 5) / 6), 0.3);
            solta1(meu.x + (o.x - px) * 300, 650, 0xe9d5ff, 5);
          } else if (susto <= 0 && ((o.tipo === 'buraco' && dx < 0.3) || ((o.tipo === 'caminhao' || o.tipo === 'vem') && dx < 0.5))) solavanco(o);
        }
        if (o.z < pos + 130 || o.z > pos + (VISTA + 40) * LADO || (o.pego && o.tipo === 'cristal') || (o.tipo === 'bicho' && Math.abs(o.x) > 3.2)) { larga(o); vivos.splice(i, 1); } else coloca(o);
      }

      // horizonte: as serras crescem conforme a Chapada se aproxima
      const perto = lerp(0.34, 1, suave(0.25, 1, ida(f)));
      serras.tileScale.set(perto);
      serras.height = 300 * perto;
      serras.width = viewW + 20;
      const andou = -(curva[base] || 0) * vel * dt * 0.012;
      serras.tilePosition.x += andou;
      serras.position.set(-10, longe.y + 14 - 296 * perto);
      for (const c of nuvens.children) { c.x += andou * 0.5 - 7 * dt; if (c.x < -260) c.x = viewW + 240; if (c.x > viewW + 270) c.x = -240; }

      // disco voador atravessando o céu
      if (disco > 0 && disco < 1) {
        disco = Math.min(1, disco + dt / 6);
        ovni.visible = disco < 1;
        ovni.position.set(viewW * (1.15 - disco * 1.3), 300 + Math.sin(disco * 14) * 40);
        ovni.scale.set(0.16 + Math.sin(disco * Math.PI) * 0.12);
        ovni.rotation = Math.sin(time * 4) * 0.1;
      } else ovni.visible = false;

      // meu carro
      const e = FOCO / CARRO_Z;
      const k = (CARRO_Z / LADO) + (pos / LADO - base), i = Math.floor(k);
      const chaoX = lerp(wx[i], wx[i + 1], k - i);
      meu.position.set(viewW / 2 + (chaoX + px * PISTA - camX) * e, HORIZONTE + CAM_H * e + Math.sin(time * 38) * 1.6 * Math.min(1, vel / VEL) - Math.abs(Math.sin(tremor * 16)) * 26 * tremor);
      const vira = clamp(alvoX - px, -0.4, 0.4) * Math.min(1, vel / 1500);
      meu.rotation = lerp(meu.rotation, vira * 0.16, Math.min(1, dt * 8)) + Math.sin(tremor * 40) * 0.05 * tremor;
      meu.skew.x = -vira * 0.18;
      meu.alpha = susto > 0 && Math.sin(time * 30) < 0 ? 0.55 : 1;
      poeira -= dt;
      if (Math.abs(px) > 1.02 && vel > 800 && poeira <= 0) { poeira = 0.05; solta1(meu.x + rand(-120, 120), meu.y - 8, 0xd99a6a, 2); }
      // o elétrico anda quietinho e solta umas faíscas verdes
      if (modelo.eletrico && estado === 'dirige' && vel > 2500 && poeira <= 0) { poeira = 0.22; solta1(meu.x + pick([-1, 1]) * 125, meu.y - 14, pick([0x7ef0c8, 0xb9ff8a]), 1, 0.6); }
      for (let j = particulas.length - 1; j >= 0; j--) {
        const p = particulas[j];
        p.vida -= dt;
        p.vy += 500 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.alpha = clamp(p.vida * 3, 0, 1);
        if (p.vida <= 0) { p.destroy(); particulas.splice(j, 1); }
      }

      // retrovisor e medidor
      espelho.visible = estado !== 'menu';
      espelho.position.set(viewW / 2, 146);
      espelho.rotation = Math.sin(time * 9) * 0.006;
      for (const c of gente) {
        c.update(dt);
        c.root.scale.set(0.74 * c.size, 0.74 * c.size);
        c.root.y = 66 + (190 + c.tall) * 0.74 * c.size;
        c.root.rotation = -vira * 0.35;
      }
      medidor.visible = iDe.visible = iPara.visible = iEu.visible = estado !== 'menu';
      desenhaMedidor();
    });

    document.getElementById('loading').remove();
    window.__estrada = { get s() { return { estado, pos, vel, px, batidas, cristais, vivos: vivos.length, naTela: naTela.length }; }, vai(p) { pos = p * FIM; proxEvento = pos + 500; while (proxBeira < beira.length && beira[proxBeira].z < pos) proxBeira++; }, vivos, evento, FIM, app };
    mostraCarros();
  },
};
