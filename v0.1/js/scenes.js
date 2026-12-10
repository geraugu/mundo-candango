// Cenários de Brasília. Cada um tem um fundo SVG (1600 x 900), itens iniciais
// e a faixa vertical (em %) onde novos personagens aparecem.
import { skyBack, celestial, cloud, tree, bush, lamp, lampGlow, glowDot, ipe, bunting, rng, cubic } from './art.js';

export const ITEMS = {
  pastel: { e: '🥟', n: 'Pastel', s: 3.4 },
  caldo: { e: '🧃', n: 'Caldo de cana', s: 3.4 },
  milho: { e: '🌽', n: 'Milho', s: 3.6 },
  pipoca: { e: '🍿', n: 'Pipoca', s: 3.6 },
  sorvete: { e: '🍦', n: 'Sorvete', s: 3.6 },
  pirulito: { e: '🍭', n: 'Pirulito', s: 3.6 },
  bolo: { e: '🎂', n: 'Bolo', s: 4.2 },
  cafe: { e: '☕', n: 'Cafezinho', s: 3 },
  balao: { e: '🎈', n: 'Balão', s: 4.4 },
  bola: { e: '⚽', n: 'Bola', s: 3.4 },
  pipa: { e: '🪁', n: 'Pipa', s: 4.6 },
  skate: { e: '🛹', n: 'Skate', s: 4.6 },
  bike: { e: '🚲', n: 'Bicicleta', s: 6.5 },
  violao: { e: '🎸', n: 'Violão', s: 4.8 },
  livro: { e: '📚', n: 'Livros', s: 3.6 },
  camera: { e: '📷', n: 'Câmera', s: 3.4 },
  guarda: { e: '☂️', n: 'Guarda-chuva', s: 4.6 },
  flor: { e: '🌻', n: 'Girassol', s: 4 },
  presente: { e: '🎁', n: 'Presente', s: 3.8 },
  cesta: { e: '🧺', n: 'Artesanato', s: 4 },
  cachorro: { e: '🐕', n: 'Cachorro', s: 5.2 },
  gato: { e: '🐈', n: 'Gato', s: 4.6 },
  arara: { e: '🦜', n: 'Arara', s: 4.2 },
  pato: { e: '🦆', n: 'Pato', s: 4.2 },
  canoa: { e: '🛶', n: 'Canoa', s: 8 },
};

export const IPE_COLORS = ['#f7c815', '#e05fa8', '#fbfbf7', '#a678e0'];

