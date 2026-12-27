// Mapa do Plano Piloto (o "avião"): a tela inicial do jogo. Cada lugar tem um
// desenhinho no chão (o prédio de verdade, em miniatura) e um balão com o nome.
// O Lago Paranoá abraça o avião pelo leste, com a Ponte JK no meio do braço sul.
// A Rodoviária fica no cruzamento do Eixo Monumental com o Eixão (t=0.5 do arco).
// O Aeroporto fica na ponta do braço sul do lago, do lado do Lago Sul (o aviãozinho
// do mapa decola de lá). A Torre Digital fica no alto do Colorado, ao norte do Lago Norte
// (de lá sai a asa-delta que voa até a Esplanada).
// No alto do mapa, a BR-020 sai da ponta da Asa Norte pela Ponte do Bragueto: a placa
// verde abre a viagem de carro para Alto Paraíso (o outro mapa, em mapa-alto-paraiso.js).
import { sfx } from './sound.js';
import { altoParaisoSVG, LUGARES_CHAPADA } from './mapa-alto-paraiso.js';

// `at`: ponto no chão onde fica o desenho do lugar
export const PLACES = [
  { id: 'superquadra', name: 'Superquadra', icon: '🏢', color: '#2f7de1', at: [905, 668] },
  { id: 'esplanada', name: 'Esplanada', icon: '🏛️', color: '#14984a', at: [1262, 452] },
  { id: 'catedral', name: 'Catedral', icon: '⛪', color: '#8a5bd6', at: [1060, 538] },
  { id: 'lago', name: 'Lago Paranoá', icon: '⛵', color: '#0e8fc9', at: [1420, 470] },
  { id: 'agua-mineral', name: 'Água Mineral', icon: '🚲', color: '#c0582f', at: [250, 250] },
  { id: 'torre', name: 'Torre de TV', icon: '🗼', color: '#e63946', at: [640, 448] },
  { id: 'arvense', name: 'Escola Arvense', icon: '🏫', color: '#8888c2', at: [880, 250] },
  { id: 'planetario', name: 'Planetário', icon: '🔭', color: '#1f2a4a', at: [470, 352] },
  { id: 'parque', name: 'Parque da Cidade', icon: '🎡', color: '#ff7a59', at: [530, 775] },
  { id: 'aeroporto', name: 'Aeroporto', icon: '✈️', color: '#2f56c4', at: [1250, 840] },
  { id: 'torre-digital', name: 'Torre Digital', icon: '🪂', color: '#2f7d5a', at: [1430, 165] },
];

export function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const quad = (p0, p1, p2, t) => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
};
const quadTan = (p0, p1, p2, t) => [2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])];
export const FONT = "font-family=\"'Baloo 2', sans-serif\"";
export const OL = 'stroke="#3a3350" stroke-width="2.5" stroke-linejoin="round"';

