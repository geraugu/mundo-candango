// Segundo mapa: Alto Paraíso de Goiás e a Chapada dos Veadeiros (chega-se de carro).
// Geografia: a GO-118 vem de Brasília pelo sul e segue para o norte; a GO-239 sai da
// cidade para o oeste, passa pela fazenda das cachoeiras Almécegas (uns 9 km), pelo
// Jardim de Maytrea (20 km) e chega à vila de São Jorge (uns 35 km). O Parque Nacional
// fica ao norte da GO-239 e o Vale da Lua, perto de São Jorge.
// PALPITE: o aeroporto de naves ao lado da cidade, perto da GO-118.
import { rng, label, marcadores, placaViagem, OL, FONT } from './mapa.js';

export const LUGARES_CHAPADA = [
  { id: 'sao-jorge', name: 'São Jorge', icon: '🏘️', color: '#c0582f', at: [280, 520] },
  { id: 'parque-nacional', name: 'Parque Nacional', icon: '🌳', color: '#2f7d4f', at: [520, 372] },
  { id: 'vale-da-lua', name: 'Vale da Lua', icon: '🌙', color: '#5b5785', at: [330, 725] },
  { id: 'cachoeira', name: 'Cachoeira', icon: '💦', color: '#0e8fc9', at: [840, 690] },
  { id: 'naves', name: 'Aeroporto de Naves', icon: '🛸', color: '#6a4fc4', at: [1390, 640] },
];