// ---------------------------------------------------------------- Superquadra
function quadraSVG() {
  const r = rng(11);
  let wins = '';
  let lit = '';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 13; col++) {
      const x = 200 + col * 68;
      const y = 196 + row * 70;
      wins += `<rect x="${x}" y="${y}" width="54" height="50" rx="4" fill="#8cc8e8"/><rect x="${x}" y="${y + 23}" width="54" height="4" fill="#e7e1d2"/>`;
      if (r() < 0.5) lit += `<rect x="${x}" y="${y}" width="54" height="50" rx="4" fill="#ffd966"/>`;
    }
  }
  let cols = '';
  for (let i = 0; i < 10; i++) {
    const x = 196 + i * 98;
    cols += `<rect x="${x}" y="478" width="26" height="162" fill="#f1ece0"/><rect x="${x + 18}" y="478" width="8" height="162" fill="#d6cdb9"/>`;
  }
  return skyBack() + `<g class="land">
    ${cloud(320, 110, 1, 80)}${cloud(900, 70, 0.8, 95)}${cloud(1240, 190, 0.6, 70)}
    ${tree(70, 640, 1.1, '#3d8f3a')}${tree(1560, 640, 1, '#3d8f3a')}
    <rect y="620" width="1600" height="280" fill="#86c95a"/>
    <rect x="170" y="478" width="940" height="162" fill="#3e4d3c" opacity=".28"/>
    ${cols}
    <rect x="540" y="540" width="190" height="100" fill="#a6d5ea" opacity=".85"/><rect x="626" y="556" width="20" height="84" fill="#f1ece0"/>
    <rect x="170" y="166" width="940" height="318" rx="6" fill="#f4f0e6"/>
    <rect x="170" y="166" width="940" height="16" fill="#d9cfba"/>
    <rect x="170" y="470" width="940" height="14" fill="#d9cfba"/>
    ${wins}
    <g data-tap="boing"><rect x="96" y="560" width="8" height="120" fill="#4a5060"/><rect x="38" y="516" width="124" height="52" rx="10" fill="#1f56c4"/>
      <text x="100" y="551" font-size="26" font-weight="800" text-anchor="middle" fill="#fff" font-family="'Baloo 2', sans-serif">SQS 308</text></g>
    <rect y="776" width="1600" height="44" fill="#ece0c4"/><rect y="776" width="1600" height="5" fill="#d6c7a6"/>
    <ellipse cx="1400" cy="712" rx="200" ry="44" fill="#f2dca5"/>
    <g data-tap="boing">
      <rect x="1240" y="562" width="8" height="150" fill="#2f7de1"/><rect x="1280" y="562" width="8" height="150" fill="#2f7de1"/>
      <path d="M1244 600 h40 M1244 636 h40 M1244 672 h40" stroke="#2f7de1" stroke-width="6"/>
      <rect x="1234" y="552" width="62" height="14" rx="5" fill="#ff7a59"/>
      <path d="M1292 562 Q1336 600 1354 690 L1400 702" stroke="#ffd23f" stroke-width="20" fill="none" stroke-linecap="round"/>
    </g>
    <g data-tap="swing" class="swing-set">
      <path d="M1430 720 L1462 560 L1494 720 M1514 720 L1546 560 L1578 720" stroke="#14984a" stroke-width="10" fill="none" stroke-linecap="round"/>
      <rect x="1456" y="552" width="96" height="12" rx="6" fill="#14984a"/>
      <g class="swing"><path d="M1488 562 V660 M1520 562 V660" stroke="#6b4a2e" stroke-width="3"/><rect x="1480" y="656" width="48" height="10" rx="4" fill="#e63946"/></g>
    </g>
    ${ipe(1160, 652, 0.95, 5)}
    <g transform="translate(880 770)"><rect x="-70" y="-34" width="140" height="12" rx="4" fill="#a0683a"/><rect x="-70" y="-62" width="140" height="10" rx="4" fill="#a0683a"/>
      <rect x="-60" y="-24" width="8" height="24" fill="#4a5060"/><rect x="52" y="-24" width="8" height="24" fill="#4a5060"/></g>
    ${bush(380, 776, 0.9)}${bush(1010, 776, 0.8)}
    ${lamp(150, 780)}${lamp(1040, 780)}
  </g>` + celestial(3) + `<g class="glow">${lit}${lampGlow(150, 780)}${lampGlow(1040, 780)}</g>`;
}