// Desenhos dos lugares (ponto de apoio no chão em 0,0)
const LANDMARK = {
  superquadra: () => `<ellipse cx="0" cy="2" rx="46" ry="8" fill="#000" opacity=".12"/>
    ${[-34, -18, -2, 14, 30].map((x) => `<rect x="${x}" y="-14" width="4" height="14" fill="#cfc4ad"/>`).join('')}
    <rect x="-40" y="-52" width="80" height="40" rx="3" fill="#fbf8ef" ${OL}/>
    ${[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((c) => `<rect x="${-35 + c * 12}" y="${-47 + r * 12}" width="9" height="7" fill="${['#8fc7e6', '#ffd166', '#8fc7e6', '#ff8fb1'][(r + c) % 4]}"/>`).join('')).join('')}`,
  esplanada: () => `<ellipse cx="0" cy="2" rx="52" ry="9" fill="#000" opacity=".12"/>
    <rect x="-46" y="-12" width="92" height="12" rx="2" fill="#fbf8ef" ${OL}/>
    <path d="M-36 -12 Q-22 -34 -8 -12Z" fill="#fbf8ef" ${OL}/>
    <path d="M10 -12 Q24 4 38 -12" fill="none"/><path d="M8 -26 Q24 -6 40 -26 L40 -24 Q24 -14 8 -24Z" fill="#fbf8ef" ${OL}/>
    <rect x="-8" y="-66" width="7" height="54" fill="#fbf8ef" ${OL}/><rect x="2" y="-66" width="7" height="54" fill="#fbf8ef" ${OL}/>
    <rect x="-9" y="-46" width="19" height="4" fill="#fbf8ef" stroke="#3a3350" stroke-width="1.5"/>`,
  catedral: () => `<ellipse cx="0" cy="2" rx="38" ry="8" fill="#000" opacity=".12"/>
    <path d="M-30 0 Q-10 -40 -6 -60 M30 0 Q10 -40 6 -60 M-18 0 Q-6 -40 -3 -64 M18 0 Q6 -40 3 -64 M-6 0 L0 -66 M6 0 L0 -66" stroke="#fbf8ef" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M-30 0 Q-10 -40 -6 -60 M30 0 Q10 -40 6 -60 M-18 0 Q-6 -40 -3 -64 M18 0 Q6 -40 3 -64" stroke="#3a3350" stroke-width="1.5" fill="none" opacity=".5"/>
    <path d="M-26 -6 Q0 -18 26 -6" stroke="#8fc7e6" stroke-width="6" fill="none" opacity=".8"/>
    <path d="M0 -66 V-80 M-6 -74 H6" stroke="#3a3350" stroke-width="3" stroke-linecap="round"/>`,
  lago: () => `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="2.6s" repeatCount="indefinite"/>
    <path d="M-30 -6 L30 -6 L20 6 L-20 6Z" fill="#e63946" ${OL}/>
    <path d="M-2 -8 L-2 -62 L30 -14Z" fill="#fff" ${OL}/><path d="M-6 -12 L-6 -50 L-28 -14Z" fill="#ffd166" ${OL}/></g>
    <path d="M-44 10 Q-34 4 -24 10 Q-14 16 -4 10 Q6 4 16 10 Q26 16 36 10" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>`,
  'agua-mineral': () => `<ellipse cx="0" cy="-4" rx="42" ry="14" fill="#7fd6f2" ${OL}/>
    <path d="M-28 -6 Q-18 -12 -8 -6 Q2 0 12 -6 Q22 -12 32 -6" stroke="#fff" stroke-width="3" fill="none"/>
    ${[[-50, -10], [48, -16], [-36, -34], [30, -40]].map(([x, y], i) => `<path d="M${x} ${y + 18} V${y}" stroke="#6b4a2e" stroke-width="4"/><circle cx="${x}" cy="${y - 6}" r="${12 - i}" fill="${['#3f8a3c', '#4f9a45', '#5fa84f', '#3f8a3c'][i]}" ${OL}/>`).join('')}`,
  torre: () => `<ellipse cx="0" cy="2" rx="30" ry="7" fill="#000" opacity=".12"/>
    <path d="M-22 0 L-6 -40 L-4 -104 M22 0 L6 -40 L4 -104 M-22 0 L6 -40 M22 0 L-6 -40 M-6 -40 L4 -70 M6 -40 L-4 -70" stroke="#4a5060" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <rect x="-12" y="-82" width="24" height="10" rx="3" fill="#e63946" ${OL}/>
    <path d="M0 -104 V-124" stroke="#4a5060" stroke-width="3"/><circle cx="0" cy="-126" r="3.5" fill="#e63946"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></circle>`,
  arvense: () => `<ellipse cx="0" cy="2" rx="46" ry="8" fill="#000" opacity=".12"/>
    <rect x="-40" y="-34" width="80" height="34" rx="3" fill="#c9694a" ${OL}/>
    <path d="M-46 -32 L0 -56 L46 -32Z" fill="#8888c2" ${OL}/>
    <rect x="-8" y="-20" width="16" height="20" fill="#fcbd1e" ${OL}/>
    <rect x="-32" y="-26" width="14" height="12" fill="#bfe8ff" stroke="#3a3350" stroke-width="1.5"/><rect x="18" y="-26" width="14" height="12" fill="#bfe8ff" stroke="#3a3350" stroke-width="1.5"/>
    <circle cx="0" cy="-40" r="6" fill="none" stroke="#fff" stroke-width="2.5"/>`,
  planetario: () => `<ellipse cx="0" cy="2" rx="40" ry="8" fill="#000" opacity=".12"/>
    <rect x="-36" y="-12" width="72" height="12" fill="#fbf8ef" ${OL}/>
    <path d="M-30 -12 Q-30 -50 0 -50 Q30 -50 30 -12Z" fill="#e8ecf3" ${OL}/>
    <path d="M-18 -40 Q0 -46 18 -40" stroke="#fff" stroke-width="3" fill="none"/>
    <path d="M14 -58 l3 6 6 1 -5 4 2 6 -6 -3 -6 3 2 -6 -5 -4 6 -1Z" fill="#ffd166" stroke="#a87a14" stroke-width="1.2"/>`,
  parque: () => `<ellipse cx="0" cy="2" rx="40" ry="8" fill="#000" opacity=".12"/>
    <path d="M-20 0 L0 -40 L20 0" stroke="#4a5060" stroke-width="4" fill="none"/>
    <g transform="translate(0 -40)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite"/>
      <circle r="32" fill="none" stroke="#ff7a59" stroke-width="4"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4; const x = (Math.cos(a) * 32).toFixed(1), y = (Math.sin(a) * 32).toFixed(1); return `<path d="M0 0 L${x} ${y}" stroke="#4a5060" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="${['#ffd166', '#2f8fd6', '#3fae6a', '#e63946'][i % 4]}" stroke="#3a3350" stroke-width="1.5"/>`; }).join('')}
    </g><circle r="4" fill="#4a5060"/></g>`,
  'torre-digital': () => `<ellipse cx="0" cy="2" rx="30" ry="7" fill="#000" opacity=".12"/>
    <path d="M-5 0 L-3 -96 L3 -96 L5 0Z" fill="#fbf8ef" ${OL}/>
    <path d="M-2 -40 Q-14 -52 -22 -62 M2 -56 Q14 -66 22 -72" stroke="#fbf8ef" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M-2 -40 Q-14 -52 -22 -62 M2 -56 Q14 -66 22 -72" stroke="#3a3350" stroke-width="1.5" fill="none" opacity=".5"/>
    <path d="M-36 -62 Q-36 -82 -22 -84 Q-8 -82 -8 -62Z" fill="#8fd3ff" ${OL}/><path d="M-38 -62 H-6" stroke="#3a3350" stroke-width="3"/>
    <path d="M10 -72 Q10 -88 22 -90 Q34 -88 34 -72Z" fill="#8fd3ff" ${OL}/><path d="M8 -72 H36" stroke="#3a3350" stroke-width="3"/>
    <path d="M0 -96 V-114" stroke="#4a5060" stroke-width="3"/><circle cx="0" cy="-116" r="3.5" fill="#e63946"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></circle>`,
  aeroporto: () => `<ellipse cx="0" cy="2" rx="50" ry="8" fill="#000" opacity=".12"/>
    <rect x="-46" y="-22" width="62" height="22" fill="#6fb2dc" ${OL}/><path d="M-52 -22 Q-15 -30 22 -22" stroke="#fbf8ef" stroke-width="6" fill="none"/>
    <rect x="28" y="-54" width="8" height="54" fill="#fbf8ef" ${OL}/><path d="M22 -54 L26 -64 H38 L42 -54Z" fill="#5fb7a6" ${OL}/>
    <circle cx="32" cy="-68" r="3" fill="#e63946"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></circle>`,
};