const DESENHOS = {
  // pedras cinzentas arredondadas com poços de água
  'vale-da-lua': () => `<ellipse cx="0" cy="8" rx="92" ry="24" fill="#c3c0ba" ${OL}/>${[[-54, -4, 26, 15], [-10, -12, 32, 18], [42, -4, 28, 15]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#d9d6cf" ${OL}/><ellipse cx="${x - 4}" cy="${y - 2}" rx="${a * 0.42}" ry="${b * 0.42}" fill="#6cc6d8" stroke="#8d8a84" stroke-width="2"/>`).join('')}`,
  'sao-jorge': () => `<ellipse cx="0" cy="2" rx="62" ry="9" fill="#000" opacity=".12"/>
    ${[[-58, '#ffd166', '#c0582f'], [18, '#8fd3c8', '#a8482a']].map(([x, c, t]) => `<rect x="${x}" y="-26" width="40" height="26" fill="${c}" ${OL}/><path d="M${x - 6} -24 L${x + 20} -44 L${x + 46} -24Z" fill="${t}" ${OL}/><rect x="${x + 15}" y="-16" width="10" height="16" fill="#6b4a2e"/>`).join('')}
    <rect x="-16" y="-40" width="32" height="40" fill="#fff" ${OL}/><path d="M-20 -38 L0 -62 L20 -38Z" fill="#2f7de1" ${OL}/><path d="M0 -62 V-76 M-5 -71 H5" stroke="#3a3350" stroke-width="3" stroke-linecap="round"/><path d="M-6 0 V-14 Q0 -22 6 -14 V0Z" fill="#2f7de1"/>`,
  'parque-nacional': () => `<ellipse cx="0" cy="2" rx="74" ry="10" fill="#000" opacity=".12"/>
    <path d="M-70 2 V-40 Q-62 -62 -36 -58 L-10 -62 L-8 2Z M70 2 V-42 Q60 -64 36 -58 L12 -62 L10 2Z" fill="#b98468" ${OL}/><path d="M-10 -60 H12 V2 H-10Z" fill="#e8f8ff" ${OL}/>
    <path d="M-3 -54 V-4 M6 -56 V-6" stroke="#7cc9ea" stroke-width="3" stroke-dasharray="12 8" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="20" to="0" dur=".7s" repeatCount="indefinite"/></path>
    <path d="M-66 -46 Q-52 -66 -34 -58 M66 -48 Q52 -68 34 -58" stroke="#6f9f45" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="1" cy="2" rx="22" ry="6" fill="#fff" opacity=".9"/>`,
  cachoeira: () => `<ellipse cx="0" cy="0" rx="56" ry="14" fill="#4fb8dc" ${OL}/>
    <path d="M-52 -4 L-46 -58 Q-30 -76 -12 -70 L14 -72 Q36 -76 48 -56 L54 -4 Q0 8 -52 -4Z" fill="#a98f7c" ${OL}/>
    <path d="M-14 -70 Q0 -76 16 -71 L20 0 Q0 8 -18 0Z" fill="#e8f8ff" ${OL}/>
    <path d="M-6 -60 V-8 M4 -64 V-14 M12 -56 V-4" stroke="#7cc9ea" stroke-width="3" stroke-dasharray="14 9" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="23" to="0" dur=".7s" repeatCount="indefinite"/></path>
    <ellipse cx="0" cy="2" rx="28" ry="7" fill="#fff" opacity=".9"/>`,
  naves: () => `<ellipse cx="0" cy="2" rx="60" ry="13" fill="#c9ccd6" ${OL}/><ellipse cx="0" cy="1" rx="40" ry="8" fill="none" stroke="#ffd23f" stroke-width="3" stroke-dasharray="8 6"/>
    <g><animateTransform attributeName="transform" type="translate" values="0 -8;0 -20;0 -8" dur="2.8s" repeatCount="indefinite"/>
    <path d="M-20 -12 L-34 8 H34 L20 -12Z" fill="#b9ff8a" opacity=".55"/>
    <path d="M-24 -28 Q-22 -58 0 -58 Q22 -58 24 -28Z" fill="#bfeaff" ${OL}/><circle cx="0" cy="-36" r="9" fill="#7ed957" ${OL}/>
    <ellipse cx="0" cy="-20" rx="52" ry="15" fill="#9aa3c4" ${OL}/>
    ${[-34, -12, 12, 34].map((x, i) => `<circle cx="${x}" cy="-18" r="4.5" fill="${['#ffd23f', '#ff6b8a', '#7ed957', '#6cc6ee'][i]}"><animate attributeName="opacity" values="1;.25;1" dur="1s" begin="${i * 0.25}s" repeatCount="indefinite"/></circle>`).join('')}</g>`,
};

export function altoParaisoSVG() {
  const r = rng(77);
  const VIA118 = 'M1010 910 C1040 780 1070 700 1090 600 C1110 500 1130 470 1130 420 C1130 300 1200 160 1190 -10';
  const VIA239 = 'M1130 430 C1020 470 900 450 790 480 C660 515 560 470 440 500 C380 515 330 530 280 530';
  let tufts = '';
  for (let i = 0; i < 190; i++) {
    const x = (r() * 1600) | 0, y = (r() * 900) | 0;
    tufts += `<path d="M${x - 6} ${y} Q${x - 4} ${y - 9} ${x} ${y - 12} M${x} ${y} V${y - 13} M${x + 6} ${y} Q${x + 4} ${y - 9} ${x} ${y - 12}" stroke="${i % 3 ? '#a9a548' : '#d8b84e'}" stroke-width="2" fill="none" opacity=".6"/>`;
  }
  const torta = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="14" ry="4" fill="#000" opacity=".12"/><path d="M0 0 Q-6 -10 2 -18 M0 -10 Q10 -14 12 -22" stroke="#6b4a2e" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="-3" cy="-24" rx="15" ry="9" fill="#7fa543" stroke="#4c6b2a" stroke-width="1.5"/><ellipse cx="13" cy="-27" rx="10" ry="7" fill="#8db34c" stroke="#4c6b2a" stroke-width="1.5"/></g>`;
  const buriti = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-34" stroke="#8a7a62" stroke-width="5"/>${[-60, -30, 0, 30, 60].map((a) => `<path d="M0 -34 Q0 -50 0 -56" stroke="#3d8a35" stroke-width="7" stroke-linecap="round" transform="rotate(${a} 0 -34)"/>`).join('')}</g>`;
  // serras: paredões de pedra com topo chato (chapadas)
  const serra = (x, y, w, h, c = '#b98a6a') => `<path d="M${x} ${y} L${x + w * 0.1} ${y - h * 0.8} Q${x + w * 0.14} ${y - h} ${x + w * 0.24} ${y - h} L${x + w * 0.74} ${y - h * 0.94} Q${x + w * 0.86} ${y - h * 0.92} ${x + w * 0.9} ${y - h * 0.6} L${x + w} ${y}Z" fill="${c}" ${OL}/>
    <path d="M${x + w * 0.13} ${y - h * 0.86} Q${x + w * 0.5} ${y - h * 0.78} ${x + w * 0.87} ${y - h * 0.8} L${x + w * 0.74} ${y - h * 0.94} L${x + w * 0.24} ${y - h}Z" fill="#8db360"/>
    ${[0.25, 0.42, 0.58, 0.74].map((k) => `<path d="M${x + w * k} ${y - h * 0.72} l${w * 0.02} ${h * 0.5}" stroke="#7c5640" stroke-width="3" opacity=".5" stroke-linecap="round"/>`).join('')}`;
  let mata = '';
  for (let i = 0; i < 34; i++) mata += torta((80 + r() * 860) | 0, (330 + r() * 90) | 0, 0.8 + r() * 0.5);
  let solto = '';
  for (const [x, y] of [[90, 640], [170, 800], [360, 830], [560, 800], [500, 640], [1000, 640], [1400, 850], [1500, 420], [1330, 330], [1480, 820], [1300, 90], [1060, 250]]) solto += torta(x, y, 1.15);
  // a cidade de Alto Paraíso, no encontro das duas estradas
  const casinhas = [[1150, 372, '#ffd166'], [1206, 396, '#fff'], [1176, 440, '#ff9ab0'], [1236, 446, '#8fd3c8'], [1064, 366, '#bfe3ff'], [1040, 410, '#ffe3a8'], [1196, 490, '#c9b8f0'], [1050, 512, '#fff']]
    .map(([x, y, c]) => `<rect x="${x - 17}" y="${y - 18}" width="34" height="20" fill="${c}" ${OL}/><path d="M${x - 22} ${y - 16} L${x} ${y - 34} L${x + 22} ${y - 16}Z" fill="#c0582f" ${OL}/><rect x="${x - 4}" y="${y - 10}" width="8" height="12" fill="#6b4a2e"/>`).join('');
  const carros = ['#e63946', '#2f8fd6', '#ffd166'].map((c, i) => `<rect x="-9" y="-5" width="18" height="10" rx="4" fill="${c}" stroke="#3a3350" stroke-width="1.5"><animateMotion dur="${17 + i * 5}s" begin="-${i * 6}s" repeatCount="indefinite" rotate="auto" path="${i === 1 ? VIA118 : VIA239}"/></rect>`).join('');
  const nuvens = [0, 1].map((i) => `<g opacity=".85"><animateMotion dur="${80 + i * 25}s" begin="-${i * 40}s" repeatCount="indefinite" path="M-200 ${170 + i * 560} H1800"/>
    <circle cx="-30" cy="0" r="24" fill="#fff"/><circle cx="0" cy="-12" r="30" fill="#fff"/><circle cx="34" cy="0" r="22" fill="#fff"/><rect x="-54" y="0" width="110" height="20" rx="10" fill="#fff"/></g>`).join('');
  const via = (d) => `<path d="${d}" stroke="#f1ead6" stroke-width="30" fill="none"/><path d="${d}" stroke="#8b8f99" stroke-width="21" fill="none"/><path d="${d}" stroke="#ffd23f" stroke-width="2.5" fill="none" stroke-dasharray="14 10"/>`;

  return `<svg class="map-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="chao" cx=".5" cy=".55" r=".8"><stop offset="0" stop-color="#dfe09a"/><stop offset="1" stop-color="#b4c873"/></radialGradient></defs>
    <rect width="1600" height="900" fill="url(#chao)"/>
    ${tufts}
    <!-- Parque Nacional, ao norte da estrada de São Jorge -->
    <path d="M30 110 Q300 70 620 100 Q900 80 1000 160 Q1020 330 930 420 Q600 470 300 430 Q80 440 40 330 Q10 200 30 110Z" fill="#9cc765" opacity=".6"/>
    ${serra(60, 300, 330, 130)}${serra(640, 270, 330, 110, '#c49a78')}${serra(340, 330, 360, 160, '#ab7c5e')}
    ${mata}
    ${label(800, 330, 'Chapada dos Veadeiros', 23, '#3d5b22', 'stroke="#eef0c0" stroke-width="5" paint-order="stroke"')}
    ${serra(1240, 290, 320, 120, '#c49a78')}
    <!-- riacho das cachoeiras -->
    <path d="M840 700 Q800 770 850 820 Q890 860 860 910" stroke="#6cc6ee" stroke-width="16" fill="none" stroke-linecap="round"/>
    ${via(VIA239)}${via(VIA118)}
    <!-- Jardim de Maytrea: vereda com buritis -->
    <ellipse cx="640" cy="560" rx="86" ry="24" fill="#8fca5e" opacity=".8"/>${buriti(590, 565, 1)}${buriti(628, 556, 1.2)}${buriti(668, 566, 1)}${buriti(702, 560, 0.85)}
    ${label(640, 604, 'Jardim de Maytrea', 18, '#4f6a2a')}
    ${solto}
    ${casinhas}
    <rect x="1156" y="506" width="196" height="38" rx="19" fill="#fff" stroke="#e5dccb" stroke-width="3"/>
    ${label(1254, 533, '🏡 Alto Paraíso', 23, '#2b2340')}
    ${label(1262, 40, '⬆ Cavalcante', 18, '#6b5a3a')}
    ${carros}
    ${marcadores(LUGARES_CHAPADA, DESENHOS, { cachoeira: 122, 'vale-da-lua': 86 })}
    ${placaViagem(1175, 822, 'Brasília', '⬇')}
    ${nuvens}
    <g transform="translate(80 830)"><circle r="40" fill="#fff" opacity=".9" stroke="#e5dccb" stroke-width="3"/><path d="M0 -30 L11 0 L0 30 L-11 0Z" fill="#e63946"/><path d="M0 0 L11 0 L0 30 L-11 0Z" fill="#4a5060"/>
      <text y="-44" font-size="22" font-weight="800" text-anchor="middle" fill="#2b2340" ${FONT}>N</text></g>
  </svg>`;
}