// ------------------------------------------------------- Congresso Nacional
function congressoSVG() {
  const r = rng(21);
  let tw = '';
  let lit = '';
  for (let y = 134; y < 530; y += 18) {
    tw += `<rect x="738" y="${y}" width="44" height="8" fill="#9cc7dc"/><rect x="818" y="${y}" width="44" height="8" fill="#8fbcd2"/>`;
    if (r() < 0.6) lit += `<rect x="738" y="${y}" width="44" height="8" fill="#ffd966"/>`;
    if (r() < 0.6) lit += `<rect x="818" y="${y}" width="44" height="8" fill="#ffd966"/>`;
  }
  let stripes = '';
  for (let i = 0; i < 5; i++) stripes += `<rect y="${690 + i * 44}" width="1600" height="22" fill="#74bb4f"/>`;
  let ministries = '';
  for (let i = 0; i < 4; i++) ministries += `<rect x="${-10 + i * 60}" y="${440 + i * 12}" width="44" height="${170 - i * 12}" fill="#cfd8cf"/><rect x="${-10 + i * 60}" y="${440 + i * 12}" width="44" height="8" fill="#b8c2b8"/>`;
  return skyBack() + `<g class="land">
    ${cloud(300, 120, 0.9, 90)}${cloud(1100, 80, 0.7, 75)}
    ${ministries}
    <rect y="600" width="1600" height="300" fill="#7cc456"/>${stripes}
    <rect x="250" y="612" width="1100" height="58" fill="url(#gWater)"/>
    <path d="M110 690 L330 548 L372 548 L162 690Z" fill="#e8e6de"/>
    <rect x="300" y="540" width="1000" height="74" fill="#f4f3ee"/><rect x="300" y="540" width="1000" height="10" fill="#dcdad0"/>
    <rect x="320" y="574" width="960" height="22" fill="#5c7480"/>
    <g data-tap="boing"><path d="M440 541 Q540 428 640 541Z" fill="#fbfbf7"/><path d="M440 541 Q540 428 640 541" stroke="#d8d6cc" stroke-width="4" fill="none"/></g>
    <g data-tap="boing"><path d="M918 452 Q958 546 1040 546 Q1122 546 1162 452Z" fill="#fbfbf7"/><ellipse cx="1040" cy="452" rx="122" ry="13" fill="#e3e1d8"/></g>
    <rect x="730" y="118" width="60" height="424" fill="#eef1f2"/><rect x="810" y="118" width="60" height="424" fill="#e2e6e8"/>
    ${tw}
    <rect x="790" y="226" width="20" height="44" fill="#d0d6d8"/>
    <g transform="translate(-1300 0)"><rect x="1436" y="120" width="8" height="500" fill="#b8bcc4"/>
    <g class="flag" data-tap="boing"><rect x="1444" y="122" width="150" height="100" fill="#14984a"/><path d="M1454 172 L1519 130 L1584 172 L1519 214Z" fill="#ffd400"/>
      <circle cx="1519" cy="172" r="24" fill="#1f3f9e"/><path d="M1497 168 Q1519 160 1541 176" stroke="#fff" stroke-width="3" fill="none"/></g></g>
    ${bush(200, 700, 1)}${bush(1400, 700, 1.1)}
    ${lamp(240, 760)}${lamp(1300, 760)}
  </g>` + celestial(9) + `<g class="glow">${lit}${lampGlow(240, 760)}${lampGlow(1300, 760)}${glowDot(540, 520, 90)}${glowDot(1040, 470, 110)}</g>`;
}

// ---------------------------------------------------------------- Catedral
function catedralSVG() {
  const colPath = (s, Rb, Rw, Rt, yt) => {
    const bx = 800 + Rb * s;
    const wx = 800 + Rw * s;
    const tx = 800 + Rt * s;
    const yb = 646;
    const yw = 430;
    const cx = 2 * wx - (bx + tx) / 2;
    const cy = 2 * yw - (yb + yt) / 2;
    return `M${bx.toFixed(1)} ${yb} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${tx.toFixed(1)} ${yt}`;
  };
  let back = '';
  let front = '';
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + Math.PI / 16;
    const s = Math.sin(a);
    const yt = 132 + (1 - Math.abs(s)) * 18;
    const d = colPath(s, 200, 82, 236, yt);
    if (Math.cos(a) < 0) back += `<path d="${d}" stroke="#dfe3e4" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    else front += `<path d="${d}" stroke="#fafaf6" stroke-width="22" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#e2e4e0" stroke-width="5" fill="none" transform="translate(6 0)"/>`;
  }
  const glass = `M${600} 646 Q${(2 * 718 - (600 + 564) / 2).toFixed(1)} ${(2 * 430 - (646 + 190) / 2).toFixed(1)} 564 190 L1036 190 Q${(2 * 882 - (1000 + 1036) / 2).toFixed(1)} ${(2 * 430 - (646 + 190) / 2).toFixed(1)} 1000 646Z`;
  const bell = (x, pitch) => `<g class="bell" data-tap="bell" data-pitch="${pitch}"><path d="M${x - 15} 290 Q${x - 15} 262 ${x} 258 Q${x + 15} 262 ${x + 15} 290 L${x + 20} 297 L${x - 20} 297Z" fill="#c99a3b"/><circle cx="${x}" cy="300" r="5" fill="#8a6420"/><rect x="${x - 2}" y="248" width="4" height="12" fill="#6b5a40"/></g>`;
  let statues = '';
  [470, 512, 554, 596].forEach((x, i) => {
    statues += `<g data-tap="boing"><path d="M${x - 12} 646 Q${x - 14} ${600 - i * 4} ${x} ${574 - i * 6} Q${x + 14} ${600 - i * 4} ${x + 12} 646Z" fill="#6a5236"/><circle cx="${x}" cy="${566 - i * 6}" r="10" fill="#6a5236"/></g>`;
  });
  return skyBack() + `<g class="land">
    ${cloud(260, 100, 0.9, 85)}${cloud(1250, 210, 0.6, 70)}
    ${tree(70, 640, 1, '#4b9a3e')}${tree(1530, 640, 1.15, '#3f8d37')}
    <rect y="620" width="1600" height="280" fill="#86c95a"/>
    <rect y="640" width="1600" height="260" fill="#e6dfcf"/>
    <ellipse cx="800" cy="700" rx="620" ry="56" fill="url(#gWater)"/>
    ${back}
    <path d="${glass}" fill="#3f8fc4" opacity=".55"/><path d="${glass}" fill="none" stroke="#2f7db0" stroke-width="3" opacity=".5"/>
    <ellipse cx="800" cy="648" rx="214" ry="16" fill="#d6cfbe"/>
    ${front}
    <path d="M800 88 V132 M786 102 H814" stroke="#f3f3ee" stroke-width="7" stroke-linecap="round"/>
    <rect x="322" y="236" width="16" height="410" fill="#efefe8"/><rect x="246" y="238" width="168" height="12" rx="4" fill="#e2e2da"/>
    ${bell(266, 330)}${bell(300, 392)}${bell(360, 440)}${bell(394, 523)}
    ${statues}
    ${lamp(180, 780)}${lamp(1400, 780)}
  </g>` + celestial(17) + `<g class="glow"><path d="${glass}" fill="#fff1a8" opacity=".4"/>${glowDot(800, 420, 230)}${lampGlow(180, 780)}${lampGlow(1400, 780)}</g>`;
}