// Balões dos lugares (valem para os dois mapas). `alturas`: a que altura do chão fica o balão.
export function marcadores(lugares, desenhos, alturas = {}) {
  return lugares.map((p) => {
    const [x, y] = p.at;
    const w = p.name.length * 13 + 34;
    const color = p.locked ? '#9aa1ad' : p.color;
    const py = y - (alturas[p.id] || 108);
    return `<g class="marker ${p.locked ? 'locked' : ''}" data-place="${p.id}" role="button" tabindex="0" aria-label="${p.name}${p.locked ? ' (em breve)' : ''}" style="transform-origin:${x}px ${y}px">
      <rect x="${x - 70}" y="${py - 50}" width="140" height="${y - py + 110}" fill="transparent"/>
      <g transform="translate(${x} ${y})">${desenhos[p.id]?.() || ''}</g>
      <g class="pin"><path d="M${x - 12} ${py + 30} L${x} ${py + 50} L${x + 12} ${py + 30}Z" fill="${color}"/>
        <circle cx="${x}" cy="${py}" r="38" fill="#fff" stroke="${color}" stroke-width="7"/>
        <text x="${x}" y="${py + 14}" font-size="38" text-anchor="middle">${p.icon}</text></g>
      <rect x="${x - w / 2}" y="${y + 14}" width="${w}" height="36" rx="18" fill="${color}" stroke="#fff" stroke-width="3"/>
      <text x="${x}" y="${y + 40}" font-size="22" font-weight="800" fill="#fff" text-anchor="middle" ${FONT}>${p.name}</text>
    </g>`;
  }).join('');
}
export const label = (x, y, t, size = 22, fill = '#4f7a34', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="middle" ${FONT} ${extra}>${t}</text>`;

// Placa verde de estrada: tocar nela abre a escolha da viagem (dirigir ou chegar direto).
export function placaViagem(x, y, destino, seta) {
  return `<g class="marker" data-viagem role="button" tabindex="0" aria-label="Viajar de carro para ${destino}" style="transform-origin:${x}px ${y}px">
    <rect x="${x - 135}" y="${y - 48}" width="270" height="112" fill="transparent"/>
    <g class="pin"><path d="M${x - 70} ${y + 28} V${y + 56} M${x + 70} ${y + 28} V${y + 56}" stroke="#8b8f99" stroke-width="7"/>
      <rect x="${x - 122}" y="${y - 34}" width="244" height="68" rx="13" fill="#14803f" stroke="#fff" stroke-width="5"/>
      <text x="${x - 92}" y="${y + 13}" font-size="36" text-anchor="middle">🚗</text>
      <text x="${x + 10}" y="${y - 3}" font-size="25" font-weight="800" fill="#fff" text-anchor="middle" ${FONT}>${destino}</text>
      <text x="${x + 10}" y="${y + 23}" font-size="18" font-weight="800" fill="#ffe28a" text-anchor="middle" ${FONT}>230 km</text>
      <text x="${x + 100}" y="${y + 12}" font-size="32" font-weight="800" fill="#fff" text-anchor="middle" ${FONT}>${seta}</text></g></g>`;
}

function mapSVG() {
  const r = rng(42);
  // capim e arvorezinhas espalhadas pelo cerrado
  let tufts = '';
  for (let i = 0; i < 170; i++) {
    const x = (r() * 1600) | 0, y = (r() * 900) | 0;
    tufts += `<path d="M${x - 6} ${y} Q${x - 4} ${y - 9} ${x} ${y - 12} M${x} ${y} V${y - 13} M${x + 6} ${y} Q${x + 4} ${y - 9} ${x} ${y - 12}" stroke="#7fb04f" stroke-width="2" fill="none" opacity=".55"/>`;
  }
  const tree = (x, y, s = 1, c = '#5f9a45') => `<ellipse cx="${x}" cy="${y + 2}" rx="${12 * s}" ry="${4 * s}" fill="#000" opacity=".12"/><path d="M${x} ${y} V${y - 12 * s}" stroke="#6b4a2e" stroke-width="${3 * s}"/><circle cx="${x}" cy="${y - 18 * s}" r="${11 * s}" fill="${c}" stroke="#3f6e2c" stroke-width="1.5"/>`;
  let mata = '';   // Parque Nacional (mata do cerrado)
  for (let i = 0; i < 46; i++) mata += tree((60 + r() * 360) | 0, (90 + r() * 260) | 0, 0.8 + r() * 0.6, ['#4f8a3c', '#5f9a45', '#6aa84f'][i % 3]);
  let ipes = '';   // ipês amarelos e rosas pelo Plano
  for (const [x, y, c] of [[700, 330, '#f7c815'], [760, 590, '#f06cb4'], [1120, 380, '#f7c815'], [980, 760, '#f06cb4'], [340, 560, '#f7c815'], [620, 820, '#f7c815'], [1180, 620, '#f06cb4'], [300, 620, '#f06cb4']]) ipes += tree(x, y, 1.1, c);

  // Eixo Rodoviário (as asas) e as superquadras ao longo dele
  const P0 = [1010, 110];
  const P1 = [650, 450];
  const P2 = [1010, 790];
  let quadras = '';
  for (let i = 0; i <= 24; i++) {
    const t = 0.04 + (i * 0.92) / 24;
    if (Math.abs(t - 0.5) < 0.07) continue;
    const [x, y] = quad(P0, P1, P2, t);
    const [tx, ty] = quadTan(P0, P1, P2, t);
    const len = Math.hypot(tx, ty);
    const nx = -ty / len;
    const ny = tx / len;
    const ang = (Math.atan2(ty, tx) * 180) / Math.PI;
    for (const side of [-1, 1]) {
      for (const d of [52, 94]) {
        quadras += `<g transform="translate(${(x + nx * d * side).toFixed(1)} ${(y + ny * d * side).toFixed(1)}) rotate(${ang.toFixed(1)})"><rect x="-16" y="-16" width="32" height="32" rx="7" fill="#86c25a"/><rect x="-11" y="-5" width="22" height="7" rx="2" fill="#fbf6e8" stroke="#cfc4ad" stroke-width="1"/><rect x="-11" y="5" width="22" height="2" fill="#000" opacity=".1"/></g>`;
      }
    }
  }
  const RODO = quad(P0, P1, P2, 0.5); // cruzamento dos eixos
  const ARC = `M${P0.join(' ')} Q${P1.join(' ')} ${P2.join(' ')}`;
  // ministérios dos dois lados da Esplanada
  let ministries = '';
  for (let i = 0; i < 8; i++) {
    const x = 1090 + i * 18;
    ministries += `<rect x="${x}" y="402" width="11" height="20" rx="1" fill="#fbf8ef" stroke="#cfc4ad"/><rect x="${x}" y="478" width="11" height="20" rx="1" fill="#fbf8ef" stroke="#cfc4ad"/>`;
  }
  // carrinhos andando pelo Eixão e pelo Eixo Monumental
  const cars = ['#e63946', '#2f8fd6', '#ffd166', '#3fae6a', '#ffffff'].map((c, i) =>
    `<rect x="-7" y="-4" width="14" height="8" rx="3" fill="${c}" stroke="#3a3350" stroke-width="1.2"><animateMotion dur="${16 + i * 3}s" begin="-${i * 4}s" repeatCount="indefinite" rotate="auto" path="${i % 2 ? ARC : `M${P2.join(' ')} Q${P1.join(' ')} ${P0.join(' ')}`}"/></rect>`).join('')
    + ['#ff7a59', '#8888c2'].map((c, i) => `<rect x="-7" y="-4" width="14" height="8" rx="3" fill="${c}" stroke="#3a3350" stroke-width="1.2"><animateMotion dur="${18 + i * 4}s" begin="-${i * 7}s" repeatCount="indefinite" rotate="auto" path="${i ? 'M1240 444 H240' : 'M240 456 H1240'}"/></rect>`).join('');

  // Lago Paranoá: abraça o Plano pelo leste, com um braço ao norte e outro ao sul
  const LAKE = 'M905 0 L1050 0 C1080 70 1170 120 1290 150 C1420 185 1500 270 1515 380 C1530 500 1490 610 1410 680 C1330 750 1230 790 1170 840 C1145 862 1135 885 1132 900 L985 900 C995 860 1040 810 1120 770 C1220 720 1320 650 1345 545 C1365 455 1345 335 1270 285 C1180 225 1060 200 985 130 C945 92 918 45 905 0Z';
  const boats = [0, 1, 2].map((i) => `<g><animateMotion dur="${30 + i * 8}s" begin="-${i * 9}s" repeatCount="indefinite" path="M1330 ${260 + i * 140} C1460 ${300 + i * 140} 1470 ${380 + i * 120} 1380 ${430 + i * 120} C1320 ${400 + i * 120} 1300 ${320 + i * 140} 1330 ${260 + i * 140}Z"/>
    <path d="M-9 0 H9 L6 4 H-6Z" fill="#fff" stroke="#3a3350" stroke-width="1.2"/><path d="M0 -1 V-16 L9 -2Z" fill="${['#ffd166', '#ff8fb1', '#fff'][i]}" stroke="#3a3350" stroke-width="1.2"/></g>`).join('');
  // Ponte JK: três arcos no braço sul do lago
  const jk = `<g transform="translate(1362 648) rotate(35) scale(.75)">
    <rect x="-110" y="-5" width="220" height="10" rx="4" fill="#f6f6f2" stroke="#9aa6b2" stroke-width="2"/>
    ${[-70, 0, 70].map((x) => `<path d="M${x - 40} 0 Q${x} -46 ${x + 40} 0" stroke="#fff" stroke-width="5" fill="none"/><path d="M${x - 40} 0 Q${x} -46 ${x + 40} 0" stroke="#9aa6b2" stroke-width="1.5" fill="none"/>`).join('')}
  </g>`;
  const clouds = [0, 1, 2].map((i) => `<g opacity=".9"><animateMotion dur="${70 + i * 25}s" begin="-${i * 30}s" repeatCount="indefinite" path="M-200 ${120 + i * 260} H1800"/>
    <ellipse cx="10" cy="60" rx="70" ry="16" fill="#000" opacity=".06"/>
    <circle cx="-30" cy="0" r="26" fill="#fff"/><circle cx="0" cy="-12" r="32" fill="#fff"/><circle cx="34" cy="0" r="24" fill="#fff"/><rect x="-56" y="0" width="114" height="22" rx="11" fill="#fff"/></g>`).join('');

  const markers = marcadores(PLACES, LANDMARK, { torre: 160, 'torre-digital': 122 });

  return `<svg class="map-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="chao" cx=".4" cy=".5" r=".8"><stop offset="0" stop-color="#c6e295"/><stop offset="1" stop-color="#a5cc78"/></radialGradient>
      <linearGradient id="agua" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6cc6ee"/><stop offset="1" stop-color="#3fa4dc"/></linearGradient>
    </defs>
    <rect width="1600" height="900" fill="url(#chao)"/>
    ${tufts}
    <path d="M40 80 Q200 40 420 90 Q470 220 430 360 Q260 400 60 350 Q20 220 40 80Z" fill="#8cbf62" opacity=".6"/>
    ${mata}
    ${label(240, 70, '🌳 Parque Nacional', 22, '#3d6b2c')}
    <!-- Parque da Cidade: gramado com caminhos -->
    <path d="M390 690 Q530 640 670 690 Q700 790 630 860 Q490 890 400 830 Q350 760 390 690Z" fill="#94cf6a" stroke="#7fb04f" stroke-width="3"/>
    <path d="M410 790 Q530 730 650 810 M470 700 Q510 790 570 860" stroke="#f1ead6" stroke-width="6" fill="none" stroke-linecap="round"/>
    <!-- vias W3 e L2, paralelas ao Eixão -->
    <path d="M${P0[0] - 130} ${P0[1] + 40} Q${P1[0] - 130} ${P1[1]} ${P2[0] - 130} ${P2[1] - 40}" stroke="#f1ead6" stroke-width="8" fill="none" opacity=".8"/>
    <path d="M${P0[0] + 110} ${P0[1] - 20} Q${P1[0] + 120} ${P1[1]} ${P2[0] + 110} ${P2[1] + 20}" stroke="#f1ead6" stroke-width="8" fill="none" opacity=".8"/>
    <!-- lago -->
    <path d="${LAKE}" fill="url(#agua)"/>
    <path d="${LAKE}" fill="none" stroke="#f1e3b5" stroke-width="9"/>
    <path d="M1380 330 Q1420 320 1450 336 M1360 600 Q1400 590 1430 604 M1200 230 Q1240 222 1270 236" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>
    <!-- BR-020: sai da ponta da Asa Norte, passa na Ponte do Bragueto e vai para o norte -->
    <path d="M1010 112 Q1046 96 1066 62 Q1078 38 1072 -10" stroke="#f1ead6" stroke-width="24" fill="none"/>
    <path d="M1010 112 Q1046 96 1066 62 Q1078 38 1072 -10" stroke="#8b8f99" stroke-width="17" fill="none"/>
    <path d="M1010 112 Q1046 96 1066 62 Q1078 38 1072 -10" stroke="#ffd23f" stroke-width="2.5" fill="none" stroke-dasharray="10 8"/>
    ${boats}
    ${jk}
    ${label(1262, 124, '🏡 Lago Norte', 22, '#4f7a34')}
    ${label(1420, 820, '🏡 Lago Sul', 22, '#4f7a34')}
    ${label(1450, 715, 'Ponte JK', 18, '#4f7a34')}
    ${quadras}
    <path d="${ARC}" stroke="#e9e1c9" stroke-width="40" fill="none" stroke-linecap="round"/>
    <path d="${ARC}" stroke="#f6f0dd" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="${ARC}" stroke="#d9cfb4" stroke-width="3" fill="none" stroke-dasharray="16 14"/>
    <!-- Eixo Monumental com o gramado no meio -->
    <rect x="220" y="426" width="1080" height="48" rx="24" fill="#f6f0dd" stroke="#e9e1c9" stroke-width="4"/>
    <rect x="250" y="441" width="1010" height="18" rx="9" fill="#8fca5e"/>
    ${ministries}
    <circle cx="${RODO[0]}" cy="${RODO[1]}" r="26" fill="#f6f0dd" stroke="#e9e1c9" stroke-width="4"/>
    ${cars}
    ${ipes}
    ${label(1060, 135, 'Asa Norte', 26)}
    ${label(1060, 790, 'Asa Sul', 26)}
    ${label(320, 505, 'Eixo Monumental', 20)}
    ${label(RODO[0], 418, 'Rodoviária', 16, '#6b5a3a')}
    ${markers}
    ${placaViagem(1212, 48, 'Alto Paraíso', '⬆')}
    ${clouds}
    <g><animateMotion dur="24s" repeatCount="indefinite" rotate="auto" path="M1250 815 C1150 700 900 300 500 180 C250 110 0 120 -200 160"/><g transform="rotate(45)"><text font-size="52" text-anchor="middle">✈️</text></g></g>
    <g transform="translate(80 830)"><circle r="40" fill="#fff" opacity=".9" stroke="#e5dccb" stroke-width="3"/><path d="M0 -30 L11 0 L0 30 L-11 0Z" fill="#e63946"/><path d="M0 0 L11 0 L0 30 L-11 0Z" fill="#4a5060"/>
      <text y="-44" font-size="22" font-weight="800" text-anchor="middle" fill="#2b2340" ${FONT}>N</text></g>
  </svg>`;
}

// Os dois mapas do jogo. `volta`: a viagem de carro no sentido Alto Paraíso → Brasília.
const MAPAS = {
  brasilia: { svg: mapSVG, lugares: PLACES, destino: 'alto-paraiso', nome: 'Alto Paraíso', direto: '?mapa=alto-paraiso', volta: '' },
  'alto-paraiso': { svg: altoParaisoSVG, lugares: LUGARES_CHAPADA, destino: 'brasilia', nome: 'Brasília', direto: './', volta: '&volta=1' },
};

export function showMap(root, sceneUrl, qual = 'brasilia') {
  const mapa = MAPAS[qual] || MAPAS.brasilia;
  root.innerHTML = mapa.svg();
  const toast = document.getElementById('toast');
  let toastT;
  const open = (el) => {
    const place = mapa.lugares.find((p) => p.id === el.dataset.place);
    if (place.locked) {
      sfx.drop();
      el.classList.remove('shake');
      void el.getBoundingClientRect();
      el.classList.add('shake');
      toast.textContent = `${place.icon} ${place.name}: em breve! 🚧`;
      toast.hidden = false;
      clearTimeout(toastT);
      toastT = setTimeout(() => { toast.hidden = true; }, 1800);
      return;
    }
    sfx.magic();
    el.classList.add('go');
    setTimeout(() => { location.href = sceneUrl(place.id); }, 250);
  };
  // Placa da estrada: a criança escolhe se quer dirigir (minijogo) ou chegar direto.
  const viagem = document.createElement('div');
  viagem.id = 'mg-menu';
  viagem.hidden = true;
  viagem.innerHTML = `<div class="card viagem">
    <h2>🚗 Viagem para ${mapa.nome}</h2>
    <p>São 230 km de estrada. Como a turma vai?</p>
    <div class="row">
      <a class="btn big" href="${sceneUrl('estrada')}${mapa.volta}">🎮 Dirigir até lá</a>
      <a class="btn big direto" href="${mapa.direto}">⏩ Chegar direto</a>
    </div>
    <button class="btn" data-ficar>🗺️ Ficar aqui</button>
  </div>`;
  document.body.appendChild(viagem);
  viagem.addEventListener('click', (e) => {
    if (e.target === viagem || e.target.closest('[data-ficar]')) { viagem.hidden = true; sfx.click(); } else if (e.target.closest('a')) sfx.magic();
  });
  const toque = (el) => {
    if (el.dataset.place) { open(el); return; }
    sfx.buzina();
    viagem.hidden = false;
  };
  const ALVO = '[data-place], [data-viagem]';
  root.addEventListener('click', (e) => { const el = e.target.closest(ALVO); if (el) toque(el); });
  root.addEventListener('keydown', (e) => { const el = e.target.closest(ALVO); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toque(el); } });
}