// ------------------------------------------------- Torre de TV e feirinha
function feiraSVG() {
  let lattice = '';
  for (let k = 0; k < 6; k++) {
    const t0 = k / 6;
    const t1 = (k + 1) / 6;
    const y0 = 650 - t0 * 350;
    const y1 = 650 - t1 * 350;
    const l0 = 250 + t0 * 95;
    const l1 = 250 + t1 * 95;
    const r0 = 470 - t0 * 95;
    const r1 = 470 - t1 * 95;
    lattice += `<path d="M${l0} ${y0} L${r0} ${y0} M${l0} ${y0} L${r1} ${y1} M${r0} ${y0} L${l1} ${y1}" stroke="#a3acb8" stroke-width="5"/>`;
  }
  let mast = '';
  for (let y = 80; y < 270; y += 24) mast += `<path d="M352 ${y} L368 ${y + 24} M368 ${y} L352 ${y + 24}" stroke="#8e98a6" stroke-width="3"/>`;
  const stall = (x0, c1, c2, label) => {
    let aw = '';
    for (let i = 0; i < 7; i++) {
      const c = i % 2 ? c1 : c2;
      aw += `<rect x="${x0 + i * 40}" y="290" width="40" height="66" fill="${c}"/><circle cx="${x0 + 20 + i * 40}" cy="356" r="20" fill="${c}"/>`;
    }
    return `<g>
      <rect x="${x0 + 8}" y="300" width="12" height="350" fill="#8a6b4a"/><rect x="${x0 + 260}" y="300" width="12" height="350" fill="#8a6b4a"/>
      <rect x="${x0 + 20}" y="380" width="240" height="160" fill="#f6ecd8" opacity=".7"/>
      <g data-tap="boing">${aw}</g>
      <rect x="${x0 + 30}" y="236" width="220" height="48" rx="12" fill="#fff" stroke="${c1}" stroke-width="5"/>
      <text x="${x0 + 140}" y="270" font-size="27" font-weight="800" text-anchor="middle" fill="${c1}" font-family="'Baloo 2', sans-serif">${label}</text>
      <rect x="${x0 - 8}" y="526" width="296" height="18" rx="5" fill="#a0683a"/>
      <rect x="${x0}" y="544" width="280" height="106" fill="#c98d4f"/><rect x="${x0}" y="590" width="280" height="8" fill="#b37a40"/>
    </g>`;
  };
  return skyBack() + `<g class="land">
    ${cloud(560, 90, 0.8, 80)}${cloud(1300, 150, 0.7, 95)}
    <rect y="626" width="1600" height="30" fill="#86c95a"/>
    <rect y="650" width="1600" height="250" fill="#ddd0b4"/>
    <path d="M0 760 H1600" stroke="#cdbf9f" stroke-width="4"/><path d="M0 850 H1600" stroke="#cdbf9f" stroke-width="4"/>
    <g data-tap="boing">
      <path d="M250 650 L345 300 M470 650 L375 300 M360 650 L360 300" stroke="#8e98a6" stroke-width="12" stroke-linecap="round"/>
      ${lattice}
      <rect x="352" y="70" width="16" height="210" fill="#aab3bd"/>${mast}
      <rect x="318" y="268" width="84" height="36" rx="5" fill="#c7ced6"/><rect x="324" y="278" width="72" height="12" fill="#5c7480"/>
      <rect x="357" y="24" width="6" height="48" fill="#8e98a6"/>
    </g>
    <circle class="beacon" cx="360" cy="20" r="8" fill="#ff3b30"/>
    ${bunting(560, 1600, 200, 40)}
    ${stall(620, '#e63946', '#fff4e0', 'PASTEL')}
    ${stall(940, '#14984a', '#fff27a', 'CALDO DE CANA')}
    ${stall(1260, '#2f7de1', '#e9f4ff', 'ARTESANATO')}
    ${lamp(540, 790)}
  </g>` + celestial(27) + `<g class="glow">${glowDot(360, 286, 60)}${glowDot(360, 20, 30)}${lampGlow(540, 790)}
    ${[700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500].map((x) => glowDot(x, 236 + Math.sin(((x - 560) / 1040) * Math.PI) * 38, 26)).join('')}</g>`;
}

// ------------------------------------------------ Lago Paranoá e Ponte JK
function lagoSVG() {
  const r = rng(33);
  let waves = '';
  for (let i = 0; i < 26; i++) {
    const x = r() * 1600;
    const y = 600 + r() * 200;
    waves += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q14 -8 28 0 t28 0" stroke="#fff" stroke-width="3" fill="none" opacity=".35"/>`;
  }
  let arches = '';
  let cables = '';
  let deckLights = '';
  for (let i = 0; i < 3; i++) {
    const sx = 180 + i * 420;
    const ex = sx + 440;
    const p0 = [sx, 640];
    const p1 = [sx + 90, 290];
    const p2 = [ex - 130, 250];
    const p3 = [ex, 554];
    for (let t = 0.1; t < 0.95; t += 0.045) {
      const [x, y] = cubic(p0, p1, p2, p3, t);
      if (y < 546) cables += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${x.toFixed(1)} 552" stroke="#e7e7e2" stroke-width="2.5"/>`;
    }
    arches += `<path d="M${p0.join(' ')} C${p1.join(' ')} ${p2.join(' ')} ${p3.join(' ')}" stroke="#f6f6f2" stroke-width="20" fill="none" stroke-linecap="round"/>`;
  }
  for (let x = 40; x < 1600; x += 110) deckLights += glowDot(x, 548, 30);
  let city = '';
  for (let i = 0; i < 14; i++) {
    const x = 60 + i * 112 + r() * 30;
    const h = 20 + r() * 40;
    city += `<rect x="${x.toFixed(0)}" y="${(470 - h).toFixed(0)}" width="${(24 + r() * 30).toFixed(0)}" height="${h.toFixed(0)}" fill="#e9ecef" opacity=".8"/>`;
  }
  return skyBack() + `<g class="land">
    ${cloud(380, 120, 1, 90)}${cloud(1000, 200, 0.6, 70)}
    ${city}
    <path d="M0 470 Q200 430 400 465 T800 455 T1200 470 T1600 450 L1600 540 L0 540Z" fill="#6fae5a"/>
    <rect y="520" width="1600" height="380" fill="url(#gWater)"/>
    ${waves}
    ${[400, 820, 1240].map((x) => `<rect x="${x}" y="560" width="34" height="80" fill="#dcdcd6"/>`).join('')}
    <rect y="546" width="1600" height="24" fill="#f6f6f2"/><rect y="566" width="1600" height="6" fill="#d6d6d0"/>
    ${cables}${arches}
    <g class="boat" data-tap="boat"><g transform="translate(1260 724)">
      <path d="M-74 0 L74 0 L52 28 L-52 28Z" fill="#ff7a59"/><rect x="-4" y="-150" width="8" height="152" fill="#6b4a2e"/>
      <path d="M8 -142 L8 -12 L86 -12Z" fill="#fff"/><path d="M-6 -126 L-6 -16 L-62 -16Z" fill="#ffd23f"/></g></g>
    <path d="M0 800 Q400 770 800 800 T1600 790 L1600 900 L0 900Z" fill="#f2dca5"/>
    <path d="M610 812 L648 690 L712 690 L750 812Z" fill="#a57447"/>
    <path d="M622 780 H738 M632 750 H728 M641 720 H719" stroke="#8a5f39" stroke-width="4"/>
    ${tree(90, 830, 1.05, '#4b9a3e')}${bush(1500, 830, 1)}
    ${lamp(1380, 840, 190)}
  </g>` + celestial(41) + `<g class="glow">${deckLights}${lampGlow(1380, 840, 190)}</g>`;
}

// ------------------------------------------- Parque da Cidade (diversões)
function parqueSVG() {
  const cx = 1170;
  const cy = 330;
  const R = 230;
  let spokes = '';
  let cabins = '';
  const colors = ['#e63946', '#ffd23f', '#2f7de1', '#14984a', '#ff8fc4', '#ff7a59'];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const x = cx + Math.cos(a) * R;
    const y = cy + Math.sin(a) * R;
    spokes += `<path d="M${cx} ${cy} L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#dfe3ea" stroke-width="5"/>`;
    cabins += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g>
      <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="-360 0 0" dur="36s" repeatCount="indefinite"/>
      <path d="M0 0 V12" stroke="#5b6475" stroke-width="4"/><rect x="-22" y="10" width="44" height="38" rx="9" fill="${colors[k % colors.length]}"/>
      <rect x="-14" y="16" width="28" height="13" rx="4" fill="#dff3ff"/></g></g>`;
  }
  let roof = '';
  for (let i = 0; i < 8; i++) {
    const x0 = 280 + i * 37.5;
    roof += `<path d="M430 250 L${x0} 370 L${x0 + 37.5} 370Z" fill="${i % 2 ? '#fff' : '#e63946'}"/><circle cx="${x0 + 18.75}" cy="370" r="18.75" fill="${i % 2 ? '#fff' : '#e63946'}"/>`;
  }
  const horse = (x, c, delay) => `<g><animateTransform attributeName="transform" type="translate" values="0 0; 0 -26; 0 0" dur="2.4s" begin="${delay}s" repeatCount="indefinite"/>
    <g transform="translate(${x} 520)"><ellipse cx="0" cy="0" rx="30" ry="16" fill="${c}"/><path d="M22 -6 L36 -34 L48 -28 L34 2Z" fill="${c}"/>
    <path d="M-20 10 L-24 34 M-8 12 L-8 34 M10 12 L12 34 M20 10 L26 32" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
    <path d="M-30 -4 Q-46 4 -40 22" stroke="#6b4a2e" stroke-width="6" fill="none"/><rect x="-10" y="-20" width="22" height="8" rx="3" fill="#e63946"/></g></g>`;
  return skyBack() + `<g class="land">
    ${cloud(300, 90, 0.9, 85)}${cloud(760, 160, 0.6, 70)}
    ${tree(60, 640, 1.1, '#3d8f3a')}${tree(800, 640, 0.9, '#4b9a3e')}${tree(1560, 640, 1.05, '#3d8f3a')}
    <rect y="620" width="1600" height="280" fill="#86c95a"/>
    <path d="M0 770 Q800 712 1600 790 L1600 850 Q800 772 0 830Z" fill="#ead9b4"/>
    <path d="M1056 652 L${cx} ${cy} L1284 652" stroke="#5b6475" stroke-width="16" fill="none" stroke-linejoin="round"/>
    <g class="wheel" data-tap="wheel"><g>
      <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="36s" repeatCount="indefinite"/>
      ${spokes}
      <circle cx="${cx}" cy="${cy}" r="${R}" stroke="#ff4f8b" stroke-width="10" fill="none"/>
      <circle cx="${cx}" cy="${cy}" r="${R - 34}" stroke="#ffd23f" stroke-width="5" fill="none"/>
      ${cabins}
    </g><circle cx="${cx}" cy="${cy}" r="20" fill="#5b6475"/><circle cx="${cx}" cy="${cy}" r="9" fill="#ffd23f"/></g>
    <g data-tap="carousel">
      <ellipse cx="430" cy="612" rx="168" ry="30" fill="#c98d4f"/><rect x="270" y="580" width="320" height="34" fill="#ffd23f"/>
      ${[310, 370, 430, 490, 550].map((x) => `<rect x="${x - 3}" y="370" width="6" height="212" fill="#e0a800"/>`).join('')}
      ${horse(340, '#fff', 0)}${horse(430, '#ffd9a0', 0.8)}${horse(520, '#c6e4ff', 1.6)}
      ${roof}
      <rect x="426" y="210" width="8" height="42" fill="#6b4a2e"/><path d="M434 212 L466 222 L434 232Z" fill="#14984a"/>
    </g>
    <g data-tap="boing" transform="translate(700 0)">
      <rect x="-10" y="520" width="140" height="110" rx="10" fill="#fff"/>
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${-10 + i * 20}" y="560" width="10" height="70" fill="#e63946"/>`).join('')}
      <rect x="2" y="452" width="116" height="70" rx="8" fill="#dff3ff" opacity=".85"/>
      ${[[24, 500], [44, 492], [64, 502], [84, 494], [100, 504], [34, 512], [74, 512]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#fff6d0"/>`).join('')}
      <rect x="-16" y="420" width="152" height="34" rx="10" fill="#e63946"/>
      <text x="60" y="445" font-size="24" font-weight="800" text-anchor="middle" fill="#fff" font-family="'Baloo 2', sans-serif">PIPOCA</text>
      <circle cx="16" cy="640" r="16" fill="#4a5060"/><circle cx="104" cy="640" r="16" fill="#4a5060"/>
    </g>
    ${lamp(960, 790)}
  </g>` + celestial(51) + `<g class="glow">
    <circle cx="${cx}" cy="${cy}" r="${R}" stroke="#ffe680" stroke-width="16" fill="none" opacity=".55"/>${glowDot(cx, cy, 70)}
    ${[290, 350, 410, 470, 530, 590].map((x) => glowDot(x - 10, 372, 24)).join('')}${lampGlow(960, 790)}</g>`;
}

export const SCENES = [
  { id: 'quadra', name: 'Superquadra', icon: '🏢', color: '#2f7de1', map: [868, 655], spawn: [86, 96], svg: quadraSVG,
    props: [{ type: 'bola', x: 24, y: 95 }, { type: 'cachorro', x: 82, y: 94 }, { type: 'pipa', x: 90, y: 80 }, { type: 'bike', x: 9, y: 93 }] },
  { id: 'congresso', name: 'Congresso', icon: '🏛️', color: '#14984a', map: [1225, 450], spawn: [82, 96], svg: congressoSVG,
    props: [{ type: 'balao', x: 30, y: 90 }, { type: 'camera', x: 68, y: 94 }] },
  { id: 'catedral', name: 'Catedral', icon: '⛪', color: '#8a5bd6', map: [1005, 330], spawn: [86, 97], svg: catedralSVG,
    props: [{ type: 'flor', x: 22, y: 95 }, { type: 'arara', x: 84, y: 92 }] },
  { id: 'feira', name: 'Torre de TV', icon: '🗼', color: '#e63946', map: [560, 340], spawn: [84, 97], svg: feiraSVG,
    props: [{ type: 'pastel', x: 49, y: 59.5 }, { type: 'pastel', x: 53, y: 59.5 }, { type: 'caldo', x: 68, y: 59.5 }, { type: 'milho', x: 73, y: 59.5 }, { type: 'cesta', x: 88, y: 59.5 }] },
  { id: 'lago', name: 'Lago Paranoá', icon: '🌉', color: '#0e8fc9', map: [1410, 770], spawn: [91, 98], svg: lagoSVG,
    props: [{ type: 'canoa', x: 40, y: 85 }, { type: 'pato', x: 60, y: 82 }, { type: 'sorvete', x: 20, y: 96 }] },
  { id: 'parque', name: 'Parque da Cidade', icon: '🎡', color: '#ff7a59', map: [520, 620], spawn: [86, 97], svg: parqueSVG,
    props: [{ type: 'balao', x: 60, y: 92 }, { type: 'pipoca', x: 52, y: 94 }, { type: 'pirulito', x: 15, y: 95 }] },
];

export const SCENE_MAP = Object.fromEntries(SCENES.map((s) => [s.id, s]));
