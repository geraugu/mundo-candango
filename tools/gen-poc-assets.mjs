// Gera a arte PROVISÓRIA da prova de conceito (jogo/assets/*.svg + manifest.json).
// Cada parte é um arquivo separado: um ilustrador pode substituir qualquer arquivo
// mantendo o mesmo nome, o mesmo tamanho (width/height) e o mesmo ponto de pivô.
//
// Partes "tingíveis" (pele, cabelo, flores do ipê) são desenhadas em tons de cinza:
// o jogo aplica a cor (tint) em tempo real.
//
// Uso:  node tools/gen-poc-assets.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const OUT = new URL('../jogo/assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const manifest = {};

function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
const f = (n) => Number(n.toFixed(1));

function out(name, w, h, body, defs = '', res = 3) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;
  writeFileSync(new URL(`${name}.svg`, OUT), svg);
  manifest[name] = { w, h, res };
}

const lin = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

// =================================================================== PERSONAGEM
// Moldura da cabeça: 160x170, centro da cabeça (80,88), raio 50, pivô no pescoço (80,146).
const SKIN_OL = '#8a7670';
const SKIN_GRAD = rad('s', [[0, '#ffffff'], [0.6, '#f2f2f2'], [1, '#cfcfcf']], 0.42, 0.36, 0.72);
const SKIN_LIN = lin('s', [[0, '#d6d6d6'], [0.35, '#ffffff'], [1, '#dadada']], 1, 0);

out('head_skin', 160, 170, `
  <path d="M67 116 L67 146 Q80 153 93 146 L93 116Z" fill="#cdcdcd" stroke="${SKIN_OL}" stroke-width="3"/>
  <ellipse cx="31" cy="95" rx="11" ry="13.5" fill="#ececec" stroke="${SKIN_OL}" stroke-width="3"/>
  <ellipse cx="129" cy="95" rx="11" ry="13.5" fill="#ececec" stroke="${SKIN_OL}" stroke-width="3"/>
  <ellipse cx="33" cy="95" rx="5" ry="7.5" fill="#cfcfcf"/><ellipse cx="127" cy="95" rx="5" ry="7.5" fill="#cfcfcf"/>
  <circle cx="80" cy="88" r="50" fill="url(#s)" stroke="${SKIN_OL}" stroke-width="3.5"/>
  <path d="M46 122 Q80 146 114 122" stroke="#000" stroke-opacity=".06" stroke-width="10" fill="none"/>`, SKIN_GRAD);

const brows = '<path d="M51 77 Q61 71 71 76" stroke="#3b2b26" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".75"/><path d="M89 76 Q99 71 109 77" stroke="#3b2b26" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".75"/>';
const eyeOpen = (x) => `<ellipse cx="${x}" cy="96" rx="9" ry="11.5" fill="#2b2233"/><ellipse cx="${x}" cy="100" rx="6.5" ry="6.5" fill="#6b4532" opacity=".55"/>
  <circle cx="${x + 3.2}" cy="91" r="3.8" fill="#fff"/><circle cx="${x - 3}" cy="101.5" r="1.8" fill="#fff" opacity=".9"/>`;
out('face_eyes_open', 160, 170, brows + eyeOpen(62) + eyeOpen(98));
out('face_eyes_closed', 160, 170, brows +
  '<path d="M53 97 Q62 104 71 97" stroke="#2b2233" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M89 97 Q98 104 107 97" stroke="#2b2233" stroke-width="3.6" fill="none" stroke-linecap="round"/>');

const blushNose = '<ellipse cx="45" cy="113" rx="10" ry="6" fill="#ff6f80" opacity=".38"/><ellipse cx="115" cy="113" rx="10" ry="6" fill="#ff6f80" opacity=".38"/>' +
  '<path d="M76 106 Q80 110 84 106" stroke="#000" stroke-opacity=".22" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
out('face_mouth_smile', 160, 170, blushNose + '<path d="M69 117 Q80 127 91 117" stroke="#6e2a2a" stroke-width="3.6" fill="none" stroke-linecap="round"/>');
out('face_mouth_open', 160, 170, blushNose +
  '<path d="M68 115 Q80 135 92 115Z" fill="#6e2a2a" stroke="#6e2a2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M73 125 Q80 119 87 125 Q80 131 73 125Z" fill="#ff8a9a"/><path d="M71 116 H89" stroke="#fff" stroke-width="3" opacity=".9"/>');

// Cabelo (tingível): base cinza-claro, brilho branco, contorno escuro.
const HAIR_OL = '#565656';
const HAIR_GRAD = lin('h', [[0, '#ececec'], [0.6, '#cfcfcf'], [1, '#a9a9a9']]);
const hairPath = (d) => `<path d="${d}" fill="url(#h)" stroke="${HAIR_OL}" stroke-width="3" stroke-linejoin="round"/>`;
const shine = (d) => `<path d="${d}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`;
const blobs = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="${HAIR_OL}"/>`).join('') +
  list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#h)"/>`).join('') +
  list.map(([x, y, r]) => `<path d="M${x - r * 0.5} ${y - r * 0.35} Q${x} ${y - r * 0.75} ${x + r * 0.45} ${y - r * 0.4}" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7" stroke-linecap="round"/>`).join('');

out('hair_curto_front', 160, 170,
  hairPath('M30 98 Q20 32 80 30 Q142 32 130 98 Q128 70 112 58 Q100 70 84 61 Q66 71 50 63 Q36 72 30 98Z') + shine('M52 44 Q70 35 92 39'), HAIR_GRAD);

const cachosBack = [];
for (let i = 0; i <= 8; i++) {
  const a = Math.PI + (i / 8) * Math.PI;
  cachosBack.push([f(80 + Math.cos(a) * 52), f(86 + Math.sin(a) * 48), 18]);
}
out('hair_cachos_back', 160, 170, blobs(cachosBack), HAIR_GRAD);
out('hair_cachos_front', 160, 170, blobs([[40, 66, 14], [50, 50, 16], [68, 42, 17], [90, 41, 17], [108, 49, 16], [120, 64, 14]]), HAIR_GRAD);

out('hair_chiquinhas_back', 160, 170, blobs([[22, 66, 24], [138, 66, 24]]) +
  '<path d="M14 60 Q22 52 30 60 M130 60 Q138 52 146 60" stroke="#565656" stroke-width="2.5" fill="none" opacity=".5"/>', HAIR_GRAD);
out('hair_chiquinhas_front', 160, 170,
  hairPath('M30 94 Q24 34 80 32 Q136 34 130 94 Q120 52 80 50 Q40 52 30 94Z') +
  '<path d="M80 34 L80 50" stroke="#565656" stroke-width="3" opacity=".6"/>' + shine('M52 44 Q64 38 74 38'), HAIR_GRAD);

out('hair_longo_back', 160, 170, hairPath('M26 92 Q20 36 80 32 Q140 36 134 92 L142 164 Q80 172 18 164Z'), HAIR_GRAD);
out('hair_longo_front', 160, 170,
  hairPath('M30 104 Q22 32 80 30 Q138 32 130 104 Q124 66 108 56 Q96 70 78 60 Q64 72 46 64 Q36 78 30 104Z') + shine('M56 42 Q76 34 98 40'), HAIR_GRAD);

// Rabo de cavalo (tingível): franja puxada para trás e o rabo saindo atrás da cabeça
out('hair_rabo_back', 160, 170, hairPath('M112 40 Q150 38 150 80 Q152 120 134 158 Q128 166 122 158 Q136 118 126 78 Q120 56 106 52Z') +
  shine('M138 70 Q142 100 134 134') + '<rect x="108" y="38" width="20" height="16" rx="6" fill="#ff4f8b" stroke="#a3214f" stroke-width="2.5" transform="rotate(30 118 46)"/>', HAIR_GRAD);
out('hair_rabo_front', 160, 170,
  hairPath('M30 96 Q24 34 80 32 Q136 34 130 96 Q126 60 96 50 Q70 46 48 58 Q34 70 30 96Z') + shine('M50 46 Q70 36 96 40'), HAIR_GRAD);
// Cachos longos (tingível): volume de cachos que desce até os ombros
{
  const lados = [];
  for (let i = 0; i < 5; i++) {
    const y = 100 + i * 14, dx = i % 2 ? 4 : 0;
    lados.push([22 - dx, y, 15], [138 + dx, y, 15]);
  }
  const baixo = [[34, 154, 13], [56, 156, 12], [104, 156, 12], [126, 154, 13]];
  out('hair_cachoslongos_back', 160, 170,
    hairPath('M22 92 Q16 32 80 30 Q144 32 138 92 L146 156 Q80 166 14 156Z') + blobs([...cachosBack, ...lados, ...baixo]), HAIR_GRAD);
  out('hair_cachoslongos_front', 160, 170,
    blobs([[36, 74, 13], [42, 56, 15], [58, 44, 16], [80, 40, 17], [102, 44, 16], [118, 56, 15], [124, 74, 13]]), HAIR_GRAD);
}
// Rugas do rosto de vovô/vovó (por cima da pele, embaixo dos olhos): testa,
// pés de galinha, bolsinhas embaixo dos olhos e o "bigode chinês"
{
  const r = (d, w = 2.8, o = 0.45) => `<path d="${d}" stroke="#3b2418" stroke-opacity="${o}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  out('face_rugas', 160, 170,
    r('M60 66 Q70 63 80 66 Q90 69 100 66', 2.8, 0.42) + r('M64 71 Q72 69 80 71 Q88 73 96 71', 2.6, 0.36) +
    r('M47 92 L39 88') + r('M47 97 L38 97') + r('M47 102 L40 106') +
    r('M113 92 L121 88') + r('M113 97 L122 97') + r('M113 102 L120 106') +
    r('M55 111 Q62 115 69 111', 2.6, 0.38) + r('M91 111 Q98 115 105 111', 2.2, 0.25) +
    r('M72 105 Q64 112 66 123', 3, 0.45) + r('M88 105 Q96 112 94 123', 3, 0.45));
}
// Tronco sem camisa (tingível com a cor da pele) — para maiô e sunga
out('torso_skin', 90, 84, `<path d="M18 8 Q45 2 72 8 Q82 12 82 28 L80 76 Q45 82 10 76 L8 28 Q8 12 18 8Z" fill="url(#s)" stroke="${SKIN_OL}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M40 58 Q45 62 50 58" stroke="${SKIN_OL}" stroke-width="2" fill="none" opacity=".6"/>`, SKIN_LIN);
{
  const G = lin('g', [[0, '#ffffff'], [1, '#d4d4d4']]);
  const st = 'stroke="#707070" stroke-width="3" stroke-linejoin="round"';
  out('top_maio', 90, 84, `<path d="M22 6 L30 6 L32 22 Q45 28 58 22 L60 6 L68 6 Q80 20 80 34 L80 70 Q66 70 58 82 L32 82 Q24 70 10 70 L10 34 Q10 20 22 6Z" fill="url(#g)" ${st}/>`, G);
  out('top_maio_det', 90, 84, `<path d="M11 46 Q28 38 45 46 Q62 54 79 46" stroke="#fff" stroke-width="6" fill="none" opacity=".9"/>
    ${[[24, 60], [45, 66], [66, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff" opacity=".85"/>`).join('')}`);
  out('top_sunga', 90, 84, `<path d="M8 64 Q45 68 82 64 L80 76 Q62 76 52 84 L38 84 Q28 76 10 76Z" fill="url(#g)" ${st}/>`, G);
  out('top_sunga_det', 90, 84, `<path d="M9 68 Q45 72 81 68" stroke="#fff" stroke-width="3" fill="none"/><path d="M45 70 L45 76" stroke="#fff" stroke-width="2.5"/>`);
}

// Acessórios (cores próprias, sem tingimento).
out('acc_laco', 160, 170, `<g transform="translate(122 50) rotate(18)">
  <path d="M0 0 L-20 -13 Q-26 0 -20 13Z" fill="#ff4f8b" stroke="#a3214f" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M0 0 L20 -13 Q26 0 20 13Z" fill="#ff4f8b" stroke="#a3214f" stroke-width="2.5" stroke-linejoin="round"/>
  <circle r="6" fill="#e0306f" stroke="#a3214f" stroke-width="2.5"/></g>`);
out('acc_bone', 160, 170, `
  <path d="M27 80 Q26 26 80 25 Q134 26 133 80Z" fill="url(#c)" stroke="#7a1420" stroke-width="3"/>
  <path d="M80 26 L80 78" stroke="#7a1420" stroke-width="2" opacity=".45"/>
  <path d="M22 80 Q80 66 138 80 L146 88 Q80 74 14 88Z" fill="#b8202d" stroke="#7a1420" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="80" cy="27" r="5" fill="#b8202d" stroke="#7a1420" stroke-width="2"/>
  <path d="M46 44 Q60 36 74 36" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>`,
  lin('c', [[0, '#ff5a63'], [1, '#d62839']]));

// Tronco: 90x84, pivô na cintura (45,74).
out('outfit_brasil_torso', 90, 84, `
  <path d="M5 60 L85 60 L87 82 L3 82Z" fill="#2457c9" stroke="#142f73" stroke-width="3" stroke-linejoin="round"/>
  <path d="M16 8 Q45 1 74 8 Q86 12 86 28 L84 70 Q45 78 6 70 L4 28 Q4 12 16 8Z" fill="url(#t)" stroke="#9a7a00" stroke-width="3"/>
  <path d="M70 12 Q84 16 84 30 L82 68 Q76 70 70 71Z" fill="#000" opacity=".07"/>
  <path d="M33 6 L45 22 L57 6" stroke="#14984a" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M6 69 Q45 77 84 69" stroke="#14984a" stroke-width="3" fill="none"/>
  <text x="45" y="58" font-size="20" font-weight="900" text-anchor="middle" fill="#14984a" font-family="Arial, sans-serif">10</text>
  <circle cx="63" cy="30" r="5.5" fill="#2457c9" stroke="#142f73" stroke-width="1.5"/>`,
  lin('t', [[0, '#ffe766'], [1, '#f0c000']]));
out('outfit_candango_torso', 90, 84, `
  <path d="M16 8 Q45 1 74 8 Q86 12 86 28 L86 82 L4 82 L4 28 Q4 12 16 8Z" fill="url(#t)" stroke="#8a4300" stroke-width="3"/>
  <path d="M70 12 Q84 16 84 30 L84 80 L70 80Z" fill="#000" opacity=".08"/>
  <path d="M30 6 L45 18 L60 6" fill="#e07812" stroke="#8a4300" stroke-width="3" stroke-linejoin="round"/>
  <path d="M45 18 L45 82" stroke="#8a4300" stroke-width="2" opacity=".5"/>
  <rect x="5" y="44" width="80" height="9" fill="#f2f2f2" stroke="#bdbdbd" stroke-width="1.5"/>
  <rect x="52" y="20" width="20" height="15" rx="3" fill="none" stroke="#8a4300" stroke-width="2.5"/>
  <rect x="4" y="68" width="82" height="6" fill="#8a4300" opacity=".35"/>`,
  lin('t', [[0, '#ffaa55'], [1, '#e07812']]));

// Braço: 40x80, pivô no ombro (20,10), mão em (20,60).
out('arm_skin', 40, 80, `<rect x="11" y="4" width="18" height="52" rx="9" fill="url(#s)" stroke="${SKIN_OL}" stroke-width="3"/>
  <circle cx="20" cy="61" r="11" fill="url(#s)" stroke="${SKIN_OL}" stroke-width="3"/>`, SKIN_LIN);
out('outfit_brasil_sleeve', 40, 80, `<path d="M7 5 Q20 0 33 5 L34 30 Q20 35 6 30Z" fill="url(#t)" stroke="#9a7a00" stroke-width="3" stroke-linejoin="round"/>
  <path d="M7 28 Q20 33 33 28" stroke="#14984a" stroke-width="4" fill="none"/>`, lin('t', [[0, '#ffe766'], [1, '#f0c000']], 1, 0));
out('outfit_candango_sleeve', 40, 80, `<path d="M7 5 Q20 0 33 5 L32 51 Q20 55 8 51Z" fill="url(#t)" stroke="#8a4300" stroke-width="3" stroke-linejoin="round"/>
  <rect x="8" y="36" width="24" height="7" fill="#f2f2f2" stroke="#bdbdbd" stroke-width="1.2"/>`, lin('t', [[0, '#ffaa55'], [1, '#e07812']], 1, 0));

// Perna: 40x80, pivô no quadril (20,6).
out('leg_skin', 40, 80, `<rect x="10" y="2" width="20" height="62" rx="9" fill="url(#s)" stroke="${SKIN_OL}" stroke-width="3"/>`, SKIN_LIN);
out('outfit_brasil_leg', 40, 80, `<path d="M5 1 L35 1 L36 36 Q20 40 4 36Z" fill="#2457c9" stroke="#142f73" stroke-width="3" stroke-linejoin="round"/>
  <path d="M33 4 L34 34" stroke="#fff" stroke-width="3"/>`);
out('outfit_candango_leg', 40, 80, `<path d="M7 1 L33 1 L32 60 Q20 63 8 60Z" fill="url(#t)" stroke="#8a4300" stroke-width="3" stroke-linejoin="round"/>
  <rect x="8" y="44" width="24" height="7" fill="#f2f2f2" stroke="#bdbdbd" stroke-width="1.2"/>`, lin('t', [[0, '#ffaa55'], [1, '#e07812']], 1, 0));
out('shoe_tenis', 40, 80, `<path d="M4 68 Q4 56 20 56 Q36 56 37 68 Q37 76 20 76 Q3 76 4 68Z" fill="#ffffff" stroke="#8a8a8a" stroke-width="3"/>
  <path d="M7 70 H34" stroke="#e63946" stroke-width="3"/><path d="M12 60 Q20 57 28 60" stroke="#c9c9c9" stroke-width="2" fill="none"/>`);
out('shoe_bota', 40, 80, `<path d="M6 54 L34 54 L36 70 Q36 77 20 77 Q4 77 4 70Z" fill="#7a4a26" stroke="#3e2512" stroke-width="3" stroke-linejoin="round"/>
  <rect x="4" y="71" width="32" height="6" rx="2" fill="#3e2512"/>`);

// =================================================================== ITENS
out('item_bola', 64, 64, `<circle cx="32" cy="32" r="28" fill="url(#b)" stroke="#555" stroke-width="2.5"/>
  <path d="M32 21 L42 28 L38 40 L26 40 L22 28Z" fill="#2b2b2b"/>
  <path d="M32 4 L32 21 M42 28 L57 22 M38 40 L48 55 M26 40 L16 55 M22 28 L7 22" stroke="#2b2b2b" stroke-width="2"/>
  <path d="M28 6 L36 6 L37 10 L27 10Z M53 14 L58 20 L55 24 L50 18Z M6 24 L10 18 L14 22 L9 28Z" fill="#2b2b2b"/>
  <circle cx="22" cy="18" r="6" fill="#fff" opacity=".6"/>`, rad('b', [[0, '#ffffff'], [1, '#d4d4d4']], 0.38, 0.32, 0.7));
out('item_basquete', 64, 64, `<circle cx="32" cy="32" r="28" fill="url(#k)" stroke="#7a3410" stroke-width="2.5"/>
  <path d="M4 32 H60 M32 4 V60" stroke="#5a260b" stroke-width="2.2" fill="none"/>
  <path d="M13 12 Q24 32 13 52 M51 12 Q40 32 51 52" stroke="#5a260b" stroke-width="2.2" fill="none"/>
  <ellipse cx="21" cy="17" rx="7" ry="4.5" fill="#fff" opacity=".35" transform="rotate(-30 21 17)"/>`,
  rad('k', [[0, '#ffab5e'], [1, '#e2641c']], 0.38, 0.32, 0.72));
out('item_picole', 44, 100, `<rect x="18" y="58" width="8" height="40" rx="4" fill="#d9a066" stroke="#8a5a2b" stroke-width="2"/>
  <path d="M6 20 Q6 4 22 4 Q38 4 38 20 L38 60 Q22 66 6 60Z" fill="url(#p)" stroke="#a3214f" stroke-width="2.5"/>
  <path d="M38 22 Q32 26 38 32" fill="#fff" stroke="#a3214f" stroke-width="2"/>
  <path d="M12 16 Q14 10 20 9" stroke="#fff" stroke-width="3.5" fill="none" opacity=".7" stroke-linecap="round"/>`,
  lin('p', [[0, '#ff9ec7'], [0.5, '#ff5a8a'], [1, '#e8336b']]));
out('item_balao', 72, 180, `<path d="M36 96 Q30 120 40 140 Q48 160 36 178" stroke="#6b6b6b" stroke-width="2" fill="none"/>
  <path d="M36 4 Q68 4 68 42 Q68 76 36 92 Q4 76 4 42 Q4 4 36 4Z" fill="url(#r)" stroke="#9e1b26" stroke-width="2.5"/>
  <path d="M30 92 L42 92 L38 99 L34 99Z" fill="#c4222f"/>
  <ellipse cx="24" cy="28" rx="7" ry="12" fill="#fff" opacity=".55" transform="rotate(-20 24 28)"/>`,
  rad('r', [[0, '#ff7a85'], [1, '#d62839']], 0.38, 0.32, 0.75));

// =================================================================== CENÁRIO
out('sky_day', 16, 1000, '<rect width="16" height="1000" fill="url(#g)"/>', lin('g', [[0, '#3aa5ea'], [0.55, '#8fd0f6'], [1, '#d9f2ff']]), 1);
out('sky_night', 16, 1000, '<rect width="16" height="1000" fill="url(#g)"/>', lin('g', [[0, '#151c52'], [0.6, '#33388a'], [1, '#6f5fae']]), 1);
out('sun', 240, 240, '<circle cx="120" cy="120" r="118" fill="url(#g)"/><circle cx="120" cy="120" r="58" fill="url(#d)"/>',
  rad('g', [[0, '#fff3a0', 0.9], [0.45, '#ffe066', 0.35], [1, '#ffe066', 0]]) + rad('d', [[0, '#fff6b8'], [1, '#ffc928']], 0.4, 0.38, 0.65), 2);
out('moon', 200, 200, `<circle cx="100" cy="100" r="98" fill="url(#g)"/>
  <mask id="m"><circle cx="100" cy="100" r="46" fill="#fff"/><circle cx="124" cy="84" r="42" fill="#000"/></mask>
  <circle cx="100" cy="100" r="46" fill="#fff8d6" mask="url(#m)"/>`, rad('g', [[0, '#fff8d6', 0.35], [1, '#fff8d6', 0]]), 2);
out('cloud', 300, 130, `<g fill="url(#c)"><ellipse cx="150" cy="86" rx="130" ry="40"/><ellipse cx="96" cy="70" rx="62" ry="46"/><ellipse cx="168" cy="54" rx="70" ry="52"/><ellipse cx="226" cy="78" rx="54" ry="36"/></g>`,
  lin('c', [[0, '#ffffff'], [1, '#e3effa']]), 2);

// Fundo distante (paralaxe): morros, prédios ao longe, árvores do cerrado e a Torre de TV.
{
  const r = rng(7);
  let trees = '';
  for (let i = 0; i < 34; i++) {
    const x = r() * 2600;
    const y = 250 + r() * 120;
    const s = 0.45 + r() * 0.5;
    const g = ['#5e9b47', '#4f8d3d', '#6aa84f'][i % 3];
    trees += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><path d="M-6 0 Q-10 -40 4 -70 M0 -50 Q20 -70 30 -90" stroke="#6b4a2e" stroke-width="9" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="-92" rx="56" ry="30" fill="${g}"/><ellipse cx="34" cy="-104" rx="34" ry="22" fill="${g}"/><ellipse cx="-28" cy="-104" rx="30" ry="20" fill="${g}"/></g>`;
  }
  let blocks = '';
  for (const [x, w, h] of [[30, 180, 120], [1700, 260, 130], [2020, 220, 100], [2300, 260, 140]]) {
    let wl = '';
    for (let yy = 12; yy < h - 30; yy += 16) wl += `<rect x="${x + 8}" y="${260 - h + yy}" width="${w - 16}" height="6" fill="#b9cfdc"/>`;
    blocks += `<rect x="${x}" y="${260 - h}" width="${w}" height="${h - 30}" fill="#eceae3"/>${wl}<rect x="${x}" y="${230}" width="${w}" height="30" fill="#c9c6bb" opacity=".6"/>`;
  }
  let tower = '';
  for (let k = 0; k < 5; k++) {
    const y0 = 250 - k * 30;
    tower += `<path d="M${2480 - 26 + k * 4} ${y0} L${2480 + 26 - k * 4} ${y0 - 30} M${2480 + 26 - k * 4} ${y0} L${2480 - 26 + k * 4} ${y0 - 30}" stroke="#c4cad2" stroke-width="2"/>`;
  }
  out('far', 2600, 420, `
    <path d="M0 200 Q300 110 650 175 T1300 160 T1950 140 T2600 185 L2600 420 L0 420Z" fill="url(#h1)"/>
    ${blocks}
    <path d="M2454 250 L2474 100 L2486 100 L2506 250" stroke="#c4cad2" stroke-width="5" fill="none"/>${tower}
    <rect x="2476" y="10" width="8" height="92" fill="#c4cad2"/><rect x="2466" y="88" width="28" height="12" rx="3" fill="#c4cad2"/>
    <path d="M0 290 Q400 230 900 280 T1800 270 T2600 280 L2600 420 L0 420Z" fill="url(#h2)"/>
    ${trees}`,
    lin('h1', [[0, '#a6d27d'], [1, '#86bd63']]) + lin('h2', [[0, '#8cc865'], [1, '#76b553']]), 1.5);
}

// Chão: grama, calçada e detalhes.
{
  const r = rng(13);
  let tufts = '';
  for (let i = 0; i < 160; i++) {
    const x = r() * 2600;
    const y = 20 + r() * 300;
    if (y > 140 && y < 215) continue;
    tufts += `<path d="M${f(x)} ${f(y)} l-5 -12 M${f(x)} ${f(y)} l1 -15 M${f(x)} ${f(y)} l6 -11" stroke="#4e9a3a" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
  }
  let flowers = '';
  for (let i = 0; i < 70; i++) {
    const x = r() * 2600;
    const y = 225 + r() * 100;
    const c = ['#ffffff', '#ffe066', '#ff9ec7'][i % 3];
    flowers += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + r() * 3)}" fill="${c}"/>`;
  }
  let joints = '';
  for (let x = 60; x < 2600; x += 120) joints += `<path d="M${x} 152 L${x - 14} 204" stroke="#cbbb98" stroke-width="2.5"/>`;
  out('ground', 2600, 330, `
    <rect width="2600" height="330" fill="url(#g)"/>
    <rect y="0" width="2600" height="14" fill="#a9df7f" opacity=".7"/>
    ${tufts}
    <rect y="146" width="2600" height="60" fill="url(#c)"/><rect y="146" width="2600" height="6" fill="#d1c19f"/><rect y="204" width="2600" height="5" fill="#b9a983" opacity=".7"/>
    ${joints}${flowers}`,
    lin('g', [[0, '#94d468'], [1, '#68b84a']]) + lin('c', [[0, '#f2e8cf'], [1, '#e2d4b2']]), 1.5);
}

// Bloco da superquadra (prédio sobre pilotis) + camada de janelas acesas (noite).
{
  const r = rng(21);
  const curtains = ['#ff9f7a', '#ffd23f', '#8fd3a6', '#a9b8ff', '#ffb3d1', '#ffffff'];
  let wins = '';
  let lit = '';
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      const x = 44 + col * 84;
      const y = 44 + row * 64;
      wins += `<rect x="${x - 4}" y="${y - 4}" width="70" height="52" rx="3" fill="#d8cfbb"/><rect x="${x}" y="${y}" width="62" height="44" fill="url(#gl)"/>
        <path d="M${x + 31} ${y} V${y + 44}" stroke="#d8cfbb" stroke-width="3"/>`;
      if (r() < 0.55) {
        const c = curtains[Math.floor(r() * curtains.length)];
        wins += r() < 0.5 ? `<rect x="${x}" y="${y}" width="16" height="44" fill="${c}" opacity=".9"/>` : `<rect x="${x + 46}" y="${y}" width="16" height="44" fill="${c}" opacity=".9"/>`;
      }
      if (r() < 0.2) wins += `<rect x="${x + 6}" y="${y + 34}" width="20" height="8" rx="3" fill="#4f9a3d"/><circle cx="${x + 10}" cy="${y + 33}" r="5" fill="#ff6b6b"/><circle cx="${x + 20}" cy="${y + 32}" r="5" fill="#ffd23f"/>`;
      wins += `<rect x="${x - 6}" y="${y + 46}" width="74" height="6" rx="2" fill="#c9bfa8"/>`;
      if (r() < 0.55) lit += `<rect x="${x}" y="${y}" width="62" height="44" fill="url(#lt)"/>`;
    }
  }
  let cobogo = '';
  for (let yy = 40; yy < 352; yy += 26) {
    for (let xx = 1240; xx < 1370; xx += 26) cobogo += `<rect x="${xx}" y="${yy}" width="22" height="22" rx="2" fill="#e4dccb"/><circle cx="${xx + 11}" cy="${yy + 11}" r="7" fill="#9fb4bd"/>`;
  }
  let cols = '';
  for (let i = 0; i < 10; i++) {
    const x = 40 + i * 146;
    cols += `<rect x="${x}" y="372" width="36" height="188" fill="url(#co)"/>`;
  }
  out('building', 1400, 560, `
    <rect x="0" y="372" width="1400" height="188" fill="#536552" opacity=".32"/>
    <rect x="0" y="372" width="1400" height="30" fill="#000" opacity=".12"/>
    <rect x="560" y="430" width="290" height="130" fill="url(#gl)" opacity=".9"/>
    <path d="M560 430 H850 M657 430 V560 M753 430 V560" stroke="#cfc6b2" stroke-width="5"/>
    <rect x="680" y="470" width="50" height="90" fill="#7b5a3c"/>
    ${cols}
    <rect x="0" y="0" width="1400" height="384" rx="6" fill="url(#fa)"/>
    <rect x="0" y="0" width="1400" height="24" fill="#cfc4ad"/>
    <rect x="0" y="362" width="1400" height="22" fill="#cfc4ad"/>
    ${wins}
    <rect x="1220" y="28" width="166" height="330" fill="#d8cfbb"/>${cobogo}
    <rect x="0" y="0" width="1400" height="384" rx="6" fill="none" stroke="#b9ad93" stroke-width="3"/>`,
    lin('fa', [[0, '#fbf8ef'], [1, '#ece4d2']]) + lin('gl', [[0, '#b5e2f5'], [1, '#6fb3d8']], 1, 1) + lin('co', [[0, '#f7f2e6'], [0.6, '#e6dfcc'], [1, '#c9bfa8']], 1, 0), 2);
  out('building_lights', 1400, 560, lit, lin('lt', [[0, '#fff2a8'], [1, '#ffc94d']]), 1);
}

// Ipê: tronco (cores próprias) + flores (tingíveis, para trocar a cor).
{
  out('ipe_trunk', 420, 460, `
    <path d="M196 460 Q186 360 204 280 Q214 230 200 190" stroke="url(#t)" stroke-width="34" fill="none" stroke-linecap="round"/>
    <path d="M202 220 Q160 170 100 150 M204 230 Q256 180 320 160 M200 190 Q196 130 220 80 M206 260 Q280 250 340 220 M198 250 Q130 240 80 210" stroke="#6b4a2e" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M190 440 Q184 360 196 300" stroke="#fff" stroke-width="5" fill="none" opacity=".15"/>`,
    lin('t', [[0, '#5b3d24'], [0.5, '#8a6440'], [1, '#5b3d24']], 1, 0), 2);
  const r = rng(5);
  let fl = '';
  for (let i = 0; i < 170; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const x = 210 + Math.cos(a) * d * 175;
    const y = 165 + Math.sin(a) * d * 110;
    const rr = 10 + r() * 12;
    fl += `<circle cx="${f(x)}" cy="${f(y + 3)}" r="${f(rr)}" fill="#a8a8a8"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="#e2e2e2"/><circle cx="${f(x - rr * 0.3)}" cy="${f(y - rr * 0.3)}" r="${f(rr * 0.45)}" fill="#ffffff"/>`;
  }
  let fallen = '';
  for (let i = 0; i < 40; i++) {
    const px = f(210 + (r() - 0.5) * 380);
    const py = f(446 + r() * 12);
    fallen += `<ellipse cx="${px}" cy="${py}" rx="7" ry="3.5" fill="#dcdcdc" transform="rotate(${f(r() * 60 - 30)} ${px} ${py})"/>`;
  }
  out('ipe_flowers', 420, 460, fallen + fl, '', 2);
}

out('bench', 220, 120, `
  <rect x="24" y="64" width="20" height="56" rx="3" fill="#b9b4aa"/><rect x="176" y="64" width="20" height="56" rx="3" fill="#a9a499"/>
  <rect x="30" y="8" width="10" height="56" fill="#8a8578"/><rect x="180" y="8" width="10" height="56" fill="#8a8578"/>
  <rect x="6" y="8" width="208" height="13" rx="4" fill="url(#w)" stroke="#7a4a26" stroke-width="2"/>
  <rect x="6" y="25" width="208" height="13" rx="4" fill="url(#w)" stroke="#7a4a26" stroke-width="2"/>
  <rect x="2" y="44" width="216" height="12" rx="4" fill="url(#w)" stroke="#7a4a26" stroke-width="2"/>
  <rect x="2" y="58" width="216" height="10" rx="4" fill="#a36a3d" stroke="#7a4a26" stroke-width="2"/>`,
  lin('w', [[0, '#d99a5f'], [1, '#b37a40']]), 3);

out('slide', 360, 330, `
  <rect x="40" y="40" width="12" height="290" rx="4" fill="#2f7de1"/><rect x="92" y="40" width="12" height="290" rx="4" fill="#2565c0"/>
  ${[100, 150, 200, 250, 300].map((y) => `<rect x="48" y="${y}" width="48" height="8" rx="3" fill="#2f7de1"/>`).join('')}
  <rect x="30" y="50" width="96" height="16" rx="6" fill="#ff7a59" stroke="#c2502f" stroke-width="2"/>
  <path d="M38 50 Q78 20 118 50" stroke="#ff7a59" stroke-width="8" fill="none"/>
  <path d="M112 58 Q200 90 250 210 Q270 270 340 298" stroke="#d9a500" stroke-width="40" fill="none" stroke-linecap="round"/>
  <path d="M112 58 Q200 90 250 210 Q270 270 340 298" stroke="url(#s)" stroke-width="30" fill="none" stroke-linecap="round"/>
  <rect x="300" y="300" width="12" height="30" fill="#2565c0"/><rect x="210" y="200" width="12" height="130" fill="#2565c0"/>`,
  lin('s', [[0, '#ffe066'], [1, '#ffc928']]), 2);

out('swing_frame', 300, 330, `
  <path d="M20 330 L70 22 L120 330 M180 330 L230 22 L280 330" stroke="url(#m)" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="50" y="12" width="200" height="18" rx="9" fill="#14984a" stroke="#0b6a32" stroke-width="2"/>`,
  lin('m', [[0, '#2bb562'], [1, '#14984a']], 1, 0), 2);
// Cordas mais compridas: o assento fica baixinho (≈236 abaixo da barra)
out('swing_seat', 80, 256, `<path d="M14 0 V236 M66 0 V236" stroke="#6b4a2e" stroke-width="4"/>
  <rect x="2" y="232" width="76" height="14" rx="5" fill="#e63946" stroke="#a3202c" stroke-width="2.5"/>`, '', 3);

out('lamp', 80, 330, `<rect x="36" y="40" width="9" height="290" rx="4" fill="url(#p)"/>
  <path d="M40 44 Q40 14 66 18" stroke="#3f4552" stroke-width="7" fill="none"/>
  <path d="M50 14 L80 14 L74 30 L56 30Z" fill="#3f4552"/><ellipse cx="65" cy="31" rx="9" ry="4" fill="#fff6c8"/>
  <rect x="28" y="318" width="25" height="12" rx="3" fill="#3f4552"/>`, lin('p', [[0, '#5a6170'], [1, '#3f4552']], 1, 0), 2);

// Cesta de basquete em duas camadas (mesmo quadro 240x420, pivô no pé do poste):
// atrás = poste, tabela e metade de trás do aro; frente = metade da frente do aro e a rede.
// Centro do aro em (120, 170) no quadro; boca do aro com raio 48.
const RIM = { cx: 120, cy: 170, rx: 48, ry: 12 };
out('hoop_back', 240, 420, `<rect x="110" y="150" width="20" height="270" rx="6" fill="url(#p)"/>
  <rect x="98" y="404" width="44" height="16" rx="5" fill="#3f4552"/>
  <rect x="18" y="14" width="204" height="138" rx="10" fill="#fdfdfd" stroke="#2f3a4a" stroke-width="6"/>
  <rect x="26" y="22" width="188" height="122" rx="6" fill="none" stroke="#9fb3c8" stroke-width="2" opacity=".6"/>
  <rect x="84" y="78" width="72" height="54" rx="3" fill="none" stroke="#e2641c" stroke-width="6"/>
  <path d="M40 30 L70 30 M40 40 L58 40" stroke="#dfe8f2" stroke-width="5" stroke-linecap="round"/>
  <rect x="112" y="150" width="16" height="16" fill="#9aa1ad"/>
  <path d="M${RIM.cx - RIM.rx} ${RIM.cy} A${RIM.rx} ${RIM.ry} 0 0 1 ${RIM.cx + RIM.rx} ${RIM.cy}" fill="none" stroke="#b9470f" stroke-width="6"/>`,
  lin('p', [[0, '#5a6170'], [1, '#3f4552']], 1, 0), 2);
{
  // rede: fios que descem do aro e se cruzam, afinando para baixo
  const n = 9;
  const top = (i) => [RIM.cx - RIM.rx + (2 * RIM.rx * i) / (n - 1), RIM.cy + Math.sin((Math.PI * i) / (n - 1)) * RIM.ry];
  const bot = (i) => [RIM.cx - 28 + (56 * i) / (n - 1), RIM.cy + 74];
  let net = '';
  for (let i = 0; i < n - 1; i++) {
    const [ax, ay] = top(i); const [bx, by] = bot(i + 1);
    const [cx, cy] = top(i + 1); const [dx, dy] = bot(i);
    net += `M${f(ax)} ${f(ay)} L${f(bx)} ${f(by)} M${f(cx)} ${f(cy)} L${f(dx)} ${f(dy)} `;
  }
  for (const k of [0.35, 0.7]) {
    const y = RIM.cy + 74 * k + RIM.ry * (1 - k) * 0.6;
    const hw = RIM.rx - (RIM.rx - 28) * k;
    net += `M${f(RIM.cx - hw)} ${f(y)} Q${RIM.cx} ${f(y + 8)} ${f(RIM.cx + hw)} ${f(y)} `;
  }
  out('hoop_front', 240, 420, `<path d="${net}" stroke="#ffffff" stroke-width="2.6" fill="none" opacity=".95" stroke-linecap="round"/>
    <path d="M${RIM.cx - RIM.rx} ${RIM.cy} A${RIM.rx} ${RIM.ry} 0 0 0 ${RIM.cx + RIM.rx} ${RIM.cy}" fill="none" stroke="#e2641c" stroke-width="7" stroke-linecap="round"/>`, '', 2);
}

out('sign', 180, 220, `<rect x="84" y="80" width="12" height="140" rx="3" fill="#4a5060"/>
  <rect x="8" y="8" width="164" height="84" rx="14" fill="#1f56c4" stroke="#123a8a" stroke-width="4"/>
  <text x="90" y="52" font-size="34" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial, sans-serif">SQS 308</text>
  <text x="90" y="80" font-size="20" font-weight="700" text-anchor="middle" fill="#cfe0ff" font-family="Arial, sans-serif">Bloco A</text>`, '', 2);

out('bush', 220, 110, `<g fill="url(#b)" stroke="#3e7f31" stroke-width="3">
  <circle cx="60" cy="62" r="42"/><circle cx="110" cy="48" r="48"/><circle cx="164" cy="64" r="40"/><rect x="20" y="62" width="182" height="46" rx="20"/></g>
  <circle cx="80" cy="50" r="5" fill="#ff9ec7"/><circle cx="130" cy="36" r="5" fill="#fff"/><circle cx="160" cy="62" r="5" fill="#ff9ec7"/><circle cx="104" cy="74" r="5" fill="#fff"/>`,
  lin('b', [[0, '#7cc35a'], [1, '#4f9a3d']]), 2);


// ======================================================= ÁGUA MINERAL (Parque Nacional)
// Fundo: chapada e mata de galeria ao longe.
{
  const r = rng(31);
  let trees = '';
  for (let i = 0; i < 46; i++) {
    const x = r() * 3000;
    const y = 255 + r() * 110;
    const s = 0.4 + r() * 0.45;
    const g = ['#7d9e45', '#6b8f3c', '#8aa94f'][i % 3];
    // arvorezinha torta do cerrado: tronco retorcido e copa achatada
    trees += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><path d="M0 0 Q-14 -30 6 -52 Q18 -66 8 -84 M4 -54 Q26 -60 34 -78" stroke="#5b3d24" stroke-width="9" fill="none" stroke-linecap="round"/>
      <ellipse cx="6" cy="-92" rx="48" ry="20" fill="${g}"/><ellipse cx="36" cy="-84" rx="26" ry="14" fill="${g}"/></g>`;
  }
  let galeria = '';
  for (let i = 0; i < 60; i++) {
    const x = 1500 + r() * 1500;
    galeria += `<circle cx="${f(x)}" cy="${f(222 + r() * 18)}" r="${f(22 + r() * 18)}" fill="${['#3f7a36', '#4a8a3c', '#356c2f'][i % 3]}"/>`;
  }
  out('am_far', 3000, 420, `
    <path d="M0 150 L380 150 Q440 120 520 118 L1200 112 Q1260 112 1300 140 L1500 160 L1500 420 L0 420Z" fill="#9cb7c9" opacity=".75"/>
    <path d="M1300 175 Q1700 120 2200 150 L2600 120 Q2700 110 2800 130 L3000 140 L3000 420 L1300 420Z" fill="#a9c2d2" opacity=".7"/>
    <path d="M0 220 Q500 170 1100 205 T2200 195 T3000 210 L3000 420 L0 420Z" fill="url(#h1)"/>
    ${galeria}
    <path d="M0 290 Q500 250 1000 285 T2000 275 T3000 285 L3000 420 L0 420Z" fill="url(#h2)"/>
    ${trees}`,
    lin('h1', [[0, '#b9c77a'], [1, '#9db663']]) + lin('h2', [[0, '#a8c262'], [1, '#8db04f']]), 1.5);
}

// Chão: capim do cerrado e trilha de terra vermelha (onde passam as bicicletas).
{
  const r = rng(37);
  const H = 330;
  // borda de cima e de baixo da trilha (y local; 670 + y = mundo)
  const top = (x) => 205 + Math.sin(x / 260) * 8 + Math.sin(x / 97) * 3;
  const bot = (x) => 312 + Math.sin(x / 300 + 1) * 6;
  let edgeT = 'M0 ' + f(top(0));
  let edgeB = '';
  for (let x = 0; x <= 3000; x += 50) edgeT += ` L${x} ${f(top(x))}`;
  for (let x = 3000; x >= 0; x -= 50) edgeB += ` L${x} ${f(bot(x))}`;
  let tufts = '';
  for (let i = 0; i < 260; i++) {
    const x = r() * 3000;
    const y = 10 + r() * 320;
    if (y > top(x) - 6 && y < bot(x) + 4) continue;
    const c = ['#c9b44e', '#9fae46', '#7e9c3a'][i % 3];
    tufts += `<path d="M${f(x)} ${f(y)} q-8 -14 -14 -20 M${f(x)} ${f(y)} q0 -14 2 -24 M${f(x)} ${f(y)} q8 -12 14 -18" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  }
  let pebbles = '';
  for (let i = 0; i < 120; i++) {
    const x = r() * 3000;
    const y = top(x) + 10 + r() * (bot(x) - top(x) - 20);
    pebbles += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2 + r() * 5)}" ry="${f(1.5 + r() * 2.5)}" fill="${r() < 0.5 ? '#9a4a2a' : '#e0a27a'}" opacity=".7"/>`;
  }
  let tracks = '';
  for (const k of [0.38, 0.62]) {
    let d = '';
    for (let x = 0; x <= 3000; x += 60) d += `${x ? 'L' : 'M'}${x} ${f(top(x) + (bot(x) - top(x)) * k)} `;
    tracks += `<path d="${d}" stroke="#a5532f" stroke-width="3" fill="none" opacity=".45" stroke-dasharray="26 14"/>`;
  }
  let flowers = '';
  for (let i = 0; i < 60; i++) {
    const x = r() * 3000;
    const y = 15 + r() * 170;
    flowers += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.5 + r() * 2.5)}" fill="${['#ffffff', '#ffd23f', '#c77dff'][i % 3]}"/>`;
  }
  out('am_ground', 3000, H, `
    <rect width="3000" height="${H}" fill="url(#g)"/>
    <rect width="3000" height="12" fill="#d8d58a" opacity=".5"/>
    ${tufts}
    <path d="${edgeT}${edgeB}Z" fill="url(#t)"/>
    <path d="${edgeT}" stroke="#b9663a" stroke-width="4" fill="none" opacity=".6"/>
    ${tracks}${pebbles}${flowers}`,
    lin('g', [[0, '#b8c45e'], [1, '#8fae47']]) + lin('t', [[0, '#d8794a'], [1, '#c0582f']]), 1.5);
}

// Piscina de água mineral (corrente, cristalina) com borda de pedra.
{
  const W = 700;
  const H = 150;
  let stones = '';
  const r = rng(41);
  for (let x = 6; x < W - 6; x += 26 + r() * 10) stones += `<ellipse cx="${f(x)}" cy="${f(16 + r() * 4)}" rx="${f(16 + r() * 6)}" ry="${f(10 + r() * 3)}" fill="${['#cfc3a8', '#bfb293', '#d9cfb6'][Math.floor(r() * 3)]}" stroke="#8d8068" stroke-width="2"/>`;
  let glints = '';
  for (let i = 0; i < 26; i++) {
    const x = 40 + r() * (W - 80);
    const y = 40 + r() * 70;
    glints += `<path d="M${f(x)} ${f(y)} q10 -4 20 0" stroke="#ffffff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>`;
  }
  out('am_pool', W, H, `
    <path d="M14 22 L${W - 14} 22 L${W - 4} ${H - 18} L4 ${H - 18}Z" fill="url(#w)"/>
    <path d="M20 30 L${W - 20} 30 L${W - 20} 44 L20 44Z" fill="#2c7fa8" opacity=".25"/>
    ${glints}
    ${stones}`,
    lin('w', [[0, '#3fb4d8'], [1, '#7fd8ec']]), 2);
  let front = '';
  for (let x = 8; x < W - 4; x += 24 + r() * 8) front += `<ellipse cx="${f(x)}" cy="${f(H - 14 + r() * 3)}" rx="${f(15 + r() * 6)}" ry="${f(9 + r() * 3)}" fill="${['#cfc3a8', '#bfb293', '#d9cfb6'][Math.floor(r() * 3)]}" stroke="#8d8068" stroke-width="2"/>`;
  out('am_pool_front', W, H, `${front}
    <path d="M${W - 120} ${H - 18} V${H - 64} M${W - 92} ${H - 18} V${H - 64} M${W - 120} ${H - 30} H${W - 92} M${W - 120} ${H - 46} H${W - 92}" stroke="#c7ced6" stroke-width="5" stroke-linecap="round"/>`, '', 2);
}

// Buriti (palmeira das veredas)
out('buriti', 260, 560, `<path d="M128 560 Q122 300 132 150" stroke="url(#tr)" stroke-width="22" fill="none" stroke-linecap="round"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M132 160 l0 0" />`).join('')}
  <g stroke="#2f6e2c" stroke-width="3" fill="url(#lf)">
    ${[[-160, 40], [-120, -10], [-70, -40], [-20, -55], [30, -50], [80, -30], [130, 10], [170, 50]].map(([a, b]) => `<path d="M132 150 Q${132 + a * 0.5} ${150 + b - 50} ${132 + a} ${150 + b} Q${132 + a * 0.55} ${150 + b - 20} 132 150Z"/>`).join('')}
  </g>
  <g fill="#8a4b22"><circle cx="118" cy="168" r="8"/><circle cx="134" cy="172" r="8"/><circle cx="148" cy="166" r="8"/><circle cx="126" cy="182" r="7"/><circle cx="142" cy="184" r="7"/></g>`,
  lin('tr', [[0, '#8a7a62'], [1, '#6c5c45']], 1, 0) + lin('lf', [[0, '#5fae4a'], [1, '#3d8a35']]), 2);

// Árvore torta do cerrado (casca grossa e galhos retorcidos)
out('arvore_torta', 320, 400, `<g stroke="#3e2a18" stroke-width="3" stroke-linejoin="round">
    <path d="M150 400 Q132 340 158 300 Q182 262 150 226 Q132 204 150 176 L172 182 Q158 206 176 228 Q206 268 178 306 Q160 342 178 400Z" fill="url(#bk)"/>
    <path d="M160 232 Q120 210 96 176 L108 168 Q132 198 170 218Z" fill="url(#bk)"/>
    <path d="M172 252 Q220 236 238 196 L250 204 Q232 248 178 268Z" fill="url(#bk)"/></g>
  <g fill="none" stroke="#2d1e12" stroke-width="2" opacity=".5"><path d="M156 380 q8 -10 2 -22 M166 330 q10 -8 4 -20 M160 270 q-8 -10 0 -20"/></g>
  <g stroke="#4c6b2a" stroke-width="3">
    <ellipse cx="96" cy="160" rx="70" ry="34" fill="#7fa543"/><ellipse cx="162" cy="150" rx="64" ry="38" fill="#8db34c"/>
    <ellipse cx="246" cy="182" rx="60" ry="30" fill="#7fa543"/><ellipse cx="210" cy="130" rx="44" ry="26" fill="#98bd55"/></g>`,
  lin('bk', [[0, '#8c6a4a'], [1, '#6a4c32']], 1, 0), 2);

// Pequizeiro (copa redonda, flores claras e pequis)
out('pequizeiro', 340, 400, `<path d="M162 400 Q156 330 170 270 M168 300 Q130 270 112 240 M170 290 Q214 262 232 232" stroke="#5b3d24" stroke-width="20" fill="none" stroke-linecap="round"/>
  <g stroke="#3f6a26" stroke-width="3"><ellipse cx="170" cy="170" rx="150" ry="92" fill="url(#c)"/><ellipse cx="110" cy="140" rx="70" ry="56" fill="#78b04a"/><ellipse cx="228" cy="130" rx="74" ry="58" fill="#86bd52"/></g>
  <g fill="#c9d64a" stroke="#6f7a1f" stroke-width="2"><circle cx="96" cy="196" r="11"/><circle cx="196" cy="214" r="11"/><circle cx="252" cy="182" r="11"/><circle cx="150" cy="120" r="10"/></g>
  <g fill="#fff6d8"><circle cx="128" cy="96" r="6"/><circle cx="214" cy="92" r="6"/><circle cx="70" cy="160" r="6"/><circle cx="276" cy="150" r="6"/></g>`,
  lin('c', [[0, '#7bb34d'], [1, '#5c963c']]), 2);

out('cupinzeiro', 130, 160, `<path d="M10 160 Q14 90 40 50 Q56 20 66 6 Q80 22 92 50 Q118 96 122 160Z" fill="url(#m)" stroke="#6e3417" stroke-width="3"/>
  <path d="M40 120 q10 -6 20 0 M70 90 q8 -5 16 0 M52 70 q6 -4 12 0" stroke="#7a3a1a" stroke-width="3" fill="none" opacity=".6"/>
  <circle cx="60" cy="104" r="5" fill="#5a2a12"/><circle cx="84" cy="130" r="4" fill="#5a2a12"/>`,
  lin('m', [[0, '#d48552'], [1, '#a95a30']], 1, 0), 2);

out('canela_ema', 90, 170, `<path d="M45 170 Q40 120 48 70 M48 110 Q28 90 22 66 M47 92 Q66 76 70 54" stroke="#4a4038" stroke-width="7" fill="none" stroke-linecap="round"/>
  <g fill="#8b6bd8" stroke="#5a3f9e" stroke-width="2"><circle cx="48" cy="62" r="11"/><circle cx="22" cy="58" r="9"/><circle cx="70" cy="46" r="9"/></g>
  <g fill="#6f8f3a"><path d="M48 70 l-8 -4 l8 -2Z M22 66 l-6 -2 l6 -3Z"/></g>`, '', 2);

out('capim', 130, 70, `<g stroke-width="3" fill="none" stroke-linecap="round">
  ${[...Array(14)].map((_, i) => `<path d="M${30 + i * 5} 70 q${(i - 7) * 4} -30 ${(i - 7) * 7} -${40 + (i % 4) * 7}" stroke="${['#c9b44e', '#a6b24a', '#d8c766'][i % 3]}"/>`).join('')}</g>`, '', 2);

// Portal de madeira na entrada
out('am_portal', 560, 380, `<g stroke="#4a2e18" stroke-width="4" stroke-linejoin="round">
    <rect x="40" y="70" width="34" height="310" fill="url(#wd)"/><rect x="486" y="70" width="34" height="310" fill="url(#wd)"/>
    <rect x="16" y="40" width="528" height="40" rx="8" fill="url(#wd)"/>
    <rect x="70" y="96" width="420" height="96" rx="12" fill="#f4e6c4"/></g>
  <text x="280" y="134" font-size="25" font-weight="900" text-anchor="middle" fill="#2f5a2a" font-family="Arial, sans-serif">PARQUE NACIONAL DE BRASÍLIA</text>
  <text x="280" y="174" font-size="34" font-weight="900" text-anchor="middle" fill="#1e6f9a" font-family="Arial, sans-serif">ÁGUA MINERAL</text>
  <path d="M90 196 Q110 230 96 260 M470 196 Q450 230 464 260" stroke="#4f8d3d" stroke-width="6" fill="none" stroke-linecap="round"/>
  <g fill="#6aa84f"><ellipse cx="96" cy="230" rx="14" ry="8"/><ellipse cx="464" cy="230" rx="14" ry="8"/></g>`,
  lin('wd', [[0, '#a8794c'], [1, '#7f5530']], 1, 0), 2);

// Quiosque (picolé e água de coco)
out('am_quiosque', 380, 330, `<g stroke="#4a2e18" stroke-width="4" stroke-linejoin="round">
    <rect x="40" y="120" width="300" height="200" fill="#f1dcb0"/>
    <rect x="40" y="220" width="300" height="100" fill="url(#wd)"/>
    <path d="M10 126 L190 20 L370 126Z" fill="#c0582f"/>
    <rect x="70" y="140" width="240" height="70" fill="#6cc3e4"/></g>
  <path d="M14 126 L190 22 L366 126" stroke="#8e3a1c" stroke-width="6" fill="none"/>
  <text x="190" y="104" font-size="26" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial, sans-serif">LANCHE</text>
  <g><rect x="96" y="160" width="16" height="36" rx="7" fill="#f06cb4"/><rect x="122" y="156" width="16" height="40" rx="7" fill="#ffd23f"/><rect x="148" y="160" width="16" height="36" rx="7" fill="#2bb562"/>
  <ellipse cx="236" cy="184" rx="26" ry="22" fill="#4f8d3d" stroke="#2f5a2a" stroke-width="3"/><path d="M236 162 l10 -10" stroke="#e8f5d0" stroke-width="4"/></g>`,
  lin('wd', [[0, '#a8794c'], [1, '#7f5530']]), 2);

out('am_trilha', 190, 230, `<rect x="88" y="70" width="14" height="160" rx="3" fill="#7f5530" stroke="#4a2e18" stroke-width="3"/>
  <path d="M8 18 L160 18 L184 50 L160 82 L8 82Z" fill="#f4e6c4" stroke="#4a2e18" stroke-width="4" stroke-linejoin="round"/>
  <text x="88" y="45" font-size="19" font-weight="900" text-anchor="middle" fill="#7a3a1a" font-family="Arial, sans-serif">TRILHA</text>
  <text x="88" y="70" font-size="17" font-weight="800" text-anchor="middle" fill="#2f5a2a" font-family="Arial, sans-serif">Cristal Água</text>`, '', 2);

out('am_placa_macaco', 170, 230, `<rect x="78" y="100" width="14" height="130" rx="3" fill="#7f5530" stroke="#4a2e18" stroke-width="3"/>
  <rect x="8" y="8" width="154" height="106" rx="12" fill="#ffd23f" stroke="#6b4a10" stroke-width="4"/>
  <circle cx="54" cy="56" r="26" fill="#8a5a36" stroke="#3e2512" stroke-width="3"/><ellipse cx="54" cy="62" rx="17" ry="14" fill="#e6c09a"/>
  <circle cx="47" cy="56" r="3.5" fill="#222"/><circle cx="61" cy="56" r="3.5" fill="#222"/><path d="M48 68 q6 4 12 0" stroke="#3e2512" stroke-width="2.5" fill="none"/>
  <path d="M30 32 l48 48" stroke="#e63946" stroke-width="7" stroke-linecap="round"/><circle cx="54" cy="56" r="34" fill="none" stroke="#e63946" stroke-width="7"/>
  <text x="122" y="52" font-size="17" font-weight="900" text-anchor="middle" fill="#3e2512" font-family="Arial, sans-serif">NÃO</text>
  <text x="122" y="72" font-size="13" font-weight="800" text-anchor="middle" fill="#3e2512" font-family="Arial, sans-serif">DÊ</text>
  <text x="122" y="92" font-size="13" font-weight="800" text-anchor="middle" fill="#3e2512" font-family="Arial, sans-serif">COMIDA</text>`, '', 2);

out('bike_rack', 280, 80, `<g fill="none" stroke="#8a929c" stroke-width="7" stroke-linecap="round">
  ${[40, 100, 160, 220].map((x) => `<path d="M${x} 78 V30 Q${x} 10 ${x + 20} 10 Q${x + 40} 10 ${x + 40} 30 V78"/>`).join('')}</g>
  <rect x="10" y="72" width="260" height="8" rx="3" fill="#6b727c"/>`, '', 2);

// Bicicleta infantil: quadro claro (colorido por tint) + roda separada (gira).
// Quadro 200x130, chão em y=130; rodas em (50, 94) e (150, 94) com raio 34; selim em (78, 50).
out('bike_frame', 200, 130, `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M50 94 L84 60 L138 60 L100 98 Z" stroke="#ffffff" stroke-width="9"/>
    <path d="M50 94 L100 98 M138 60 L150 94 M84 60 L76 52 M138 60 L132 30" stroke="#ffffff" stroke-width="9"/>
    <path d="M50 94 L84 60 L138 60 L100 98 Z M50 94 L100 98 M138 60 L150 94 M84 60 L76 52 M138 60 L132 30" stroke="#000" stroke-width="2.5" opacity=".35"/></g>
  <path d="M62 50 Q78 42 96 48 Q90 56 66 56Z" fill="#2b2b2b"/>
  <path d="M120 26 Q132 22 148 30" stroke="#2b2b2b" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="100" cy="98" r="9" fill="#3a3a3a"/><path d="M100 98 L112 112 M106 112 L118 112" stroke="#3a3a3a" stroke-width="4" stroke-linecap="round"/>
  <path d="M40 86 Q50 70 64 78" stroke="#ffffff" stroke-width="5" fill="none" opacity=".9"/>`, '', 3);
out('bike_wheel', 72, 72, `<circle cx="36" cy="36" r="32" fill="none" stroke="#2b2b2b" stroke-width="7"/>
  <circle cx="36" cy="36" r="27" fill="none" stroke="#9aa1ad" stroke-width="2"/>
  <g stroke="#c7ced6" stroke-width="2">${[0, 30, 60, 90, 120, 150].map((a) => `<path d="M36 36 L${f(36 + Math.cos((a * Math.PI) / 180) * 27)} ${f(36 + Math.sin((a * Math.PI) / 180) * 27)} M36 36 L${f(36 - Math.cos((a * Math.PI) / 180) * 27)} ${f(36 - Math.sin((a * Math.PI) / 180) * 27)}"/>`).join('')}</g>
  <circle cx="36" cy="36" r="5" fill="#6b727c"/><path d="M14 22 q4 -6 10 -9" stroke="#fff" stroke-width="3" opacity=".5" fill="none"/>`, '', 3);

// =================================================================== ESPLANADA
// Esplanada dos Ministérios → Congresso → Praça dos Três Poderes (mundo de 3400).
{
  const r = rng(53);
  // Ministérios: blocos que diminuem em direção ao Congresso (perspectiva)
  let min = '';
  for (let i = 0; i < 9; i++) {
    const s = 1 - i * 0.085;
    const x = 40 + i * 132;
    const w = 112 * s;
    const h = 150 * s;
    const y = 300 - h;
    let win = '';
    for (let k = 1; k < 9; k++) win += `<path d="M${f(x + 4)} ${f(y + k * h / 9)} H${f(x + w - 4)}" stroke="#8fa7a0" stroke-width="${f(2.2 * s)}"/>`;
    min += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#dfe6df"/><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(6 * s)}" fill="#c3cdc4"/>${win}
      <rect x="${f(x + w)}" y="${f(y + 4)}" width="${f(16 * s)}" height="${f(h - 4)}" fill="#c6d0c8"/>`;
  }
  // Palácio do Planalto e STF ao longe (colunas brancas)
  const palace = (x, w, cols) => {
    let c = `<rect x="${x}" y="262" width="${w}" height="12" fill="#f4f3ee"/><rect x="${x + 10}" y="274" width="${w - 20}" height="22" fill="#8ea6b4"/><rect x="${x}" y="296" width="${w}" height="6" fill="#f4f3ee"/>`;
    for (let i = 0; i <= cols; i++) {
      const cx = x + (i * w) / cols;
      c += `<path d="M${f(cx - 6)} 262 Q${f(cx)} 284 ${f(cx - 6)} 302 L${f(cx + 6)} 302 Q${f(cx)} 284 ${f(cx + 6)} 262Z" fill="#ffffff" stroke="#d6d6d0" stroke-width="1"/>`;
    }
    return c;
  };
  let trees = '';
  for (let i = 0; i < 30; i++) {
    const x = r() * 3400;
    trees += `<circle cx="${f(x)}" cy="${f(300 + r() * 8)}" r="${f(10 + r() * 10)}" fill="${['#5f9a45', '#6aa84f', '#4f8a3c'][i % 3]}"/>`;
  }
  out('es_far', 3400, 420, `
    <path d="M0 230 Q800 190 1700 215 T3400 205 L3400 420 L0 420Z" fill="#a9c3d3" opacity=".7"/>
    <path d="M0 270 Q900 245 1700 262 T3400 258 L3400 420 L0 420Z" fill="url(#h1)"/>
    ${min}
    ${palace(2380, 300, 8)}${palace(3020, 220, 6)}
    ${trees}
    <rect y="300" width="3400" height="120" fill="url(#h2)"/>`,
    lin('h1', [[0, '#b7cf86'], [1, '#9cc06a']]) + lin('h2', [[0, '#8fc160'], [1, '#7cb553']]), 1.5);

  // Chão: gramado listrado + calçada de concreto; a praça (direita) é toda calçada.
  const H = 330;
  let stripes = '';
  for (let x = -400; x < 2500; x += 120) stripes += `<path d="M${x} 0 L${x + 60} 0 L${x + 260} ${H} L${x + 200} ${H}Z" fill="#8cc95f" opacity=".55"/>`;
  let joints = '';
  for (let x = 0; x < 3400; x += 90) joints += `<path d="M${x} 205 L${x - 14} 312" stroke="#b9b9b0" stroke-width="2"/>`;
  let praca = '';
  for (let y = 12; y < 205; y += 38) for (let x = 2440 + (y % 76 ? 45 : 0); x < 3400; x += 90) praca += `<rect x="${x}" y="${y}" width="86" height="34" fill="#ecebe4" stroke="#d2d1c8" stroke-width="2"/>`;
  out('es_ground', 3400, H, `
    <rect width="3400" height="${H}" fill="url(#g)"/>
    ${stripes}
    <path d="M2420 0 L3400 0 L3400 205 L2380 205Z" fill="#e4e3dc"/>${praca}
    <rect y="205" width="3400" height="107" fill="url(#c)"/>
    <rect y="203" width="3400" height="6" fill="#cfcfc6"/><rect y="310" width="3400" height="6" fill="#bdbdb4"/>
    ${joints}`,
    lin('g', [[0, '#7dbb52'], [1, '#6aa944']]) + lin('c', [[0, '#e9e8e1'], [1, '#d9d8cf']]), 1.5);
}

// Congresso Nacional: plataforma, rampa e as duas torres. 1300x720, chão em y=720.
{
  let win = '';
  for (let y = 60; y < 545; y += 17) win += `<rect x="580" y="${y}" width="50" height="7" fill="#9cc7dc"/><rect x="670" y="${y}" width="50" height="7" fill="#8fbcd2"/>`;
  out('es_congresso', 1300, 720, `
    <path d="M40 720 L240 560 L290 560 L100 720Z" fill="#e6e4dc" stroke="#c9c7bd" stroke-width="3"/>
    <rect x="200" y="556" width="1060" height="100" fill="#f6f5f0" stroke="#d8d6cc" stroke-width="3"/>
    <rect x="200" y="556" width="1060" height="12" fill="#e2e0d6"/>
    <rect x="222" y="590" width="1016" height="34" fill="#5c7480"/>
    <path d="M222 590 H1238" stroke="#8fb3c4" stroke-width="3"/>
    <rect x="240" y="656" width="980" height="64" fill="#d9d7ce"/>
    ${[...Array(15)].map((_, i) => `<rect x="${262 + i * 66}" y="660" width="14" height="60" fill="#c4c2b8"/>`).join('')}
    <rect x="570" y="40" width="70" height="518" fill="#f1f3f4" stroke="#cfd5d8" stroke-width="3"/>
    <rect x="660" y="40" width="70" height="518" fill="#e3e8ea" stroke="#cfd5d8" stroke-width="3"/>
    <rect x="636" y="210" width="28" height="56" fill="#d3dadd" stroke="#bfc8cc" stroke-width="2"/>
    ${win}
    <rect x="570" y="40" width="70" height="8" fill="#d7dcdf"/><rect x="660" y="40" width="70" height="8" fill="#cbd2d5"/>`, '', 1.5);
  // Janelas acesas das torres (camada de luz à noite)
  let lit = '';
  const r = rng(77);
  for (let y = 60; y < 545; y += 17) {
    if (r() < 0.55) lit += `<rect x="580" y="${y}" width="50" height="7" fill="#ffd966"/>`;
    if (r() < 0.55) lit += `<rect x="670" y="${y}" width="50" height="7" fill="#ffd966"/>`;
  }
  out('es_congresso_luz', 1300, 720, lit, '', 1.5);
}
// Cúpula do Senado (virada para baixo) e prato da Câmara (virado para cima)
out('es_cupula', 260, 120, `<path d="M10 118 Q14 12 130 10 Q246 12 250 118Z" fill="url(#d)" stroke="#cfcdc2" stroke-width="4"/>
  <path d="M60 60 Q90 30 130 26" stroke="#ffffff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".9"/>`,
  rad('d', [[0, '#ffffff'], [1, '#e2e0d6']], 0.4, 0.3, 0.8), 2);
out('es_prato', 320, 130, `<rect x="140" y="96" width="40" height="34" fill="#e2e0d6" stroke="#c9c7bd" stroke-width="3"/>
  <path d="M8 22 Q40 110 160 110 Q280 110 312 22Z" fill="url(#p)" stroke="#cfcdc2" stroke-width="4"/>
  <ellipse cx="160" cy="22" rx="152" ry="16" fill="#eceae2" stroke="#cfcdc2" stroke-width="4"/>
  <path d="M40 46 Q80 90 150 96" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`,
  lin('p', [[0, '#f8f7f2'], [1, '#dddbd1']]), 2);
// Espelho d'água em frente ao Congresso
out('es_espelho', 1100, 70, `<path d="M20 4 H1080 L1096 66 H4Z" fill="url(#w)" stroke="#c9c7bd" stroke-width="4"/>
  ${[...Array(18)].map((_, i) => `<path d="M${60 + i * 56} ${22 + (i % 3) * 12} q12 -4 24 0" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`).join('')}`,
  lin('w', [[0, '#5fb6d6'], [1, '#9ad8ea']]), 2);

// Mastro da Bandeira (Praça dos Três Poderes). 80x820, chão em y=820, topo em (40,10).
out('es_mastro', 80, 820, `<path d="M34 10 L46 10 L52 760 L28 760Z" fill="url(#m)" stroke="#8a929c" stroke-width="2"/>
  <circle cx="40" cy="10" r="9" fill="#d7dce2" stroke="#8a929c" stroke-width="2"/>
  <path d="M4 820 L14 760 L66 760 L76 820Z" fill="#d9d7ce" stroke="#b5b3a9" stroke-width="3"/>`,
  lin('m', [[0, '#9aa3ad'], [0.5, '#e9edf1'], [1, '#8a939d']], 1, 0), 2);
// Bandeira do Brasil 300x210 (ondula com malha no jogo)
{
  let stars = '';
  const r = rng(5);
  for (let i = 0; i < 21; i++) stars += `<circle cx="${f(150 + (r() - 0.5) * 80)}" cy="${f(118 + r() * 30)}" r="${f(1.6 + r() * 1.4)}" fill="#fff"/>`;
  out('es_bandeira', 300, 210, `<rect width="300" height="210" fill="#009c3b"/>
    <path d="M24 105 L150 18 L276 105 L150 192Z" fill="#ffdf00"/>
    <circle cx="150" cy="105" r="54" fill="#002776"/>
    <path d="M98 94 Q150 80 202 112 L200 124 Q150 92 99 106Z" fill="#fff"/>
    <text x="150" y="108" font-size="8.5" font-weight="900" text-anchor="middle" fill="#009c3b" font-family="Arial, sans-serif" transform="rotate(9 150 104)">ORDEM E PROGRESSO</text>
    ${stars}`, '', 2);
}
// Os Candangos (dois guerreiros esguios de bronze sobre pedestal) — desenho estilizado próprio
out('es_candangos', 240, 360, `<rect x="40" y="300" width="160" height="60" rx="4" fill="#cfcdc5" stroke="#a9a79e" stroke-width="3"/>
  <g fill="url(#b)" stroke="#3e2a14" stroke-width="3" stroke-linejoin="round">
    <path d="M76 300 L88 170 Q84 120 96 96 L104 96 Q114 124 108 170 L112 300 L100 300 L98 200 L92 200 L88 300Z"/>
    <circle cx="100" cy="80" r="16"/>
    <path d="M142 300 L148 170 Q142 120 152 96 L160 96 Q172 124 166 170 L170 300 L158 300 L156 200 L150 200 L146 300Z"/>
    <circle cx="156" cy="80" r="16"/>
    <path d="M104 120 Q86 140 90 168 L96 166 Q96 144 110 128Z M152 120 Q172 140 166 168 L160 166 Q160 144 146 128Z"/></g>
  <path d="M62 300 L66 30 M196 300 L190 30" stroke="#4a3418" stroke-width="5" stroke-linecap="round"/>
  <path d="M96 100 Q100 150 98 200 M154 100 Q158 150 156 200" stroke="#c99a5c" stroke-width="3" fill="none" opacity=".7"/>`,
  lin('b', [[0, '#a8743c'], [1, '#6e4a22']], 1, 0), 2);
// Pombal (concreto) com buracos dos pombos
out('es_pombal', 180, 380, `<path d="M20 380 L34 40 Q40 10 90 10 Q140 10 146 40 L160 380 L118 380 L112 120 Q110 80 90 80 Q70 80 68 120 L62 380Z" fill="url(#c)" stroke="#a6a59d" stroke-width="4" stroke-linejoin="round"/>
  <g fill="#4b4a46">${[[52, 60], [80, 40], [108, 44], [128, 66], [48, 150], [134, 160]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="9"/>`).join('')}</g>`,
  lin('c', [[0, '#ecebe4'], [1, '#cfcec6']], 1, 0), 2);
// Carrinho de pipoca
out('es_pipoqueiro', 240, 300, `<path d="M120 20 L120 120" stroke="#7a7a7a" stroke-width="6"/>
  <path d="M20 70 Q120 -10 220 70Z" fill="#e63946" stroke="#8a1c24" stroke-width="3"/>
  ${[0, 1, 2, 3].map((i) => `<path d="M120 30 Q${f(50 + i * 47)} 46 ${f(36 + i * 56)} 70 L${f(64 + i * 56)} 70Z" fill="#fff" opacity=".9"/>`).join('')}
  <g stroke="#5b1a1f" stroke-width="3" stroke-linejoin="round">
    <rect x="50" y="120" width="140" height="80" rx="6" fill="#dff3fb" opacity=".95"/>
    <rect x="40" y="200" width="160" height="58" rx="6" fill="#e63946"/></g>
  <g fill="#fff3c4" stroke="#e0b44a" stroke-width="1.5">${[...Array(26)].map((_, i) => `<circle cx="${62 + (i * 37) % 118}" cy="${172 + ((i * 13) % 24)}" r="8"/>`).join('')}</g>
  <text x="120" y="238" font-size="24" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial, sans-serif">PIPOCA</text>
  <circle cx="70" cy="272" r="24" fill="#3a3a3a"/><circle cx="70" cy="272" r="9" fill="#bbb"/><circle cx="178" cy="272" r="24" fill="#3a3a3a"/><circle cx="178" cy="272" r="9" fill="#bbb"/>
  <path d="M200 214 L232 196" stroke="#555" stroke-width="7" stroke-linecap="round"/>`, '', 2);
// Itens novos: saquinho de pipoca e câmera
out('item_pipoca', 54, 80, `<path d="M8 30 L46 30 L40 78 L14 78Z" fill="#fff" stroke="#9a1c24" stroke-width="2.5"/>
  <path d="M16 30 L19 78 M27 30 L27 78 M38 30 L35 78" stroke="#e63946" stroke-width="5"/>
  <g fill="#fff3c4" stroke="#e0b44a" stroke-width="1.5"><circle cx="14" cy="26" r="8"/><circle cx="27" cy="18" r="9"/><circle cx="40" cy="25" r="8"/><circle cx="21" cy="12" r="6"/><circle cx="34" cy="10" r="6"/></g>`, '', 3);
out('item_camera', 70, 54, `<rect x="4" y="12" width="62" height="40" rx="8" fill="#3a3f47" stroke="#1d2026" stroke-width="2.5"/>
  <rect x="14" y="5" width="18" height="10" rx="3" fill="#3a3f47" stroke="#1d2026" stroke-width="2"/>
  <circle cx="38" cy="32" r="14" fill="#1d2026" stroke="#c7ced6" stroke-width="3"/><circle cx="34" cy="28" r="4" fill="#8fd3ff"/>
  <rect x="52" y="17" width="9" height="6" rx="2" fill="#ffd23f"/>`, '', 3);
// Pombos: em pé, bicando e voando (2 quadros). 80x70, pés em y=66, virado para a direita.
{
  const body = (head) => `<path d="M10 40 L2 34 L4 46Z" fill="#7d8391"/>
    <ellipse cx="34" cy="44" rx="24" ry="15" fill="#a7adb9" stroke="#4d5260" stroke-width="2.5"/>
    <path d="M18 40 Q32 30 46 42 Q34 50 18 46Z" fill="#8a909e"/><path d="M22 44 h14 M24 48 h12" stroke="#4d5260" stroke-width="2"/>
    <path d="M30 58 l-2 8 M40 58 l2 8" stroke="#e8743b" stroke-width="3.5" stroke-linecap="round"/>${head}`;
  const headUp = `<path d="M44 40 Q48 24 56 22 L60 40Z" fill="#6e8a7e"/><path d="M46 38 Q50 30 58 32" stroke="#a46bc2" stroke-width="4" fill="none"/>
    <circle cx="58" cy="20" r="10" fill="#9ea4b0" stroke="#4d5260" stroke-width="2.5"/><circle cx="61" cy="18" r="2.6" fill="#e8743b"/><circle cx="61" cy="18" r="1.2" fill="#111"/>
    <path d="M67 20 L75 23 L67 25Z" fill="#3b3b3b"/>`;
  const headDown = `<path d="M46 42 Q56 44 60 54 L52 56Z" fill="#6e8a7e"/>
    <circle cx="62" cy="54" r="10" fill="#9ea4b0" stroke="#4d5260" stroke-width="2.5"/><circle cx="65" cy="52" r="2.6" fill="#e8743b"/><circle cx="65" cy="52" r="1.2" fill="#111"/>
    <path d="M70 58 L74 66 L66 62Z" fill="#3b3b3b"/>`;
  out('pombo_a', 80, 70, body(headUp), '', 3);
  out('pombo_b', 80, 70, body(headDown), '', 3);
  const wing = (up) => up
    ? `<path d="M26 38 Q18 6 40 0 Q44 20 44 38Z" fill="#c3c8d2" stroke="#4d5260" stroke-width="2.5"/><path d="M30 10 l6 2 M28 20 l8 2" stroke="#4d5260" stroke-width="2"/>`
    : `<path d="M24 46 Q14 66 34 70 Q42 58 44 46Z" fill="#c3c8d2" stroke="#4d5260" stroke-width="2.5"/>`;
  const fly = (up) => `<path d="M10 40 L0 34 L2 48Z" fill="#7d8391"/>
    <ellipse cx="34" cy="42" rx="24" ry="13" fill="#a7adb9" stroke="#4d5260" stroke-width="2.5"/>${headUp.replace(/translate/, '')}${wing(up)}`;
  out('pombo_voo1', 80, 70, fly(true), '', 3);
  out('pombo_voo2', 80, 70, fly(false), '', 3);
}

// =================================================================== LAGO PARANOÁ
// Margem do Lago Sul com a Ponte JK ao fundo, água, prainha. Mundo de 3400.
{
  const r = rng(61);
  // cidade/casas e árvores na outra margem
  let shore = '';
  for (let i = 0; i < 40; i++) {
    const x = r() * 3400;
    shore += `<circle cx="${f(x)}" cy="${f(236 + r() * 8)}" r="${f(12 + r() * 14)}" fill="${['#5f9a45', '#6aa84f', '#4f8a3c'][i % 3]}"/>`;
  }
  for (let i = 0; i < 22; i++) {
    const x = r() * 3400;
    const w = 22 + r() * 30;
    const h = 12 + r() * 20;
    shore += `<rect x="${f(x)}" y="${f(240 - h)}" width="${f(w)}" height="${f(h)}" fill="#f1efe8"/><path d="M${f(x - 3)} ${f(240 - h)} L${f(x + w / 2)} ${f(232 - h)} L${f(x + w + 3)} ${f(240 - h)}Z" fill="#c9714a"/>`;
  }
  // Ponte JK: tabuleiro reto + três arcos que cruzam o tabuleiro
  const cubic = (p0, p1, p2, p3, t) => [0, 1].map((k) => (1 - t) ** 3 * p0[k] + 3 * (1 - t) ** 2 * t * p1[k] + 3 * (1 - t) * t * t * p2[k] + t ** 3 * p3[k]);
  const DECK = 262;
  let arches = '';
  let cables = '';
  let lights = '';
  for (let i = 0; i < 3; i++) {
    const sx = 1050 + i * 430;
    const ex = sx + 470;
    const p0 = [sx, DECK + 46];
    const p1 = [sx + 100, 30];
    const p2 = [ex - 140, -4];
    const p3 = [ex, DECK + 10];
    for (let t = 0.08; t < 0.96; t += 0.035) {
      const [x, y] = cubic(p0, p1, p2, p3, t);
      if (y < DECK - 4) cables += `<path d="M${f(x)} ${f(y)} L${f(x + (t - 0.5) * 30)} ${DECK}" stroke="#e7e7e2" stroke-width="2"/>`;
    }
    arches += `<path d="M${p0.join(' ')} C${p1.join(' ')} ${p2.join(' ')} ${p3.join(' ')}" stroke="#fbfbf7" stroke-width="18" fill="none" stroke-linecap="round"/>
      <path d="M${p0.join(' ')} C${p1.join(' ')} ${p2.join(' ')} ${p3.join(' ')}" stroke="#d9d9d2" stroke-width="4" fill="none" transform="translate(3 4)"/>`;
    lights += `<path d="M${p0.join(' ')} C${p1.join(' ')} ${p2.join(' ')} ${p3.join(' ')}" stroke="#ffe9a8" stroke-width="10" fill="none" stroke-linecap="round" opacity=".9"/>`;
  }
  let pillars = '';
  for (const x of [1060, 1490, 1920, 2350]) pillars += `<rect x="${x - 14}" y="${DECK + 10}" width="28" height="${300 - DECK}" fill="#dcdcd6"/>`;
  let deckDots = '';
  for (let x = 860; x < 2560; x += 60) deckDots += `<circle cx="${x}" cy="${DECK + 2}" r="5" fill="#fff3b0"/>`;
  let waves = '';
  for (let i = 0; i < 70; i++) {
    const x = r() * 3400;
    const y = 312 + r() * 100;
    waves += `<path d="M${f(x)} ${f(y)} q10 -5 20 0 t20 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".35"/>`;
  }
  out('lg_far', 3400, 420, `
    <path d="M0 200 Q700 160 1500 190 T3400 180 L3400 300 L0 300Z" fill="#a9c3d3" opacity=".7"/>
    <path d="M0 240 Q800 220 1700 236 T3400 232 L3400 300 L0 300Z" fill="url(#h1)"/>
    ${shore}
    <rect y="292" width="3400" height="128" fill="url(#w)"/>
    <rect y="292" width="3400" height="6" fill="#d8eef6" opacity=".7"/>
    ${pillars}
    <rect x="820" y="${DECK - 4}" width="1780" height="16" fill="#f6f6f2"/><rect x="820" y="${DECK + 12}" width="1780" height="5" fill="#d6d6d0"/>
    ${cables}${arches}
    <path d="M820 ${DECK + 16} L800 300 M2600 ${DECK + 16} L2620 300" stroke="#cfcfc8" stroke-width="10"/>
    ${waves}`,
    lin('h1', [[0, '#b7cf86'], [1, '#8fbf62']]) + lin('w', [[0, '#5aa9cf'], [1, '#3f93c0']]), 1.5);
  out('lg_far_luz', 3400, 420, `${lights}${deckDots}`, '', 1.5);

  // Primeiro plano: água (com reflexo) até ~y 196, depois areia da prainha e gramado.
  const H = 330;
  const shoreY = (x) => 196 + Math.sin(x / 210) * 7 + Math.sin(x / 83) * 3;
  let edge = `M0 ${f(shoreY(0))}`;
  for (let x = 0; x <= 3400; x += 40) edge += ` L${x} ${f(shoreY(x))}`;
  let near = '';
  for (let i = 0; i < 110; i++) {
    const x = r() * 3400;
    const y = 8 + r() * 170;
    near += `<path d="M${f(x)} ${f(y)} q14 -6 28 0 t28 0" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/>`;
  }
  let sand = '';
  for (let i = 0; i < 160; i++) sand += `<circle cx="${f(r() * 3400)}" cy="${f(212 + r() * 110)}" r="${f(1.5 + r() * 2)}" fill="${r() < 0.5 ? '#d9bf86' : '#fff3d0'}"/>`;
  out('lg_ground', 3400, H, `
    <rect width="3400" height="${H}" fill="url(#w)"/>
    ${near}
    <path d="${edge} L3400 ${H} L0 ${H}Z" fill="url(#s)"/>
    <path d="${edge}" stroke="#ffffff" stroke-width="6" fill="none" opacity=".75"/>
    <path d="${edge}" stroke="#bfe3f0" stroke-width="14" fill="none" opacity=".35" transform="translate(0 -9)"/>
    ${sand}
    <rect y="300" width="3400" height="30" fill="#8cc15e"/>`,
    lin('w', [[0, '#3f93c0'], [1, '#6cc2e0']]) + lin('s', [[0, '#f0d9a4'], [1, '#e2c78c']]), 1.5);
}
// Veleiro ao longe (passeia devagar)
out('lg_veleiro', 120, 130, `<path d="M58 8 L58 100" stroke="#6b6b6b" stroke-width="3"/>
  <path d="M60 10 L106 96 L60 96Z" fill="#ffffff" stroke="#c9c9c0" stroke-width="2"/><path d="M56 22 L20 96 L56 96Z" fill="#ffd23f" stroke="#d6a400" stroke-width="2"/>
  <path d="M10 102 L112 102 L96 122 L24 122Z" fill="#1f5fa8" stroke="#163f70" stroke-width="2"/>`, '', 2);
// Caiaque (casco) 260x70, linha d'água em y=52; assento em x=130
out('lg_caiaque', 260, 70, `<path d="M6 40 Q40 64 130 66 Q220 64 254 40 Q200 50 130 50 Q60 50 6 40Z" fill="#000" opacity=".12"/>
  <path d="M4 34 Q40 60 130 62 Q220 60 256 34 Q210 44 130 44 Q50 44 4 34Z" fill="#ffffff" stroke="#3a3a3a" stroke-width="3"/>
  <path d="M30 40 Q130 50 230 40" stroke="#3a3a3a" stroke-width="2" fill="none" opacity=".5"/>
  <ellipse cx="130" cy="42" rx="40" ry="7" fill="#3a3a3a"/>`, '', 2);
out('lg_remo', 200, 30, `<path d="M20 15 L180 15" stroke="#3a3a3a" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="14" cy="15" rx="14" ry="9" fill="#e63946" stroke="#7a1c24" stroke-width="2"/><ellipse cx="186" cy="15" rx="14" ry="9" fill="#e63946" stroke="#7a1c24" stroke-width="2"/>`, '', 2);
// Prainha: guarda-sol, cadeira de praia, placa e coqueiro-anão
out('lg_guarda_sol', 220, 300, `<path d="M110 40 L110 300" stroke="#8a8a8a" stroke-width="7"/>
  <path d="M6 96 Q110 -20 214 96Z" fill="#ff7a59" stroke="#b5452c" stroke-width="3"/>
  ${[0, 1, 2].map((i) => `<path d="M110 22 Q${40 + i * 70} 50 ${f(30 + i * 80)} 96 L${f(62 + i * 80)} 96Z" fill="#fff6d8"/>`).join('')}
  <path d="M6 96 Q30 108 58 96 Q84 108 110 96 Q136 108 162 96 Q188 108 214 96" fill="#ff7a59" stroke="#b5452c" stroke-width="3"/>`, '', 2);
out('lg_cadeira', 150, 110, `<g stroke="#5b4a3a" stroke-width="5" stroke-linecap="round"><path d="M20 108 L70 40 M130 108 L84 60 M40 108 L118 70"/></g>
  <path d="M14 70 L96 72 L124 26 L114 20 L88 62 L16 60Z" fill="#2f7de1" stroke="#1d4f8f" stroke-width="3" stroke-linejoin="round"/>
  <path d="M22 66 h70 M100 52 l12 -20" stroke="#fff" stroke-width="5" opacity=".8"/>`, '', 2);
out('lg_placa', 220, 220, `<rect x="102" y="90" width="16" height="130" rx="3" fill="#7f5530" stroke="#4a2e18" stroke-width="3"/>
  <rect x="8" y="10" width="204" height="94" rx="14" fill="#1e6f9a" stroke="#0f3f5a" stroke-width="4"/>
  <text x="110" y="48" font-size="20" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial, sans-serif">LAGO</text>
  <text x="110" y="80" font-size="26" font-weight="900" text-anchor="middle" fill="#ffd23f" font-family="Arial, sans-serif">PARANOÁ</text>`, '', 2);
out('lg_coqueiro', 240, 420, `<path d="M118 420 Q108 300 130 150" stroke="url(#tr)" stroke-width="20" fill="none" stroke-linecap="round"/>
  <g stroke="#2f6e2c" stroke-width="3" fill="#4f9a3c">${[[-110, 30], [-80, -30], [-20, -60], [40, -50], [100, -10], [120, 50]].map(([a, b]) => `<path d="M130 150 Q${f(130 + a * 0.5)} ${f(150 + b - 40)} ${f(130 + a)} ${f(150 + b)} Q${f(130 + a * 0.6)} ${f(150 + b - 14)} 130 150Z"/>`).join('')}</g>
  <g fill="#8a5a2a"><circle cx="122" cy="160" r="10"/><circle cx="140" cy="164" r="10"/><circle cx="130" cy="176" r="9"/></g>`,
  lin('tr', [[0, '#9a8466'], [1, '#76644a']], 1, 0), 2);
// Patos (só o que fica acima d'água). Linha d'água em y=h-6. Virados para a direita.
out('pato', 100, 70, `<path d="M8 50 Q4 34 18 30 Q36 26 52 36 Q60 14 74 10 Q92 8 92 24 Q92 34 80 38 Q78 52 66 60 L14 62Z" fill="#ffffff" stroke="#555" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M90 22 L100 26 L90 30Z" fill="#f29b38" stroke="#b5651d" stroke-width="1.5"/>
  <circle cx="80" cy="20" r="3.2" fill="#222"/><circle cx="81" cy="19" r="1" fill="#fff"/>
  <path d="M22 40 Q36 34 52 44 Q38 50 24 48Z" fill="#e9e9e9" stroke="#999" stroke-width="1.5"/>
  <path d="M0 64 Q50 58 100 64" stroke="#ffffff" stroke-width="3" fill="none" opacity=".8"/>`, '', 3);
out('patinho', 60, 44, `<path d="M6 32 Q4 22 14 20 Q24 18 30 24 Q34 10 42 8 Q54 8 54 18 Q54 24 46 26 Q44 34 38 38 L10 38Z" fill="#ffd93d" stroke="#a87b00" stroke-width="2" stroke-linejoin="round"/>
  <path d="M53 16 L60 19 L53 22Z" fill="#f29b38"/><circle cx="46" cy="15" r="2.4" fill="#222"/>
  <path d="M0 40 Q30 36 60 40" stroke="#ffffff" stroke-width="2.5" fill="none" opacity=".8"/>`, '', 3);

// =================================================================== CATEDRAL
// Praça da Catedral (a Catedral em si vem do Figma: assets/catedral/catedral.png).
{
  const r = rng(71);
  let trees = '';
  for (let i = 0; i < 34; i++) trees += `<circle cx="${f(r() * 3000)}" cy="${f(292 + r() * 10)}" r="${f(12 + r() * 12)}" fill="${['#5f9a45', '#6aa84f', '#4f8a3c'][i % 3]}"/>`;
  let blocks = '';
  for (let i = 0; i < 8; i++) {
    const x = 60 + i * 110;
    const h = 60 + r() * 40;
    blocks += `<rect x="${x}" y="${f(296 - h)}" width="80" height="${f(h)}" fill="#dfe6df"/><rect x="${x + 80}" y="${f(300 - h)}" width="12" height="${f(h - 4)}" fill="#c6d0c8"/>`;
  }
  out('ct_far', 3000, 420, `
    <path d="M0 240 Q700 200 1500 225 T3000 215 L3000 420 L0 420Z" fill="#a9c3d3" opacity=".7"/>
    <path d="M0 276 Q800 256 1500 270 T3000 266 L3000 420 L0 420Z" fill="url(#h1)"/>
    ${blocks}
    <path d="M2240 300 Q2240 196 2360 196 Q2480 196 2480 300Z" fill="#fbfbf7" stroke="#d6d6d0" stroke-width="3"/>
    <path d="M2420 236 Q2500 226 2560 250" stroke="#f1f1ea" stroke-width="10" fill="none" stroke-linecap="round"/>
    <rect x="2620" y="230" width="220" height="70" fill="#f4f3ee"/><rect x="2630" y="244" width="200" height="16" fill="#8ea6b4"/>
    ${trees}
    <rect y="300" width="3000" height="120" fill="url(#h2)"/>`,
    lin('h1', [[0, '#b7cf86'], [1, '#9cc06a']]) + lin('h2', [[0, '#8fc160'], [1, '#7cb553']]), 1.5);

  // Chão: gramado atrás, praça de pedra clara na frente, com juntas
  const H = 330;
  let pav = '';
  for (let y = 150; y < H; y += 40) for (let x = (y / 40) % 2 ? 0 : 60; x < 3000; x += 120) pav += `<rect x="${x}" y="${y}" width="116" height="36" fill="#ecebe4" stroke="#d8d6cc" stroke-width="2"/>`;
  out('ct_ground', 3000, H, `
    <rect width="3000" height="${H}" fill="#7dbb52"/>
    <rect y="0" width="3000" height="14" fill="#8cc95f"/>
    <rect y="146" width="3000" height="${H - 146}" fill="#e4e3dc"/>${pav}
    <rect y="142" width="3000" height="8" fill="#cfcec6"/>`, '', 1.5);
}
// Espelho d'água em volta da base (fica na frente do pé da Catedral)
out('ct_espelho', 1300, 90, `<path d="M30 10 Q650 -6 1270 10 L1296 80 Q650 98 4 80Z" fill="url(#w)" stroke="#c9c7bd" stroke-width="4"/>
  ${[...Array(20)].map((_, i) => `<path d="M${70 + i * 60} ${30 + (i % 3) * 14} q12 -4 24 0" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`).join('')}`,
  lin('w', [[0, '#5fb6d6'], [1, '#9ad8ea']]), 2);
// Campanário: pilar alto com a barra dos sinos. 260x520, chão em y=520; sinos penduram em y=60 nos x 50,100,160,210.
out('ct_campanario', 260, 520, `<path d="M116 520 L122 40 L138 40 L144 520Z" fill="url(#c)" stroke="#c9c7bd" stroke-width="3"/>
  <rect x="20" y="36" width="220" height="16" rx="6" fill="#f1f0ea" stroke="#c9c7bd" stroke-width="3"/>
  <path d="M130 36 L130 14" stroke="#e6e5de" stroke-width="6"/>
  ${[50, 100, 160, 210].map((x) => `<path d="M${x} 52 L${x} 64" stroke="#8a8a8a" stroke-width="4"/>`).join('')}
  <path d="M96 520 L104 496 L156 496 L164 520Z" fill="#d9d7ce" stroke="#b5b3a9" stroke-width="3"/>`,
  lin('c', [[0, '#ffffff'], [1, '#dcdad2']], 1, 0), 2);
// Sino (pivô no topo, em (30,4))
out('ct_sino', 60, 74, `<path d="M30 4 L30 12" stroke="#6b5a2a" stroke-width="4"/>
  <path d="M10 56 Q10 16 30 12 Q50 16 50 56 L56 64 L4 64Z" fill="url(#b)" stroke="#7a5a14" stroke-width="3" stroke-linejoin="round"/>
  <path d="M18 50 Q18 26 28 20" stroke="#fff3b0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
  <circle cx="30" cy="68" r="6" fill="#7a5a14"/>`,
  lin('b', [[0, '#ffd760'], [1, '#c8961e']], 1, 0), 3);
// Evangelista de bronze (figura alta e esguia sobre pedestal)
out('ct_estatua', 90, 280, `<rect x="16" y="252" width="58" height="28" rx="3" fill="#cfcdc5" stroke="#a9a79e" stroke-width="3"/>
  <path d="M34 252 Q24 170 32 110 Q36 84 45 80 Q54 84 58 110 Q66 170 56 252Z" fill="url(#b)" stroke="#3e2a14" stroke-width="3"/>
  <ellipse cx="45" cy="64" rx="15" ry="19" fill="url(#b)" stroke="#3e2a14" stroke-width="3"/>
  <path d="M40 120 Q34 160 38 200 M50 120 Q56 160 52 200" stroke="#c99a5c" stroke-width="2.5" fill="none" opacity=".6"/>
  <path d="M32 140 Q20 150 24 166 L30 164 Q30 152 38 146Z" fill="url(#b)" stroke="#3e2a14" stroke-width="2.5"/>
  <rect x="18" y="150" width="20" height="26" rx="2" fill="#8a6234" stroke="#3e2a14" stroke-width="2.5" transform="rotate(-12 28 162)"/>`,
  lin('b', [[0, '#a8743c'], [1, '#6e4a22']], 1, 0), 2);
// Item: buquê de flores
out('item_flor', 60, 100, `<path d="M30 98 L30 50 M30 70 Q18 58 14 46 M30 66 Q42 56 46 44" stroke="#3f8a35" stroke-width="4" fill="none" stroke-linecap="round"/>
  <g stroke="#a8417a" stroke-width="1.5">${[[30, 30, '#ff6fb1'], [14, 42, '#ffd23f'], [46, 40, '#a77ae6'], [22, 22, '#ffffff'], [40, 22, '#ff8a5c']].map(([x, y, c]) => `<g fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${f(x + Math.cos((a * Math.PI) / 180) * 7)}" cy="${f(y + Math.sin((a * Math.PI) / 180) * 7)}" r="5.5"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="4" fill="#ffd23f" stroke="none"/>`).join('')}</g>
  <path d="M22 72 L38 72 L34 86 L26 86Z" fill="#ff6fb1" stroke="#a8417a" stroke-width="2"/>`, '', 3);


// ================================================================ PARQUE DA CIDADE
{
  const r = rng(77);
  // Fundo: morrinhos, árvores e prédios bem longe
  let trees = '';
  for (let i = 0; i < 70; i++) {
    const x = f(r() * 3400), y = f(250 + r() * 40), rr = f(26 + r() * 30);
    trees += `<circle cx="${x}" cy="${y}" r="${rr}" fill="${['#6aa84f', '#5f9a45', '#78b85a'][i % 3]}"/>`;
  }
  let blocks = '';
  for (let i = 0; i < 12; i++) { const x = f(r() * 3300), w = f(60 + r() * 60), h = f(50 + r() * 50); blocks += `<rect x="${x}" y="${250 - h}" width="${w}" height="${h + 30}" fill="#d9dfe2"/>`; }
  out('pq_far', 3400, 420, `
    <path d="M0 230 Q800 190 1700 220 T3400 210 L3400 420 L0 420Z" fill="#a9c3d3" opacity=".6"/>
    ${blocks}${trees}
    <rect y="290" width="3400" height="130" fill="url(#g)"/>`,
    lin('g', [[0, '#8fc160'], [1, '#7cb553']]), 1.5);
  // Chão: gramado e a pista (ciclovia vermelha) na frente
  const H = 330;
  let grass = '';
  for (let i = 0; i < 160; i++) grass += `<path d="M${f(r() * 3400)} ${f(30 + r() * 100)} l4 -12 l4 12" stroke="#5f9f3e" stroke-width="2.5" fill="none" opacity=".6"/>`;
  out('pq_ground', 3400, H, `
    <rect width="3400" height="${H}" fill="#7dbb52"/>${grass}
    <rect y="214" width="3400" height="96" fill="#c7584a"/>
    <rect y="210" width="3400" height="8" fill="#e6e2d6"/><rect y="306" width="3400" height="8" fill="#e6e2d6"/>
    ${[...Array(57)].map((_, i) => `<rect x="${i * 60 + 10}" y="258" width="34" height="6" rx="3" fill="#fff" opacity=".85"/>`).join('')}`, '', 1.5);
}
// Roda-gigante: torre (cavalete) e a roda que gira. Eixo em (300,300) da roda 600x600; torre 600x720 com eixo em (300,300).
{
  const R = 270;
  let spokes = '', lights = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    spokes += `<line x1="300" y1="300" x2="${f(300 + Math.cos(a) * R)}" y2="${f(300 + Math.sin(a) * R)}" stroke="#e9e3f2" stroke-width="7"/>`;
    lights += `<circle cx="${f(300 + Math.cos(a + 0.2) * R)}" cy="${f(300 + Math.sin(a + 0.2) * R)}" r="8" fill="${['#ffd166', '#ff6b8a', '#6be3ff'][i % 3]}" stroke="#fff" stroke-width="2"/>`;
  }
  out('pq_roda', 600, 600, `<circle cx="300" cy="300" r="${R}" fill="none" stroke="#e63977" stroke-width="16"/>
    <circle cx="300" cy="300" r="${R - 26}" fill="none" stroke="#ffb3c8" stroke-width="6"/>
    <circle cx="300" cy="300" r="120" fill="none" stroke="#f2e6ff" stroke-width="6"/>
    ${spokes}${lights}
    <circle cx="300" cy="300" r="34" fill="#ffd166" stroke="#c48a14" stroke-width="6"/><circle cx="300" cy="300" r="12" fill="#c48a14"/>`, '', 1.5);
  out('pq_roda_luz', 600, 600, [...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2 + 0.2; return `<circle cx="${f(300 + Math.cos(a) * R)}" cy="${f(300 + Math.sin(a) * R)}" r="26" fill="url(#l)"/>`; }).join(''),
    rad('l', [[0, '#fff2a8', 0.95], [1, '#ffd166', 0]]), 1);
  out('pq_roda_torre', 600, 720, `<path d="M300 300 L130 700 M300 300 L470 700 M300 300 L200 700 M300 300 L400 700" stroke="#5b6b8c" stroke-width="18" stroke-linecap="round"/>
    <path d="M180 590 L420 590 M220 480 L380 480" stroke="#5b6b8c" stroke-width="10"/>
    <rect x="80" y="690" width="440" height="30" rx="8" fill="#7d879c"/>
    <rect x="250" y="620" width="100" height="70" rx="8" fill="#ffd166" stroke="#c48a14" stroke-width="4"/><rect x="270" y="640" width="60" height="30" rx="4" fill="#8fd3ff"/>`, '', 1.5);
  // Cabine: pivô no topo (50,6); as crianças sentam com o quadril em y≈96
  const cabTop = (c, d) => `<path d="M50 6 L50 30" stroke="#5b6b8c" stroke-width="6"/>
    <path d="M10 34 Q50 18 90 34 L86 44 L14 44Z" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M18 44 L18 100 M82 44 L82 100" stroke="${d}" stroke-width="5"/>`;
  out('pq_cabine_teto', 100, 134, cabTop('#fffaf0', '#6b6b7a'), '', 2);
  const cab = (c, d) => `<path d="M6 98 L94 98 Q92 128 50 130 Q8 128 6 98Z" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="16" y="104" width="68" height="8" rx="4" fill="#fff" opacity=".5"/>`;
  out('pq_cabine', 100, 134, cab('#fffaf0', '#6b6b7a'), '', 2);
}
// Carrossel: teto (listrado), mastro central, base. 520x460, chão em y=460, centro x=260.
{
  let stripes = '';
  for (let i = 0; i < 10; i++) stripes += `<path d="M260 40 L${30 + i * 46} 150 L${76 + i * 46} 150Z" fill="${i % 2 ? '#fff4e0' : '#e63946'}"/>`;
  out('pq_carrossel_teto', 520, 200, `${stripes}
    <path d="M30 150 L490 150" stroke="#b02a35" stroke-width="6"/>
    ${[...Array(10)].map((_, i) => `<path d="M${30 + i * 46} 150 Q${53 + i * 46} 186 ${76 + i * 46} 150" fill="${i % 2 ? '#e63946' : '#fff4e0'}" stroke="#b02a35" stroke-width="3"/>`).join('')}
    <circle cx="260" cy="36" r="14" fill="#ffd166" stroke="#c48a14" stroke-width="4"/><path d="M260 22 L260 4 L284 10 L260 16" fill="#e63946" stroke="#b02a35" stroke-width="2"/>`, '', 2);
  out('pq_carrossel_base', 520, 300, `<rect x="250" y="0" width="20" height="250" fill="url(#m)"/>
    <path d="M20 240 Q260 214 500 240 L500 270 Q260 296 20 270Z" fill="#ffd166" stroke="#c48a14" stroke-width="5"/>
    <path d="M20 262 Q260 288 500 262" stroke="#e63946" stroke-width="6" fill="none"/>
    ${[...Array(9)].map((_, i) => `<circle cx="${50 + i * 52}" cy="${f(252 + Math.sin(i / 8 * Math.PI) * 14)}" r="5" fill="#fff"/>`).join('')}`,
    lin('m', [[0, '#ffe9a8'], [1, '#c9a040']], 1, 0), 2);
  out('pq_carrossel_luz', 520, 200, [...Array(10)].map((_, i) => `<circle cx="${53 + i * 46}" cy="166" r="22" fill="url(#l)"/>`).join(''), rad('l', [[0, '#fff2a8', 0.9], [1, '#ffd166', 0]]), 1);
  // Cavalinho no poste: 120x220, poste em x=60; sela (quadril da criança) em (60,118)
  const horse = (c, d, mane) => `<rect x="56" y="0" width="8" height="220" fill="#f4e2a8" stroke="#c9a040" stroke-width="2"/>
    <path d="M18 120 Q16 96 40 92 L84 92 Q100 92 102 108 L102 132 Q96 146 80 144 L36 144 Q18 142 18 120Z" fill="${c}" stroke="${d}" stroke-width="4"/>
    <path d="M84 96 Q92 64 104 58 Q118 54 118 70 L116 84 Q108 88 100 84 L96 104Z" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M88 70 Q92 56 102 54 Q96 64 98 76 Z" fill="${mane}"/>
    <circle cx="108" cy="68" r="3.5" fill="#2b211c"/>
    <path d="M32 140 L24 176 M46 142 L48 180 M74 142 L76 180 M88 140 L98 172" stroke="${d}" stroke-width="7" stroke-linecap="round"/>
    <path d="M22 108 Q4 112 8 132" stroke="${mane}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M44 92 Q60 84 78 92 L74 104 L48 104Z" fill="#e63946" stroke="#b02a35" stroke-width="3"/>`;
  out('pq_cavalo_a', 120, 220, horse('#ffffff', '#8a7a6a', '#ffb3c8'), '', 2);
  out('pq_cavalo_b', 120, 220, horse('#ffe08a', '#a07a2a', '#8fd3ff'), '', 2);
  out('pq_cavalo_c', 120, 220, horse('#c9e7ff', '#5b7a9a', '#ffd166'), '', 2);
}
// Piscina com Ondas: fundo azul (água), ondas (faixa que corre), borda da frente. 900 de largura.
out('pq_piscina', 900, 160, `<path d="M20 40 Q450 24 880 40 L900 150 L0 150Z" fill="#f1ead6" stroke="#cfc6ab" stroke-width="4"/>
  <path d="M40 50 Q450 36 860 50 L874 132 L26 132Z" fill="url(#w)"/>`, lin('w', [[0, '#3fa7e0'], [1, '#8fdcf4']]), 1.5);
out('pq_onda', 900, 60, `<path d="M0 30 ${[...Array(10)].map((_, i) => `Q${i * 90 + 22} 6 ${i * 90 + 45} 30 T${i * 90 + 90} 30`).join(' ')} L900 60 L0 60Z" fill="#bfeeff" opacity=".85"/>
  <path d="M0 30 ${[...Array(10)].map((_, i) => `Q${i * 90 + 22} 6 ${i * 90 + 45} 30 T${i * 90 + 90} 30`).join(' ')}" stroke="#fff" stroke-width="5" fill="none"/>`, '', 1.5);
out('pq_piscina_frente', 900, 40, `<path d="M26 4 L874 4 L900 36 L0 36Z" fill="#f1ead6" stroke="#cfc6ab" stroke-width="4"/>
  ${[...Array(14)].map((_, i) => `<rect x="${40 + i * 60}" y="12" width="30" height="10" rx="3" fill="${i % 2 ? '#3fa7e0' : '#fff'}"/>`).join('')}`, '', 1.5);
// Torre da sirene das ondas (o botão que as crianças apertam)
out('pq_sirene', 110, 300, `<rect x="48" y="60" width="14" height="240" fill="#7d879c"/>
  <path d="M20 60 L90 60 L80 20 L30 20Z" fill="#ffd166" stroke="#c48a14" stroke-width="4"/>
  <circle cx="55" cy="12" r="12" fill="#e63946" stroke="#9e1f2a" stroke-width="3"/>
  <rect x="26" y="150" width="58" height="58" rx="12" fill="#fff" stroke="#5b6b8c" stroke-width="4"/>
  <circle cx="55" cy="179" r="18" fill="#e63946" stroke="#9e1f2a" stroke-width="4"/><text x="55" y="186" font-size="20" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">~</text>`, '', 2);
// Pipoqueiro já existe (es_pipoqueiro). Placa do parque e ninho do quero-quero.
out('pq_placa', 300, 220, `<rect x="40" y="110" width="12" height="110" fill="#7a5a3a"/><rect x="248" y="110" width="12" height="110" fill="#7a5a3a"/>
  <rect x="10" y="20" width="280" height="100" rx="14" fill="#2e8b57" stroke="#1d5e3a" stroke-width="6"/>
  <text x="150" y="62" font-size="30" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">PARQUE</text>
  <text x="150" y="98" font-size="24" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">DA CIDADE</text>`, '', 2);
out('pq_ninho', 120, 50, `<ellipse cx="60" cy="34" rx="56" ry="16" fill="#b89766" stroke="#7a5a3a" stroke-width="3"/>
  ${[0, 1, 2].map((i) => `<ellipse cx="${40 + i * 20}" cy="${26 + (i % 2) * 4}" rx="11" ry="14" fill="#c9b98a" stroke="#6b5a3a" stroke-width="2.5"/><circle cx="${37 + i * 20}" cy="${22 + (i % 2) * 4}" r="2.5" fill="#4a3a2a"/><circle cx="${45 + i * 20}" cy="${30 + (i % 2) * 4}" r="3" fill="#4a3a2a"/>`).join('')}`, '', 2);

// ===================================================================== TORRE DE TV
// Feira da Torre: barracas, pastelaria (com porta: dá para entrar), a torre com elevador
// até o mirante e a Fonte Luminosa.
{
  const r = rng(91);
  let trees = '', blocks = '';
  // 4500 de largura: no Natal a cena cresce para a direita (pista de patinação)
  const TW = 4500;
  for (let i = 0; i < 72; i++) {
    const x = f(r() * TW), y = f(262 + r() * 30), rr = f(22 + r() * 26);
    trees += `<circle cx="${x}" cy="${y}" r="${rr}" fill="${['#6aa84f', '#5f9a45', '#78b85a'][i % 3]}"/>`;
  }
  for (let i = 0; i < 23; i++) { const x = f(r() * (TW - 100)), w = f(70 + r() * 80), h = f(60 + r() * 90); blocks += `<rect x="${x}" y="${260 - h}" width="${w}" height="${h + 30}" fill="${['#d9dfe2', '#cfd8de', '#e3e6e8'][i % 3]}"/>`; }
  // Congresso bem longe, à direita (duas torres e as cúpulas)
  const cong = `<g opacity=".75"><rect x="2540" y="120" width="26" height="140" fill="#c9d3da"/><rect x="2572" y="120" width="26" height="140" fill="#c9d3da"/>
    <rect x="2440" y="236" width="260" height="20" fill="#d6dee4"/><path d="M2460 236 Q2490 206 2520 236Z" fill="#d6dee4"/><path d="M2620 216 Q2650 250 2680 216Z" fill="#d6dee4"/></g>`;
  out('tv_far', TW, 420, `<path d="M0 240 Q900 200 1800 232 T3000 222 T${TW} 226 L${TW} 420 L0 420Z" fill="#a9c3d3" opacity=".6"/>
    ${blocks}${cong}${trees}<rect y="292" width="${TW}" height="128" fill="url(#g)"/>`,
    lin('g', [[0, '#8fc160'], [1, '#7cb553']]), 1.5);
  // Chão: calçadão de pedra portuguesa clara com faixas e um pouco de grama na frente
  const H = 330;
  let pav = '';
  for (let i = 0; i < 74; i++) pav += `<path d="M${i * 60} 40 L${i * 60 - 40} 300" stroke="#d8cfbd" stroke-width="3" opacity=".7"/>`;
  for (let i = 0; i < 6; i++) pav += `<path d="M0 ${60 + i * 44} H${TW}" stroke="#d8cfbd" stroke-width="3" opacity=".6"/>`;
  out('tv_ground', TW, H, `<rect width="${TW}" height="${H}" fill="#7dbb52"/>
    <rect y="30" width="${TW}" height="270" fill="#ece5d4"/>${pav}
    ${[...Array(22)].map((_, i) => `<path d="M${i * 200 + 40} 170 q30 -24 60 0 q30 24 60 0" stroke="#3b3b3b" stroke-width="9" fill="none" opacity=".35"/>`).join('')}
    <rect y="296" width="${TW}" height="34" fill="#6aa84f"/>`, '', 1.5);
}
// A Torre de TV: treliça de aço que afina, base de concreto e o mirante. 800x840, pé no chão em (400,840).
// O mirante fica em y=300 (chão do mirante); o poço do elevador é a coluna central (x=400).
{
  const W = 800, H = 840, base = 840, top = 0;
  const xAt = (y, side) => { const t = (base - y) / (base - top); const half = 300 * (1 - t) + 22 * t; return 400 + side * half; };
  let lattice = '';
  for (let y = base - 20; y > 60; y -= 46) {
    const y2 = y - 46;
    lattice += `<path d="M${f(xAt(y, -1))} ${y} L${f(xAt(y2, 1))} ${y2} M${f(xAt(y, 1))} ${y} L${f(xAt(y2, -1))} ${y2}" stroke="#d94a3a" stroke-width="5" opacity=".9"/>`;
    lattice += `<path d="M${f(xAt(y, -1))} ${y} H${f(xAt(y, 1))}" stroke="#c03a2c" stroke-width="5"/>`;
  }
  out('tv_torre', W, H, `
    <path d="M${f(xAt(base, -1))} ${base} L${f(xAt(top + 60, -1))} 60 M${f(xAt(base, 1))} ${base} L${f(xAt(top + 60, 1))} 60" stroke="#c03a2c" stroke-width="16" stroke-linecap="round"/>
    ${lattice}
    <rect x="384" y="60" width="32" height="${base - 60}" fill="#f1e9dc" opacity=".55"/>
    <path d="M400 60 L400 0" stroke="#9aa3ad" stroke-width="10"/><circle cx="400" cy="6" r="7" fill="#ff4d4d"/>
    <rect x="360" y="40" width="80" height="24" rx="6" fill="#e8e1d6" stroke="#8a8a8a" stroke-width="3"/>
    <path d="M200 300 L600 300 L640 268 L160 268Z" fill="#e8e1d6" stroke="#7d7d7d" stroke-width="5" stroke-linejoin="round"/>
    <rect x="186" y="214" width="428" height="54" rx="6" fill="#8fd3ff" stroke="#5b6b8c" stroke-width="5"/>
    ${[...Array(8)].map((_, i) => `<path d="M${240 + i * 46} 214 V268" stroke="#5b6b8c" stroke-width="3"/>`).join('')}
    <path d="M176 214 L624 214 L600 194 L200 194Z" fill="#d6cfc2" stroke="#7d7d7d" stroke-width="4"/>
    <path d="M150 300 H650" stroke="#9aa3ad" stroke-width="6"/>
    <path d="M60 ${base} L170 700 L630 700 L740 ${base}Z" fill="#d6cfc2" stroke="#9a9286" stroke-width="5"/>
    <path d="M90 ${base - 30} Q400 ${base - 90} 710 ${base - 30}" stroke="#bfb6a8" stroke-width="6" fill="none"/>`, '', 1.5);
  out('tv_torre_luz', W, H, `<circle cx="400" cy="241" r="230" fill="url(#l)"/><circle cx="400" cy="6" r="40" fill="url(#r)"/>`,
    rad('l', [[0, '#fff2a8', 0.7], [1, '#ffd166', 0]]) + rad('r', [[0, '#ff4d4d', 1], [1, '#ff4d4d', 0]]), 1);
  // Elevador panorâmico: 110x130, a criança senta com o quadril em (55,104)
  out('tv_elevador', 110, 130, `<rect x="6" y="6" width="98" height="118" rx="14" fill="#8fd3ff" fill-opacity=".45" stroke="#ffd166" stroke-width="8"/>
    <rect x="6" y="104" width="98" height="22" rx="6" fill="#ffd166" stroke="#c48a14" stroke-width="4"/>
    <path d="M20 18 L36 18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, '', 2);
}
// Barracas da feira (lona listrada). 320x330, chão em y=330.
{
  const barraca = (c1, c2, goods) => {
    let stripes = '';
    for (let i = 0; i < 8; i++) stripes += `<rect x="${10 + i * 37.5}" y="20" width="37.5" height="70" fill="${i % 2 ? c2 : c1}"/>`;
    return `<rect x="26" y="80" width="10" height="250" fill="#8a8f99"/><rect x="284" y="80" width="10" height="250" fill="#8a8f99"/>
      ${stripes}<path d="M10 20 L310 20 L310 90 L10 90Z" fill="none" stroke="#7a3a2a" stroke-width="4"/>
      ${[...Array(8)].map((_, i) => `<path d="M${10 + i * 37.5} 90 q18.75 22 37.5 0" fill="${i % 2 ? c2 : c1}" stroke="#7a3a2a" stroke-width="3"/>`).join('')}
      <rect x="20" y="210" width="280" height="120" rx="6" fill="#c9915a" stroke="#7a5a3a" stroke-width="5"/>
      <rect x="20" y="210" width="280" height="18" fill="#e0b07a"/>${goods}`;
  };
  // artesanato: cestas e bolsas de capim dourado, bonequinhas, chapéus
  const capim = [50, 110, 170, 230].map((x, i) => `<path d="M${x} 210 Q${x} 168 ${x + 22} 166 Q${x + 44} 168 ${x + 44} 210Z" fill="#e2b13c" stroke="#a87a14" stroke-width="3"/>
    <path d="M${x + 6} 196 H${x + 38} M${x + 4} 184 H${x + 40}" stroke="#a87a14" stroke-width="2"/>${i % 2 ? `<path d="M${x + 8} 168 Q${x + 22} 146 ${x + 36} 168" stroke="#a87a14" stroke-width="4" fill="none"/>` : ''}`).join('');
  const bonecas = [70, 150, 230].map((x, i) => `<circle cx="${x}" cy="128" r="12" fill="#8a5a3a"/><path d="M${x - 14} 160 L${x} 136 L${x + 14} 160Z" fill="${['#e63946', '#1f8fd6', '#ffd166'][i]}"/>`).join('');
  out('tv_barraca_artesanato', 320, 330, barraca('#f28c28', '#fff4e0', capim + `<path d="M40 112 H280" stroke="#7a5a3a" stroke-width="3"/>${bonecas}`), '', 2);
  // caldo de cana: feixe de cana em pé e a moenda pequena
  const canas = [...Array(7)].map((_, i) => `<rect x="${40 + i * 12}" y="${120 + (i % 3) * 6}" width="9" height="${92 - (i % 3) * 6}" rx="3" fill="#b8c95a" stroke="#6b7a2a" stroke-width="2"/>`).join('');
  const copos = [...Array(4)].map((_, i) => `<path d="M${170 + i * 30} 186 L${192 + i * 30} 186 L${189 + i * 30} 210 L${173 + i * 30} 210Z" fill="#cde06a" stroke="#8a9a3a" stroke-width="2"/>`).join('');
  out('tv_barraca_caldo', 320, 330, barraca('#2e9a4a', '#fffbe8', canas + copos +
    `<rect x="190" y="120" width="70" height="60" rx="8" fill="#9aa3ad" stroke="#5b6b7a" stroke-width="4"/><circle cx="225" cy="150" r="18" fill="#c9d0d8" stroke="#5b6b7a" stroke-width="3"/>
     <text x="160" y="62" font-size="26" text-anchor="middle" fill="#1d5e2e" font-family="sans-serif" font-weight="bold">CALDO DE CANA</text>`), '', 2);
}
// Pastelaria da feira: lojinha com porta. 520x470, chão em y=470; porta centrada em x=380.
out('tv_pastelaria', 520, 470, `
  <rect x="20" y="110" width="480" height="360" fill="#fff4e0" stroke="#c9a46a" stroke-width="5"/>
  <rect x="20" y="380" width="480" height="90" fill="#f28c28" opacity=".25"/>
  ${[...Array(12)].map((_, i) => `<rect x="${20 + i * 40}" y="410" width="20" height="20" fill="#1f8fd6" opacity=".35"/>`).join('')}
  <rect x="0" y="40" width="520" height="80" rx="10" fill="#e63946" stroke="#9e1f2a" stroke-width="5"/>
  <text x="260" y="96" font-size="46" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">PASTELARIA</text>
  ${[...Array(10)].map((_, i) => `<path d="M${10 + i * 50} 120 q25 30 50 0" fill="${i % 2 ? '#fff' : '#ffd166'}" stroke="#c48a14" stroke-width="3"/>`).join('')}
  <rect x="50" y="190" width="210" height="150" rx="8" fill="#8fd3ff" stroke="#7a5a3a" stroke-width="6"/>
  <path d="M155 190 V340" stroke="#7a5a3a" stroke-width="5"/>
  <path d="M70 300 q30 -36 60 0Z M170 300 q30 -36 60 0Z" fill="#f4c46a" stroke="#c4862a" stroke-width="3"/>
  <rect x="40" y="340" width="230" height="18" rx="4" fill="#c9915a"/>
  <rect x="310" y="200" width="140" height="270" rx="8" fill="#9b5a2e" stroke="#5e3418" stroke-width="6"/>
  <rect x="328" y="220" width="104" height="110" rx="6" fill="#8fd3ff" stroke="#5e3418" stroke-width="4"/>
  <circle cx="425" cy="350" r="8" fill="#ffd166" stroke="#a87a14" stroke-width="3"/>
  <ellipse cx="380" cy="160" rx="34" ry="22" fill="#f4c46a" stroke="#c4862a" stroke-width="4"/><path d="M352 160 q28 8 56 0" stroke="#c4862a" stroke-width="3" fill="none"/>`, '', 2);
// Fonte Luminosa: bacia 700x170 (água de y=40 a y=140) e a borda da frente.
out('tv_fonte', 700, 170, `<ellipse cx="350" cy="90" rx="345" ry="78" fill="#e8e1d6" stroke="#a89f90" stroke-width="5"/>
  <ellipse cx="350" cy="88" rx="315" ry="58" fill="url(#w)"/>
  <rect x="330" y="40" width="40" height="40" rx="8" fill="#c9c1b2" stroke="#8a8274" stroke-width="4"/>`,
  lin('w', [[0, '#3f8fd0'], [1, '#7fd0f0']]), 1.5);
out('tv_fonte_frente', 700, 70, `<path d="M5 6 Q350 110 695 6 L695 30 Q350 140 5 30Z" fill="#e8e1d6" stroke="#a89f90" stroke-width="5"/>`, '', 1.5);
out('tv_placa', 320, 240, `<rect x="40" y="120" width="12" height="120" fill="#5b6b7a"/><rect x="268" y="120" width="12" height="120" fill="#5b6b7a"/>
  <rect x="10" y="20" width="300" height="110" rx="14" fill="#1f56c4" stroke="#123a85" stroke-width="6"/>
  <text x="160" y="66" font-size="30" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">FEIRA DA</text>
  <text x="160" y="108" font-size="32" text-anchor="middle" fill="#ffd166" font-family="sans-serif" font-weight="bold">TORRE DE TV</text>`, '', 2);

// ============================================================ PASTELARIA (dentro)
// Parede de azulejo, chão xadrez. O mundo tem 2200 de largura; chão de y=780 a 1000.
{
  let tiles = '';
  for (let x = 0; x < 2200; x += 50) for (let y = 470; y < 780; y += 50) tiles += `<rect x="${x + 2}" y="${y + 2}" width="46" height="46" rx="4" fill="${(x / 50 + y / 50) % 2 ? '#e9f6fb' : '#ffffff'}"/>`;
  let floor = '';
  for (let x = 0; x < 2200; x += 80) for (let y = 780; y < 1000; y += 55) floor += `<rect x="${x}" y="${y}" width="80" height="55" fill="${(x / 80 + Math.round((y - 780) / 55)) % 2 ? '#3b3b4a' : '#f1ead6'}"/>`;
  out('pa_fundo', 2200, 1000, `<rect width="2200" height="470" fill="#ffe3a8"/>
    ${[...Array(22)].map((_, i) => `<rect x="${i * 100}" y="0" width="50" height="470" fill="#ffd98a" opacity=".6"/>`).join('')}
    <rect y="440" width="2200" height="30" fill="#e63946"/>${tiles}
    <rect y="770" width="2200" height="14" fill="#c9915a"/>${floor}
    <rect y="0" width="2200" height="34" fill="#c9915a"/>`, '', 1);
}
out('pa_cardapio', 520, 320, `<rect x="6" y="6" width="508" height="308" rx="16" fill="#2f3b33" stroke="#9b5a2e" stroke-width="12"/>
  <text x="260" y="66" font-size="44" text-anchor="middle" fill="#ffd166" font-family="sans-serif" font-weight="bold">PASTÉIS</text>
  ${['Carne', 'Queijo', 'Frango', 'Pizza', 'Palmito', 'Chocolate'].map((s, i) => `<text x="${i < 3 ? 50 : 280}" y="${120 + (i % 3) * 52}" font-size="32" fill="#fff" font-family="sans-serif">• ${s}</text>`).join('')}
  <text x="260" y="290" font-size="30" text-anchor="middle" fill="#9fe07a" font-family="sans-serif" font-weight="bold">CALDO DE CANA 🥤</text>`, '', 1.5);
out('pa_janela', 440, 300, `<rect x="6" y="6" width="428" height="288" rx="10" fill="url(#c)" stroke="#9b5a2e" stroke-width="12"/>
  <path d="M220 290 L232 40 L208 40Z" fill="#c03a2c"/><path d="M180 290 L220 60 L260 290" stroke="#d94a3a" stroke-width="8" fill="none"/>
  <rect x="190" y="110" width="60" height="18" rx="4" fill="#e8e1d6"/><rect x="194" y="94" width="52" height="16" fill="#8fd3ff"/>
  <path d="M220 40 V14" stroke="#9aa3ad" stroke-width="4"/>
  <circle cx="90" cy="250" r="50" fill="#6aa84f"/><circle cx="360" cy="256" r="44" fill="#78b85a"/>
  <path d="M220 6 V294 M6 150 H434" stroke="#9b5a2e" stroke-width="8"/>`, lin('c', [[0, '#8fd0f6'], [1, '#d6f0ff']]), 1.5);
out('pa_porta', 220, 360, `<rect x="10" y="40" width="200" height="320" rx="8" fill="#9b5a2e" stroke="#5e3418" stroke-width="6"/>
  <rect x="34" y="70" width="152" height="130" rx="6" fill="#8fd3ff" stroke="#5e3418" stroke-width="4"/>
  <circle cx="180" cy="230" r="10" fill="#ffd166" stroke="#a87a14" stroke-width="3"/>
  <rect x="40" y="0" width="140" height="36" rx="8" fill="#14984a"/><text x="110" y="27" font-size="24" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">SAÍDA</text>`, '', 2);
// Balcão: 760x250, chão em y=250. Vitrine de pastéis na frente.
out('pa_balcao', 760, 250, `<rect x="0" y="0" width="760" height="30" rx="8" fill="#f1ead6" stroke="#a89f90" stroke-width="4"/>
  <rect x="14" y="30" width="732" height="220" fill="#e63946" stroke="#9e1f2a" stroke-width="5"/>
  ${[...Array(9)].map((_, i) => `<rect x="${30 + i * 80}" y="50" width="60" height="180" rx="10" fill="#fff" opacity=".18"/>`).join('')}
  <rect x="40" y="60" width="300" height="110" rx="10" fill="#d6f3ff" fill-opacity=".85" stroke="#9aa3ad" stroke-width="4"/>
  ${[...Array(5)].map((_, i) => `<path d="M${60 + i * 54} 150 q24 -34 48 0Z" fill="#f4c46a" stroke="#c4862a" stroke-width="3"/>`).join('')}
  <rect x="380" y="60" width="330" height="110" rx="10" fill="#d6f3ff" fill-opacity=".85" stroke="#9aa3ad" stroke-width="4"/>
  ${[...Array(4)].map((_, i) => `<rect x="${410 + i * 72}" y="96" width="40" height="64" rx="6" fill="#ff8fb1" stroke="#b0476a" stroke-width="3"/><circle cx="${430 + i * 72}" cy="96" r="18" fill="#ffd166"/>`).join('')}`, '', 2);
out('pa_banqueta', 90, 170, `<ellipse cx="45" cy="16" rx="42" ry="14" fill="#e63946" stroke="#9e1f2a" stroke-width="4"/>
  <rect x="38" y="26" width="14" height="130" fill="#9aa3ad" stroke="#5b6b7a" stroke-width="3"/>
  <ellipse cx="45" cy="160" rx="34" ry="9" fill="#5b6b7a"/><ellipse cx="45" cy="100" rx="26" ry="6" fill="none" stroke="#9aa3ad" stroke-width="5"/>`, '', 2);
// Fritadeira: 240x300, chão em y=300; óleo em y≈96.
out('pa_fritadeira', 240, 300, `<rect x="10" y="80" width="220" height="220" rx="10" fill="#c9d0d8" stroke="#5b6b7a" stroke-width="5"/>
  <rect x="26" y="86" width="188" height="30" rx="6" fill="#e0a030"/><path d="M30 98 q20 -10 40 0 t40 0 t40 0 t40 0" stroke="#ffd166" stroke-width="5" fill="none"/>
  <rect x="40" y="150" width="160" height="70" rx="8" fill="#9aa3ad"/><circle cx="80" cy="185" r="16" fill="#e63946" stroke="#7a1a22" stroke-width="3"/><circle cx="160" cy="185" r="16" fill="#ffd166" stroke="#a87a14" stroke-width="3"/>
  <path d="M60 60 L180 60 L170 96 L70 96Z" fill="none" stroke="#5b6b7a" stroke-width="5"/><path d="M180 60 L230 20" stroke="#2b2b2b" stroke-width="10" stroke-linecap="round"/>`, '', 2);
// Moenda de cana: 280x380, chão em y=380. Rolo em (140,150) é outra peça (gira).
out('pa_moenda', 280, 380, `<rect x="40" y="250" width="200" height="130" rx="10" fill="#2e9a4a" stroke="#1d5e2e" stroke-width="5"/>
  <rect x="30" y="80" width="220" height="170" rx="16" fill="#9aa3ad" stroke="#5b6b7a" stroke-width="5"/>
  <circle cx="140" cy="150" r="56" fill="#5b6b7a"/>
  <path d="M120 250 L120 290 L160 290 L160 250" fill="#c9d0d8" stroke="#5b6b7a" stroke-width="4"/>
  <rect x="100" y="40" width="20" height="60" fill="#b8c95a" stroke="#6b7a2a" stroke-width="3" transform="rotate(-20 110 70)"/>
  <text x="140" y="330" font-size="26" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">CALDO</text>`, '', 2);
out('pa_rolo', 100, 100, `<circle cx="50" cy="50" r="46" fill="#c9d0d8" stroke="#5b6b7a" stroke-width="5"/>
  ${[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return `<line x1="50" y1="50" x2="${f(50 + Math.cos(a) * 42)}" y2="${f(50 + Math.sin(a) * 42)}" stroke="#7d879c" stroke-width="6"/>`; }).join('')}
  <circle cx="50" cy="50" r="12" fill="#5b6b7a"/>`, '', 2);
// Caixa registradora (180x150) e a gaveta (150x36) que abre.
out('pa_caixa', 180, 150, `<path d="M20 40 L160 40 L172 150 L8 150Z" fill="#1f8fd6" stroke="#123a85" stroke-width="5" stroke-linejoin="round"/>
  <rect x="40" y="6" width="100" height="40" rx="6" fill="#2f3b33" stroke="#123a85" stroke-width="4"/><text x="90" y="36" font-size="24" text-anchor="middle" fill="#9fe07a" font-family="monospace" font-weight="bold">R$ 5</text>
  ${[...Array(9)].map((_, i) => `<rect x="${44 + (i % 3) * 32}" y="${64 + Math.floor(i / 3) * 24}" width="26" height="18" rx="4" fill="#fff"/>`).join('')}`, '', 2);
out('pa_gaveta', 150, 36, `<rect x="2" y="2" width="146" height="32" rx="6" fill="#e9e3d0" stroke="#123a85" stroke-width="4"/>
  ${[0, 1, 2].map((i) => `<circle cx="${40 + i * 34}" cy="18" r="10" fill="#ffd166" stroke="#a87a14" stroke-width="3"/>`).join('')}`, '', 2);
out('pa_sino', 70, 60, `<path d="M10 54 L60 54" stroke="#5b6b7a" stroke-width="6" stroke-linecap="round"/><path d="M14 52 Q14 18 35 16 Q56 18 56 52Z" fill="#ffd166" stroke="#a87a14" stroke-width="4"/><circle cx="35" cy="12" r="6" fill="#a87a14"/>`, '', 3);
// Freezer de picolé (corpo 300x300 e a tampa que abre, 300x60, pivô atrás).
out('pa_freezer', 300, 300, `<rect x="10" y="40" width="280" height="260" rx="16" fill="#fff" stroke="#9aa3ad" stroke-width="6"/>
  <rect x="30" y="40" width="240" height="40" fill="#bfe8ff"/>
  ${[...Array(6)].map((_, i) => `<rect x="${44 + i * 38}" y="${22 + (i % 2) * 6}" width="24" height="44" rx="8" fill="${['#ff8fb1', '#ffd166', '#9fe07a', '#8fd3ff', '#c08a5a', '#ff6b6b'][i]}"/>`).join('')}
  <rect x="10" y="120" width="280" height="40" fill="#1f8fd6"/><text x="150" y="150" font-size="28" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">PICOLÉ</text>`, '', 2);
out('pa_tampa', 300, 60, `<rect x="6" y="14" width="288" height="40" rx="12" fill="#d6f3ff" fill-opacity=".9" stroke="#9aa3ad" stroke-width="6"/><rect x="120" y="4" width="60" height="16" rx="6" fill="#9aa3ad"/>`, '', 2);
// Mesa (300x190) e cadeira (110x200). A criança senta com o quadril em y≈96 da cadeira.
out('pa_mesa', 300, 190, `<rect x="10" y="20" width="280" height="26" rx="8" fill="#f28c28" stroke="#a85a14" stroke-width="5"/>
  <rect x="138" y="46" width="24" height="134" fill="#9aa3ad"/><ellipse cx="150" cy="182" rx="70" ry="10" fill="#5b6b7a"/>`, '', 2);
out('pa_cadeira', 110, 200, `<rect x="10" y="0" width="16" height="110" rx="6" fill="#1f8fd6" stroke="#123a85" stroke-width="3"/>
  <rect x="6" y="96" width="98" height="18" rx="6" fill="#1f8fd6" stroke="#123a85" stroke-width="4"/>
  <path d="M16 114 L12 198 M94 114 L98 198" stroke="#123a85" stroke-width="7" stroke-linecap="round"/>`, '', 2);
// Ventilador de teto (visto de lado) e luminária pendente.
out('pa_ventilador', 360, 120, `<rect x="174" y="0" width="12" height="70" fill="#7d879c"/>
  <ellipse cx="180" cy="80" rx="34" ry="20" fill="#c9d0d8" stroke="#5b6b7a" stroke-width="4"/>
  <path d="M146 78 L10 70 L10 90 Z M214 78 L350 70 L350 90 Z" fill="#9b5a2e" stroke="#5e3418" stroke-width="4" stroke-linejoin="round"/>`, '', 2);
out('pa_luminaria', 140, 240, `<path d="M70 0 V150" stroke="#2b2b2b" stroke-width="4"/><path d="M20 210 Q20 150 70 150 Q120 150 120 210Z" fill="#14984a" stroke="#0e6a33" stroke-width="5"/>
  <ellipse cx="70" cy="214" rx="22" ry="12" fill="#fff6c8"/>`, '', 2);
out('pa_prateleira', 420, 240, `<rect x="10" y="80" width="400" height="16" rx="4" fill="#9b5a2e"/><rect x="10" y="200" width="400" height="16" rx="4" fill="#9b5a2e"/>
  ${[...Array(6)].map((_, i) => `<rect x="${30 + i * 64}" y="${20 + (i % 2) * 10}" width="40" height="${60 - (i % 2) * 10}" rx="8" fill="${['#e63946', '#ffd166', '#14984a', '#1f8fd6', '#f28c28', '#a77ae6'][i]}" stroke="#2b2340" stroke-width="3" stroke-opacity=".4"/>`).join('')}
  ${[...Array(5)].map((_, i) => `<path d="M${40 + i * 76} 200 Q${40 + i * 76} 150 ${70 + i * 76} 148 Q${100 + i * 76} 150 ${100 + i * 76} 200Z" fill="#e2b13c" stroke="#a87a14" stroke-width="3"/>`).join('')}`, '', 2);
// Itens novos: pastel e copo de caldo de cana
out('item_pastel', 100, 70, `<path d="M6 62 Q8 8 50 6 Q92 8 94 62Z" fill="#f4c46a" stroke="#c4862a" stroke-width="4" stroke-linejoin="round"/>
  ${[...Array(7)].map((_, i) => `<path d="M${14 + i * 12} 60 v-8" stroke="#c4862a" stroke-width="3" stroke-linecap="round"/>`).join('')}
  <path d="M28 30 Q50 18 72 30" stroke="#ffe3a0" stroke-width="5" fill="none" stroke-linecap="round"/>`, '', 3);
// Item: pão de queijo (da lanchonete da sala de embarque)
out('item_paodequeijo', 70, 56, `<ellipse cx="35" cy="32" rx="30" ry="22" fill="#f0c15a" stroke="#b07a1e" stroke-width="4"/>
  <path d="M18 24 Q30 14 46 20" stroke="#ffe3a0" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="26" cy="38" r="3" fill="#d99a3a"/><circle cx="44" cy="34" r="3" fill="#d99a3a"/>`, '', 3);
out('item_caldo', 56, 100, `<path d="M6 20 L50 20 L44 96 L12 96Z" fill="#d7e87a" stroke="#8a9a3a" stroke-width="4" stroke-linejoin="round"/>
  <path d="M8 34 L48 34" stroke="#fff" stroke-width="4" opacity=".7"/><path d="M34 20 L44 0" stroke="#e63946" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="28" cy="22" rx="20" ry="5" fill="#f4ffc0"/>`, '', 3);

// ================================================================ ESCOLA ARVENSE
// Colégio Arvense (SGAN 914, Asa Norte): prédio de tijolinho terracota com o letreiro
// "arvense" no alto (o "a" é um círculo lilás). Cores da marca: lilás e amarelo, com
// "risquinhos" coloridos. Dentro: estruturas de madeira (Pikler), balanço ninho, mesa
// amarela, biblioteca e teatrinho. Lá fora: as lixeiras do projeto Lixo Zero.
const ARV = { lilas: '#8888c2', lilasEsc: '#5e5a9e', amarelo: '#fcbd1e', terracota: '#c9694a', terracotaEsc: '#9a4a32' };
const risquinhos = (list) => list.map(([x, y, c, a]) => `<rect x="${x}" y="${y}" width="16" height="54" rx="8" fill="${c}" transform="rotate(${a} ${x + 8} ${y + 27})"/>`).join('');
const logoA = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ARV.lilas}" stroke-width="${r * 0.42}"/><circle cx="${cx + r * 0.35}" cy="${cy + r * 0.05}" r="${r * 0.32}" fill="${ARV.lilasEsc}"/>`;
{
  // Fachada: 1300x600, chão em y=600. Porta (entrada) centrada em x=650.
  let bricks = '';
  for (let y = 150; y < 600; y += 22) for (let x = (y / 22) % 2 ? 0 : 24; x < 1300; x += 48) bricks += `<rect x="${x}" y="${y}" width="44" height="18" rx="2" fill="#000" opacity=".05"/>`;
  const win = (x) => `<rect x="${x}" y="250" width="200" height="170" rx="8" fill="#a9dcf5" stroke="#f1ead6" stroke-width="10"/>
    <path d="M${x + 100} 250 V420 M${x} 335 H${x + 200}" stroke="#f1ead6" stroke-width="6"/>
    <rect x="${x - 10}" y="420" width="220" height="40" rx="8" fill="#7a5a3a"/>
    ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${x + 10 + i * 45}" cy="418" r="${18 + (i % 2) * 6}" fill="${i % 2 ? '#5f9a45' : '#78b85a'}"/>`).join('')}
    ${[0, 1, 2].map((i) => `<circle cx="${x + 30 + i * 70}" cy="404" r="6" fill="${[ARV.amarelo, '#ff8fb1', '#fff'][i]}"/>`).join('')}`;
  out('ar_escola', 1300, 600, `
    <rect x="0" y="140" width="1300" height="460" fill="${ARV.terracota}"/>${bricks}
    <rect x="0" y="140" width="1300" height="22" fill="${ARV.terracotaEsc}"/>
    ${win(330)}${win(770)}
    <rect x="95" y="330" width="150" height="270" rx="10" fill="#4a9aa8" stroke="#2b6b78" stroke-width="6"/>
    <rect x="115" y="350" width="110" height="110" rx="6" fill="#a9dcf5" stroke="#2b6b78" stroke-width="5"/>
    <circle cx="215" cy="500" r="8" fill="${ARV.amarelo}"/>
    <rect x="75" y="270" width="190" height="48" rx="10" fill="#fff"/>
    <text x="170" y="303" font-size="22" text-anchor="middle" fill="#2b6b78" font-family="sans-serif" font-weight="bold">LABORATÓRIO</text>
    <rect x="1060" y="330" width="150" height="270" rx="10" fill="${ARV.lilas}" stroke="${ARV.lilasEsc}" stroke-width="6"/>
    <rect x="1080" y="350" width="110" height="110" rx="6" fill="#a9dcf5" stroke="${ARV.lilasEsc}" stroke-width="5"/>
    <circle cx="1180" cy="500" r="8" fill="${ARV.amarelo}"/>
    <rect x="1040" y="270" width="190" height="48" rx="10" fill="#fff"/>
    <text x="1135" y="303" font-size="22" text-anchor="middle" fill="${ARV.lilasEsc}" font-family="sans-serif" font-weight="bold">SALA DE AULA</text>
    <rect x="560" y="300" width="180" height="300" rx="10" fill="${ARV.amarelo}" stroke="#c48a14" stroke-width="6"/>
    <rect x="580" y="320" width="140" height="280" rx="6" fill="#a9dcf5" stroke="#c48a14" stroke-width="5"/>
    <path d="M650 320 V600" stroke="#c48a14" stroke-width="5"/>
    <rect x="530" y="250" width="240" height="44" rx="10" fill="#fff"/>
    <text x="650" y="282" font-size="26" text-anchor="middle" fill="${ARV.lilasEsc}" font-family="sans-serif" font-weight="bold">COLÉGIO ARVENSE</text>
    ${risquinhos([[470, 300, '#f2603b', -20], [500, 380, '#3fae6a', 15], [790, 300, '#2f8fd6', 20], [820, 390, ARV.lilas, -15]])}
    <path d="M300 130 V40 M1000 130 V40" stroke="#5b6b7a" stroke-width="8"/>
    ${logoA(330, 66, 54)}
    <text x="400" y="110" font-size="120" fill="#4a4a5a" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="bold" letter-spacing="2">rvense</text>`, '', 1.5);
  // Lixeiras do Lixo Zero (130x190, chão em y=190)
  const bin = (c, d, label) => `<rect x="14" y="40" width="102" height="146" rx="10" fill="${c}" stroke="${d}" stroke-width="5"/>
    <rect x="6" y="22" width="118" height="26" rx="8" fill="${d}"/><rect x="45" y="10" width="40" height="16" rx="6" fill="${d}"/>
    <rect x="24" y="74" width="82" height="34" rx="6" fill="#fff" opacity=".9"/>
    <text x="65" y="97" font-size="12.5" text-anchor="middle" fill="${d}" font-family="sans-serif" font-weight="bold">${label}</text>
    <path d="M48 140 l10 -16 l10 16 Z M72 140 l10 -16" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>`;
  out('ar_lixeira_recicla', 130, 190, bin('#2f8fd6', '#1a5e99', 'RECICLÁVEL'), '', 2);
  out('ar_lixeira_organico', 130, 190, bin('#8a5a3a', '#5e3a22', 'ORGÂNICO'), '', 2);
  out('ar_lixeira_rejeito', 130, 190, bin('#9aa3ad', '#5b6b7a', 'REJEITO'), '', 2);
  out('ar_placa_lixo', 300, 120, `<rect x="6" y="6" width="288" height="80" rx="14" fill="#3fae6a" stroke="#257a45" stroke-width="5"/>
    <text x="150" y="58" font-size="34" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">LIXO ZERO ♻</text>
    <rect x="140" y="86" width="20" height="34" fill="#5b6b7a"/>`, '', 2);
  // Árvore grande de sombra (360x460, tronco em x=180)
  out('ar_arvore', 360, 460, `<path d="M166 460 L172 260 Q150 220 120 200 M172 300 Q200 250 240 230 M188 460 L182 250" stroke="#7a5a3a" stroke-width="26" fill="none" stroke-linecap="round"/>
    ${[[180, 150, 120], [90, 200, 80], [270, 200, 85], [130, 100, 80], [240, 100, 78], [180, 60, 70]].map(([x, y, rr], i) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${['#5f9a45', '#6aa84f', '#78b85a'][i % 3]}"/>`).join('')}`, '', 1.5);
}
{
  // Sala (dentro): parede creme, janelões com árvores, piso de madeira clara. 2200x1000; chão de y=780.
  let floor = '';
  for (let y = 780; y < 1000; y += 30) floor += `<path d="M0 ${y} H2200" stroke="#c9a46a" stroke-width="3"/>`;
  for (let i = 0; i < 40; i++) floor += `<path d="M${i * 60 + ((i * 37) % 50)} ${780 + (i % 7) * 30} v30" stroke="#c9a46a" stroke-width="3"/>`;
  const janela = (x) => `<rect x="${x}" y="120" width="300" height="360" rx="14" fill="url(#c)" stroke="#fff" stroke-width="14"/>
    <circle cx="${x + 80}" cy="420" r="90" fill="#6aa84f"/><circle cx="${x + 230}" cy="400" r="110" fill="#78b85a"/>
    <path d="M${x + 150} 120 V480" stroke="#fff" stroke-width="8"/>`;
  out('as_fundo', 2200, 1000, `<rect width="2200" height="780" fill="#fbf4e6"/>
    <rect y="640" width="2200" height="140" fill="${ARV.lilas}" opacity=".25"/>
    ${janela(300)}${janela(1500)}
    <rect y="760" width="2200" height="20" fill="#e0c79a"/>
    <rect y="780" width="2200" height="220" fill="#ecd5a8"/>${floor}
    ${risquinhos([[80, 90, '#f2603b', -20], [130, 60, ARV.amarelo, 25], [2050, 90, '#3fae6a', 15], [2110, 70, '#2f8fd6', -25], [1100, 40, ARV.lilas, 20]])}`,
    lin('c', [[0, '#8fd0f6'], [1, '#d6f0ff']]), 1);
  // Mural de desenhos das crianças (640x260)
  const desenho = (x, y, c, k) => `<rect x="${x}" y="${y}" width="140" height="110" rx="6" fill="#fff" stroke="#ddd" stroke-width="3" transform="rotate(${(k % 3) - 1} ${x + 70} ${y + 55})"/>
    ${k % 2 ? `<circle cx="${x + 40}" cy="${y + 36}" r="18" fill="${ARV.amarelo}"/><path d="M${x + 20} ${y + 96} L${x + 70} ${y + 50} L${x + 120} ${y + 96}Z" fill="${c}"/>` : `<path d="M${x + 20} ${y + 80} Q${x + 70} ${y + 10} ${x + 120} ${y + 80}" stroke="${c}" stroke-width="8" fill="none"/><circle cx="${x + 70}" cy="${y + 70}" r="16" fill="#ff8fb1"/>`}
    <rect x="${x + 60}" y="${y - 8}" width="20" height="14" fill="${ARV.amarelo}" opacity=".8"/>`;
  out('as_mural', 640, 260, [0, 1, 2, 3, 4, 5, 6, 7].map((k) => desenho(10 + (k % 4) * 158, 14 + Math.floor(k / 4) * 124, ['#f2603b', '#3fae6a', '#2f8fd6', ARV.lilas][k % 4], k)).join(''), '', 1.5);
  // Estrutura Pikler: rampa + plataforma + escadinha. 560x300, chão em y=300; topo da plataforma em y=120.
  out('as_pikler', 560, 300, `
    <path d="M20 300 L240 120 L268 120 L48 300Z" fill="#e8c88e" stroke="#b08a4a" stroke-width="5"/>
    ${[...Array(7)].map((_, i) => `<path d="M${50 + i * 28} ${276 - i * 23} l22 0" stroke="#b08a4a" stroke-width="5"/>`).join('')}
    <rect x="240" y="110" width="300" height="24" rx="6" fill="#e8c88e" stroke="#b08a4a" stroke-width="5"/>
    <rect x="250" y="134" width="16" height="166" fill="#d9b67a" stroke="#b08a4a" stroke-width="4"/><rect x="514" y="134" width="16" height="166" fill="#d9b67a" stroke="#b08a4a" stroke-width="4"/>
    ${[...Array(6)].map((_, i) => `<rect x="${284 + i * 38}" y="140" width="12" height="160" rx="4" fill="#f1dcae" stroke="#b08a4a" stroke-width="3"/>`).join('')}
    <circle cx="390" cy="220" r="46" fill="#fbf4e6" stroke="#b08a4a" stroke-width="6"/>`, '', 2);
  // Arco de Pikler (balança quando toca): 280x150, base em y=150
  out('as_arco', 280, 150, `<path d="M10 140 A130 130 0 0 1 270 140" fill="none" stroke="#e8c88e" stroke-width="26"/>
    <path d="M10 140 A130 130 0 0 1 270 140" fill="none" stroke="#b08a4a" stroke-width="4"/>
    ${[...Array(7)].map((_, i) => { const a = Math.PI + (i + 0.5) / 7 * Math.PI; return `<line x1="${f(140 + Math.cos(a) * 118)}" y1="${f(140 + Math.sin(a) * 118)}" x2="${f(140 + Math.cos(a) * 142)}" y2="${f(140 + Math.sin(a) * 142)}" stroke="#b08a4a" stroke-width="4"/>`; }).join('')}`, '', 2);
  // Balanço ninho (assento redondo de rede): 180x60
  out('as_ninho', 180, 60, `<ellipse cx="90" cy="30" rx="86" ry="24" fill="#e63946" stroke="#7a1a22" stroke-width="5"/>
    <ellipse cx="90" cy="26" rx="64" ry="14" fill="#2b2340" opacity=".7"/>
    ${[...Array(9)].map((_, i) => `<path d="M${22 + i * 17} 14 l8 30" stroke="${[ARV.amarelo, '#3fae6a', '#2f8fd6'][i % 3]}" stroke-width="4"/>`).join('')}`, '', 2);
  // Mesa amarela baixinha (360x150) e cadeirinha (90x140; quadril em y≈70)
  out('as_mesa', 360, 150, `<rect x="6" y="10" width="348" height="26" rx="10" fill="${ARV.amarelo}" stroke="#c48a14" stroke-width="5"/>
    <rect x="30" y="36" width="16" height="114" fill="#f1dcae" stroke="#b08a4a" stroke-width="3"/><rect x="314" y="36" width="16" height="114" fill="#f1dcae" stroke="#b08a4a" stroke-width="3"/>
    <rect x="60" y="-2" width="110" height="14" rx="2" fill="#fff" stroke="#ddd" stroke-width="2"/>
    <rect x="200" y="0" width="70" height="12" rx="3" fill="#2f8fd6"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${282 + i * 12}" y="-6" width="8" height="18" rx="3" fill="${['#e63946', '#3fae6a', '#2f8fd6', ARV.lilas, '#f28c28'][i]}"/>`).join('')}`, '', 2);
  out('as_cadeirinha', 90, 140, `<rect x="8" y="0" width="14" height="80" rx="5" fill="${ARV.lilas}" stroke="${ARV.lilasEsc}" stroke-width="3"/>
    <rect x="4" y="66" width="80" height="16" rx="6" fill="${ARV.lilas}" stroke="${ARV.lilasEsc}" stroke-width="4"/>
    <path d="M14 82 L10 138 M76 82 L80 138" stroke="${ARV.lilasEsc}" stroke-width="7" stroke-linecap="round"/>`, '', 2);
  // Biblioteca: estante 440x440 cheia de livros
  let books = '';
  const rb = rng(5);
  for (let s = 0; s < 4; s++) { let x = 24; while (x < 400) { const w = f(16 + rb() * 18), h = f(60 + rb() * 26); books += `<rect x="${x}" y="${f(30 + s * 100 + 86 - h)}" width="${w}" height="${h}" rx="3" fill="${['#e63946', ARV.amarelo, '#3fae6a', '#2f8fd6', ARV.lilas, '#f28c28', '#ff8fb1'][Math.floor(rb() * 7)]}" stroke="#2b2340" stroke-opacity=".3" stroke-width="2"/>`; x += w + 3; } }
  out('as_estante', 440, 440, `<rect x="6" y="6" width="428" height="434" rx="10" fill="#d9b67a" stroke="#b08a4a" stroke-width="6"/>
    ${[0, 1, 2, 3].map((s) => `<rect x="18" y="${20 + s * 100}" width="404" height="92" fill="#f1dcae"/><rect x="14" y="${112 + s * 100}" width="412" height="10" fill="#b08a4a"/>`).join('')}${books}
    <rect x="130" y="-2" width="180" height="0" />`, '', 2);
  // Teatrinho de fantoches: moldura 320x400 (chão y=400), cortinas e o fantoche
  out('as_teatro', 320, 400, `<rect x="10" y="20" width="300" height="380" rx="12" fill="${ARV.lilas}" stroke="${ARV.lilasEsc}" stroke-width="6"/>
    <rect x="40" y="70" width="240" height="160" rx="8" fill="#2b2340"/>
    <rect x="20" y="230" width="280" height="170" fill="${ARV.lilasEsc}"/>
    <text x="160" y="320" font-size="30" text-anchor="middle" fill="${ARV.amarelo}" font-family="sans-serif" font-weight="bold">TEATRO</text>
    <path d="M10 20 Q160 -10 310 20 L310 60 L10 60Z" fill="${ARV.amarelo}" stroke="#c48a14" stroke-width="5"/>`, '', 2);
  out('as_cortina', 130, 170, `<path d="M0 0 H130 V170 Q100 150 80 170 Q50 150 30 170 Q10 150 0 170Z" fill="#e63946" stroke="#9e1f2a" stroke-width="4"/>
    ${[26, 56, 86, 112].map((x) => `<path d="M${x} 6 V160" stroke="#9e1f2a" stroke-width="3" opacity=".5"/>`).join('')}`, '', 2);
  out('as_fantoche', 110, 150, `<path d="M20 150 Q20 80 55 80 Q90 80 90 150Z" fill="#3fae6a" stroke="#257a45" stroke-width="4"/>
    <circle cx="55" cy="56" r="40" fill="${ARV.amarelo}" stroke="#c48a14" stroke-width="4"/>
    <circle cx="40" cy="50" r="7" fill="#2b2340"/><circle cx="70" cy="50" r="7" fill="#2b2340"/><path d="M38 70 Q55 84 72 70" stroke="#2b2340" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M20 28 Q30 0 45 22 Q55 -4 66 22 Q80 0 90 28" fill="#e63946" stroke="#9e1f2a" stroke-width="3"/>`, '', 2);
  out('item_livro', 80, 66, `<path d="M6 10 Q40 0 40 14 Q40 0 74 10 L74 60 Q40 50 40 62 Q40 50 6 60Z" fill="#fff" stroke="#2b2340" stroke-width="4" stroke-linejoin="round"/>
    <path d="M40 14 V62" stroke="#2b2340" stroke-width="3"/><path d="M4 12 L4 64 Q40 54 40 66 Q40 54 76 64 L76 12" fill="none" stroke="${ARV.lilas}" stroke-width="6"/>
    <path d="M14 24 H32 M14 34 H32 M48 24 H66 M48 34 H62" stroke="#9aa3ad" stroke-width="3"/>`, '', 3);
}

{
  // Sala de aula (dentro): parede verde-clara, varal do alfabeto, janela, piso de granilite. 2600x1000; chão de y=780.
  const r = rng(77);
  let floor = '';
  for (let x = 0; x < 2600; x += 130) floor += `<path d="M${x} 780 V1000" stroke="#c9c2b4" stroke-width="3"/>`;
  for (let y = 780; y < 1000; y += 70) floor += `<path d="M0 ${y} H2600" stroke="#c9c2b4" stroke-width="3"/>`;
  for (let i = 0; i < 260; i++) floor += `<circle cx="${f(r() * 2600)}" cy="${f(785 + r() * 210)}" r="${f(1.5 + r() * 2.5)}" fill="${['#b8b0a0', '#f6f1e6', '#9aa3ad'][i % 3]}"/>`;
  const cores = ['#e63946', ARV.amarelo, '#3fae6a', '#2f8fd6', ARV.lilas, '#f28c28', '#ff8fb1'];
  let abc = '<path d="M290 52 Q1420 82 2580 52" stroke="#7a5a3a" stroke-width="3" fill="none"/>';
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((l, i) => {
    const x = 300 + i * 87;
    abc += `<rect x="${x}" y="58" width="70" height="66" rx="8" fill="${cores[i % 7]}" transform="rotate(${(i % 3) - 1} ${x + 35} 90)"/>
      <rect x="${x + 6}" y="64" width="58" height="54" rx="6" fill="#fff" opacity=".92"/>
      <text x="${x + 35}" y="105" font-size="38" text-anchor="middle" fill="${cores[i % 7]}" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="bold">${l}${l.toLowerCase()}</text>`;
  });
  out('au_fundo', 2600, 1000, `<rect width="2600" height="780" fill="#eef5e4"/>
    <rect y="600" width="2600" height="160" fill="${ARV.lilas}" opacity=".22"/>
    <rect y="596" width="2600" height="8" fill="${ARV.lilas}" opacity=".5"/>
    <rect x="1235" y="190" width="300" height="330" rx="14" fill="url(#c)" stroke="#fff" stroke-width="14"/>
    <circle cx="1310" cy="470" r="80" fill="#6aa84f"/><circle cx="1460" cy="450" r="100" fill="#78b85a"/>
    <path d="M1385 190 V520 M1235 355 H1535" stroke="#fff" stroke-width="8"/>
    <rect x="1220" y="520" width="330" height="20" rx="6" fill="#d9b67a"/>
    ${abc}
    <rect y="760" width="2600" height="20" fill="#cfc6b2"/>
    <rect y="780" width="2600" height="220" fill="#e4dccb"/>${floor}`,
    lin('c', [[0, '#8fd0f6'], [1, '#d6f0ff']]), 1);
  // Lousa verde com moldura de madeira e canaleta do giz: 820x440 (área de escrever 24..796 x 24..396).
  out('au_quadro', 820, 440, `<rect x="0" y="0" width="820" height="420" rx="12" fill="#b08a4a"/>
    <rect x="20" y="20" width="780" height="380" rx="4" fill="#2f5d46"/>
    <rect x="20" y="20" width="780" height="380" rx="4" fill="url(#lz)" opacity=".5"/>
    <rect x="-10" y="400" width="840" height="30" rx="8" fill="#9a7440"/><rect x="-10" y="400" width="840" height="10" fill="#c9a46a"/>`,
    rad('lz', [[0, '#4d8a6a'], [1, '#1f4433']], 0.4, 0.3, 0.9), 1.5);
  // Material dourado: cubinho (1), barra (10), placa (100). Unidade = 18.
  const U = 18;
  const madeira = '#e9b860', veio = '#b07a2a';
  out('au_cubo', U, U, `<rect x="1" y="1" width="16" height="16" rx="2" fill="${madeira}" stroke="${veio}" stroke-width="2"/>`, '', 4);
  out('au_barra', U, U * 10, `<rect x="1" y="1" width="16" height="178" rx="2" fill="${madeira}" stroke="${veio}" stroke-width="2"/>
    ${[...Array(9)].map((_, i) => `<path d="M2 ${(i + 1) * U} H16" stroke="${veio}" stroke-width="1.5"/>`).join('')}`, '', 3);
  out('au_placa', U * 10, U * 10, `<rect x="1" y="1" width="178" height="178" rx="3" fill="${madeira}" stroke="${veio}" stroke-width="2.5"/>
    ${[...Array(9)].map((_, i) => `<path d="M2 ${(i + 1) * U} H178 M${(i + 1) * U} 2 V178" stroke="${veio}" stroke-width="1.5"/>`).join('')}`, '', 2);
  // QVL (Quadro Valor de Lugar): cartaz 640x420. Cabeçalho C D U 0..50, algarismos 50..130, bolsos 130..370, faixa do número 370..420.
  const QC = [['#e63946', 'C', 'centena'], ['#2f8fd6', 'D', 'dezena'], ['#3fae6a', 'U', 'unidade']];
  out('au_qvl', 640, 420, `<rect x="0" y="0" width="640" height="420" rx="14" fill="#fffdf6" stroke="${ARV.lilasEsc}" stroke-width="6"/>
    ${QC.map(([c, l, n], i) => `<rect x="${5 + i * 210}" y="4" width="210" height="46" fill="${c}"/>
      <text x="${60 + i * 210}" y="39" font-size="34" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">${l}</text>
      <text x="${140 + i * 210}" y="35" font-size="19" text-anchor="middle" fill="#fff" font-family="sans-serif">${n}</text>
      <rect x="${35 + i * 210}" y="58" width="140" height="66" rx="10" fill="#fff" stroke="${c}" stroke-width="5"/>
      <rect x="${12 + i * 210}" y="134" width="196" height="232" rx="6" fill="${c}" opacity=".08"/>`).join('')}
    <path d="M215 4 V370 M425 4 V370" stroke="${ARV.lilasEsc}" stroke-width="4"/>
    <path d="M3 130 H637" stroke="${ARV.lilasEsc}" stroke-width="3"/>
    <rect x="3" y="370" width="634" height="47" rx="12" fill="${ARV.lilas}"/>`, '', 1.5);
  // Mesinha baixa onde fica o material dourado: 680x100 (tampo no topo, chão y=100)
  out('au_mesinha', 680, 100, `<rect x="0" y="0" width="680" height="22" rx="8" fill="#e8c88e" stroke="#b08a4a" stroke-width="4"/>
    <path d="M40 22 V100 M640 22 V100" stroke="${ARV.lilasEsc}" stroke-width="12" stroke-linecap="round"/>
    ${QC.map(([c], i) => `<rect x="${20 + i * 220}" y="4" width="200" height="10" rx="5" fill="${c}" opacity=".6"/>`).join('')}`, '', 2);
  // Carteira com cadeira: 260x210, chão y=210. Assento em y≈136 (x 14..96), tampo em y 66..80 (x 110..250).
  out('au_carteira', 260, 210, `<rect x="14" y="40" width="14" height="100" rx="5" fill="${ARV.lilasEsc}"/>
    <rect x="12" y="20" width="22" height="70" rx="8" fill="${ARV.amarelo}" stroke="#c48a14" stroke-width="3"/>
    <rect x="10" y="128" width="88" height="16" rx="6" fill="${ARV.amarelo}" stroke="#c48a14" stroke-width="4"/>
    <path d="M22 144 L18 208 M86 144 L90 208 M240 80 L240 208 M124 80 L124 208" stroke="${ARV.lilasEsc}" stroke-width="7" stroke-linecap="round"/>
    <path d="M124 150 H240" stroke="${ARV.lilasEsc}" stroke-width="5"/>
    <rect x="108" y="64" width="146" height="18" rx="6" fill="#e8c88e" stroke="#b08a4a" stroke-width="4"/>
    <rect x="132" y="56" width="70" height="9" rx="2" fill="#fff" stroke="#2f8fd6" stroke-width="2"/>
    <rect x="210" y="58" width="34" height="6" rx="3" fill="#f28c28" transform="rotate(-8 227 61)"/>`, '', 2);
  // Mesa da professora: 400x230, chão y=230, tampo em y 40..64
  out('au_mesa_prof', 400, 230, `<g transform="translate(0 40)"><rect x="0" y="0" width="400" height="24" rx="8" fill="#c9965a" stroke="#8a6232" stroke-width="5"/>
    <rect x="20" y="24" width="140" height="166" fill="#d9a86a" stroke="#8a6232" stroke-width="5"/>
    ${[0, 1, 2].map((i) => `<rect x="32" y="${36 + i * 50}" width="116" height="40" rx="4" fill="#e8c08a" stroke="#8a6232" stroke-width="3"/><rect x="78" y="${52 + i * 50}" width="24" height="8" rx="4" fill="#8a6232"/>`).join('')}
    <rect x="360" y="24" width="20" height="166" fill="#d9a86a" stroke="#8a6232" stroke-width="5"/>
    <rect x="160" y="40" width="200" height="90" fill="#c9965a" opacity=".5"/>
    <rect x="190" y="-34" width="90" height="16" rx="3" fill="#e63946"/><rect x="196" y="-18" width="84" height="18" rx="3" fill="#2f8fd6"/>
    <circle cx="320" cy="-14" r="14" fill="#e63946"/><path d="M320 -28 q4 -8 10 -8" stroke="#3fae6a" stroke-width="4" fill="none"/></g>`, '', 2);
  // Globo: suporte 130x170 (chão y=170); a bola (r=48, centro 65,62) é desenhada no jogo.
  out('au_globo_pe', 130, 170, `<path d="M17 62 A48 48 0 0 1 113 62" fill="none" stroke="#c48a14" stroke-width="7"/>
    <path d="M65 112 V150" stroke="#8a6232" stroke-width="10"/><ellipse cx="65" cy="160" rx="44" ry="10" fill="#8a6232"/>`, '', 2);
  out('au_globo_mapa', 200, 100, `<rect width="200" height="100" fill="#3b8fd6"/>
    <path d="M20 20 q20 -10 30 10 q-5 20 -20 25 q10 15 0 30 q-15 -10 -20 -30Z" fill="#6aa84f"/>
    <path d="M70 15 q30 -5 50 5 q-10 15 -30 15 q5 25 -10 45 q-10 -30 -10 -65Z" fill="#78b85a"/>
    <path d="M130 30 q40 -10 60 10 q-10 25 -40 25 q-15 -15 -20 -35Z" fill="#5f9a45"/>
    <path d="M150 70 q20 0 25 15 q-15 10 -30 0Z" fill="#c9a46a"/>`, '', 3);
  // Sino da professora (60x70, cabo em cima)
  out('au_sino', 60, 70, `<rect x="24" y="0" width="12" height="22" rx="5" fill="#8a6232"/>
    <path d="M8 62 Q8 22 30 20 Q52 22 52 62Z" fill="${ARV.amarelo}" stroke="#c48a14" stroke-width="4"/>
    <rect x="2" y="58" width="56" height="10" rx="5" fill="#c48a14"/>`, '', 3);
  // Armário de materiais: 300x400 (chão y=400): potes de lápis, tintas guache, massinha, rolos de papel
  const lapis = (x, y) => [...Array(6)].map((_, i) => `<rect x="${x + 6 + i * 7}" y="${y - 30 + (i % 2) * 6}" width="6" height="34" rx="2" fill="${cores[i % 7]}"/>`).join('') + `<rect x="${x}" y="${y}" width="52" height="40" rx="6" fill="#9aa3ad"/>`;
  const tinta = (x, y, c) => `<rect x="${x}" y="${y}" width="34" height="44" rx="6" fill="${c}" stroke="#2b2340" stroke-opacity=".3" stroke-width="2"/><rect x="${x - 2}" y="${y - 8}" width="38" height="12" rx="4" fill="#fff"/>`;
  out('au_armario', 300, 400, `<rect x="6" y="6" width="288" height="394" rx="10" fill="#8888c2" stroke="${ARV.lilasEsc}" stroke-width="6"/>
    ${[0, 1, 2].map((s) => `<rect x="18" y="${20 + s * 125}" width="264" height="112" fill="#f1ecf8"/><rect x="14" y="${130 + s * 125}" width="272" height="10" fill="${ARV.lilasEsc}"/>`).join('')}
    ${lapis(30, 90)}${lapis(100, 90)}<rect x="180" y="60" width="90" height="70" rx="6" fill="#fff" stroke="#ccc" stroke-width="3"/><text x="225" y="102" font-size="18" text-anchor="middle" fill="#5e5a9e" font-family="sans-serif" font-weight="bold">PAPEL</text>
    ${cores.slice(0, 6).map((c, i) => tinta(30 + i * 42, 207, c)).join('')}
    ${[0, 1, 2, 3].map((i) => `<ellipse cx="${60 + i * 60}" cy="${360}" rx="24" ry="14" fill="${cores[(i + 2) % 7]}"/>`).join('')}
    <rect x="40" y="290" width="220" height="16" rx="8" fill="#fff" opacity=".8"/>`, '', 2);
  // Relógio de parede (140x140); os ponteiros são desenhados no jogo
  out('au_relogio', 140, 140, `<circle cx="70" cy="70" r="64" fill="#fff" stroke="${ARV.lilasEsc}" stroke-width="10"/>
    ${[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return `<text x="${f(70 + Math.sin(a) * 44)}" y="${f(77 - Math.cos(a) * 44)}" font-size="17" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">${i || 12}</text>`; }).join('')}`, '', 2);
}

{
  // Sala de aula, continuação (x de 2600 a 3940): cantinho dos materiais, da música e da
  // pintura; depois o laboratório (lb_), a horta (ho_) e os objetos de pegar (eo_). Os objetos que dá para pegar têm contorno escuro (OL), para a criança achar.
  const OL = '#2b2340';
  const cores = ['#e63946', ARV.amarelo, '#3fae6a', '#2f8fd6', ARV.lilas, '#f28c28', '#ff8fb1'];
  const ol = (w = 4) => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const r = rng(91);
  let floor = '';
  for (let x = 0; x < 1340; x += 130) floor += `<path d="M${x} 780 V1000" stroke="#c9c2b4" stroke-width="3"/>`;
  for (let y = 780; y < 1000; y += 70) floor += `<path d="M0 ${y} H1340" stroke="#c9c2b4" stroke-width="3"/>`;
  for (let i = 0; i < 135; i++) floor += `<circle cx="${f(r() * 1340)}" cy="${f(785 + r() * 210)}" r="${f(1.5 + r() * 2.5)}" fill="${['#b8b0a0', '#f6f1e6', '#9aa3ad'][i % 3]}"/>`;
  let numeros = '<path d="M0 52 Q670 82 1330 52" stroke="#7a5a3a" stroke-width="3" fill="none"/>';
  for (let i = 0; i <= 14; i++) {
    const x = 16 + i * 89;
    numeros += `<rect x="${x}" y="58" width="70" height="66" rx="8" fill="${cores[i % 7]}" transform="rotate(${(i % 3) - 1} ${x + 35} 90)"/>
      <rect x="${x + 6}" y="64" width="58" height="54" rx="6" fill="#fff" opacity=".92"/>
      <text x="${x + 35}" y="106" font-size="40" text-anchor="middle" fill="${cores[i % 7]}" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="bold">${i}</text>`;
  }
  // cartazes: ciclo da água e as partes da planta
  const cartaz = (x, y, w, h, titulo, corpo) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fffdf6" stroke="${ARV.lilasEsc}" stroke-width="5"/>
    <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="38" rx="8" fill="${ARV.lilas}"/><text x="${x + w / 2}" y="${y + 31}" font-size="24" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">${titulo}</text>
    <g transform="translate(${x} ${y})">${corpo}</g>`;
  out('au_fundo2', 1340, 1000, `<rect width="1340" height="780" fill="#eef5e4"/>
    <rect y="600" width="1340" height="160" fill="${ARV.lilas}" opacity=".22"/><rect y="596" width="1340" height="8" fill="${ARV.lilas}" opacity=".5"/>
    ${numeros}
    ${cartaz(1050, 230, 250, 230, 'A ÁGUA', `<circle cx="205" cy="82" r="24" fill="${ARV.amarelo}"/><path d="M60 100 a24 24 0 0 1 44 -10 a22 22 0 0 1 34 18 a16 16 0 0 1 -4 30 H62 a20 20 0 0 1 -2 -38Z" fill="#c9dff0"/>
      <path d="M72 148 l-6 16 M96 148 l-6 16 M120 148 l-6 16" stroke="#2f8fd6" stroke-width="6" stroke-linecap="round"/><path d="M8 190 q30 -16 60 0 t60 0 t60 0 t54 0 V222 H8Z" fill="#2f8fd6"/>
      <path d="M200 176 V128 M188 142 L200 126 L212 142" stroke="#f28c28" stroke-width="6" fill="none" stroke-linecap="round"/>`)}
    <rect y="760" width="1340" height="20" fill="#cfc6b2"/><rect y="780" width="1340" height="220" fill="#e4dccb"/>${floor}
    <ellipse cx="450" cy="925" rx="400" ry="62" fill="${ARV.lilas}" opacity=".45"/><ellipse cx="450" cy="925" rx="330" ry="46" fill="#f6d987" opacity=".7"/>`, '', 1);

  // Móveis
  out('au_bancada', 680, 190, `<path d="M40 24 V186 M640 24 V186" stroke="${ARV.lilasEsc}" stroke-width="16" stroke-linecap="round"/>
    <rect x="40" y="132" width="600" height="14" rx="5" fill="#d9b67a" stroke="#b08a4a" stroke-width="3"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${80 + i * 30}" y="${84 - (i % 3) * 8}" width="24" height="${48 + (i % 3) * 8}" rx="3" fill="${cores[i % 7]}"/>`).join('')}
    <rect x="400" y="80" width="180" height="52" rx="6" fill="#fff" stroke="#c9c2b4" stroke-width="3"/><path d="M400 98 H580 M400 116 H580" stroke="#c9c2b4" stroke-width="3"/>
    <rect x="2" y="2" width="676" height="24" rx="9" fill="#e8c88e" stroke="#b08a4a" stroke-width="4"/>`, '', 1.5);
  out('au_prateleira', 620, 50, `<path d="M70 18 V46 H92 M550 18 V46 H528" stroke="${ARV.lilasEsc}" stroke-width="8" fill="none"/><rect x="2" y="2" width="616" height="20" rx="7" fill="#e8c88e" stroke="#b08a4a" stroke-width="4"/>`, '', 1.5);
  // Caixa organizadora (cinza: o jogo dá a cor). Atrás e frente, para o material sair de dentro.
  out('au_caixa_tras', 120, 70, `<path d="M6 66 V14 Q6 6 14 6 H106 Q114 6 114 14 V66Z" fill="#bdbdbd" ${ol()}/>`, '', 2);
  out('au_caixa', 124, 92, `<path d="M4 4 H36 Q40 22 62 22 Q84 22 88 4 H120 L114 84 Q113 89 107 89 H17 Q11 89 10 84Z" fill="#fff" ${ol()}/><rect x="36" y="42" width="52" height="28" rx="5" fill="#fff" stroke="${OL}" stroke-width="3"/>`, '', 2);
  out('au_banquinho', 260, 110, `<path d="M36 20 L24 108 M224 20 L236 108" stroke="#b08a4a" stroke-width="12" stroke-linecap="round"/><rect x="2" y="2" width="256" height="22" rx="9" fill="${ARV.amarelo}" stroke="#c48a14" stroke-width="4"/>`, '', 1.5);
  out('au_pufe', 150, 84, `<path d="M10 56 Q4 6 75 6 Q146 6 140 56 Q140 80 75 80 Q10 80 10 56Z" fill="#fff" stroke="#5e5a9e" stroke-width="4"/><path d="M12 44 Q75 66 138 44" stroke="#5e5a9e" stroke-opacity=".4" stroke-width="4" fill="none"/>`, '', 2);
  // Xilofone: mesinha 300x120; as teclas são desenhadas no jogo
  out('au_xilofone', 300, 120, `<path d="M40 50 L30 116 M260 50 L270 116" stroke="${ARV.lilasEsc}" stroke-width="12" stroke-linecap="round"/>
    <path d="M10 14 L290 26 L290 54 L10 68Z" fill="#c9965a" ${ol()}/>`, '', 2);
  // Lixeira de papel (124x140)
  out('au_cesto', 124, 140, `<ellipse cx="62" cy="18" rx="56" ry="13" fill="#4a5a6a" ${ol()}/><path d="M6 18 L20 130 Q62 144 104 130 L118 18 Q62 42 6 18Z" fill="#8fd3ff" ${ol()}/>
    <path d="M34 40 L42 128 M62 42 V132 M90 40 L82 128" stroke="#2f8fd6" stroke-width="4" stroke-linecap="round"/>`, '', 2);
  // Cavalete 260x360 (chão y=360); tela de pintar 200x150 com canto em (30,40)
  out('au_cavalete', 260, 360, `<path d="M130 6 V330 M64 60 L24 354 M196 60 L236 354" stroke="#8a6232" stroke-width="14" stroke-linecap="round"/><path d="M64 60 L24 354 M196 60 L236 354 M130 6 V330" stroke="#c9965a" stroke-width="7" stroke-linecap="round"/>
    <rect x="22" y="32" width="216" height="166" rx="5" fill="#fff" ${ol()}/><rect x="14" y="198" width="232" height="16" rx="6" fill="#c9965a" ${ol()}/>`, '', 2);
  const tela = (n, body, defs) => out(`au_tela${n}`, 200, 150, body, defs, 2);
  tela(1, `<rect width="200" height="150" fill="#9fdcff"/><rect y="112" width="200" height="38" fill="#c9a45a"/><path d="M96 122 Q104 90 92 66 M98 92 Q120 80 130 62" stroke="#6b4a2f" stroke-width="10" fill="none" stroke-linecap="round"/>
    ${[[60, 50, 26], [94, 34, 30], [130, 48, 28], [82, 62, 20], [116, 66, 18]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#ffc928"/>`).join('')}${[[52, 42], [88, 24], [128, 40], [106, 52], [74, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ffe48a"/>`).join('')}
    <ellipse cx="96" cy="126" rx="46" ry="6" fill="#ffc928"/>`);
  tela(2, `<rect width="200" height="150" fill="#ffc59a"/><circle cx="156" cy="36" r="20" fill="#ff7b54"/><rect y="118" width="200" height="32" fill="#7fb069"/>
    ${[-3, -2, -1, 0, 1, 2, 3].map((i) => `<path d="M${100 + i * 19} 120 Q${100 + i * 5} 74 ${100 + i * 12} 26" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}<path d="M42 118 Q100 128 158 118" stroke="#e8e8e8" stroke-width="7" fill="none"/>`);
  tela(3, `<rect width="200" height="150" fill="#bfe9ff"/><rect y="92" width="200" height="58" fill="#2f8fd6"/><path d="M0 88 H200" stroke="#8a93a0" stroke-width="7"/>
    <path d="M8 104 Q36 6 66 104 M66 104 Q100 6 132 104 M132 104 Q164 6 194 104" stroke="#fff" stroke-width="8" fill="none"/><path d="M20 120 q12 -8 24 0 M90 132 q12 -8 24 0 M146 120 q12 -8 24 0" stroke="#bfe9ff" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  tela(4, `<rect width="200" height="150" fill="#ffe9a8"/><rect y="116" width="200" height="34" fill="#8fbf5a"/>
    <path d="M62 84 Q98 66 136 84 L138 102 H62Z" fill="#d9733a"/><path d="M70 98 V134 M82 98 V134 M120 98 V134 M132 98 V134" stroke="#3a2a2a" stroke-width="8" stroke-linecap="round"/>
    <path d="M62 92 Q34 94 26 112" stroke="#d9733a" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M128 84 L142 46 L148 30 L158 44 L168 32 L172 50 L192 66 L166 74 L144 96Z" fill="#d9733a"/>
    <circle cx="164" cy="56" r="4" fill="#2b2340"/><circle cx="190" cy="66" r="5" fill="#2b2340"/>`);
  // Objetos de pegar (viram itens: a criança segura, põe na mesa, guarda na mochila…)
  out('eo_lapis', 50, 108, `<g transform="rotate(8 25 54)"><path d="M14 30 L25 6 L36 30Z" fill="#f4d3a0" ${ol()}/><path d="M21 15 L25 6 L29 15Z" fill="${OL}"/><rect x="14" y="30" width="22" height="54" fill="#3fae6a" ${ol()}/><path d="M25 32 V82" stroke="#2a8049" stroke-width="4"/><rect x="14" y="80" width="22" height="8" fill="#cfd6dd" ${ol(3)}/><rect x="14" y="88" width="22" height="14" rx="5" fill="#ff8fb1" ${ol()}/></g>`);
  out('eo_pincel', 50, 116, `<path d="M25 4 Q40 22 34 36 H16 Q10 22 25 4Z" fill="#e63946" ${ol()}/><rect x="15" y="36" width="20" height="14" fill="#cfd6dd" ${ol()}/><path d="M17 50 H33 L28 110 Q25 114 22 110Z" fill="#c9965a" ${ol()}/>`);
  out('eo_tesoura', 72, 96, `<path d="M30 58 L48 6 Q54 22 42 60Z M42 58 L24 6 Q18 22 30 60Z" fill="#dfe6ec" ${ol()}/><ellipse cx="20" cy="76" rx="14" ry="13" fill="none" stroke="${OL}" stroke-width="14"/><ellipse cx="52" cy="76" rx="14" ry="13" fill="none" stroke="${OL}" stroke-width="14"/><ellipse cx="20" cy="76" rx="14" ry="13" fill="none" stroke="#e63946" stroke-width="7"/><ellipse cx="52" cy="76" rx="14" ry="13" fill="none" stroke="#e63946" stroke-width="7"/><circle cx="36" cy="54" r="4" fill="${OL}"/>`);
  out('eo_regua', 48, 130, `<rect x="6" y="4" width="36" height="122" rx="5" fill="${ARV.amarelo}" ${ol()}/>${[...Array(11)].map((_, i) => `<path d="M8 ${14 + i * 10} H${i % 5 ? 18 : 26}" stroke="${OL}" stroke-width="3"/>`).join('')}<circle cx="32" cy="114" r="4" fill="#fff" stroke="${OL}" stroke-width="2.5"/>`);
  out('eo_papel', 70, 86, `<path d="M5 5 H50 L65 20 V81 H5Z" fill="#fff" ${ol()}/><path d="M50 5 V20 H65" fill="#dfe6ec" ${ol(3)}/><path d="M16 34 H54 M16 47 H54 M16 60 H42" stroke="#a9cbe8" stroke-width="4" stroke-linecap="round"/>`);
  out('eo_desenho', 70, 86, `<path d="M5 5 H65 V81 H5Z" fill="#fff" ${ol()}/><circle cx="50" cy="21" r="8" fill="${ARV.amarelo}"/><path d="M12 70 H58" stroke="#3fae6a" stroke-width="7" stroke-linecap="round"/><path d="M18 64 V42 L31 28 L44 42 V64Z" fill="#ff8fb1" stroke="#e63946" stroke-width="3"/><rect x="27" y="50" width="9" height="14" fill="#2f8fd6"/>`);
  out('eo_aviaozinho', 92, 56, `<path d="M4 22 L88 6 L40 50 L36 34Z" fill="#fff" ${ol()}/><path d="M36 34 L88 6 L28 28Z" fill="#cfe3f5" ${ol(3)}/>`);
  out('eo_bolinha', 48, 46, `<path d="M8 14 L22 4 L38 8 L45 22 L40 38 L24 43 L8 36 L3 24Z" fill="#fff" ${ol()}/><path d="M14 16 L24 22 L36 14 M24 22 L20 34 M24 22 L36 30" stroke="#a9b4c0" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  out('eo_bandeirinha', 130, 60, `<path d="M4 8 Q65 26 126 8" stroke="${OL}" stroke-width="4" fill="none"/>${[0, 1, 2, 3].map((i) => `<path d="M${10 + i * 29} ${13 + (i % 3 ? 4 : 0)} h23 v34 l-11.5 -10 l-11.5 10Z" fill="${[cores[0], cores[1], cores[2], cores[3]][i]}" ${ol(3)}/>`).join('')}`);
  // pote de tinta em tons de cinza: o jogo dá a cor
  out('eo_tinta', 56, 66, `<rect x="6" y="18" width="44" height="44" rx="8" fill="#fff" ${ol()}/><rect x="4" y="5" width="48" height="15" rx="5" fill="#d0d0d0" ${ol()}/><path d="M28 30 q12 14 0 22 q-12 -8 0 -22Z" fill="#fff" stroke="${OL}" stroke-opacity=".5" stroke-width="3"/>`);
  out('eo_lupa', 74, 104, `<path d="M37 64 V96" stroke="${OL}" stroke-width="18" stroke-linecap="round"/><path d="M37 66 V95" stroke="#e63946" stroke-width="10" stroke-linecap="round"/><circle cx="37" cy="36" r="29" fill="#d9f1ff" fill-opacity=".75" stroke="${OL}" stroke-width="12"/><circle cx="37" cy="36" r="29" fill="none" stroke="${ARV.amarelo}" stroke-width="5"/><path d="M22 34 Q24 22 36 20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  out('eo_calculadora', 66, 90, `<rect x="4" y="4" width="58" height="82" rx="9" fill="${ARV.lilas}" ${ol()}/><rect x="12" y="13" width="42" height="18" rx="3" fill="#c8f0c0" stroke="${OL}" stroke-width="3"/><text x="50" y="28" font-size="15" text-anchor="end" font-family="monospace" font-weight="bold" fill="${OL}">123</text>${[0, 1, 2].map((j) => [0, 1, 2].map((i) => `<rect x="${12 + i * 15}" y="${38 + j * 15}" width="11" height="11" rx="3" fill="${i === 2 ? '#f28c28' : '#fff'}"/>`).join('')).join('')}`);
  out('eo_maca', 56, 62, `<path d="M28 18 Q8 6 5 30 Q6 56 20 58 Q28 54 36 58 Q50 56 51 30 Q48 6 28 18Z" fill="#e63946" ${ol()}/><path d="M28 18 Q26 8 32 4" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M32 10 Q42 2 48 8 Q42 16 32 10Z" fill="#3fae6a"/><path d="M13 28 Q14 20 20 20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`);
  out('eo_lancheira', 104, 86, `<path d="M36 22 V10 H68 V22" fill="none" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/><rect x="4" y="20" width="96" height="62" rx="12" fill="#ff8fb1" ${ol()}/><path d="M4 44 H100" stroke="${OL}" stroke-width="3"/><rect x="44" y="38" width="16" height="14" rx="3" fill="${ARV.amarelo}" ${ol(3)}/><path d="M22 60 q5 -7 10 0 q-1 8 -10 12 q-9 -4 -10 -12 q5 -7 10 0Z" fill="#fff"/><circle cx="80" cy="64" r="8" fill="#fff"/>`);
  out('eo_mochila', 112, 128, `<path d="M40 18 Q40 5 56 5 Q72 5 72 18" fill="none" stroke="${OL}" stroke-width="8"/><path d="M12 56 Q12 14 56 14 Q100 14 100 56 V112 Q100 122 90 122 H22 Q12 122 12 112Z" fill="#2f8fd6" ${ol()}/><path d="M18 52 Q56 70 94 52" fill="none" stroke="${OL}" stroke-width="3" stroke-dasharray="7 5"/>
    <rect x="26" y="74" width="60" height="40" rx="9" fill="#5fb3ee" ${ol()}/><path d="M30 86 H82" stroke="${OL}" stroke-width="3"/><rect x="51" y="82" width="10" height="13" rx="3" fill="${ARV.amarelo}" ${ol(2.5)}/><path d="M56 28 l4 8 9 1 -7 6 2 9 -8 -4 -8 4 2 -9 -7 -6 9 -1Z" fill="${ARV.amarelo}"/>`);
  out('eo_flauta', 46, 126, `<path d="M15 4 H31 L33 22 H13Z" fill="#fff" ${ol()}/><rect x="13" y="22" width="20" height="92" rx="4" fill="#f4e4c0" ${ol()}/><path d="M9 114 H37 L35 122 H11Z" fill="#fff" ${ol()}/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="23" cy="${40 + i * 15}" r="3.5" fill="${OL}"/>`).join('')}`);
  out('eo_pandeiro', 92, 92, `<circle cx="46" cy="46" r="40" fill="#c9553a" ${ol()}/><circle cx="46" cy="46" r="30" fill="#fff3d6" ${ol(3)}/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="46" cy="11" rx="8" ry="4.5" fill="${ARV.amarelo}" stroke="${OL}" stroke-width="2.5" transform="rotate(${a} 46 46)"/>`).join('')}`);
  out('eo_regador', 112, 84, `<path d="M72 40 Q104 30 92 62 L78 66" fill="none" stroke="${OL}" stroke-width="13"/><path d="M72 40 Q104 30 92 62 L78 66" fill="none" stroke="#3fae6a" stroke-width="5"/><path d="M34 58 L12 26" stroke="${OL}" stroke-width="15"/><path d="M34 58 L13 27" stroke="#3fae6a" stroke-width="7"/><path d="M3 28 L20 14" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M4 27 L19 15" stroke="${ARV.amarelo}" stroke-width="5" stroke-linecap="round"/><path d="M32 32 H78 L82 80 H28Z" fill="#6fd08f" ${ol()}/><ellipse cx="55" cy="32" rx="23" ry="6" fill="#2a8049" ${ol(3)}/>`);

  // ---------- Laboratório (dentro): 2900x1000, chão de y=780
  let azul = '';
  for (let x = 0; x < 2900; x += 116) azul += `<path d="M${x} 560 V760" stroke="#b9dbe8" stroke-width="3"/>`;
  let piso = '';
  for (let x = 0; x < 2900; x += 110) for (let y = 780, k = 0; y < 1000; y += 55, k++) if (((x / 110) + k) % 2) piso += `<rect x="${x}" y="${y}" width="110" height="55" fill="#cfe0e6"/>`;
  // tabela periódica: só os elementos que a criança conhece de nome
  const ELEM = [['H', 'hidrogênio'], ['O', 'oxigênio'], ['C', 'carbono'], ['N', 'nitrogênio'], ['Fe', 'ferro'], ['Au', 'ouro'], ['Ag', 'prata'], ['Cu', 'cobre'], ['He', 'hélio'], ['Ca', 'cálcio']];
  out('lb_fundo', 2900, 1000, `<rect width="2900" height="780" fill="#e6f4f1"/><rect y="560" width="2900" height="200" fill="#d3ecf4"/><path d="M0 610 H2900 M0 660 H2900 M0 710 H2900" stroke="#b9dbe8" stroke-width="3"/>${azul}<rect y="552" width="2900" height="10" fill="#4a9aa8"/>
    <rect x="560" y="236" width="570" height="246" rx="10" fill="#fffdf6" stroke="#4a6b8a" stroke-width="5"/><text x="845" y="274" font-size="28" text-anchor="middle" fill="#4a6b8a" font-family="sans-serif" font-weight="bold">DO QUE AS COISAS SÃO FEITAS</text>
    ${ELEM.map(([s, n], i) => { const x = 578 + (i % 5) * 108, y = 290 + Math.floor(i / 5) * 92; return `<rect x="${x}" y="${y}" width="100" height="84" rx="8" fill="${cores[i % 7]}"/><text x="${x + 50}" y="${y + 50}" font-size="42" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">${s}</text><text x="${x + 50}" y="${y + 73}" font-size="15" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">${n}</text>`; }).join('')}
    <rect x="2110" y="220" width="400" height="280" rx="14" fill="url(#cj)" stroke="#fff" stroke-width="14"/><circle cx="2200" cy="450" r="60" fill="#6aa84f"/><circle cx="2400" cy="440" r="80" fill="#78b85a"/><path d="M2110 487 H2510" stroke="#5f9a45" stroke-width="18"/><path d="M2310 220 V500 M2110 350 H2510" stroke="#fff" stroke-width="8"/><rect x="2094" y="500" width="432" height="18" rx="6" fill="#d9b67a"/>
    <rect y="760" width="2900" height="20" fill="#4a9aa8"/><rect y="780" width="2900" height="220" fill="#e6eff2"/>${piso}`, lin('cj', [[0, '#8fd0f6'], [1, '#d6f0ff']]), 1);
  // bancada do laboratório (520x170), usada em vários comprimentos
  out('lb_mesa', 520, 170, `<path d="M36 24 V166 M484 24 V166" stroke="#4a6b8a" stroke-width="16" stroke-linecap="round"/><rect x="44" y="26" width="432" height="60" fill="#d6ecf7" stroke="#4a6b8a" stroke-width="4"/><path d="M188 26 V86 M332 26 V86" stroke="#4a6b8a" stroke-width="4"/><g fill="#4a6b8a"><circle cx="116" cy="56" r="7"/><circle cx="260" cy="56" r="7"/><circle cx="404" cy="56" r="7"/></g>
    <rect x="2" y="2" width="516" height="24" rx="9" fill="#f4fbff" stroke="#4a6b8a" stroke-width="4"/>`, '', 1.5);
  out('lb_banco', 100, 110, `<path d="M28 20 L14 106 M72 20 L86 106 M22 74 H78" stroke="#4a6b8a" stroke-width="9" stroke-linecap="round"/><rect x="6" y="4" width="88" height="20" rx="10" fill="#f28c28" stroke="#a85a10" stroke-width="4"/>`, '', 2);
  // cabideiro com jalecos e óculos (190x330)
  out('lb_cabideiro', 190, 330, `<path d="M95 20 V312 M50 324 L95 300 L140 324" stroke="#8a6232" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M30 40 H160" stroke="#8a6232" stroke-width="12" stroke-linecap="round"/>
    ${[0, 84].map((d) => `<g transform="translate(${d} 0)"><path d="M36 58 Q53 48 70 58 L92 82 L84 150 L74 148 V214 H32 V148 L22 150 L14 82Z" fill="#fff" ${ol()}/><path d="M53 60 V212 M44 56 L53 78 L62 56" stroke="#a9b4c0" stroke-width="3" fill="none"/><rect x="60" y="150" width="12" height="16" fill="#d6ecf7" stroke="#a9b4c0" stroke-width="2"/></g>`).join('')}
    <path d="M70 26 h22 v16 h-22Z M98 26 h22 v16 h-22Z M92 32 h6" fill="#bfeaff" fill-opacity=".9" ${ol(3.5)}/>`, '', 2);
  // frasco conta-gotas em cinza (o jogo dá a cor) e o béquer grande (o líquido é do jogo)
  out('lb_frasco', 64, 104, `<rect x="24" y="4" width="16" height="22" rx="7" fill="#c98a8a" ${ol()}/><rect x="18" y="24" width="28" height="12" rx="3" fill="#fff" ${ol()}/><path d="M20 36 H44 V46 Q58 50 58 64 V92 Q58 100 50 100 H14 Q6 100 6 92 V64 Q6 50 20 46Z" fill="#fff" ${ol()}/><path d="M14 66 V88" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>`, '', 2);
  out('lb_bequer', 170, 180, `<path d="M8 6 Q22 10 22 26 V160 Q22 174 36 174 H134 Q148 174 148 160 V26 Q148 10 162 6" fill="#e9f8ff" fill-opacity=".35" ${ol(5)}/>${[0, 1, 2, 3].map((i) => `<path d="M24 ${54 + i * 28} H${i % 2 ? 46 : 58}" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M134 34 V140" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>`, '', 2);
  out('lb_vulcao', 280, 180, `<path d="M6 176 Q70 150 104 34 Q140 50 176 34 Q210 150 274 176Z" fill="#a8623a" ${ol()}/><path d="M104 34 Q140 50 176 34 L190 76 Q176 68 168 86 Q154 66 142 90 Q128 66 114 84 Q104 70 92 76Z" fill="#e2641c"/><path d="M104 34 Q140 50 176 34 Q140 20 104 34Z" fill="#5e2a1a" ${ol(3)}/><path d="M40 160 q12 -16 24 0 M206 156 q12 -16 24 0" stroke="#3fae6a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M80 130 l14 -20 M196 132 l-12 -22 M140 150 v-22" stroke="#7a4326" stroke-width="5" stroke-linecap="round"/>`, '', 2);
  // Microscópio (110x150)
  out('lb_microscopio', 110, 150, `<path d="M20 146 H96 Q98 128 78 126 H30 Q16 130 20 146Z" fill="#5b7fa6" ${ol()}/><path d="M70 126 Q108 92 74 46" fill="none" stroke="${OL}" stroke-width="20" stroke-linecap="round"/><path d="M70 126 Q108 92 74 46" fill="none" stroke="#5b7fa6" stroke-width="12" stroke-linecap="round"/><circle cx="86" cy="98" r="9" fill="${ARV.amarelo}" ${ol(3)}/>
    <rect x="16" y="98" width="62" height="10" rx="4" fill="#dfe8f0" ${ol()}/><rect x="24" y="93" width="34" height="5" fill="#8fd3ff" stroke="${OL}" stroke-width="2"/><g transform="rotate(-18 52 50)"><rect x="38" y="22" width="28" height="58" rx="6" fill="#f4f7fa" ${ol()}/><rect x="42" y="4" width="20" height="20" rx="4" fill="${OL}"/><rect x="44" y="78" width="16" height="12" rx="3" fill="${ARV.amarelo}" ${ol(3)}/></g>`, '', 4);
  // Vasinho do feijão no algodão (70x64)
  out('lb_vaso', 70, 64, `<path d="M8 10 H62 L54 60 H16Z" fill="#e8f7ff" ${ol()}/><path d="M12 30 q8 -8 15 0 q8 -8 15 0 q8 -8 15 0 L53 57 H17Z" fill="#fff" stroke="#cfd6dd" stroke-width="2"/><ellipse cx="35" cy="40" rx="8" ry="5.5" fill="#7a4a2a"/>`);
  // Esqueleto simpático no suporte (170x350)
  const ossos = 'M85 96 V196 M48 112 H122 M48 112 L30 160 L38 208 M122 112 L140 160 L132 208 M68 206 L62 262 L64 322 M102 206 L108 262 L106 322 M64 322 H50 M106 322 H120';
  const costelas = 'M56 130 Q85 144 114 130 M58 148 Q85 162 112 148 M62 166 Q85 178 108 166';
  out('lb_esqueleto', 170, 350, `<path d="M85 0 V20 M85 330 V346 M40 346 H130" stroke="#8a93a0" stroke-width="7" stroke-linecap="round"/>
    <g fill="none" stroke-linecap="round"><path d="${ossos}" stroke="${OL}" stroke-width="17"/><path d="${ossos}" stroke="#fffdf0" stroke-width="10"/><path d="${costelas}" stroke="${OL}" stroke-width="14"/><path d="${costelas}" stroke="#fffdf0" stroke-width="8"/></g>
    <path d="M58 196 Q85 184 112 196 Q112 220 92 214 L85 206 L78 214 Q58 220 58 196Z" fill="#fffdf0" ${ol()}/>
    <path d="M42 48 Q42 12 85 12 Q128 12 128 48 Q128 66 112 72 V86 Q85 98 58 86 V72 Q42 66 42 48Z" fill="#fffdf0" ${ol()}/><circle cx="68" cy="50" r="11" fill="${OL}"/><circle cx="102" cy="50" r="11" fill="${OL}"/><circle cx="71" cy="47" r="3.5" fill="#fff"/><circle cx="105" cy="47" r="3.5" fill="#fff"/>
    <path d="M85 58 l-5 9 h10Z" fill="${OL}"/><path d="M66 76 Q85 90 104 76 M76 78 V86 M85 80 V88 M94 78 V86" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`, '', 2);
  // Circuito elétrico na parede: pilha, chave e lâmpada (360x210; a luz e a chave são do jogo)
  out('lb_circuito', 360, 210, `<rect x="4" y="4" width="352" height="202" rx="14" fill="#fff7e0" stroke="#c9965a" stroke-width="8"/><path d="M70 160 H290 V84 H230 M130 84 H70 V160" stroke="${OL}" stroke-width="7" fill="none" stroke-linejoin="round"/>
    <rect x="130" y="142" width="86" height="36" rx="6" fill="#3fae6a" ${ol()}/><rect x="196" y="142" width="20" height="36" rx="4" fill="${ARV.amarelo}" ${ol()}/><rect x="216" y="152" width="9" height="16" fill="#cfd6dd" ${ol(3)}/><text x="146" y="169" font-size="24" fill="#fff" font-family="sans-serif" font-weight="bold">– +</text>
    <circle cx="130" cy="84" r="8" fill="#cfd6dd" ${ol(3)}/><circle cx="230" cy="84" r="8" fill="#cfd6dd" ${ol(3)}/><rect x="272" y="64" width="36" height="24" rx="4" fill="#9aa3ad" ${ol()}/>`, '', 2);
  out('eo_ima', 78, 84, `<path d="M8 80 V38 Q8 6 39 6 Q70 6 70 38 V80 H50 V40 Q50 26 39 26 Q28 26 28 40 V80Z" fill="#e63946" ${ol()}/><path d="M8 62 H28 V80 H8Z M50 62 H70 V80 H50Z" fill="#eef2f5" ${ol()}/>`);

  // ---------- Horta (lá fora)
  out('hp_portao', 230, 300, `<path d="M20 60 V300 M210 60 V300" stroke="#7a5a3a" stroke-width="20"/><path d="M4 66 Q115 -20 226 66" stroke="#7a5a3a" stroke-width="14" fill="none"/><path d="M20 60 Q115 -14 210 60" stroke="#5f9a45" stroke-width="12" fill="none" stroke-dasharray="14 9"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${38 + i * 31} 296 V${172 - (i % 2) * 8} l13 -14 l13 14 V296Z" fill="#e8c88e" stroke="#8a6232" stroke-width="4"/>`).join('')}<path d="M34 200 H196 M34 262 H196" stroke="#8a6232" stroke-width="9"/>
    <rect x="42" y="74" width="146" height="48" rx="10" fill="#3fae6a" stroke="#257a45" stroke-width="5"/><text x="115" y="108" font-size="32" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">HORTA</text>`, '', 2);
  out('ho_cerca', 520, 120, `<path d="M0 44 H520 M0 88 H520" stroke="#c9a46a" stroke-width="12"/>${[...Array(10)].map((_, i) => `<path d="M${8 + i * 52} 118 V24 l16 -18 l16 18 V118Z" fill="#f1dcae" stroke="#a8824a" stroke-width="4"/>`).join('')}`, '', 1.5);
  out('ho_canteiro', 500, 130, `<path d="M24 14 H476 L496 62 H4Z" fill="#6b4326" stroke="#4a2c17" stroke-width="4"/>${[...Array(26)].map((_, i) => `<ellipse cx="${f(40 + r() * 420)}" cy="${f(24 + r() * 30)}" rx="6" ry="3.5" fill="${i % 2 ? '#8a5a36' : '#4a2c17'}"/>`).join('')}
    ${[0, 1, 2, 3].map((i) => `<ellipse cx="${85 + i * 110}" cy="40" rx="34" ry="13" fill="#4a2c17"/><ellipse cx="${85 + i * 110}" cy="43" rx="28" ry="9" fill="#38200f"/>`).join('')}
    <rect x="3" y="60" width="494" height="66" rx="8" fill="#c9965a" stroke="#8a6232" stroke-width="5"/><path d="M6 92 H494" stroke="#8a6232" stroke-width="4"/><path d="M30 76 h60 M150 108 h80 M300 76 h70 M400 110 h56" stroke="#a8764a" stroke-width="4" stroke-linecap="round"/>`, '', 1.5);
  const folha = (x, y, rx, ry, a, c = '#5fae4a') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="#2f6b2a" stroke-width="3" transform="rotate(${a} ${x} ${y})"/>`;
  // plantinhas: pé na base do desenho (120x170, centro x=60)
  out('ho_broto1', 60, 50, `<path d="M30 48 V28" stroke="#3f8a35" stroke-width="5" stroke-linecap="round"/>${folha(19, 22, 12, 7, 25)}${folha(41, 22, 12, 7, -25)}`);
  out('ho_broto2', 90, 90, `<path d="M45 88 V34" stroke="#3f8a35" stroke-width="6" stroke-linecap="round"/>${folha(26, 62, 19, 9, 25)}${folha(64, 58, 19, 9, -25)}${folha(30, 34, 17, 9, 35)}${folha(60, 32, 17, 9, -35)}${folha(45, 20, 9, 16, 0, '#7cc863')}`);
  const VEG = {
    cenoura: { w: 60, h: 112, s: `<path d="M30 40 Q14 20 18 6 M30 40 V4 M30 40 Q46 20 42 6" stroke="${OL}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M30 40 Q14 20 18 6 M30 40 V4 M30 40 Q46 20 42 6" stroke="#5fae4a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M10 44 Q30 32 50 44 Q46 84 30 108 Q14 84 10 44Z" fill="#f28c28" ${ol()}/><path d="M16 58 h12 M44 66 h-12 M22 82 h10" stroke="#b85f10" stroke-width="3" stroke-linecap="round"/>` },
    alface: { w: 92, h: 78, s: `<path d="M46 74 Q6 76 5 46 Q0 28 18 24 Q20 6 40 10 Q50 0 62 11 Q80 8 80 28 Q94 36 86 52 Q82 76 46 74Z" fill="#8fd66a" ${ol()}/><path d="M46 70 V34 M46 58 Q30 52 24 38 M46 58 Q62 52 68 38 M46 68 Q26 68 16 54 M46 68 Q66 68 76 54" stroke="#4f9a3c" stroke-width="4" fill="none" stroke-linecap="round"/>` },
    tomate: { w: 66, h: 64, s: `<path d="M33 16 Q8 8 5 34 Q6 60 33 60 Q60 60 61 34 Q58 8 33 16Z" fill="#e8402f" ${ol()}/><path d="M33 18 L20 10 M33 18 L46 10 M33 18 L33 4 M33 18 L24 24 M33 18 L42 24" stroke="#2f7a2a" stroke-width="6" stroke-linecap="round"/><path d="M14 34 Q14 26 20 24" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>` },
    morango: { w: 60, h: 66, s: `<path d="M30 62 Q4 44 6 24 Q16 12 30 16 Q44 12 54 24 Q56 44 30 62Z" fill="#e8304a" ${ol()}/><path d="M30 18 L12 14 M30 18 L22 6 M30 18 L38 6 M30 18 L48 14" stroke="#3f9a35" stroke-width="7" stroke-linecap="round"/>${[[20, 30], [32, 28], [42, 32], [25, 42], [36, 43], [30, 53]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3" fill="#ffe48a"/>`).join('')}` },
    milho: { w: 58, h: 108, s: `<path d="M29 6 Q46 18 44 60 Q42 92 29 96 Q16 92 14 60 Q12 18 29 6Z" fill="#ffd23f" ${ol()}/>${[0, 1, 2, 3, 4, 5].map((i) => [0, 1, 2].map((j) => `<circle cx="${21 + j * 8}" cy="${24 + i * 10}" r="3" fill="#e0a414"/>`).join('')).join('')}<path d="M29 104 Q4 92 6 50 Q24 66 29 104 Q34 66 52 50 Q54 92 29 104Z" fill="#6fbf4f" ${ol()}/>` },
  };
  for (const [k, v] of Object.entries(VEG)) {
    out(`ho_${k}`, v.w, v.h, v.s);
    const q = 46 / Math.max(v.w, v.h);
    out(`ho_semente_${k}`, 72, 92, `<path d="M5 8 L14 4 L23 8 L32 4 L41 8 L50 4 L59 8 L67 4 V88 H5Z" fill="#fff6dc" ${ol()}/><rect x="5" y="16" width="62" height="13" fill="${{ cenoura: '#f28c28', alface: '#6fbf4f', tomate: '#e8402f', morango: '#ff8fb1', milho: '#ffd23f' }[k]}"/><g transform="translate(${f(36 - (v.w * q) / 2)} ${f(57 - (v.h * q) / 2)}) scale(${f(q * 100) / 100})">${v.s}</g>`);
  }
  // pés prontos para colher (130x190, pé em y=186)
  const mini = (k, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${VEG[k].s}</g>`;
  out('ho_pe_cenoura', 130, 190, `<path d="M42 176 Q65 160 88 176 L84 188 H46Z" fill="#f28c28" ${ol()}/>${[-46, -28, -10, 10, 28, 46].map((a) => `<path d="M65 170 q${a * 0.5} -40 ${a} -${88 - Math.abs(a) * 0.6}" stroke="#3f8a35" stroke-width="7" fill="none" stroke-linecap="round"/>${folha(65 + a, 88 + Math.abs(a) * 0.6, 8, 17, a * 0.8, '#6fbf4f')}`).join('')}`, '', 2);
  out('ho_pe_alface', 130, 190, mini('alface', 5, 86, 1.3), '', 2);
  out('ho_pe_tomate', 130, 190, `<path d="M65 188 V10" stroke="#c9965a" stroke-width="7"/><path d="M65 186 Q56 120 66 30" stroke="#3f8a35" stroke-width="8" fill="none"/>${folha(40, 150, 24, 11, 20)}${folha(92, 132, 24, 11, -20)}${folha(38, 80, 24, 11, 25)}${folha(92, 62, 24, 11, -25)}${folha(64, 26, 13, 20, 0, '#7cc863')}${mini('tomate', 14, 96, 0.62)}${mini('tomate', 74, 82, 0.62)}${mini('tomate', 70, 142, 0.6)}`, '', 2);
  out('ho_pe_morango', 130, 190, `${folha(28, 140, 26, 17, 25)}${folha(102, 140, 26, 17, -25)}${folha(48, 116, 18, 24, -20, '#6fbf4f')}${folha(84, 116, 18, 24, 20, '#6fbf4f')}<path d="M65 186 V130" stroke="#3f8a35" stroke-width="7"/>${mini('morango', 12, 146, 0.6)}${mini('morango', 82, 146, 0.6)}${mini('morango', 47, 140, 0.68)}<circle cx="66" cy="112" r="9" fill="#fff" stroke="#cfd6dd" stroke-width="2"/><circle cx="66" cy="112" r="4" fill="#ffd23f"/>`, '', 2);
  out('ho_pe_milho', 130, 190, `<path d="M65 188 V24" stroke="#4f9a3c" stroke-width="11"/><path d="M65 26 L54 4 M65 26 V2 M65 26 L76 4" stroke="#d9b04a" stroke-width="5" stroke-linecap="round"/><path d="M65 170 Q20 150 6 96 Q48 110 65 160 M65 140 Q108 122 124 68 Q82 84 65 130 M65 90 Q30 76 20 38 Q52 50 65 82" fill="#6fbf4f" stroke="#2f6b2a" stroke-width="3"/>${mini('milho', 66, 74, 0.66)}${mini('milho', 26, 100, 0.62)}`, '', 2);
  // Espantalho (220x340, chão y=340)
  out('ho_espantalho', 220, 340, `<path d="M110 90 V338 M14 142 H206" stroke="#8a6232" stroke-width="13" stroke-linecap="round"/><path d="M28 124 H78 Q110 112 142 124 H192 V160 H148 V236 H72 V160 H28Z" fill="#e63946" ${ol()}/><path d="M72 180 H148 M72 206 H148 M92 122 V236 M128 122 V236" stroke="#fff" stroke-opacity=".5" stroke-width="5"/><path d="M28 124 l-18 4 l12 8 l-16 8 l16 6 l-10 10 l16 0 M192 124 l18 4 l-12 8 l16 8 l-16 6 l10 10 l-16 0 M78 236 l-4 20 l12 -8 l8 16 l12 -14 l10 14 l10 -16 l10 10 l4 -22" fill="#ffd166" stroke="#c48a14" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="110" cy="82" r="39" fill="#f1dcae" ${ol()}/><path d="M56 56 H164 M76 54 Q82 12 110 12 Q138 12 144 54Z" fill="#c9965a" stroke="${OL}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="M78 46 H142" stroke="#3fae6a" stroke-width="8"/><circle cx="96" cy="78" r="6" fill="${OL}"/><circle cx="124" cy="78" r="6" fill="${OL}"/><path d="M110 82 l-6 11 h12Z" fill="#f28c28"/><path d="M90 100 Q110 114 130 100" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>`, '', 2);
  // Composteira (190x190) e a minhoca
  out('ho_composteira', 190, 190, `<path d="M20 40 H170 L162 184 H28Z" fill="#8a5a3a" ${ol()}/>${[0, 1, 2].map((i) => `<path d="M26 ${76 + i * 36} H164" stroke="#5e3a22" stroke-width="5"/>`).join('')}<ellipse cx="95" cy="38" rx="78" ry="17" fill="#4a2c17" ${ol()}/><path d="M52 34 q10 -12 20 0 M106 38 q10 -12 22 -2" stroke="#6fbf4f" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="36" y="92" width="118" height="42" rx="7" fill="#fff"/><text x="95" y="120" font-size="16" text-anchor="middle" fill="#5e3a22" font-family="sans-serif" font-weight="bold">VIRA ADUBO</text>`, '', 2);
  out('ho_minhoca', 70, 80, `<path d="M20 78 Q14 46 34 42 Q54 38 46 20" stroke="${OL}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M20 78 Q14 46 34 42 Q54 38 46 20" stroke="#f29a9a" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="41" cy="18" r="3.5" fill="${OL}"/><circle cx="52" cy="18" r="3.5" fill="${OL}"/><path d="M42 26 q5 4 9 0" stroke="${OL}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`, '', 2);
  out('ho_banca', 560, 150, `<path d="M36 30 V146 M524 30 V146" stroke="#8a6232" stroke-width="16" stroke-linecap="round"/><path d="M40 100 H520" stroke="#c9965a" stroke-width="10"/><rect x="2" y="2" width="556" height="26" rx="8" fill="#e8c88e" stroke="#8a6232" stroke-width="5"/><path d="M6 28 H554 V44 ${[...Array(10)].map((_, i) => `q-27 26 -54.8 0`).join(' ')}Z" fill="#3fae6a" stroke="#257a45" stroke-width="3"/>`, '', 1.5);
  out('eo_cesta', 120, 100, `<path d="M20 44 Q20 6 60 6 Q100 6 100 44" fill="none" stroke="${OL}" stroke-width="13"/><path d="M20 44 Q20 6 60 6 Q100 6 100 44" fill="none" stroke="#c9965a" stroke-width="6"/><path d="M6 42 H114 L102 90 Q100 96 94 96 H26 Q20 96 18 90Z" fill="#d9a86a" ${ol()}/><path d="M14 60 H106 M18 78 H102 M34 44 L40 94 M60 44 V94 M86 44 L80 94" stroke="#8a6232" stroke-width="4"/>`);
}

// ====================================================================== PLANETÁRIO
// Planetário de Brasília (Eixo Monumental, perto da Torre de TV): cúpula branca sobre
// base redonda. Dentro: céu estrelado, Cruzeiro do Sul, planetas e o projetor de estrelas.
out('pl_predio', 1000, 560, `
  <path d="M120 300 A380 300 0 0 1 880 300Z" fill="url(#d)" stroke="#c9ced6" stroke-width="6"/>
  <path d="M200 240 Q500 150 800 240" stroke="#e6e9ee" stroke-width="6" fill="none"/>
  <rect x="80" y="296" width="840" height="34" rx="10" fill="#e6e9ee" stroke="#a8afb8" stroke-width="5"/>
  <rect x="110" y="330" width="780" height="230" fill="#f7f7f5" stroke="#c9ced6" stroke-width="5"/>
  ${[...Array(12)].map((_, i) => `<rect x="${130 + i * 64}" y="350" width="44" height="190" rx="6" fill="#3b5a7a" opacity=".85"/>`).join('')}
  <rect x="420" y="360" width="160" height="200" rx="8" fill="#1f56c4" stroke="#123a85" stroke-width="6"/>
  <rect x="436" y="376" width="128" height="184" rx="6" fill="#8fd3ff"/><path d="M500 376 V560" stroke="#123a85" stroke-width="5"/>
  <rect x="330" y="262" width="340" height="56" rx="12" fill="#1f2a4a"/>
  <text x="500" y="302" font-size="36" text-anchor="middle" fill="#ffd166" font-family="sans-serif" font-weight="bold">PLANETÁRIO ✦</text>`,
  lin('d', [[0, '#ffffff'], [1, '#d8dde4']], 1, 1), 1.5);
out('pl_telescopio', 180, 280, `<path d="M90 160 L40 280 M90 160 L140 280 M90 160 L90 280" stroke="#5b6b7a" stroke-width="8" stroke-linecap="round"/>
  <circle cx="90" cy="160" r="12" fill="#2b2340"/>`, '', 2);
out('pl_tubo', 200, 60, `<rect x="10" y="14" width="160" height="34" rx="10" fill="#1f56c4" stroke="#123a85" stroke-width="5"/>
  <rect x="160" y="6" width="34" height="50" rx="8" fill="#ffd166" stroke="#c48a14" stroke-width="4"/><rect x="0" y="22" width="16" height="18" rx="4" fill="#2b2340"/>`, '', 2);
out('pl_placa', 320, 230, `<rect x="40" y="120" width="12" height="110" fill="#5b6b7a"/><rect x="268" y="120" width="12" height="110" fill="#5b6b7a"/>
  <rect x="10" y="20" width="300" height="110" rx="14" fill="#1f2a4a" stroke="#0e1530" stroke-width="6"/>
  <text x="160" y="66" font-size="28" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">PLANETÁRIO DE</text>
  <text x="160" y="108" font-size="32" text-anchor="middle" fill="#ffd166" font-family="sans-serif" font-weight="bold">BRASÍLIA ★</text>`, '', 2);
// Dentro da cúpula: 2000x1000. A cúpula escura é desenhada; o chão (carpete) de y=790.
out('pc_fundo', 2000, 1000, `<rect width="2000" height="1000" fill="#0b1026"/>
  <ellipse cx="1000" cy="800" rx="1150" ry="780" fill="url(#ce)"/>
  <rect y="760" width="2000" height="40" fill="#1a2040"/>
  <rect y="790" width="2000" height="210" fill="#3a2a5a"/>
  ${[...Array(20)].map((_, i) => `<circle cx="${i * 110 + 40}" cy="${840 + (i % 3) * 50}" r="4" fill="#8888c2" opacity=".5"/>`).join('')}`,
  rad('ce', [[0, '#1e2b5e'], [0.7, '#121a40'], [1, '#0b1026']], 0.5, 0.75, 0.6), 1);
out('pc_projetor', 300, 320, `<rect x="130" y="150" width="40" height="170" fill="#5b6b7a" stroke="#2b3340" stroke-width="4"/>
  <ellipse cx="150" cy="310" rx="90" ry="14" fill="#2b3340"/>
  <rect x="60" y="130" width="180" height="40" rx="12" fill="#7d879c" stroke="#2b3340" stroke-width="4"/>
  <circle cx="60" cy="110" r="54" fill="#3b4560" stroke="#9aa3ad" stroke-width="5"/><circle cx="240" cy="110" r="54" fill="#3b4560" stroke="#9aa3ad" stroke-width="5"/>
  ${[...Array(10)].map((_, i) => { const a = (i / 10) * Math.PI * 2; return `<circle cx="${f(60 + Math.cos(a) * 34)}" cy="${f(110 + Math.sin(a) * 34)}" r="6" fill="#ffd166"/><circle cx="${f(240 + Math.cos(a) * 34)}" cy="${f(110 + Math.sin(a) * 34)}" r="6" fill="#ffd166"/>`; }).join('')}`, '', 2);
out('pc_poltrona', 150, 170, `<path d="M20 20 Q10 10 24 6 L70 0 Q84 0 84 14 L90 100 L140 104 Q150 106 148 120 L146 140 L20 140Z" fill="#3a5ab0" stroke="#1f2a5a" stroke-width="5" stroke-linejoin="round"/>
  <rect x="60" y="140" width="20" height="30" fill="#2b2b3a"/>`, '', 2);

// ====================================================================== AEROPORTO
// Aeroporto de Brasília (Presidente Juscelino Kubitschek), na ponta do braço sul do
// lago, do lado do Lago Sul. Terminal de vidro com a marquise branca, torre de
// controle, pátio de asfalto com faixa amarela, avião com janelões (as crianças
// sentam e aparecem nas janelas), escada, biruta e carrinho de malas.
{
  const r = rng(91);
  const O = 'stroke="#3a3350" stroke-width="5" stroke-linejoin="round"';
  // Fundo: cerrado ao longe, a pista com as luzes e hangares.
  let trees = '';
  for (let i = 0; i < 40; i++) {
    const x = r() * 3400, y = 230 + r() * 40, s = 0.35 + r() * 0.35;
    trees += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><path d="M0 0 V-50" stroke="#6b4a2e" stroke-width="9"/><ellipse cx="0" cy="-66" rx="50" ry="28" fill="${['#5e9b47', '#4f8d3d', '#6aa84f'][i % 3]}"/></g>`;
  }
  let hangars = '';
  for (const [x, w] of [[300, 420], [2350, 360], [2800, 460]]) {
    hangars += `<path d="M${x} 300 V220 Q${x + w / 2} 170 ${x + w} 220 V300Z" fill="#dfe3e8"/><rect x="${x + w * 0.2}" y="240" width="${w * 0.6}" height="60" fill="#b8c0ca"/>`;
  }
  let runLights = '';
  for (let x = 20; x < 3400; x += 70) runLights += `<circle cx="${x}" cy="318" r="3.5" fill="#ffd166"/><circle cx="${x + 35}" cy="350" r="3.5" fill="#fff"/>`;
  let dashes = '';
  for (let x = 40; x < 3400; x += 140) dashes += `<rect x="${x}" y="332" width="70" height="5" fill="#fff" opacity=".85"/>`;
  out('ae_far', 3400, 420, `
    <path d="M0 210 Q600 150 1300 195 T2600 180 T3400 200 L3400 420 L0 420Z" fill="url(#h1)"/>
    ${trees}${hangars}
    <path d="M0 270 Q900 250 1800 262 T3400 258 L3400 420 L0 420Z" fill="url(#h2)"/>
    <rect y="312" width="3400" height="44" fill="#8d939b"/>${dashes}${runLights}`,
    lin('h1', [[0, '#a6d27d'], [1, '#86bd63']]) + lin('h2', [[0, '#8cc865'], [1, '#76b553']]), 1.5);

  // Chão: grama atrás, asfalto do pátio com a faixa amarela onde o avião anda.
  let tufts = '';
  for (let i = 0; i < 80; i++) {
    const x = r() * 3400, y = 6 + r() * 30;
    tufts += `<path d="M${f(x)} ${f(y)} l-5 -12 M${f(x)} ${f(y)} l1 -15 M${f(x)} ${f(y)} l6 -11" stroke="#4e9a3a" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
  }
  let spots = '';
  for (let i = 0; i < 90; i++) spots += `<ellipse cx="${f(r() * 3400)}" cy="${f(60 + r() * 260)}" rx="${f(8 + r() * 26)}" ry="${f(2 + r() * 4)}" fill="#000" opacity=".05"/>`;
  let marks = '';
  for (let x = 160; x < 3400; x += 520) marks += `<path d="M${x} 210 h60 l-20 -14 M${x + 60} 210 l-20 14" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`;
  out('ae_ground', 3400, 330, `
    <rect width="3400" height="330" fill="url(#a)"/>
    <rect width="3400" height="46" fill="#7cc257"/>${tufts}
    <rect y="44" width="3400" height="8" fill="#cfd3d8"/>
    ${spots}
    <rect y="114" width="3400" height="12" fill="#f2c230"/><rect y="113" width="3400" height="2" fill="#4a4f56" opacity=".5"/><rect y="126" width="3400" height="2" fill="#4a4f56" opacity=".5"/>
    ${marks}
    <rect y="262" width="3400" height="68" fill="url(#c)"/><rect y="262" width="3400" height="6" fill="#d1c19f"/>`,
    lin('a', [[0, '#9aa1a9'], [1, '#7c838c']]) + lin('c', [[0, '#f2e8cf'], [1, '#e2d4b2']]), 1.5);

  // Terminal: 1400x560, chão em y=560. Portas de vidro no meio (x 640..760).
  let mull = '';
  for (let x = 110; x < 1300; x += 70) mull += `<rect x="${x}" y="230" width="6" height="330" fill="#e9eef3"/>`;
  out('ae_terminal', 1400, 560, `
    <rect x="70" y="220" width="1260" height="340" fill="url(#v)" stroke="#c9ced6" stroke-width="5"/>
    <path d="M70 320 H1330 M70 430 H1330" stroke="#e9eef3" stroke-width="6"/>${mull}
    <path d="M90 250 L300 250 L180 420Z M820 250 L1060 250 L900 440Z" fill="#fff" opacity=".22"/>
    <rect x="620" y="400" width="160" height="160" fill="#bfe6ff" stroke="#2b5d8a" stroke-width="6"/><path d="M700 400 V560" stroke="#2b5d8a" stroke-width="5"/>
    <rect x="610" y="380" width="180" height="26" rx="6" fill="#2b5d8a"/>
    ${[90, 330, 1070, 1310].map((x) => `<rect x="${x - 14}" y="200" width="28" height="360" fill="#fbf8ef" stroke="#c9ced6" stroke-width="4"/>`).join('')}
    <path d="M0 170 Q700 120 1400 170 L1400 214 Q700 168 0 214Z" fill="#fbf8ef" stroke="#a8afb8" stroke-width="5"/>
    <rect x="300" y="60" width="800" height="84" rx="16" fill="#1f3a68" stroke="#0e1f3d" stroke-width="5"/>
    <text x="700" y="112" font-size="46" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">AEROPORTO DE BRASÍLIA</text>
    <text x="700" y="136" font-size="20" text-anchor="middle" fill="#ffd166" font-family="sans-serif" font-weight="bold">PRESIDENTE JUSCELINO KUBITSCHEK</text>
    <rect x="460" y="144" width="12" height="20" fill="#5b6b7a"/><rect x="928" y="144" width="12" height="20" fill="#5b6b7a"/>`,
    lin('v', [[0, '#6fb2dc'], [1, '#3f86b8']]), 1.5);
  // Luz das janelas do terminal à noite
  out('ae_terminal_luz', 1400, 560, `<rect x="76" y="226" width="1248" height="330" fill="#ffe9a0" opacity=".55"/>`, '', 1);

  // Torre de controle: 300x820, pé em (150,820). Luz vermelha no topo em (150,14).
  out('ae_torre', 300, 820, `
    <path d="M110 200 L96 820 H204 L190 200Z" fill="url(#t)" stroke="#a8afb8" stroke-width="5"/>
    ${[300, 420, 540, 660].map((y) => `<rect x="${126}" y="${y}" width="48" height="10" rx="3" fill="#3b5a7a" opacity=".7"/>`).join('')}
    <rect x="40" y="770" width="220" height="50" rx="6" fill="#e6e9ee" stroke="#a8afb8" stroke-width="5"/>
    <path d="M70 200 H230 L250 150 H50Z" fill="#e6e9ee" stroke="#a8afb8" stroke-width="5"/>
    <path d="M40 150 L60 92 H240 L260 150Z" fill="#5fb7a6" stroke="#2f6e66" stroke-width="5"/>
    <path d="M100 96 L92 146 M150 96 V146 M200 96 L208 146" stroke="#2f6e66" stroke-width="4"/>
    <rect x="50" y="76" width="200" height="20" rx="6" fill="#fbf8ef" stroke="#a8afb8" stroke-width="5"/>
    <path d="M150 76 V24" stroke="#5b6b7a" stroke-width="6"/><circle cx="150" cy="16" r="10" fill="#e63946" stroke="#7a1e26" stroke-width="3"/>`,
    lin('t', [[0, '#fbf8ef'], [1, '#d8dde4']], 1, 0), 1.5);

  // Avião 1600x560, rodas no chão em y=556, nariz para a direita.
  // Janelões (passageiros) com centro em x 430, 630, 830, 1030 (y 205..385) e a cabine
  // do piloto no nariz. Duas camadas: fundo (poltronas, atrás das crianças) e casco
  // (com as janelas vazadas, na frente das crianças).
  const WIN = [430, 630, 830, 1030];
  const FUS = 'M60 180 H1340 Q1500 180 1560 300 Q1590 360 1540 410 Q1500 440 1420 440 H420 Q200 440 60 250Z';
  const cockpit = 'M1378 218 H1478 Q1520 250 1538 318 H1378Z';
  const holes = WIN.map((x) => `<rect x="${x - 75}" y="205" width="150" height="180" rx="44"/>`).join('') + `<path d="${cockpit}"/>`;
  out('ae_aviao_fundo', 1600, 560, `
    <clipPath id="c"><path d="${FUS}"/></clipPath><g clip-path="url(#c)">
    <rect x="300" y="180" width="1300" height="260" fill="#24315e"/>
    ${WIN.map((x) => `<rect x="${x - 62}" y="226" width="124" height="190" rx="26" fill="#3f6fd1"/><rect x="${x - 50}" y="234" width="100" height="34" rx="12" fill="#f4f4f4"/>`).join('')}
    <rect x="1392" y="250" width="70" height="150" rx="18" fill="#6b4a2e"/>
    <circle cx="1500" cy="330" r="16" fill="#3a3350"/><rect x="1470" y="300" width="70" height="10" fill="#aab4c0"/></g>`, '', 1.5);
  out('ae_aviao', 1600, 560, `
    <mask id="m"><rect width="1600" height="560" fill="#fff"/><g fill="#000">${holes}</g></mask>
    <g mask="url(#m)">
      <path d="M90 250 L40 236 L60 210 L300 250Z" fill="#dfe6ee" ${O}/>
      <path d="M70 180 L120 10 H210 L340 182Z" fill="#14984a" ${O}/>
      <path d="M150 40 H205 L300 168 H215Z" fill="#ffd23f"/>
      <circle cx="205" cy="110" r="30" fill="#2f56c4" stroke="#fff" stroke-width="6"/>
      <clipPath id="c"><path d="${FUS}"/></clipPath>
      <path d="${FUS}" fill="url(#f)"/>
      <g clip-path="url(#c)"><path d="M0 398 H1600" stroke="#2f56c4" stroke-width="14"/><path d="M0 420 H1600" stroke="#14984a" stroke-width="8"/></g>
      <path d="${FUS}" fill="none" ${O}/>
      <rect x="1236" y="210" width="84" height="196" rx="22" fill="none" stroke="#9aa6b2" stroke-width="5"/>
      <circle cx="1278" cy="252" r="16" fill="#8fd3ff" stroke="#9aa6b2" stroke-width="4"/>
      ${WIN.map((x) => `<rect x="${x - 75}" y="205" width="150" height="180" rx="44" fill="none" stroke="#3a3350" stroke-width="7"/>`).join('')}
      <path d="${cockpit}" fill="none" stroke="#3a3350" stroke-width="7" stroke-linejoin="round"/>
    </g>
    <path d="M600 398 L960 398 L760 478 L560 478Z" fill="#cfd8e2" ${O}/>
    <rect x="610" y="430" width="230" height="70" rx="34" fill="#e6ebf0" ${O}/><ellipse cx="830" cy="465" rx="14" ry="30" fill="#3a3350"/>
    <path d="M760 500 V520 M1430 440 V520" stroke="#5b6b7a" stroke-width="12"/>
    <circle cx="740" cy="526" r="30" fill="#2b2b33"/><circle cx="790" cy="526" r="30" fill="#2b2b33"/><circle cx="1430" cy="530" r="26" fill="#2b2b33"/>
    <circle cx="740" cy="526" r="11" fill="#aab4c0"/><circle cx="790" cy="526" r="11" fill="#aab4c0"/><circle cx="1430" cy="530" r="9" fill="#aab4c0"/>`,
    lin('f', [[0, '#ffffff'], [0.75, '#eef2f6'], [1, '#c9d2dc']]), 1.5);

  // Escada do avião sobre caminhãozinho: 380x300, chão em y=300. O topo (porta) em x≈360, y≈150.
  let steps = '';
  for (let i = 0; i < 7; i++) steps += `<rect x="${60 + i * 38}" y="${262 - i * 16 - 16}" width="40" height="10" fill="#cfd8e2" stroke="#5b6b7a" stroke-width="2"/>`;
  out('ae_escada', 380, 300, `
    <rect x="10" y="230" width="360" height="40" rx="10" fill="#f2c230" ${O}/>
    <circle cx="70" cy="276" r="22" fill="#2b2b33"/><circle cx="300" cy="276" r="22" fill="#2b2b33"/><circle cx="70" cy="276" r="8" fill="#aab4c0"/><circle cx="300" cy="276" r="8" fill="#aab4c0"/>
    <path d="M60 232 L330 150 H372 V232Z" fill="#e6ebf0" ${O}/>
    ${steps}
    <path d="M60 196 L330 112 H372 M70 230 L70 196 M200 190 V152 M330 150 V112" stroke="#5b6b7a" stroke-width="6" fill="none" stroke-linecap="round"/>`, '', 2);

  // Biruta: poste 120x420 (pé em 60,420; topo em 60,30) e o saco 220x80 (pivô à esquerda, 6,40).
  out('ae_biruta_poste', 120, 420, `<rect x="54" y="30" width="12" height="390" fill="#9aa6b2" stroke="#5b6b7a" stroke-width="2"/><circle cx="60" cy="28" r="10" fill="#5b6b7a"/>`, '', 2);
  out('ae_biruta', 220, 80, `<path d="M6 10 L210 28 L210 52 L6 70Z" fill="#ff7a29" stroke="#a8461a" stroke-width="4" stroke-linejoin="round"/>
    ${[56, 110, 160].map((x) => `<path d="M${x} ${10 + x * 0.088} L${x + 26} ${12 + (x + 26) * 0.088} L${x + 26} ${68 - (x + 26) * 0.088} L${x} ${70 - x * 0.088}Z" fill="#fff"/>`).join('')}
    <ellipse cx="6" cy="40" rx="6" ry="30" fill="#c85a1e"/>`, '', 2);

  // Carrinho de bagagem: 440x170, chão em y=170.
  out('ae_carrinho', 440, 170, `
    <rect x="20" y="100" width="400" height="30" rx="8" fill="#2f56c4" ${O}/>
    <path d="M20 100 V40 M420 100 V40" stroke="#5b6b7a" stroke-width="10" stroke-linecap="round"/>
    <path d="M420 116 H436" stroke="#5b6b7a" stroke-width="8" stroke-linecap="round"/>
    ${[80, 360].map((x) => `<circle cx="${x}" cy="142" r="26" fill="#2b2b33"/><circle cx="${x}" cy="142" r="9" fill="#aab4c0"/>`).join('')}`, '', 2);

  // Placa do portão de embarque: 300x260, chão em y=260.
  out('ae_placa', 300, 260, `<rect x="140" y="110" width="20" height="150" fill="#5b6b7a"/>
    <rect x="10" y="10" width="280" height="110" rx="14" fill="#ffd23f" stroke="#3a3350" stroke-width="6"/>
    <text x="150" y="58" font-size="34" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">EMBARQUE</text>
    <text x="150" y="100" font-size="34" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">PORTÃO 1 ➜</text>`, '', 2);
}
// Item: mala de rodinha (pega pela alça, no alto)
out('item_mala', 90, 120, `<path d="M30 30 V8 H60 V30" stroke="#3a3350" stroke-width="7" fill="none" stroke-linejoin="round"/>
  <rect x="8" y="28" width="74" height="80" rx="12" fill="#e63946" stroke="#3a3350" stroke-width="4"/>
  <path d="M28 34 V102 M62 34 V102" stroke="#b02a36" stroke-width="5"/>
  <rect x="34" y="58" width="22" height="16" rx="3" fill="#ffd23f" stroke="#3a3350" stroke-width="2"/>
  <circle cx="22" cy="112" r="6" fill="#2b2b33"/><circle cx="68" cy="112" r="6" fill="#2b2b33"/>`, '', 3);

// ============================================================ AEROPORTO (saguão)
// Por dentro do terminal: janelão para a pista, painel de voos, balcão de check-in com
// balança e esteira, esteira de malas (restituição) e fileiras de cadeiras.
// Mundo de 3300 (o elevador para o embarque fica no fim, à direita); chão de y=780 a 1000.
{
  const O = 'stroke="#3a3350" stroke-width="5" stroke-linejoin="round"';
  const W = 3300;
  let floor = '';
  for (let x = 0; x < W; x += 140) floor += `<path d="M${x} 784 L${x - 60} 1000" stroke="#c9ced6" stroke-width="3"/>`;
  for (const y of [830, 900]) floor += `<rect y="${y}" width="${W}" height="3" fill="#c9ced6"/>`;
  let mull = '';
  for (let x = 100; x < W; x += 220) mull += `<rect x="${x}" y="150" width="14" height="440" fill="#e9eef3"/>`;
  out('ai_fundo', W, 1000, `<rect width="${W}" height="780" fill="#eef2f6"/>
    <rect y="150" width="${W}" height="440" fill="url(#c)"/>
    <path d="M0 470 Q700 440 1400 460 T${W} 455 L${W} 590 L0 590Z" fill="#8cc865"/>
    <rect y="520" width="${W}" height="40" fill="#8d939b"/>${[...Array(33)].map((_, i) => `<rect x="${i * 100 + 20}" y="538" width="50" height="5" fill="#fff"/>`).join('')}
    <g transform="translate(1900 430) scale(.35)" opacity=".9"><path d="M60 180 H1340 Q1500 180 1560 300 Q1590 360 1540 410 Q1500 440 1420 440 H420 Q200 440 60 250Z" fill="#fff" stroke="#9aa6b2" stroke-width="10"/><path d="M70 180 L120 10 H210 L340 182Z" fill="#14984a"/></g>
    ${mull}<rect y="140" width="${W}" height="16" fill="#fbf8ef"/><rect y="586" width="${W}" height="20" fill="#fbf8ef"/>
    <rect y="0" width="${W}" height="60" fill="#fbf8ef"/>${[...Array(17)].map((_, i) => `<rect x="${i * 200 + 60}" y="54" width="80" height="10" rx="5" fill="#fff6c8"/>`).join('')}
    <rect y="760" width="${W}" height="24" fill="#a8afb8"/>
    <rect y="784" width="${W}" height="216" fill="url(#p)"/>${floor}`,
    lin('c', [[0, '#7cc7f0'], [1, '#cdeeff']]) + lin('p', [[0, '#e6e9ee'], [1, '#cfd5dc']]), 1);
  // Elevador do saguão (sobe para o raio-x e o embarque): 380x560, chão em y=560.
  out('ai_elevador', 380, 560, `
    <rect x="10" y="100" width="360" height="460" rx="10" fill="#9aa3ad" ${O}/>
    <rect x="40" y="150" width="148" height="410" fill="#c4ccd6" stroke="#5b6370" stroke-width="5"/><rect x="192" y="150" width="148" height="410" fill="#c4ccd6" stroke="#5b6370" stroke-width="5"/>
    <path d="M70 180 L120 180 L60 320Z M222 180 L262 180 L212 300Z" fill="#fff" opacity=".35"/>
    <rect x="110" y="110" width="160" height="34" rx="8" fill="#1b2236"/><text x="190" y="136" font-size="24" text-anchor="middle" fill="#7dff9a" font-family="monospace" font-weight="bold">▲ 1</text>
    <rect x="0" y="0" width="380" height="84" rx="14" fill="#ffd23f" ${O}/>
    <text x="190" y="56" font-size="34" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">⬆ EMBARQUE</text>`, '', 2);
  // Painel de voos: 700x300, pendurado (pivô no alto, 350,0). As linhas são escritas no jogo.
  out('ai_painel', 700, 300, `<path d="M200 0 V30 M500 0 V30" stroke="#5b6b7a" stroke-width="6"/>
    <rect x="6" y="30" width="688" height="264" rx="14" fill="#1b2236" ${O}/>
    <rect x="20" y="44" width="660" height="40" rx="6" fill="#2f56c4"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="20" y="${96 + i * 48}" width="660" height="40" rx="4" fill="#232c45"/>`).join('')}`, '', 2);
  // Balcão de check-in: 760x300, chão em y=300. Tampo em y≈96; computador em cima à direita.
  out('ai_balcao', 760, 300, `
    <rect x="10" y="96" width="740" height="204" rx="8" fill="#2f56c4" ${O}/>
    <rect x="0" y="80" width="760" height="26" rx="8" fill="#fbf8ef" ${O}/>
    <rect x="40" y="140" width="680" height="34" rx="6" fill="#ffd23f"/>
    <text x="380" y="166" font-size="28" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">CHECK-IN ✈ VOA CANDANGO</text>
    <rect x="560" y="10" width="130" height="80" rx="8" fill="#3a3f47" stroke="#1d2026" stroke-width="4"/><rect x="570" y="20" width="110" height="56" rx="4" fill="#8fd3ff"/>
    <rect x="610" y="86" width="30" height="10" fill="#3a3f47"/>
    <rect x="420" y="40" width="110" height="46" rx="8" fill="#e6ebf0" stroke="#5b6b7a" stroke-width="4"/><rect x="440" y="36" width="70" height="8" fill="#3a3f47"/>`, '', 2);
  // Balança das malas (na frente do balcão, à esquerda): 220x110, chão em y=110.
  out('ai_balanca', 220, 110, `<rect x="10" y="40" width="200" height="60" rx="8" fill="#9aa6b2" ${O}/>
    <rect x="4" y="30" width="212" height="18" rx="6" fill="#cfd8e2" ${O}/>
    <rect x="70" y="58" width="80" height="30" rx="4" fill="#1b2236"/><text x="110" y="80" font-size="20" text-anchor="middle" fill="#7dff9a" font-family="monospace">23kg</text>`, '', 2);
  // Esteira de malas (restituição): 700x200, chão em y=200; superfície da esteira em y≈80.
  let slats = '';
  for (let x = 30; x < 680; x += 40) slats += `<rect x="${x}" y="66" width="34" height="22" rx="4" fill="#4a5060"/>`;
  out('ai_esteira', 700, 200, `<rect x="10" y="84" width="680" height="116" rx="10" fill="#9aa6b2" ${O}/>
    <rect x="0" y="60" width="700" height="34" rx="14" fill="#2b2b33" ${O}/>${slats}
    <rect x="30" y="120" width="640" height="14" fill="#ffd23f"/>`, '', 2);
  // Cortina de tiras por onde as malas saem e entram: 160x260, chão em y=260.
  out('ai_cortina', 160, 260, `<rect x="0" y="0" width="160" height="40" fill="#5b6b7a" ${O}/>
    ${[...Array(7)].map((_, i) => `<rect x="${8 + i * 21}" y="40" width="18" height="160" fill="#2b2b33" opacity=".85"/>`).join('')}
    <rect x="0" y="200" width="160" height="60" fill="#9aa6b2" ${O}/>`, '', 2);
  // Fileira de 3 cadeiras: 420x200, chão em y=200. Assentos (quadril) em x 70, 210, 350; y≈120.
  out('ai_cadeiras', 420, 200, `${[70, 210, 350].map((x) => `<rect x="${x - 58}" y="20" width="116" height="100" rx="20" fill="#14984a" ${O}/><rect x="${x - 62}" y="112" width="124" height="34" rx="12" fill="#1fb35c" ${O}/>`).join('')}
    <rect x="10" y="146" width="400" height="12" fill="#5b6b7a"/><path d="M60 158 V200 M360 158 V200" stroke="#5b6b7a" stroke-width="10"/>`, '', 2);
  // Placas penduradas
  out('ai_placa', 360, 120, `<path d="M100 0 V24 M260 0 V24" stroke="#5b6b7a" stroke-width="5"/><rect x="6" y="24" width="348" height="90" rx="12" fill="#ffd23f" ${O}/>`, '', 2);
  out('ai_planta', 140, 260, `<path d="M70 170 Q30 90 20 40 M70 170 Q70 80 72 10 M70 170 Q110 90 124 44" stroke="#2f9157" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M30 170 H110 L100 256 H40Z" fill="#c9694a" ${O}/>`, '', 2);
}
// ======================================================== AEROPORTO (por fora)
// A fachada do terminal vista da calçada, com a rua do embarque na frente: táxi,
// marquise branca, portas de vidro (EMBARQUE leva ao saguão) e aviõezinhos no céu.
// Mundo de 3000; calçada de y=790 a 902 e a rua até 1000.
{
  const r = rng(77);
  const O = 'stroke="#3a3350" stroke-width="5" stroke-linejoin="round"';
  let trees = '';
  for (let i = 0; i < 36; i++) {
    const x = r() * 3000, y = 250 + r() * 30, s = 0.35 + r() * 0.35;
    trees += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><path d="M0 0 V-50" stroke="#6b4a2e" stroke-width="9"/><ellipse cx="0" cy="-66" rx="50" ry="28" fill="${['#5e9b47', '#4f8d3d', '#6aa84f'][i % 3]}"/></g>`;
  }
  out('af_far', 3000, 420, `
    <path d="M0 220 Q600 160 1300 205 T2600 190 T3000 210 L3000 420 L0 420Z" fill="url(#h1)"/>
    ${trees}
    <g transform="translate(2650 300)"><path d="M-14 0 L-10 -200 H10 L14 0Z" fill="#e6e9ee" stroke="#a8afb8" stroke-width="3"/><path d="M-36 -200 L-28 -232 H28 L36 -200Z" fill="#5fb7a6" stroke="#2f6e66" stroke-width="3"/><path d="M-30 -236 H30" stroke="#fbf8ef" stroke-width="8"/><circle cx="0" cy="-250" r="5" fill="#e63946"/></g>
    <path d="M0 280 Q900 262 1800 272 T3000 268 L3000 420 L0 420Z" fill="url(#h2)"/>`,
    lin('h1', [[0, '#a6d27d'], [1, '#86bd63']]) + lin('h2', [[0, '#8cc865'], [1, '#76b553']]), 1.5);

  let tiles = '';
  for (let x = 0; x < 3000; x += 90) tiles += `<path d="M${x} 122 L${x - 30} 232" stroke="#c9c2b0" stroke-width="3"/>`;
  let dashes = '';
  for (let x = 30; x < 3000; x += 180) dashes += `<rect x="${x}" y="284" width="100" height="8" rx="3" fill="#fff" opacity=".9"/>`;
  let zebra = '';
  for (let i = 0; i < 6; i++) zebra += `<rect x="${1040 + i * 30 - 6}" y="248" width="18" height="82" fill="#fff" opacity=".92"/>`;
  out('af_ground', 3000, 330, `
    <rect width="3000" height="122" fill="#7cc257"/>
    <rect y="118" width="3000" height="114" fill="url(#c)"/>${tiles}
    <rect y="160" width="3000" height="3" fill="#c9c2b0"/><rect y="200" width="3000" height="3" fill="#c9c2b0"/>
    <rect y="228" width="3000" height="14" fill="#b9b3a6"/><rect y="240" width="3000" height="4" fill="#8a857b"/>
    <rect y="244" width="3000" height="86" fill="url(#a)"/>${dashes}${zebra}`,
    lin('c', [[0, '#efe8d6'], [1, '#e0d6bd']]) + lin('a', [[0, '#6e747c'], [1, '#5b6169']]), 1.5);

  // Terminal: 2600x640, chão em y=640. Porta EMBARQUE centrada em x=900, DESEMBARQUE em x=1900.
  let mull = '';
  for (let x = 120; x < 2500; x += 80) mull += `<rect x="${x}" y="250" width="6" height="390" fill="#e9eef3"/>`;
  const door = (x, label) => `
    <rect x="${x - 110}" y="410" width="220" height="230" fill="#bfe6ff" stroke="#2b5d8a" stroke-width="7"/>
    <path d="M${x} 410 V640" stroke="#2b5d8a" stroke-width="6"/><path d="M${x - 70} 430 L${x - 30} 430 L${x - 90} 520Z" fill="#fff" opacity=".45"/>
    <rect x="${x - 140}" y="356" width="280" height="54" rx="10" fill="#2f56c4" stroke="#1b2f6e" stroke-width="5"/>
    <text x="${x}" y="394" font-size="30" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">${label}</text>`;
  out('af_terminal', 2600, 640, `
    <rect x="80" y="240" width="2440" height="400" fill="url(#v)" stroke="#c9ced6" stroke-width="5"/>
    <path d="M80 330 H2520" stroke="#e9eef3" stroke-width="6"/>${mull}
    <path d="M120 270 L360 270 L220 470Z M1300 270 L1560 270 L1380 480Z M2200 270 L2440 270 L2300 450Z" fill="#fff" opacity=".2"/>
    ${door(900, 'EMBARQUE ✈')}${door(1900, 'DESEMBARQUE')}
    <path d="M0 196 Q650 150 1300 186 Q1950 222 2600 176 L2600 236 Q1950 280 1300 244 Q650 208 0 254Z" fill="#fbf8ef" stroke="#a8afb8" stroke-width="5"/>
    ${[160, 640, 1160, 1640, 2140, 2460].map((x) => `<rect x="${x - 15}" y="226" width="30" height="414" fill="#fbf8ef" stroke="#c9ced6" stroke-width="4"/>`).join('')}
    <rect x="750" y="40" width="1100" height="100" rx="18" fill="#1f3a68" stroke="#0e1f3d" stroke-width="5"/>
    <text x="1300" y="102" font-size="56" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">AEROPORTO DE BRASÍLIA</text>
    <text x="1300" y="130" font-size="22" text-anchor="middle" fill="#ffd166" font-family="sans-serif" font-weight="bold">PRESIDENTE JUSCELINO KUBITSCHEK</text>
    <rect x="900" y="140" width="14" height="40" fill="#5b6b7a"/><rect x="1686" y="140" width="14" height="44" fill="#5b6b7a"/>`,
    lin('v', [[0, '#6fb2dc'], [1, '#3f86b8']]), 1.5);
  out('af_terminal_luz', 2600, 640, `<rect x="86" y="256" width="2428" height="150" fill="#ffe9a0" opacity=".5"/>`, '', 1);

  // Táxi: 760x360, rodas no chão em y=356, frente para a direita. Duas janelas
  // vazadas (crianças sentam com o quadril em (280,232) e (470,232)); fundo = bancos.
  const BODY = 'M30 210 Q30 170 80 166 L170 160 L230 52 Q240 40 262 40 H520 Q546 40 560 56 L650 160 L716 170 Q744 176 744 214 L744 296 Q744 318 720 318 H50 Q30 318 30 296Z';
  const winHoles = '<path d="M206 166 L262 66 H372 V200 H200Z"/><path d="M392 66 H520 Q530 66 538 76 L612 200 H392Z"/>';
  out('af_taxi_fundo', 760, 360, `<clipPath id="c"><path d="${BODY}"/></clipPath><g clip-path="url(#c)">
    <rect x="180" y="40" width="460" height="200" fill="#3b3550"/>
    <rect x="220" y="110" width="110" height="130" rx="20" fill="#8a5a3b"/><rect x="420" y="110" width="110" height="130" rx="20" fill="#8a5a3b"/>
    <circle cx="590" cy="170" r="24" fill="none" stroke="#2b2b33" stroke-width="8"/></g>`, '', 2);
  out('af_taxi', 760, 360, `
    <mask id="m"><rect width="760" height="360" fill="#fff"/><g fill="#000">${winHoles}</g></mask>
    <g mask="url(#m)">
      <path d="${BODY}" fill="url(#b)" ${O}/>
      <path d="M36 236 H740" stroke="#2f56c4" stroke-width="16"/><path d="M36 256 H740" stroke="#ffd23f" stroke-width="8"/>
      <path d="M382 60 V310" stroke="#9aa6b2" stroke-width="4"/><rect x="300" y="226" width="40" height="8" rx="4" fill="#5b6b7a"/><rect x="560" y="226" width="40" height="8" rx="4" fill="#5b6b7a"/>
      <rect x="712" y="190" width="30" height="24" rx="6" fill="#fff6a0" stroke="#3a3350" stroke-width="3"/><rect x="32" y="190" width="22" height="24" rx="5" fill="#e63946" stroke="#3a3350" stroke-width="3"/>
    </g>
    <path d="M206 166 L262 66 H372 V200 H200Z M392 66 H520 Q530 66 538 76 L612 200 H392Z" fill="none" stroke="#3a3350" stroke-width="6" stroke-linejoin="round"/>
    <rect x="320" y="6" width="130" height="40" rx="8" fill="#ffd23f" ${O}/><text x="385" y="36" font-size="26" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">TÁXI</text>
    ${[170, 600].map((x) => `<circle cx="${x}" cy="312" r="44" fill="#2b2b33"/><circle cx="${x}" cy="312" r="18" fill="#aab4c0"/>`).join('')}`,
    lin('b', [[0, '#ffffff'], [1, '#d9dee5']]), 2);

  // Aviãozinho lá no céu: 320x120, nariz para a direita.
  out('af_aviaozinho', 320, 120, `
    <path d="M30 60 L18 18 H48 L86 52Z" fill="#14984a"/>
    <path d="M20 54 H250 Q300 54 312 72 Q300 88 250 88 H60 Q30 86 20 54Z" fill="#fff" stroke="#9aa6b2" stroke-width="4"/>
    <path d="M140 74 L200 74 L150 108 L120 108Z" fill="#cfd8e2" stroke="#9aa6b2" stroke-width="3"/>
    ${[100, 130, 160, 190, 220].map((x) => `<circle cx="${x}" cy="66" r="5" fill="#3f6fd1"/>`).join('')}
    <path d="M24 80 H310" stroke="#2f56c4" stroke-width="4"/>`, '', 2);

  // Placa do ponto de táxi: 160x300, pé em (80,300).
  out('af_placa_taxi', 160, 300, `<rect x="72" y="90" width="16" height="210" fill="#5b6b7a"/>
    <rect x="10" y="10" width="140" height="90" rx="14" fill="#ffd23f" ${O}/>
    <text x="80" y="54" font-size="34" text-anchor="middle" font-family="sans-serif">🚕</text>
    <text x="80" y="88" font-size="24" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">TÁXI</text>`, '', 2);
}

// =================================================== AEROPORTO (elevador)
// Elevador panorâmico: a parede do fundo é de vidro e mostra o saguão (térreo)
// e o andar do embarque passando. Mundo de 1800; chão de y=790 a 1000.
{
  const O = 'stroke="#3a3350" stroke-width="5" stroke-linejoin="round"';
  const WIN = { x: 300, y: 130, w: 1140, h: 560 };
  let floor = '';
  for (let x = 0; x < 1800; x += 60) floor += `<path d="M${x} 794 L${x - 40} 1000" stroke="#7d8590" stroke-width="2"/>`;
  out('el_fundo', 1800, 1000, `
    <mask id="m"><rect width="1800" height="1000" fill="#fff"/><rect x="${WIN.x}" y="${WIN.y}" width="${WIN.w}" height="${WIN.h}" rx="20" fill="#000"/></mask>
    <g mask="url(#m)">
      <rect width="1800" height="790" fill="url(#w)"/>
      ${[...Array(18)].map((_, i) => `<rect x="${i * 100}" y="0" width="3" height="790" fill="#fff" opacity=".25"/>`).join('')}
      <rect y="0" width="1800" height="70" fill="#5b6370"/>${[300, 700, 1100, 1500].map((x) => `<rect x="${x - 90}" y="22" width="180" height="22" rx="11" fill="#fff6c8"/>`).join('')}
      <rect y="560" width="1800" height="20" fill="#c9ced6"/><rect y="574" width="1800" height="6" fill="#8d939b"/>
      ${[40, 1580].map((x) => `<rect x="${x - 14}" y="300" width="208" height="494" rx="6" fill="#3a3f47"/>`).join('')}
    </g>
    <rect x="${WIN.x}" y="${WIN.y}" width="${WIN.w}" height="${WIN.h}" rx="20" fill="#bfe6ff" opacity=".18"/>
    <path d="M${WIN.x + 80} ${WIN.y} L${WIN.x + 240} ${WIN.y} L${WIN.x + 60} ${WIN.y + WIN.h} L${WIN.x - 0} ${WIN.y + WIN.h}Z M${WIN.x + 700} ${WIN.y} L${WIN.x + 780} ${WIN.y} L${WIN.x + 600} ${WIN.y + WIN.h} L${WIN.x + 520} ${WIN.y + WIN.h}Z" fill="#fff" opacity=".18"/>
    <rect x="${WIN.x}" y="${WIN.y}" width="${WIN.w}" height="${WIN.h}" rx="20" fill="none" stroke="#5b6370" stroke-width="14"/>
    <path d="M${WIN.x + WIN.w / 2} ${WIN.y} V${WIN.y + WIN.h}" stroke="#5b6370" stroke-width="10"/>
    <rect x="${WIN.x}" y="${WIN.y + 330}" width="${WIN.w}" height="12" fill="#c9ced6" opacity=".9"/>
    <rect y="790" width="1800" height="210" fill="url(#p)"/>${floor}<rect y="786" width="1800" height="10" fill="#3a3f47"/>`,
    lin('w', [[0, '#c4ccd6'], [0.5, '#e6ebf0'], [1, '#b0b9c4']], 1, 0) + lin('p', [[0, '#9aa3ad'], [1, '#7d8590']]), 1);
  // O que se vê pelo vidro: 1300x1900. Em baixo (y 1100..1900) o saguão; em cima (0..800) o andar do embarque.
  // Janela mostra 560 de altura: no térreo, vista.y = -(1900-560) ... ver a cena.
  const ppl = (x, y, c) => `<g transform="translate(${x} ${y})"><circle cx="0" cy="-92" r="20" fill="#e0b48a"/><rect x="-22" y="-72" width="44" height="58" rx="14" fill="${c}"/><rect x="-18" y="-16" width="14" height="16" fill="#3b4560"/><rect x="4" y="-16" width="14" height="16" fill="#3b4560"/></g>`;
  out('el_vista', 1300, 1900, `
    <rect width="1300" height="1900" fill="#d7dde4"/>
    <rect y="0" width="1300" height="800" fill="#eef2f6"/>
    <rect x="100" y="120" width="1100" height="380" fill="url(#c)"/><path d="M100 400 Q650 370 1200 395 L1200 500 L100 500Z" fill="#8cc865"/>
    ${[100, 375, 650, 925, 1200].map((x) => `<rect x="${x - 6}" y="120" width="12" height="380" fill="#fbf8ef"/>`).join('')}
    <rect x="380" y="250" width="540" height="110" rx="18" fill="#ffd23f" ${O}/>
    <text x="650" y="324" font-size="56" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">RAIO-X ➜</text>
    <rect y="620" width="1300" height="180" fill="#cfd5dc"/>${ppl(260, 700, '#e63946')}${ppl(520, 690, '#2f56c4')}${ppl(1040, 705, '#14984a')}
    <rect y="800" width="1300" height="60" fill="#fbf8ef" stroke="#a8afb8" stroke-width="5"/>
    <rect y="860" width="1300" height="240" fill="#b8c0ca"/>${[...Array(13)].map((_, i) => `<rect x="${i * 100 + 30}" y="900" width="40" height="160" rx="6" fill="#a2abb6"/>`).join('')}
    <rect y="1100" width="1300" height="800" fill="#eef2f6"/>
    <rect x="200" y="1180" width="900" height="220" rx="14" fill="#1b2236" ${O}/>
    ${[0, 1, 2].map((i) => `<rect x="230" y="${1210 + i * 60}" width="840" height="44" rx="6" fill="#232c45"/><rect x="250" y="${1222 + i * 60}" width="${300 + i * 90}" height="20" rx="4" fill="#ffd166" opacity=".8"/>`).join('')}
    <rect x="130" y="1560" width="560" height="200" rx="8" fill="#2f56c4" ${O}/><rect x="120" y="1540" width="580" height="30" rx="8" fill="#fbf8ef" ${O}/>
    <rect x="170" y="1610" width="480" height="40" rx="6" fill="#ffd23f"/>
    <text x="410" y="1640" font-size="30" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">CHECK-IN</text>
    ${ppl(820, 1760, '#ff7a29')}${ppl(940, 1770, '#8a5bd6')}${ppl(1150, 1755, '#14984a')}
    <rect y="1760" width="1300" height="140" fill="#cfd5dc"/>`,
    lin('c', [[0, '#7cc7f0'], [1, '#cdeeff']]), 1);
}

// =================================================== AEROPORTO (raio-x)
// Controle de segurança: fita da fila, esteira com a máquina de raio-x e o monitor,
// portal detector de metais e o corredor para os portões. Mundo de 3000.
{
  const O = 'stroke="#3a3350" stroke-width="5" stroke-linejoin="round"';
  let floor = '';
  for (let x = 0; x < 3000; x += 140) floor += `<path d="M${x} 784 L${x - 60} 1000" stroke="#c9ced6" stroke-width="3"/>`;
  for (const y of [830, 900]) floor += `<rect y="${y}" width="3000" height="3" fill="#c9ced6"/>`;
  out('ax_fundo', 3000, 1000, `<rect width="3000" height="780" fill="#eef2f6"/>
    <rect y="0" width="3000" height="60" fill="#fbf8ef"/>${[...Array(15)].map((_, i) => `<rect x="${i * 200 + 60}" y="54" width="80" height="10" rx="5" fill="#fff6c8"/>`).join('')}
    <rect y="170" width="3000" height="14" fill="#2f56c4"/><rect y="190" width="3000" height="6" fill="#14984a"/>
    <rect x="80" y="240" width="300" height="550" rx="8" fill="#9aa3ad" stroke="#5b6370" stroke-width="6"/><rect x="100" y="300" width="128" height="490" fill="#c4ccd6" stroke="#5b6370" stroke-width="4"/><rect x="232" y="300" width="128" height="490" fill="#c4ccd6" stroke="#5b6370" stroke-width="4"/>
    <rect x="160" y="252" width="140" height="40" rx="8" fill="#1b2236"/><text x="230" y="282" font-size="28" text-anchor="middle" fill="#7dff9a" font-family="monospace" font-weight="bold">▼ T</text>
    <rect x="900" y="240" width="1200" height="110" rx="20" fill="#1f3a68" stroke="#0e1f3d" stroke-width="5"/>
    <text x="1500" y="314" font-size="54" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">CONTROLE DE SEGURANÇA</text>
    <rect x="2700" y="250" width="300" height="540" fill="#cfd5dc"/><path d="M2700 250 L2840 330 V720 L2700 790Z" fill="#b8c0ca"/><rect x="2850" y="330" width="150" height="390" fill="#e6ebf0"/>
    <rect x="2640" y="200" width="360" height="40" fill="#5b6370"/>
    <rect y="760" width="3000" height="24" fill="#a8afb8"/>
    <rect y="784" width="3000" height="216" fill="url(#p)"/>${floor}`,
    lin('p', [[0, '#e6e9ee'], [1, '#cfd5dc']]), 1);
  // Esteira: 1500x180, chão em y=180; superfície (onde as coisas andam) em y≈52.
  let rollers = '';
  for (let x = 20; x < 1480; x += 34) rollers += `<rect x="${x}" y="42" width="26" height="16" rx="6" fill="#4a5060"/>`;
  out('ax_esteira', 1500, 180, `<rect x="0" y="52" width="1500" height="30" rx="10" fill="#2b2b33" ${O}/>${rollers}
    <rect x="20" y="82" width="1460" height="40" fill="#9aa6b2" ${O}/>
    ${[80, 500, 1000, 1420].map((x) => `<rect x="${x - 10}" y="120" width="20" height="60" fill="#5b6b7a"/>`).join('')}`, '', 2);
  // Máquina de raio-x (túnel): 460x330, chão em y=330 (fica por cima da esteira).
  out('ax_maquina', 460, 330, `
    <rect x="0" y="20" width="460" height="230" rx="24" fill="#2f56c4" ${O}/>
    <rect x="18" y="160" width="424" height="90" fill="#1b2236"/>
    ${[...Array(10)].map((_, i) => `<rect x="${22 + i * 9}" y="160" width="7" height="88" fill="#3a3f47" opacity=".9"/><rect x="${348 + i * 9}" y="160" width="7" height="88" fill="#3a3f47" opacity=".9"/>`).join('')}
    <rect x="120" y="50" width="220" height="60" rx="12" fill="#ffd23f" ${O}/>
    <text x="230" y="92" font-size="34" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">RAIO-X</text>
    <circle cx="400" cy="70" r="14" fill="#7dff9a" stroke="#1b2236" stroke-width="3"/>
    <rect x="30" y="250" width="40" height="80" fill="#5b6b7a"/><rect x="390" y="250" width="40" height="80" fill="#5b6b7a"/>`, '', 2);
  // Monitor da máquina (num pé): 360x480, pé em (180,480). Tela de (30,30) a (330,250).
  out('ax_monitor', 360, 480, `<rect x="164" y="270" width="32" height="200" fill="#5b6b7a"/><rect x="100" y="456" width="160" height="24" rx="8" fill="#3a3f47"/>
    <rect x="10" y="10" width="340" height="270" rx="18" fill="#3a3f47" stroke="#1d2026" stroke-width="6"/><rect x="30" y="30" width="300" height="220" rx="8" fill="#0b1830"/>`, '', 2);
  // Portal detector de metais: 300x500, chão em y=500. Luz no alto em (150,40).
  out('ax_portal', 300, 500, `
    <rect x="20" y="70" width="56" height="430" rx="12" fill="#cfd8e2" ${O}/><rect x="224" y="70" width="56" height="430" rx="12" fill="#cfd8e2" ${O}/>
    <rect x="10" y="40" width="280" height="60" rx="16" fill="#e6ebf0" ${O}/>
    ${[...Array(6)].map((_, i) => `<rect x="34" y="${130 + i * 56}" width="28" height="10" rx="4" fill="#9aa6b2"/><rect x="238" y="${130 + i * 56}" width="28" height="10" rx="4" fill="#9aa6b2"/>`).join('')}`, '', 2);
  // Fita da fila (postes com a fita azul): 520x150, chão em y=150.
  out('ax_fita', 520, 150, `${[30, 260, 490].map((x) => `<rect x="${x - 7}" y="40" width="14" height="100" fill="#aab4c0" stroke="#5b6b7a" stroke-width="2"/><ellipse cx="${x}" cy="142" rx="28" ry="8" fill="#5b6b7a"/><circle cx="${x}" cy="40" r="10" fill="#aab4c0" stroke="#5b6b7a" stroke-width="2"/>`).join('')}
    <path d="M36 50 Q145 76 254 50 M266 50 Q375 76 484 50" stroke="#2f56c4" stroke-width="12" fill="none"/>`, '', 2);
  // Bandeja cinza (para as coisas na esteira): 150x40, base em y=40.
  out('ax_bandeja', 150, 40, `<path d="M6 6 H144 L132 36 H18Z" fill="#9aa6b2" stroke="#5b6b7a" stroke-width="4" stroke-linejoin="round"/>`, '', 2);
}

// =================================================== AEROPORTO (embarque)
// Sala de embarque: janelão com o avião parado na ponte de embarque, cadeiras,
// balcão do portão com o leitor do cartão de embarque, lanchonete e a porta do
// portão (leva para dentro do avião, na pista). Mundo de 3200.
{
  const O = 'stroke="#3a3350" stroke-width="5" stroke-linejoin="round"';
  let carpet = '';
  for (let i = 0; i < 70; i++) carpet += `<circle cx="${(i * 137) % 3200}" cy="${800 + ((i * 53) % 190)}" r="5" fill="#2b3f7a" opacity=".35"/>`;
  let mull = '';
  for (let x = 60; x < 3200; x += 260) mull += `<rect x="${x}" y="150" width="16" height="470" fill="#e9eef3"/>`;
  const FUS = 'M60 180 H1340 Q1500 180 1560 300 Q1590 360 1540 410 Q1500 440 1420 440 H420 Q200 440 60 250Z';
  out('ag_fundo', 3200, 1000, `<rect width="3200" height="780" fill="#eef2f6"/>
    <rect y="150" width="3200" height="470" fill="url(#c)"/>
    <path d="M0 470 Q800 445 1600 460 T3200 455 L3200 620 L0 620Z" fill="#8cc865"/>
    <rect y="520" width="3200" height="100" fill="#9aa1a9"/><rect y="560" width="3200" height="8" fill="#f2c230"/>
    <g transform="translate(700 240) scale(.95)">
      <path d="M70 180 L120 10 H210 L340 182Z" fill="#14984a" stroke="#3a3350" stroke-width="6"/><path d="M150 40 H205 L300 168 H215Z" fill="#ffd23f"/>
      <circle cx="205" cy="110" r="30" fill="#2f56c4" stroke="#fff" stroke-width="6"/>
      <path d="${FUS}" fill="#fff" stroke="#3a3350" stroke-width="6"/>
      <path d="M100 398 H1560" stroke="#2f56c4" stroke-width="14"/>
      ${[430, 630, 830, 1030].map((x) => `<rect x="${x - 60}" y="215" width="120" height="150" rx="40" fill="#8fd3ff" stroke="#3a3350" stroke-width="6"/>`).join('')}
      <path d="M1378 218 H1478 Q1520 250 1538 318 H1378Z" fill="#8fd3ff" stroke="#3a3350" stroke-width="6"/>
      <rect x="1236" y="210" width="84" height="196" rx="22" fill="none" stroke="#9aa6b2" stroke-width="5"/>
      <path d="M600 398 L960 398 L760 478 L560 478Z" fill="#cfd8e2" stroke="#3a3350" stroke-width="5"/>
    </g>
    <path d="M1950 330 H3200 V470 H1950Z" fill="#cfd5dc" stroke="#8d939b" stroke-width="6"/>
    ${[2100, 2400, 2700, 3000].map((x) => `<rect x="${x}" y="350" width="140" height="70" rx="8" fill="#9fd3f2" opacity=".8"/>`).join('')}
    <rect x="1900" y="320" width="80" height="170" rx="10" fill="#b8c0ca" stroke="#8d939b" stroke-width="6"/>
    <rect x="2500" y="470" width="40" height="150" fill="#8d939b"/>
    ${mull}<rect y="140" width="3200" height="16" fill="#fbf8ef"/><rect y="616" width="3200" height="20" fill="#fbf8ef"/>
    <rect y="0" width="3200" height="60" fill="#fbf8ef"/>${[...Array(16)].map((_, i) => `<rect x="${i * 200 + 60}" y="54" width="80" height="10" rx="5" fill="#fff6c8"/>`).join('')}
    <rect y="636" width="3200" height="124" fill="#e6e9ee"/>
    <rect y="760" width="3200" height="24" fill="#a8afb8"/>
    <rect y="784" width="3200" height="216" fill="url(#p)"/>${carpet}`,
    lin('c', [[0, '#7cc7f0'], [1, '#cdeeff']]) + lin('p', [[0, '#3f5aa8'], [1, '#33498c']]), 1);
  // Fileira de 3 cadeiras azuis: 420x200 (igual ao saguão).
  out('ag_cadeiras', 420, 200, `${[70, 210, 350].map((x) => `<rect x="${x - 58}" y="20" width="116" height="100" rx="20" fill="#2f56c4" ${O}/><rect x="${x - 62}" y="112" width="124" height="34" rx="12" fill="#4a72dc" ${O}/>`).join('')}
    <rect x="10" y="146" width="400" height="12" fill="#5b6b7a"/><path d="M60 158 V200 M360 158 V200" stroke="#5b6b7a" stroke-width="10"/>`, '', 2);
  // Balcão do portão: 520x260, chão em y=260; tampo em y≈80. Leitor do cartão em (420,60).
  out('ag_balcao', 520, 260, `
    <rect x="10" y="80" width="500" height="180" rx="8" fill="#14984a" ${O}/>
    <rect x="0" y="64" width="520" height="26" rx="8" fill="#fbf8ef" ${O}/>
    <rect x="40" y="130" width="440" height="40" rx="6" fill="#ffd23f"/>
    <text x="260" y="160" font-size="28" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">PORTÃO 7</text>
    <rect x="70" y="0" width="120" height="70" rx="8" fill="#3a3f47" stroke="#1d2026" stroke-width="4"/><rect x="80" y="10" width="100" height="48" rx="4" fill="#8fd3ff"/>
    <rect x="370" y="20" width="110" height="50" rx="10" fill="#3a3f47" stroke="#1d2026" stroke-width="4"/><rect x="384" y="30" width="82" height="26" rx="4" fill="#1b2236"/>`, '', 2);
  // Porta do portão (para a ponte de embarque): 300x560, chão em y=560.
  out('ag_porta', 300, 560, `
    <rect x="10" y="110" width="280" height="450" fill="#5b6370" ${O}/>
    <rect x="30" y="130" width="116" height="430" fill="#bfe6ff" stroke="#2b5d8a" stroke-width="5"/><rect x="154" y="130" width="116" height="430" fill="#bfe6ff" stroke="#2b5d8a" stroke-width="5"/>
    <path d="M50 160 L100 160 L40 300Z" fill="#fff" opacity=".45"/>
    <rect x="0" y="10" width="300" height="90" rx="14" fill="#1f3a68" stroke="#0e1f3d" stroke-width="5"/>
    <text x="150" y="70" font-size="42" text-anchor="middle" fill="#ffd166" font-family="sans-serif" font-weight="bold">7 ✈</text>`, '', 2);
  // Lanchonete: 520x460, chão em y=460.
  out('ag_lanchonete', 520, 460, `
    <rect x="20" y="90" width="480" height="70" rx="12" fill="#c0582f" ${O}/>
    <text x="260" y="138" font-size="34" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">PÃO DE QUEIJO</text>
    <path d="M40 160 V280 M480 160 V280" stroke="#5b6b7a" stroke-width="10"/>
    <rect x="20" y="280" width="480" height="180" rx="10" fill="#f2e8cf" ${O}/>
    <rect x="60" y="210" width="400" height="80" rx="10" fill="#bfe6ff" opacity=".7" stroke="#5b6b7a" stroke-width="4"/>
    ${[110, 170, 230, 290, 350, 410].map((x, i) => `<circle cx="${x}" cy="${262 - (i % 2) * 10}" r="20" fill="#f0c15a" stroke="#b07a1e" stroke-width="3"/>`).join('')}
    <rect x="40" y="330" width="440" height="20" fill="#c0582f"/>
    <path d="M60 0 L70 60 M150 0 L140 60" stroke="#5b6b7a" stroke-width="4"/><rect x="30" y="54" width="160" height="34" rx="8" fill="#ffd23f" ${O}/><text x="110" y="80" font-size="22" text-anchor="middle" fill="#2b2340" font-family="sans-serif" font-weight="bold">☕ CAFÉ</text>`, '', 2);
  // Tela pendurada com o voo: 640x220, pivô no alto (320,0). O texto é escrito no jogo.
  out('ag_tela', 640, 220, `<path d="M180 0 V30 M460 0 V30" stroke="#5b6b7a" stroke-width="6"/>
    <rect x="6" y="30" width="628" height="184" rx="14" fill="#1b2236" ${O}/><rect x="20" y="44" width="600" height="44" rx="6" fill="#2f56c4"/>`, '', 2);
  out('ag_planta', 140, 260, `<path d="M70 170 Q30 90 20 40 M70 170 Q70 80 72 10 M70 170 Q110 90 124 44" stroke="#2f9157" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M30 170 H110 L100 256 H40Z" fill="#c9694a" ${O}/>`, '', 2);
}

// Item: cartão de embarque
out('item_passagem', 90, 60, `<rect x="4" y="6" width="82" height="48" rx="6" fill="#fff" stroke="#2f56c4" stroke-width="3"/>
  <rect x="4" y="6" width="82" height="14" rx="4" fill="#2f56c4"/><path d="M62 20 V54" stroke="#2f56c4" stroke-width="2" stroke-dasharray="4 3"/>
  <path d="M14 32 H50 M14 42 H40" stroke="#9aa6b2" stroke-width="4"/><text x="74" y="42" font-size="16" text-anchor="middle">✈</text>`, '', 3);

// ===================================================================== GUARDA-ROUPA
// Peças "tingíveis" (cinza-claro + contorno cinza): o jogo pinta com a cor escolhida.
// Os detalhes (_det) têm cor própria e ficam por cima, sem tingir.
{
  const G = lin('g', [[0, '#ffffff'], [1, '#d4d4d4']]);
  const GS = lin('g', [[0, '#ffffff'], [1, '#d4d4d4']], 1, 0);
  const OL = '#707070';
  const st = `stroke="${OL}" stroke-width="3" stroke-linejoin="round"`;
  const SHIRT = 'M16 8 Q45 1 74 8 Q86 12 86 28 L84 70 Q45 78 6 70 L4 28 Q4 12 16 8Z';
  const shade = '<path d="M70 12 Q84 16 84 30 L82 68 Q76 70 70 71Z" fill="#000" opacity=".07"/>';
  // Tronco 90x84 (pivô 45,74)
  out('top_camiseta', 90, 84, `<path d="${SHIRT}" fill="url(#g)" ${st}/>${shade}<path d="M32 6 Q45 16 58 6" stroke="${OL}" stroke-width="3" fill="none"/>`, G);
  out('top_basquete', 90, 84, `<path d="M26 5 Q45 18 64 5 L72 7 Q80 22 84 36 L84 72 Q45 79 6 72 L6 36 Q10 22 18 7Z" fill="url(#g)" ${st}/>${shade}`, G);
  out('top_basquete_det', 90, 84, `<path d="M26 5 Q45 18 64 5" stroke="#fff" stroke-width="4" fill="none"/><path d="M18 8 Q10 22 7 36 M72 8 Q80 22 83 36" stroke="#fff" stroke-width="4" fill="none"/>
    <text x="45" y="60" font-size="26" font-weight="900" text-anchor="middle" fill="#fff" stroke="#2b2340" stroke-width="1.5" font-family="Arial, sans-serif">23</text>`);
  out('top_volei', 90, 84, `<path d="${SHIRT}" fill="url(#g)" ${st}/>${shade}`, G);
  out('top_volei_det', 90, 84, `<path d="M32 5 L45 22 L58 5" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/>
    <path d="M8 30 L8 68 M82 30 L82 68" stroke="#fff" stroke-width="4"/>
    <text x="45" y="62" font-size="24" font-weight="900" text-anchor="middle" fill="#fff" stroke="#2b2340" stroke-width="1.5" font-family="Arial, sans-serif">5</text>
    <circle cx="66" cy="28" r="6" fill="#fff" stroke="#2b2340" stroke-width="1.5"/><path d="M61 26 Q66 30 71 26" stroke="#2b2340" stroke-width="1.2" fill="none"/>`);
  out('top_vestido', 90, 84, `<path d="M24 4 L31 4 L33 18 Q45 24 57 18 L59 4 L66 4 Q86 18 84 40 L82 74 Q45 80 8 74 L6 40 Q4 18 24 4Z" fill="url(#g)" ${st}/>${shade}`, G);
  out('top_vestido_det', 90, 84, `<path d="M8 66 Q45 74 82 66" stroke="#fff" stroke-width="6" fill="none"/><circle cx="45" cy="70" r="5" fill="#fff" stroke="#bbb" stroke-width="1.5"/>
    ${[20, 45, 70].map((x) => `<circle cx="${x}" cy="44" r="3.5" fill="#fff" opacity=".85"/>`).join('')}`);
  out('top_brasil', 90, 84, `
    <path d="${SHIRT}" fill="url(#t)" stroke="#9a7a00" stroke-width="3"/>${shade}
    <path d="M33 6 L45 22 L57 6" stroke="#14984a" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M6 69 Q45 77 84 69" stroke="#14984a" stroke-width="3" fill="none"/>
    <text x="45" y="58" font-size="20" font-weight="900" text-anchor="middle" fill="#14984a" font-family="Arial, sans-serif">10</text>
    <circle cx="63" cy="30" r="5.5" fill="#2457c9" stroke="#142f73" stroke-width="1.5"/>`, lin('t', [[0, '#ffe766'], [1, '#f0c000']]));
  // Manga curta (40x80, pivô 20,10)
  out('sleeve_curta', 40, 80, `<path d="M7 5 Q20 0 33 5 L34 30 Q20 35 6 30Z" fill="url(#g)" ${st}/>`, GS);
  // Casacos: jaqueta (aberta na frente) e moletom com capuz
  out('casaco_jaqueta', 90, 84, `<path d="M16 8 Q30 3 38 5 L37 77 Q20 77 5 73 L4 28 Q4 12 16 8Z" fill="url(#g)" ${st}/>
    <path d="M74 8 Q60 3 52 5 L53 77 Q70 77 85 73 L86 28 Q86 12 74 8Z" fill="url(#g)" ${st}/>
    <path d="M38 5 L28 22 L34 26 M52 5 L62 22 L56 26" stroke="${OL}" stroke-width="3" fill="none"/>
    <path d="M10 52 H28 M62 52 H80" stroke="${OL}" stroke-width="3"/>`, G);
  out('casaco_jaqueta_det', 90, 84, `${[30, 46, 62].map((y) => `<circle cx="33" cy="${y}" r="3" fill="#ffd166" stroke="#a87a14" stroke-width="1.2"/>`).join('')}`);
  out('casaco_moletom', 90, 84, `<path d="M14 2 Q45 -4 76 2 Q82 10 74 16 Q45 22 16 16 Q8 10 14 2Z" fill="url(#g)" ${st}/>
    <path d="${SHIRT}" fill="url(#g)" ${st}/>${shade}
    <path d="M24 46 L66 46 L70 66 L20 66Z" fill="none" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M6 70 Q45 78 84 70" stroke="${OL}" stroke-width="5" fill="none"/>`, G);
  out('casaco_moletom_det', 90, 84, `<path d="M38 14 L36 34 M52 14 L54 34" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="35" r="2.5" fill="#fff"/><circle cx="54" cy="35" r="2.5" fill="#fff"/>`);
  out('sleeve_longa', 40, 80, `<path d="M7 5 Q20 0 33 5 L32 52 Q20 56 8 52Z" fill="url(#g)" ${st}/><path d="M8 46 Q20 50 32 46" stroke="${OL}" stroke-width="3" fill="none"/>`, GS);
  // Parte de baixo
  out('bottom_waist', 90, 84, `<path d="M5 58 L85 58 L87 82 L3 82Z" fill="url(#g)" ${st}/>`, G);
  out('bottom_short_leg', 40, 80, `<path d="M5 1 L35 1 L36 36 Q20 40 4 36Z" fill="url(#g)" ${st}/>`, GS);
  out('bottom_calca_leg', 40, 80, `<path d="M6 1 L34 1 L33 60 Q20 63 7 60Z" fill="url(#g)" ${st}/><path d="M8 54 Q20 57 32 54" stroke="${OL}" stroke-width="2.5" fill="none"/>`, GS);
  // Saia (120x64, pivô 60,4): curta (para "parte de baixo") e a do vestido (com babado)
  out('saia_curta', 120, 64, `<path d="M22 4 L98 4 L114 48 Q60 58 6 48Z" fill="url(#g)" ${st}/>
    <path d="M40 6 L32 50 M60 6 L60 54 M80 6 L88 50" stroke="${OL}" stroke-width="2.5" opacity=".6"/>`, G);
  out('saia_vestido', 120, 64, `<path d="M22 4 L98 4 L114 46 Q60 56 6 46Z" fill="url(#g)" ${st}/>
    <path d="M6 46 Q16 58 26 48 Q36 60 46 50 Q56 62 66 50 Q76 62 86 50 Q96 60 106 48 Q112 56 114 46" fill="url(#g)" ${st}/>`, G);
  // Calçados (40x80, pivô 20,6)
  out('shoe_tenis2', 40, 80, `<path d="M4 68 Q4 56 20 56 Q36 56 37 68 Q37 76 20 76 Q3 76 4 68Z" fill="url(#g)" ${st}/>`, G);
  out('shoe_tenis2_det', 40, 80, `<path d="M4 70 Q20 74 37 70 L37 72 Q37 78 20 78 Q3 78 4 72Z" fill="#fff" stroke="#9a9a9a" stroke-width="2"/><path d="M13 60 L27 60 M14 64 L26 64" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`);
  out('shoe_bota2', 40, 80, `<path d="M6 50 L34 50 L36 70 Q36 77 20 77 Q4 77 4 70Z" fill="url(#g)" ${st}/>`, G);
  out('shoe_bota2_det', 40, 80, `<rect x="4" y="71" width="32" height="6" rx="2" fill="#3e2512"/><path d="M8 54 H32" stroke="#fff" stroke-width="3" opacity=".6"/>`);
  out('shoe_sandalia', 40, 80, `<path d="M6 60 L34 60 L33 66 L7 66Z" fill="url(#g)" ${st}/><path d="M8 68 L34 68" stroke="${OL}" stroke-width="3"/>`, G);
  out('shoe_sandalia_det', 40, 80, `<rect x="4" y="72" width="33" height="5" rx="2.5" fill="#c49a6a" stroke="#7a5a3a" stroke-width="1.5"/>`);
  out('shoe_galocha', 40, 80, `<path d="M8 36 L32 36 L34 68 Q36 77 20 77 Q4 77 6 68Z" fill="url(#g)" ${st}/><path d="M8 40 H32" stroke="${OL}" stroke-width="3"/>`, G);
}
// Olhos e bocas novos (moldura da cabeça 160x170)
{
  const brows2 = '<path d="M51 77 Q61 71 71 76" stroke="#3b2b26" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".75"/><path d="M89 76 Q99 71 109 77" stroke="#3b2b26" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".75"/>';
  const big = (x) => `<ellipse cx="${x}" cy="96" rx="11" ry="14" fill="#2b2233"/><ellipse cx="${x}" cy="101" rx="8" ry="8" fill="#5a7ad6" opacity=".6"/>
    <circle cx="${x + 4}" cy="90" r="4.6" fill="#fff"/><circle cx="${x - 3.5}" cy="103" r="2.2" fill="#fff"/>
    <path d="M${x - 11} 86 l-6 -5 M${x - 6} 83 l-3 -6 M${x + 10} 86 l6 -5" stroke="#2b2233" stroke-width="2.6" stroke-linecap="round"/>`;
  out('face_eyes_grandes', 160, 170, brows2 + big(62) + big(98));
  out('face_eyes_feliz', 160, 170, brows2 + '<path d="M52 100 Q62 86 72 100" stroke="#2b2233" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M88 100 Q98 86 108 100" stroke="#2b2233" stroke-width="4.5" fill="none" stroke-linecap="round"/>');
  const star = (x) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 5 : 12; d += `${i ? 'L' : 'M'}${f(x + Math.cos(a) * rr)} ${f(97 + Math.sin(a) * rr)} `; } return `<ellipse cx="${x}" cy="96" rx="10" ry="12.5" fill="#2b2233"/><path d="${d}Z" fill="#ffd166"/><circle cx="${x + 4}" cy="90" r="2.2" fill="#fff"/>`; };
  out('face_eyes_estrela', 160, 170, brows2 + star(62) + star(98));
  const blush2 = '<ellipse cx="45" cy="113" rx="10" ry="6" fill="#ff6f80" opacity=".38"/><ellipse cx="115" cy="113" rx="10" ry="6" fill="#ff6f80" opacity=".38"/><path d="M76 106 Q80 110 84 106" stroke="#000" stroke-opacity=".22" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  out('face_mouth_dentes', 160, 170, blush2 + '<path d="M64 114 Q80 136 96 114Z" fill="#6e2a2a" stroke="#6e2a2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M66 115 H94 L92 120 H68Z" fill="#fff"/>');
  out('face_mouth_lingua', 160, 170, blush2 + '<path d="M68 117 Q80 127 92 117" stroke="#6e2a2a" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M76 121 Q76 133 82 132 Q88 131 86 121Z" fill="#ff7a90" stroke="#c0485c" stroke-width="2"/>');
  out('face_mouth_o', 160, 170, blush2 + '<ellipse cx="80" cy="121" rx="7" ry="8.5" fill="#6e2a2a"/><ellipse cx="80" cy="124" rx="4" ry="3.5" fill="#ff8a9a"/>');
  // Óculos
  const arms2 = '<path d="M46 94 L30 90 M114 94 L130 90" stroke="#2b2340" stroke-width="3.5" stroke-linecap="round"/>';
  out('acc_oculos_redondo', 160, 170, arms2 + '<circle cx="62" cy="97" r="16" fill="#bfe8ff" fill-opacity=".25" stroke="#2b2340" stroke-width="4"/><circle cx="98" cy="97" r="16" fill="#bfe8ff" fill-opacity=".25" stroke="#2b2340" stroke-width="4"/><path d="M78 95 Q80 91 82 95" stroke="#2b2340" stroke-width="4" fill="none"/>');
  out('acc_oculos_sol', 160, 170, arms2 + '<path d="M44 88 H78 L76 102 Q74 112 62 112 Q48 112 46 102Z M82 88 H116 L114 102 Q112 112 98 112 Q86 112 84 102Z" fill="#2b2340" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M78 92 H82" stroke="#111" stroke-width="4"/><path d="M52 93 L60 93 M90 93 L98 93" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>');
  const heart = (x) => `<path d="M${x} 110 C${x - 22} 96 ${x - 14} 80 ${x} 90 C${x + 14} 80 ${x + 22} 96 ${x} 110Z" fill="#ff4f8b" fill-opacity=".85" stroke="#a3214f" stroke-width="3"/>`;
  out('acc_oculos_coracao', 160, 170, arms2 + heart(62) + heart(98) + '<path d="M76 92 H84" stroke="#a3214f" stroke-width="4"/>');
  // Na cabeça: tiara e chapéu de palha
  out('acc_tiara', 160, 170, `<path d="M34 72 Q36 34 80 32 Q124 34 126 72" stroke="#ff4f8b" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${[[56, 40], [80, 33], [104, 40]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 1 ? 10 : 7}" fill="${['#ffd166', '#fff', '#8fd3ff'][i]}" stroke="#a3214f" stroke-width="2.5"/>`).join('')}`);
  out('acc_chapeu', 160, 170, `<ellipse cx="80" cy="58" rx="76" ry="16" fill="#f2d38a" stroke="#a8853a" stroke-width="3"/>
    <path d="M40 58 Q40 18 80 18 Q120 18 120 58Z" fill="#f4dc9a" stroke="#a8853a" stroke-width="3"/>
    <path d="M41 48 Q80 40 119 48 L120 56 Q80 48 40 56Z" fill="#e63946"/>
    ${[...Array(6)].map((_, i) => `<path d="M${50 + i * 12} 26 L${48 + i * 12} 46" stroke="#a8853a" stroke-width="1.5" opacity=".5"/>`).join('')}`);
  out('acc_coroa', 160, 170, `<path d="M44 52 L50 22 L64 40 L80 16 L96 40 L110 22 L116 52Z" fill="#ffd166" stroke="#a87a14" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="80" cy="40" r="5" fill="#e63946"/><circle cx="60" cy="46" r="3.5" fill="#2f8fd6"/><circle cx="100" cy="46" r="3.5" fill="#3fae6a"/>`);
}
// Bolsas (moldura do tronco 90x84, pivô 45,74) e mochila (110x92, pivô 55,80)
out('bag_pochete', 90, 84, `<path d="M4 54 Q45 62 86 54" stroke="#2b2340" stroke-width="4" fill="none"/>
  <rect x="26" y="50" width="40" height="22" rx="9" fill="#8888c2" stroke="#5e5a9e" stroke-width="3"/><path d="M30 58 H62" stroke="#fcbd1e" stroke-width="3"/><circle cx="60" cy="58" r="2.5" fill="#fcbd1e"/>`);
out('bag_bolsa', 90, 84, `<path d="M14 6 L76 62" stroke="#a3214f" stroke-width="4"/>
  <path d="M62 56 L88 56 L88 80 Q75 84 62 80Z" fill="#ff4f8b" stroke="#a3214f" stroke-width="3" stroke-linejoin="round"/><path d="M62 62 Q75 68 88 62" stroke="#a3214f" stroke-width="2.5" fill="none"/><circle cx="75" cy="66" r="3" fill="#ffd166"/>`);
out('bag_mochila', 110, 92, `<rect x="6" y="8" width="98" height="74" rx="22" fill="#2f8fd6" stroke="#1a5e99" stroke-width="4"/><rect x="18" y="48" width="74" height="26" rx="10" fill="#1a5e99" opacity=".5"/>`);
out('bag_mochila_alca', 90, 84, `<path d="M22 8 L20 50 M68 8 L70 50" stroke="#1a5e99" stroke-width="7" stroke-linecap="round"/>`);

// ===================================================================== PROFISSÕES
// Detalhes dos uniformes (por cima da camiseta tingida, moldura 90x84, pivô 45,74)
// e os chapéus de cada profissão (moldura da cabeça 160x170).
{
  // Professora: crachá da escola e caneta no bolso
  out('top_prof_det', 90, 84, `<path d="M32 6 Q45 16 58 6" stroke="#5e5a9e" stroke-width="3" fill="none"/>
    <path d="M36 12 L42 34 M54 12 L48 34" stroke="#fcbd1e" stroke-width="2.5"/>
    <rect x="36" y="32" width="18" height="22" rx="3" fill="#fff" stroke="#5e5a9e" stroke-width="2"/><circle cx="45" cy="40" r="4" fill="#fcbd1e"/><path d="M40 48 H50" stroke="#5e5a9e" stroke-width="2"/>
    <rect x="62" y="24" width="14" height="14" rx="2" fill="none" stroke="#5e5a9e" stroke-width="2"/><path d="M66 16 V30" stroke="#e63946" stroke-width="3" stroke-linecap="round"/>`);
  // Piloto: gravata, asinhas douradas e botões
  out('top_piloto_det', 90, 84, `<path d="M32 6 L45 14 L58 6" stroke="#9aa6b2" stroke-width="2.5" fill="none"/>
    <path d="M41 12 L49 12 L47 18 L52 50 L45 58 L38 50 L43 18Z" fill="#1b2236" stroke="#0d1220" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M56 28 Q62 24 66 28 Q70 24 76 28 Q70 32 66 30 Q62 32 56 28Z" fill="#ffd166" stroke="#a87a14" stroke-width="1.5"/>
    <path d="M10 14 L24 10 M66 10 L80 14" stroke="#1b2236" stroke-width="6" stroke-linecap="round"/><path d="M12 14 L22 11 M68 11 L78 14" stroke="#ffd166" stroke-width="2"/>`);
  // Pasteleiro: dólmã com duas fileiras de botões e avental
  out('top_dolma_det', 90, 84, `<path d="M28 6 Q45 18 62 6" stroke="#9a9a9a" stroke-width="3" fill="none"/>
    ${[22, 36, 50].map((y) => `<circle cx="34" cy="${y}" r="3" fill="#c9694a"/><circle cx="56" cy="${y}" r="3" fill="#c9694a"/>`).join('')}
    <path d="M14 56 Q45 62 76 56 L78 74 Q45 80 12 74Z" fill="#e63946" stroke="#9a1f2a" stroke-width="2.5"/>
    <path d="M14 56 Q30 52 30 46 M76 56 Q60 52 60 46" stroke="#e63946" stroke-width="3" fill="none"/>
    <path d="M16 64 Q45 70 74 64" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" fill="none"/>`);
  // Guarda: colete amarelo com faixas refletivas, distintivo e apito
  out('top_guarda_det', 90, 84, `<path d="M14 10 L34 6 L40 40 L36 74 Q22 74 8 70 L8 30 Q8 16 14 10Z" fill="#d8f03c" stroke="#8a9a12" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M76 10 L56 6 L50 40 L54 74 Q68 74 82 70 L82 30 Q82 16 76 10Z" fill="#d8f03c" stroke="#8a9a12" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M8 48 L38 50 M52 50 L82 48 M8 60 L37 62 M53 62 L82 60" stroke="#e8e8e8" stroke-width="5"/>
    <path d="M64 22 L70 18 L76 22 L76 30 Q70 35 64 30Z" fill="#ffd166" stroke="#a87a14" stroke-width="1.5"/>
    <path d="M40 10 Q38 24 30 30" stroke="#e63946" stroke-width="2" fill="none"/><rect x="22" y="28" width="12" height="7" rx="3.5" fill="#c0c6cc" stroke="#5b6b7a" stroke-width="1.5"/>`);
  // Chapéus
  out('acc_quepe_piloto', 160, 170, `<path d="M30 62 Q30 26 80 24 Q130 26 130 62Z" fill="#1b2236" stroke="#0d1220" stroke-width="3"/>
    <path d="M22 50 Q80 30 138 50 L134 62 Q80 48 26 62Z" fill="#26304a" stroke="#0d1220" stroke-width="3" stroke-linejoin="round"/>
    <path d="M28 64 Q80 56 132 64 L140 76 Q80 64 20 76Z" fill="#0d1220"/>
    <path d="M40 60 Q80 52 120 60" stroke="#ffd166" stroke-width="3" fill="none"/>
    <path d="M66 42 Q73 36 80 42 Q87 36 94 42 Q87 48 80 46 Q73 48 66 42Z" fill="#ffd166" stroke="#a87a14" stroke-width="1.5"/>`);
  out('acc_touca_chef', 160, 170, `<path d="M40 64 L36 28 Q30 4 54 8 Q62 -6 80 2 Q98 -6 106 8 Q130 4 124 28 L120 64Z" fill="#ffffff" stroke="#9a9a9a" stroke-width="3" stroke-linejoin="round"/>
    <path d="M60 12 Q62 30 58 50 M80 6 V52 M100 12 Q98 30 102 50" stroke="#d4d4d4" stroke-width="2.5" fill="none"/>
    <rect x="36" y="52" width="88" height="20" rx="6" fill="#fff" stroke="#9a9a9a" stroke-width="3"/>`);
  out('acc_quepe_guarda', 160, 170, `<path d="M30 62 Q30 30 80 28 Q130 30 130 62Z" fill="#ffffff" stroke="#707070" stroke-width="3"/>
    <rect x="28" y="54" width="104" height="12" rx="4" fill="#1f3a8a"/>
    <path d="M28 66 Q80 58 132 66 L140 78 Q80 66 20 78Z" fill="#111" stroke="#000" stroke-width="2"/>
    <path d="M72 34 L80 30 L88 34 L88 46 Q80 52 72 46Z" fill="#ffd166" stroke="#a87a14" stroke-width="2"/>`);
}

// ===================================================================== APARTAMENTO
// Parede e piso em tons de cinza (o jogo pinta com a cor escolhida); móveis com cor própria.
{
  const O = 'stroke="#4a3a30" stroke-width="3" stroke-linejoin="round"';
  out('ap_parede', 2200, 790, `<rect width="2200" height="790" fill="#f4f4f4"/>
    ${[...Array(23)].map((_, i) => `<rect x="${i * 100 + 46}" y="0" width="8" height="760" fill="#000" opacity=".025"/>`).join('')}
    <rect x="0" y="750" width="2200" height="40" fill="#ffffff"/><rect x="0" y="748" width="2200" height="5" fill="#000" opacity=".12"/>`, '', 1);
  out('ap_piso', 2200, 230, `<rect width="2200" height="230" fill="#e2e2e2"/>
    ${[...Array(6)].map((_, r) => `<rect x="0" y="${r * 40}" width="2200" height="2" fill="#000" opacity=".12"/>` + [...Array(12)].map((_, i) => `<rect x="${i * 200 + (r % 2) * 100}" y="${r * 40}" width="2" height="40" fill="#000" opacity=".1"/>`).join('')).join('')}
    <rect width="2200" height="16" fill="#000" opacity=".1"/>`, '', 1);
  // Janela com a vista da superquadra (pilotis, ipê e céu)
  out('ap_janela', 420, 330, `<rect x="6" y="6" width="408" height="300" rx="8" fill="url(#ceu)"/>
    <rect x="30" y="150" width="210" height="120" fill="#f3ead6" stroke="#cfc4ad" stroke-width="3"/>
    ${[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${40 + c * 40}" y="${160 + r * 32}" width="30" height="20" fill="#8fc7e6"/>`).join('')).join('')}
    <rect x="0" y="262" width="420" height="44" fill="#7cc36a"/>
    <path d="M320 262 Q318 220 330 190" stroke="#6b4a2e" stroke-width="10" fill="none"/>
    <circle cx="330" cy="170" r="48" fill="#f7c815"/><circle cx="300" cy="190" r="30" fill="#f7c815"/><circle cx="362" cy="190" r="30" fill="#f5b800"/>
    <circle cx="360" cy="60" r="26" fill="#ffe066"/>
    <rect x="6" y="6" width="408" height="300" rx="8" fill="none" stroke="#ffffff" stroke-width="16"/>
    <path d="M210 6 V306 M6 150 H414" stroke="#ffffff" stroke-width="10"/>
    <rect x="-4" y="300" width="428" height="26" rx="6" fill="#ffffff" stroke="#c9c9c9" stroke-width="3"/>`,
    lin('ceu', [[0, '#8fd3ff'], [1, '#d8f1ff']]), 2);
  out('ap_porta', 200, 330, `<rect x="4" y="4" width="192" height="326" rx="6" fill="#ffffff" stroke="#c9c9c9" stroke-width="4"/>
    <rect x="22" y="22" width="156" height="308" rx="4" fill="#b07a4a" ${O}/>
    <rect x="40" y="44" width="120" height="110" rx="6" fill="none" stroke="#8a5a32" stroke-width="4"/>
    <rect x="40" y="180" width="120" height="120" rx="6" fill="none" stroke="#8a5a32" stroke-width="4"/>
    <circle cx="150" cy="178" r="9" fill="#ffd166" stroke="#a87a14" stroke-width="3"/>
    <text x="100" y="110" font-size="34" font-weight="900" text-anchor="middle" fill="#ffe8c2" font-family="Arial, sans-serif">302</text>`, '', 2);
  // ---- móveis (âncora: base, no meio)
  out('ap_sofa', 360, 180, `<rect x="20" y="20" width="320" height="100" rx="34" fill="#e8746a" ${O}/>
    <rect x="6" y="80" width="348" height="74" rx="26" fill="#d65a50" ${O}/>
    <rect x="34" y="70" width="140" height="44" rx="18" fill="#f08a80" ${O}/><rect x="186" y="70" width="140" height="44" rx="18" fill="#f08a80" ${O}/>
    <rect x="0" y="60" width="44" height="96" rx="20" fill="#e8746a" ${O}/><rect x="316" y="60" width="44" height="96" rx="20" fill="#e8746a" ${O}/>
    <rect x="30" y="154" width="14" height="24" rx="4" fill="#6b4a2e"/><rect x="316" y="154" width="14" height="24" rx="4" fill="#6b4a2e"/>
    <rect x="60" y="34" width="56" height="44" rx="14" fill="#ffd166" ${O} transform="rotate(-10 88 56)"/>`, '', 2);
  out('ap_poltrona', 190, 190, `<rect x="24" y="10" width="142" height="120" rx="40" fill="#3fae6a" ${O}/>
    <rect x="16" y="96" width="158" height="62" rx="22" fill="#2f9157" ${O}/>
    <rect x="2" y="70" width="38" height="92" rx="18" fill="#3fae6a" ${O}/><rect x="150" y="70" width="38" height="92" rx="18" fill="#3fae6a" ${O}/>
    <rect x="30" y="160" width="12" height="28" rx="4" fill="#6b4a2e"/><rect x="148" y="160" width="12" height="28" rx="4" fill="#6b4a2e"/>`, '', 2);
  out('ap_cama', 400, 220, `<rect x="4" y="10" width="60" height="200" rx="14" fill="#b07a4a" ${O}/>
    <rect x="336" y="80" width="54" height="130" rx="12" fill="#b07a4a" ${O}/>
    <rect x="40" y="96" width="320" height="70" rx="14" fill="#ffffff" ${O}/>
    <rect x="56" y="70" width="96" height="40" rx="18" fill="#fff6d8" ${O}/>
    <path d="M140 92 Q250 80 362 96 L362 160 Q250 172 140 160Z" fill="#8888c2" ${O}/>
    ${[170, 220, 270, 320].map((x) => `<circle cx="${x}" cy="125" r="7" fill="#fcbd1e"/>`).join('')}
    <rect x="40" y="166" width="320" height="22" fill="#8a5a32" ${O}/>
    <rect x="52" y="188" width="14" height="26" fill="#6b4a2e"/><rect x="340" y="188" width="14" height="26" fill="#6b4a2e"/>`, '', 2);
  out('ap_mesa', 280, 160, `<rect x="4" y="20" width="272" height="22" rx="8" fill="#c98a52" ${O}/>
    <rect x="24" y="42" width="16" height="116" fill="#a36a3d" ${O}/><rect x="240" y="42" width="16" height="116" fill="#a36a3d" ${O}/>`, '', 2);
  out('ap_cadeira', 120, 200, `<rect x="16" y="4" width="18" height="190" rx="5" fill="#a36a3d" ${O}/>
    <rect x="16" y="10" width="70" height="60" rx="12" fill="#c98a52" ${O}/>
    <rect x="10" y="104" width="100" height="18" rx="6" fill="#c98a52" ${O}/>
    <rect x="92" y="120" width="14" height="74" rx="4" fill="#a36a3d" ${O}/>`, '', 2);
  out('ap_estante', 220, 340, `<rect x="6" y="6" width="208" height="330" rx="8" fill="#c98a52" ${O}/>
    ${[90, 170, 250].map((y) => `<rect x="18" y="${y}" width="184" height="10" fill="#8a5a32"/>`).join('')}
    ${[[24, 30, '#e63946'], [44, 40, '#2f8fd6'], [64, 24, '#3fae6a'], [84, 34, '#ffd166'], [104, 40, '#8888c2']].map(([x, h, c]) => `<rect x="${x}" y="${90 - h - 30}" width="18" height="${h + 30}" fill="${c}" stroke="#4a3a30" stroke-width="2"/>`).join('')}
    <circle cx="170" cy="70" r="18" fill="#ff8fb1" ${O}/>
    ${[[30, '#f28c28'], [52, '#1f3a8a'], [74, '#e63946']].map(([x, c]) => `<rect x="${x}" y="120" width="20" height="50" fill="${c}" stroke="#4a3a30" stroke-width="2"/>`).join('')}
    <rect x="120" y="134" width="60" height="36" rx="6" fill="#fff" ${O}/><path d="M128 160 L142 144 L152 156 L162 146 L174 160" stroke="#3fae6a" stroke-width="3" fill="none"/>
    <path d="M40 250 Q60 210 80 250Z" fill="#3fae6a" ${O}/><rect x="110" y="214" width="76" height="36" rx="10" fill="#2f8fd6" ${O}/>
    <rect x="24" y="270" width="172" height="54" rx="6" fill="#a36a3d" ${O}/><circle cx="110" cy="297" r="6" fill="#ffd166"/>`, '', 2);
  out('ap_tv', 280, 260, `<rect x="10" y="170" width="260" height="80" rx="10" fill="#8a5a32" ${O}/>
    <rect x="24" y="184" width="110" height="52" rx="6" fill="#a36a3d" ${O}/><rect x="146" y="184" width="110" height="52" rx="6" fill="#a36a3d" ${O}/>
    <rect x="130" y="150" width="20" height="22" fill="#2b2340"/><rect x="100" y="164" width="80" height="10" rx="4" fill="#2b2340"/>
    <rect x="20" y="10" width="240" height="144" rx="12" fill="#2b2340"/><rect x="32" y="22" width="216" height="120" rx="6" fill="#3b4a66"/>
    <path d="M40 30 L90 30" stroke="#fff" stroke-width="5" opacity=".25" stroke-linecap="round"/>`, '', 2);
  out('ap_tv_tela', 216, 120, `<rect width="216" height="120" rx="6" fill="#8fd3ff"/>
    <rect y="80" width="216" height="40" fill="#7cc36a"/><circle cx="170" cy="30" r="16" fill="#ffe066"/>
    <path d="M40 80 L70 40 L100 80Z" fill="#fff" stroke="#e63946" stroke-width="4"/>
    <circle cx="130" cy="74" r="12" fill="#ffffff" stroke="#2b2340" stroke-width="3"/><path d="M130 62 L130 86 M118 74 H142" stroke="#2b2340" stroke-width="2"/>`, '', 2);
  out('ap_geladeira', 160, 340, `<rect x="6" y="6" width="148" height="330" rx="18" fill="#f2f6fa" ${O}/>
    <path d="M6 120 H154" stroke="#4a3a30" stroke-width="3"/>
    <rect x="128" y="40" width="10" height="50" rx="5" fill="#b8c4d0"/><rect x="128" y="140" width="10" height="80" rx="5" fill="#b8c4d0"/>
    <circle cx="44" cy="170" r="12" fill="#e63946"/><rect x="66" y="196" width="30" height="22" rx="3" fill="#ffd166" transform="rotate(8 81 207)"/><circle cx="50" cy="240" r="10" fill="#3fae6a"/>`, '', 2);
  out('ap_geladeira_aberta', 160, 340, `<rect x="6" y="6" width="148" height="330" rx="18" fill="#f2f6fa" ${O}/>
    <rect x="16" y="130" width="128" height="196" rx="10" fill="#dff1ff" ${O}/>
    ${[190, 250].map((y) => `<rect x="20" y="${y}" width="120" height="6" fill="#b8c4d0"/>`).join('')}
    <rect x="30" y="150" width="26" height="40" rx="6" fill="#f28c28"/><rect x="66" y="160" width="40" height="30" rx="8" fill="#fff" stroke="#bbb" stroke-width="2"/><circle cx="122" cy="176" r="12" fill="#e63946"/>
    <rect x="30" y="214" width="34" height="36" rx="6" fill="#3fae6a"/><circle cx="96" cy="232" r="14" fill="#ffd166"/>
    <path d="M6 120 H154" stroke="#4a3a30" stroke-width="3"/><rect x="128" y="40" width="10" height="50" rx="5" fill="#b8c4d0"/>`, '', 2);
  out('ap_fogao', 160, 180, `<rect x="6" y="20" width="148" height="156" rx="10" fill="#f2f6fa" ${O}/>
    <rect x="6" y="14" width="148" height="18" rx="6" fill="#9aa6b2" ${O}/>
    <rect x="22" y="64" width="116" height="80" rx="8" fill="#2b2340"/><rect x="34" y="74" width="92" height="40" rx="6" fill="#ff8a3d" opacity=".35"/>
    ${[36, 66, 96, 126].map((x) => `<circle cx="${x}" cy="46" r="7" fill="#4a3a30"/>`).join('')}`, '', 2);
  out('ap_planta', 130, 240, `<path d="M65 150 Q30 110 20 60 M65 150 Q60 80 70 20 M65 150 Q100 100 116 50 M65 150 Q40 120 6 110 M65 150 Q96 130 124 120" stroke="#2f9157" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${[[20, 60], [70, 20], [116, 50], [6, 110], [124, 120], [44, 96], [92, 86]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="20" ry="11" fill="#3fae6a" stroke="#1f6e3e" stroke-width="2" transform="rotate(-35 ${x} ${y})"/>`).join('')}
    <path d="M30 150 L100 150 L90 236 L40 236Z" fill="#c9694a" ${O}/><rect x="24" y="144" width="82" height="16" rx="6" fill="#d97a5a" ${O}/>`, '', 2);
  out('ap_abajur', 100, 250, `<path d="M20 70 L80 70 L66 6 L34 6Z" fill="#ffd166" ${O}/>
    <rect x="46" y="70" width="8" height="150" fill="#8a5a32"/><ellipse cx="50" cy="232" rx="40" ry="14" fill="#a36a3d" ${O}/>`, '', 2);
  out('ap_tapete', 400, 80, `<ellipse cx="200" cy="40" rx="196" ry="36" fill="#8888c2" ${O}/>
    <ellipse cx="200" cy="40" rx="150" ry="26" fill="none" stroke="#fcbd1e" stroke-width="6"/><ellipse cx="200" cy="40" rx="90" ry="15" fill="#ff8fb1"/>`, '', 2);
  out('ap_quadro', 170, 130, `<rect x="4" y="4" width="162" height="122" rx="6" fill="#fcbd1e" ${O}/>
    <rect x="18" y="18" width="134" height="94" fill="#8fd3ff"/>
    <path d="M18 112 L60 60 L90 92 L110 72 L152 112Z" fill="#3fae6a"/><circle cx="124" cy="40" r="12" fill="#fff6a0"/>
    <path d="M50 40 Q70 20 90 40 Q110 20 130 40" stroke="#fff" stroke-width="0"/>`, '', 2);
  out('ap_relogio', 110, 110, `<circle cx="55" cy="55" r="50" fill="#fff" stroke="#e63946" stroke-width="8"/>
    ${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `<circle cx="${f(55 + Math.cos(a) * 38)}" cy="${f(55 + Math.sin(a) * 38)}" r="3" fill="#4a3a30"/>`; }).join('')}
    <circle cx="55" cy="55" r="5" fill="#4a3a30"/>`, '', 2);
  out('ap_ponteiro', 10, 40, `<rect x="2" y="0" width="6" height="40" rx="3" fill="#4a3a30"/>`, '', 2);
  out('ap_aquario', 220, 250, `<rect x="20" y="150" width="180" height="96" rx="6" fill="#8a5a32" ${O}/>
    <rect x="6" y="10" width="208" height="140" rx="12" fill="#8fd3ff" fill-opacity=".7" ${O}/>
    <rect x="10" y="118" width="200" height="28" fill="#f2d38a"/>
    <path d="M40 118 Q34 80 46 50 M56 118 Q64 90 54 64" stroke="#2f9157" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M170 118 Q176 90 166 70" stroke="#2f9157" stroke-width="7" fill="none" stroke-linecap="round"/>
    <rect x="2" y="4" width="216" height="14" rx="6" fill="#2b2340"/>`, '', 2);
  out('ap_peixe', 50, 30, `<path d="M8 15 Q20 0 34 15 Q20 30 8 15Z" fill="#f28c28" stroke="#a8531a" stroke-width="2"/><path d="M34 15 L48 5 L46 25Z" fill="#f28c28" stroke="#a8531a" stroke-width="2"/><circle cx="16" cy="13" r="2.5" fill="#2b2340"/>`, '', 3);
  out('ap_bau', 190, 140, `<rect x="6" y="40" width="178" height="96" rx="12" fill="#2f8fd6" ${O}/>
    <path d="M6 54 Q95 0 184 54 L184 60 L6 60Z" fill="#4fa6e6" ${O}/>
    ${[['#ffd166', 46], ['#e63946', 95], ['#3fae6a', 144]].map(([c, x]) => `<circle cx="${x}" cy="94" r="16" fill="${c}" stroke="#4a3a30" stroke-width="2.5"/>`).join('')}
    <text x="95" y="128" font-size="18" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial, sans-serif">BRINQUEDOS</text>`, '', 2);
  out('ap_beliche', 300, 360, `<rect x="6" y="4" width="22" height="352" rx="6" fill="#b07a4a" ${O}/><rect x="272" y="4" width="22" height="352" rx="6" fill="#b07a4a" ${O}/>
    <rect x="22" y="110" width="256" height="36" rx="8" fill="#ff8fb1" ${O}/><rect x="30" y="94" width="70" height="26" rx="12" fill="#fff" ${O}/>
    <rect x="18" y="146" width="264" height="16" fill="#8a5a32" ${O}/>
    <rect x="22" y="282" width="256" height="36" rx="8" fill="#8fd3ff" ${O}/><rect x="30" y="266" width="70" height="26" rx="12" fill="#fff" ${O}/>
    <rect x="18" y="318" width="264" height="16" fill="#8a5a32" ${O}/>
    <path d="M230 150 V280 M262 150 V280 M230 180 H262 M230 215 H262 M230 250 H262" stroke="#8a5a32" stroke-width="6"/>`, '', 2);
}

// ================================================================== TORRE DIGITAL
// Torre de TV Digital (a "Flor do Cerrado"), no alto do Colorado, ao norte do Lago Norte.
// Fuste branco de concreto, dois braços com as cúpulas de vidro e a antena. Do lado,
// a rampa de asa-delta (de onde sai o minijogo de voar até a Esplanada).
{
  const r = rng(211);
  // Fundo: chapada, o Lago Paranoá lá embaixo e o Plano Piloto bem longe à direita
  let trees = '';
  for (let i = 0; i < 60; i++) {
    const x = f(r() * 3000), y = f(300 + r() * 26), rr = f(16 + r() * 22);
    trees += `<circle cx="${x}" cy="${y}" r="${rr}" fill="${['#6f9f45', '#5f9440', '#7fae52'][i % 3]}"/>`;
  }
  let casas = '';
  for (let i = 0; i < 40; i++) { const x = f(300 + r() * 1500), y = f(268 + r() * 20); casas += `<rect x="${x}" y="${y}" width="14" height="9" fill="#f4efe2"/><path d="M${x - 2} ${y} l9 -6 9 6Z" fill="#d0664a"/>`; }
  let plano = '';
  for (let i = 0; i < 22; i++) { const x = f(2000 + r() * 900), h = f(10 + r() * 20); plano += `<rect x="${x}" y="${f(238 - h)}" width="${f(16 + r() * 18)}" height="${h}" fill="#d7dfe6"/>`; }
  const cong = `<g opacity=".8"><rect x="2690" y="188" width="9" height="50" fill="#d0d9e0"/><rect x="2702" y="188" width="9" height="50" fill="#d0d9e0"/><rect x="2660" y="232" width="80" height="7" fill="#d6dee4"/></g>`;
  out('td_far', 3000, 420, `<path d="M0 200 Q500 150 1100 190 T2200 175 T3000 190 L3000 420 L0 420Z" fill="#b5c9d6" opacity=".7"/>
    <path d="M1500 240 Q2000 226 2400 236 Q2800 246 3000 238 L3000 270 L1500 270Z" fill="#7cc3e6"/>
    <path d="M1600 252 Q1700 248 1800 252 M2200 246 Q2300 242 2400 246" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>
    ${plano}${cong}
    <path d="M0 250 Q400 230 900 252 Q1300 268 1600 262 L1600 420 L0 420Z" fill="#a4c27a"/>
    ${casas}
    <path d="M0 300 Q700 282 1500 300 T3000 296 L3000 420 L0 420Z" fill="#8db860"/>
    ${trees}<rect y="318" width="3000" height="102" fill="url(#g)"/>`,
    lin('g', [[0, '#93be62'], [1, '#86b456']]), 1.5);
  // Chão: capim do cerrado e terra vermelha, com o caminho de pedrinhas
  let tufts = '';
  for (let i = 0; i < 200; i++) {
    const x = f(r() * 3000), y = f(16 + r() * 300);
    if (y > 120 && y < 220) continue;
    tufts += `<path d="M${x} ${y} l-6 -14 M${x} ${y} l1 -17 M${x} ${y} l7 -13" stroke="${i % 3 ? '#6f9a3a' : '#c9b15a'}" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`;
  }
  let pedras = '';
  for (let i = 0; i < 120; i++) pedras += `<ellipse cx="${f(r() * 3000)}" cy="${f(130 + r() * 84)}" rx="${f(4 + r() * 6)}" ry="${f(2 + r() * 3)}" fill="#e7d3b4" opacity=".8"/>`;
  out('td_ground', 3000, 330, `<rect width="3000" height="330" fill="url(#g)"/>
    <rect y="0" width="3000" height="12" fill="#b6d679" opacity=".7"/>${tufts}
    <rect y="120" width="3000" height="100" fill="#c9774a"/><rect y="120" width="3000" height="8" fill="#b0623a"/><rect y="214" width="3000" height="6" fill="#a8582f" opacity=".7"/>
    ${pedras}`,
    lin('g', [[0, '#a5cf6a'], [1, '#7fb04f']]), 1.5);

  // A torre: 760x900, pé no chão em (380,900). Cúpula grande à esquerda (centro 170,360)
  // e cúpula menor à direita, mais alta (centro 600,250). Antena até y=0.
  const W = 760, H = 900;
  const cup = (cx, cy, s) => `<g transform="translate(${cx} ${cy}) scale(${s})">
      <path d="M-120 10 Q-120 70 0 78 Q120 70 120 10Z" fill="#f6f4ee" stroke="#9aa3ad" stroke-width="4"/>
      <path d="M-112 10 Q-104 -78 0 -84 Q104 -78 112 10Z" fill="url(#vid)" stroke="#6e8fb0" stroke-width="4"/>
      ${[-70, -30, 10, 50, 90].map((x) => `<path d="M${x - 10} 10 Q${x * 0.7} -50 ${x * 0.15} -82" stroke="#cfe6f6" stroke-width="3" fill="none" opacity=".8"/>`).join('')}
      <path d="M-104 -16 Q0 -30 104 -16" stroke="#cfe6f6" stroke-width="3" fill="none"/>
      <path d="M-80 -50 Q-60 -66 -36 -72" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>
      <rect x="-124" y="6" width="248" height="10" rx="5" fill="#e2ded4" stroke="#9aa3ad" stroke-width="3"/>
    </g>`;
  out('td_torre', W, H, `
    <path d="M300 900 L322 640 Q260 560 170 432 L190 418 Q290 536 336 580 L350 210 Q460 300 560 312 L568 296 Q470 270 356 150 L362 60 L398 60 L404 150 Q420 300 420 420 L438 900Z" fill="#f6f4ee" stroke="#9aa3ad" stroke-width="5" stroke-linejoin="round"/>
    <path d="M372 880 L380 170" stroke="#e4e0d6" stroke-width="5" fill="none"/>
    ${cup(170, 360, 1)}${cup(600, 250, 0.78)}
    <rect x="364" y="40" width="32" height="24" rx="4" fill="#e2ded4" stroke="#9aa3ad" stroke-width="3"/>
    <path d="M380 40 V4" stroke="#9aa3ad" stroke-width="8"/><path d="M380 30 H392 M380 18 H390" stroke="#9aa3ad" stroke-width="3"/>
    <circle cx="380" cy="6" r="7" fill="#ff4d4d"/>
    <path d="M220 900 Q380 860 540 900Z" fill="#d9d4c8" stroke="#a9a294" stroke-width="4"/>`,
    lin('vid', [[0, '#d7f0ff'], [0.6, '#8fcdf2'], [1, '#5ea8d8']]), 1.5);
  out('td_torre_luz', W, H, `<circle cx="170" cy="320" r="190" fill="url(#l)"/><circle cx="600" cy="220" r="150" fill="url(#l)"/><circle cx="380" cy="6" r="40" fill="url(#r)"/>`,
    rad('l', [[0, '#fff2a8', 0.75], [1, '#ffd166', 0]]) + rad('r', [[0, '#ff4d4d', 1], [1, '#ff4d4d', 0]]), 1);

  // Placa
  out('td_placa', 300, 210, `<rect x="40" y="110" width="14" height="100" fill="#8a5a32"/><rect x="246" y="110" width="14" height="100" fill="#8a5a32"/>
    <rect x="6" y="6" width="288" height="118" rx="16" fill="#2f7d5a" stroke="#1d5a3e" stroke-width="6"/>
    <text x="150" y="58" font-size="34" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial, sans-serif">TORRE DIGITAL</text>
    <text x="150" y="96" font-size="22" font-weight="700" text-anchor="middle" fill="#ffe28a" font-family="Arial, sans-serif">Flor do Cerrado</text>`, '', 2);

  // Rampa de asa-delta: 760x320, chão em y=320; plataforma de madeira que desce para a direita.
  // O topo da rampa (onde fica a asa) começa em (120, 120).
  let ripas = '';
  for (let x = 110; x < 720; x += 34) { const y = 120 + (x - 100) * 0.16; ripas += `<path d="M${x} ${f(y)} l-6 ${18}" stroke="#7a4f2a" stroke-width="3"/>`; }
  out('td_rampa', 760, 320, `
    ${[150, 330, 520, 690].map((x) => { const y = 132 + (x - 100) * 0.16; return `<rect x="${x - 9}" y="${f(y)}" width="18" height="${f(320 - y)}" fill="#8a5a32" stroke="#5a3a1e" stroke-width="3"/>`; }).join('')}
    <path d="M150 300 L330 170 M330 300 L520 200 M520 300 L690 230" stroke="#7a4f2a" stroke-width="8"/>
    <path d="M90 116 L740 220 L740 244 L90 140Z" fill="#c8955a" stroke="#5a3a1e" stroke-width="5" stroke-linejoin="round"/>${ripas}
    <path d="M100 60 V118 M100 64 L300 96" stroke="#5a3a1e" stroke-width="6" stroke-linecap="round"/>
    <path d="M60 20 V120" stroke="#9aa3ad" stroke-width="5"/><path d="M60 22 L22 34 L60 48Z" fill="#ff8a2a" stroke="#c05a10" stroke-width="2"/>`, '', 1.5);

  // Asa-delta vista de lado (bem estilizada): 520x240. Ponto onde a criança se pendura:
  // (260, 96). Barra de controle de (196,236) a (316,236).
  const stripes = ['#e63946', '#ffd166', '#2f8fd6', '#3fae6a', '#ff7a59'];
  out('td_asa', 520, 240, `
    <path d="M260 100 L196 236 M260 100 L316 236" stroke="#5a6070" stroke-width="7" stroke-linecap="round"/>
    <path d="M190 236 H322" stroke="#3a3f4c" stroke-width="9" stroke-linecap="round"/>
    <path d="M8 78 Q260 -10 512 64 L500 80 Q260 26 20 96Z" fill="#000" opacity=".12"/>
    <clipPath id="wing"><path d="M6 70 Q250 -40 514 56 Q470 70 420 66 Q260 30 60 92 Q30 92 6 70Z"/></clipPath>
    <g clip-path="url(#wing)">${stripes.map((c, i) => `<rect x="${i * 104}" y="-40" width="104" height="160" fill="${c}"/>`).join('')}
      <path d="M0 70 Q250 -30 520 56" stroke="#fff" stroke-width="10" fill="none" opacity=".35"/></g>
    <path d="M6 70 Q250 -40 514 56 Q470 70 420 66 Q260 30 60 92 Q30 92 6 70Z" fill="none" stroke="#3a3350" stroke-width="5" stroke-linejoin="round"/>
    <path d="M40 80 Q260 20 500 60" stroke="#3a3350" stroke-width="4" fill="none" opacity=".6"/>
    <circle cx="260" cy="98" r="7" fill="#3a3f4c"/>`, '', 2);

  // ---- minijogo da asa-delta (obstáculos e o ar quente) ----
  // Coluna de ar quente (esticada no jogo): laranja transparente que some nas bordas
  out('td_termica', 120, 400, `<rect width="120" height="400" fill="url(#t)"/><rect width="120" height="400" fill="url(#v)"/>`,
    lin('t', [[0, '#ffa62b', 0], [0.3, '#ffb84d', 0.45], [0.5, '#ffd27a', 0.6], [0.7, '#ffb84d', 0.45], [1, '#ffa62b', 0]], 1, 0) + lin('v', [[0, '#ffffff', 0.25], [1, '#ffffff', 0]]), 1);
  // Urubu voando (2 quadros: asa em cima e embaixo). 200x220, virado para a esquerda,
  // corpo em volta de (100, 130). Cada pena é desenhada uma a uma (haste + barbas).
  // Pena que sai de (x,y) na direção `ang` (graus), com comprimento `l` e largura `w`
  const pena = (x, y, ang, l, w, fill, haste = '#8d8ba3') => {
    let barbas = '';
    for (let i = 1; i <= 5; i++) { const t = l * (0.3 + i * 0.11); barbas += `M${t.toFixed(1)} 0 l${(-w * 0.35).toFixed(1)} ${(-w * 0.34).toFixed(1)} M${t.toFixed(1)} 0 l${(-w * 0.35).toFixed(1)} ${(w * 0.34).toFixed(1)} `; }
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"><path d="M0 ${-w * 0.3} Q${l * 0.6} ${-w * 0.72} ${l} 0 Q${l * 0.6} ${w * 0.72} 0 ${w * 0.3}Z" fill="${fill}" stroke="#14131b" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="${barbas}" stroke="${haste}" stroke-width=".7" opacity=".5" fill="none"/><path d="M2 0 H${(l * 0.9).toFixed(1)}" stroke="${haste}" stroke-width="1" opacity=".85"/></g>`;
  };
  // Asa de pé (ombro em 0,0, ponta para cima); as penas saem para trás (direita)
  const asaUrubu = (longe) => {
    const c = longe ? ['#24232d', '#2b2a36', '#33323f'] : ['url(#p)', '#3d3b4c', '#4d4b60'];
    const osso = (t) => t < 0.55 ? [-10 * t / 0.55, -40 * t / 0.55] : [-10 + 14 * (t - 0.55) / 0.45, -40 - 24 * (t - 0.55) / 0.45];
    const fila = (n, t0, t1, a0, a1, l0, l1, w, f) => Array.from({ length: n }, (_, i) => {
      const k = i / (n - 1), [x, y] = osso(t0 + (t1 - t0) * k);
      return pena(x, y, a0 + (a1 - a0) * k, l0 + (l1 - l0) * k, w, typeof f === 'function' ? f(i) : f);
    }).join('');
    return fila(11, 0.02, 1, 16, -78, 52, 40, 14, (i) => (i > 6 ? (longe ? '#4a4957' : 'url(#pp)') : c[0])) // penas grandes; as da ponta são claras
      + fila(8, 0.04, 0.9, 12, -64, 32, 22, 11, c[1])
      + fila(7, 0.06, 0.84, 8, -56, 17, 12, 9, c[2])
      + `<path d="M2 5 Q-13 -18 -14 -38 Q-10 -56 5 -67 Q2 -52 -4 -40 Q-3 -18 11 -2 Q8 6 2 5Z" fill="${c[2]}" stroke="#14131b" stroke-width="1.6" stroke-linejoin="round"/>`
      + (longe ? '' : '<path d="M-8 -18 Q-12 -32 -10 -42 Q-6 -52 0 -58" stroke="#8583a0" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"/>');
  };
  // Peninhas do corpo, em fileiras desencontradas como telhas
  const peninhas = () => {
    let d = '';
    for (let r = 0; r < 6; r++) for (let i = 0; i < 12; i++) { const x = 136 - i * 7.5 - (r % 2) * 3.7, y = 76 + r * 6; d += `M${x} ${y - 3.4} q7 .4 7 3.4 q0 3 -7 3.4 `; }
    return d;
  };
  const urubu = (up) => `<g transform="translate(0 40)">${up ? `<g transform="translate(84 80) rotate(-14)">${asaUrubu(true)}</g>` : ''}
    ${[16, 8, 0, -8].map((a, i) => pena(130, 90 + i * -1.5, a, 42, 11, '#2b2a36')).join('')}
    <path d="M54 84 Q66 70 96 72 Q126 74 142 88 Q122 108 94 108 Q66 106 54 84Z" fill="url(#u)" stroke="#14131b" stroke-width="2.4" stroke-linejoin="round"/>
    <g clip-path="url(#corpo)"><path d="${peninhas()}" stroke="#77758f" stroke-width="1.1" fill="none" opacity=".75"/></g>
    <path d="M62 74 Q54 64 40 64 Q28 66 28 78 Q30 90 44 90 Q54 92 62 98 Q70 86 62 74Z" fill="url(#h)" stroke="#14131b" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M46 67 q5 4 4 9 M52 69 q5 5 3 11 M46 88 q5 -2 6 -6 M53 91 q4 -3 5 -7 M36 67 q4 -1 7 1" stroke="#5c5a69" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    ${[[60, 73, 200], [63, 80, 185], [64, 87, 170], [62, 94, 155]].map(([x, y, a]) => pena(x + 6, y, a, 15, 9, '#3d3b4c')).join('')}
    <path d="M30 74 Q20 73 13 79 Q11 83 13 87 Q17 83 22 83 L31 84Z" fill="#e8d9b0" stroke="#14131b" stroke-width="2" stroke-linejoin="round"/><path d="M15 81.5 Q22 79 31 80" stroke="#a8936a" stroke-width="1.3" fill="none"/>
    <circle cx="38" cy="75" r="5" fill="#fff" stroke="#14131b" stroke-width="1.5"/><circle cx="37" cy="75.5" r="3" fill="#1b1a22"/><circle cx="36" cy="74.3" r="1" fill="#fff"/>
    <g transform="translate(92 ${up ? 82 : 86}) ${up ? 'rotate(6)' : 'rotate(6) scale(1 -.78)'}">${asaUrubu(false)}</g></g>`;
  const urubuDefs = lin('p', [[0, '#3a3849'], [1, '#22212b']], 1, 0) + lin('pp', [[0, '#3a3849'], [0.45, '#77758a'], [1, '#d5d3de']], 1, 0)
    + lin('u', [[0, '#55536a'], [0.5, '#343240'], [1, '#22212b']]) + lin('h', [[0, '#a5a3b0'], [1, '#747282']])
    + '<clipPath id="corpo"><path d="M54 84 Q66 70 96 72 Q126 74 142 88 Q122 108 94 108 Q66 106 54 84Z"/></clipPath>';
  out('td_urubu1', 200, 220, urubu(true), urubuDefs, 2);
  out('td_urubu2', 200, 220, urubu(false), urubuDefs, 2);
  // Drone (as hélices giram desenhadas no jogo): 160x70
  out('td_drone', 160, 70, `<path d="M30 20 H130" stroke="#3a3f4c" stroke-width="7" stroke-linecap="round"/>
    <path d="M30 20 V12 M130 20 V12" stroke="#3a3f4c" stroke-width="5"/>
    <rect x="52" y="20" width="56" height="28" rx="10" fill="#e9edf2" stroke="#3a3f4c" stroke-width="4"/>
    <circle cx="80" cy="52" r="10" fill="#3a3f4c"/><circle cx="80" cy="52" r="4" fill="#7fd3ff"/>
    <circle cx="66" cy="32" r="3" fill="#e63946"/><path d="M60 48 L50 66 M100 48 L110 66" stroke="#3a3f4c" stroke-width="4" stroke-linecap="round"/>`, '', 2);
  // Pipa (losango com rabiola). 120x200, ponto da linha em (60, 70)
  out('td_pipa', 120, 200, `<path d="M60 4 L112 60 L60 124 L8 60Z" fill="#ffd166" stroke="#3a3350" stroke-width="4" stroke-linejoin="round"/>
    <path d="M60 4 L60 124 M8 60 H112" stroke="#3a3350" stroke-width="3"/>
    <path d="M60 4 L112 60 L60 60Z" fill="#e63946"/><path d="M60 60 L8 60 L60 124Z" fill="#2f8fd6"/>
    <path d="M60 124 Q40 150 64 166 Q86 182 58 198" stroke="#3a3350" stroke-width="2.5" fill="none"/>
    ${[[50, 142], [66, 162], [62, 186]].map(([x, y], i) => `<path d="M${x - 8} ${y - 5} L${x + 8} ${y + 5} M${x + 8} ${y - 5} L${x - 8} ${y + 5}" stroke="${['#e63946', '#3fae6a', '#ff7a59'][i]}" stroke-width="5" stroke-linecap="round"/>`).join('')}`, '', 2);
  // Nuvem de chuva (escura). 420x210; a chuva cai de y≈170 para baixo (desenhada no jogo)
  out('td_chuva', 420, 210, `<g fill="url(#c)" stroke="#5b6378" stroke-width="3"><ellipse cx="210" cy="140" rx="196" ry="56"/><ellipse cx="130" cy="100" rx="96" ry="72"/><ellipse cx="250" cy="76" rx="110" ry="70"/><ellipse cx="340" cy="120" rx="70" ry="50"/></g>
    <ellipse cx="210" cy="150" rx="180" ry="40" fill="#6b738a"/>
    <path d="M196 120 L174 160 L200 160 L184 200 L232 146 L204 146 L222 120Z" fill="#ffe14d" stroke="#c9a21c" stroke-width="2"/>`,
    lin('c', [[0, '#9aa3b8'], [1, '#717a91']]), 2);
  // Casinhas do Lago Norte e a pista de pouso (gramado com a biruta) para o caminho
  out('td_casa', 220, 150, `<rect x="20" y="62" width="180" height="88" fill="#f6efe0" stroke="#a99a80" stroke-width="3"/>
    <path d="M6 66 L110 10 L214 66Z" fill="#d0664a" stroke="#8a3a22" stroke-width="3" stroke-linejoin="round"/>
    <rect x="44" y="86" width="40" height="32" fill="#8fd3ff" stroke="#a99a80" stroke-width="3"/><rect x="132" y="96" width="34" height="54" fill="#8a5a32"/>`, '', 1.5);
  out('td_ipe', 220, 260, `<path d="M110 260 Q104 190 112 130 M110 170 Q80 150 70 120 M112 150 Q140 130 150 104" stroke="#6b4a2e" stroke-width="14" fill="none" stroke-linecap="round"/>
    ${[[110, 90, 70], [60, 110, 46], [160, 96, 50], [96, 50, 46], [140, 50, 40]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#f7c815" stroke="#c99a0a" stroke-width="3"/>`).join('')}`, '', 1.5);
}


// =================================================================== NATAL
// Enfeites de Natal (prefixo nt_, valem em todas as cenas). Sem neve: Brasília não tem!
// Árvore de Natal: 320x480, pé do vaso em (160,480). As camadas (topo, base, meia largura)
// são as mesmas de NATAL_TIERS em js/natal.js (lá ficam as luzinhas que piscam).
{
  const TIERS = [[40, 170, 72], [105, 262, 106], [180, 352, 136], [262, 432, 160]];
  const OLT = 'stroke="#1f5a34" stroke-width="4" stroke-linejoin="round"';
  let tiers = '';
  for (const [top, bot, hw] of [...TIERS].reverse()) {
    tiers += `<path d="M160 ${top} L${160 + hw} ${bot} Q${160 + hw * 0.5} ${bot + 16} 160 ${bot + 8} Q${160 - hw * 0.5} ${bot + 16} ${160 - hw} ${bot}Z" fill="url(#ag)" ${OLT}/>`;
    tiers += `<path d="M${160 - hw * 0.55} ${bot - 6} Q160 ${bot + 4} ${160 + hw * 0.55} ${bot - 6}" stroke="#2f8a4e" stroke-width="5" fill="none" opacity=".7"/>`;
  }
  // festão dourado em diagonal
  let festao = '';
  for (const [top, bot, hw] of TIERS) {
    const y1 = top + (bot - top) * 0.45, y2 = bot - 10;
    festao += `<path d="M${f(160 - hw * 0.5)} ${f(y1)} Q160 ${f(y2 + 6)} ${f(160 + hw * 0.86)} ${f(y2 - 4)}" stroke="#ffd166" stroke-width="7" fill="none" stroke-linecap="round" opacity=".95"/>`;
  }
  const bolas = [[128, 120, '#e63946'], [190, 140, '#2f7de1'], [120, 210, '#ffd166'], [205, 225, '#e63946'], [158, 190, '#a77ae6'],
    [95, 300, '#2f7de1'], [150, 285, '#e63946'], [225, 310, '#ffd166'], [80, 395, '#e63946'], [140, 380, '#ffd166'], [200, 400, '#2f7de1'], [255, 390, '#a77ae6']]
    .map(([x, y, c]) => `<path d="M${x} ${y - 13} V${y - 9}" stroke="#8a6a2a" stroke-width="3"/><circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke="#3a3350" stroke-width="2.5"/><circle cx="${x - 4}" cy="${y - 4}" r="3.5" fill="#fff" opacity=".8"/>`).join('');
  const estrela = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r : R; return `${f(cx + Math.cos(a) * rr)} ${f(cy + Math.sin(a) * rr)}`; }).join(' L');
  out('nt_arvore', 320, 480, `
    <rect x="148" y="428" width="24" height="22" fill="#7a4a26" stroke="#3e2512" stroke-width="3"/>
    <path d="M112 446 H208 L198 480 H122Z" fill="#c8323c" stroke="#7a1a22" stroke-width="4" stroke-linejoin="round"/>
    <rect x="110" y="444" width="100" height="10" rx="4" fill="#ffd166" stroke="#a87a1a" stroke-width="2.5"/>
    ${tiers}${festao}${bolas}
    <path d="M${estrela(160, 34, 32, 14)}Z" fill="#ffd84d" stroke="#c99a0a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M150 26 L160 18" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
    lin('ag', [[0, '#4fb36a'], [1, '#2a8a4a']]), 2);
  out('nt_estrela_luz', 200, 200, `<circle cx="100" cy="100" r="98" fill="url(#e)"/>`, rad('e', [[0, '#fff6c8', 1], [0.35, '#ffd84d', 0.6], [1, '#ffd84d', 0]]), 1);

  // Presentes: caixa (pé no chão) + tampa com laço (que pula quando abre). Caixa 100x72, tampa 112x62.
  const PRES = [['#e63946', '#ffd166'], ['#2fa35a', '#e63946'], ['#2f7de1', '#ffffff'], ['#a77ae6', '#ffd166']];
  PRES.forEach(([c, fita], i) => {
    const dots = i === 2 ? [[20, 22], [70, 18], [40, 50], [84, 52], [18, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity=".6"/>`).join('') : '';
    out(`nt_caixa_${i + 1}`, 100, 72, `<rect x="4" y="4" width="92" height="66" rx="4" fill="${c}" stroke="#3a3350" stroke-width="3.5"/>${dots}
      <rect x="42" y="4" width="16" height="66" fill="${fita}" stroke="#3a3350" stroke-width="2"/>
      <rect x="4" y="4" width="92" height="10" fill="#000" opacity=".12"/>`, '', 2);
    out(`nt_tampa_${i + 1}`, 112, 62, `<path d="M56 34 Q26 4 18 22 Q14 38 56 36 Q98 38 94 22 Q86 4 56 34Z" fill="${fita}" stroke="#3a3350" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="56" cy="34" r="7" fill="${fita}" stroke="#3a3350" stroke-width="3"/>
      <rect x="2" y="38" width="108" height="22" rx="4" fill="${c}" stroke="#3a3350" stroke-width="3.5"/>
      <rect x="47" y="38" width="18" height="22" fill="${fita}" stroke="#3a3350" stroke-width="2"/>
      <path d="M8 44 H40" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/>`, '', 2);
  });

  // Quebra-nozes (soldadinho de madeira): 120x300, pé em (60,300). O queixo (barba e boca)
  // é outra peça no mesmo quadro: no jogo ele desce e sobe ("nhac!").
  const OLQ = 'stroke="#2a2233" stroke-width="3" stroke-linejoin="round"';
  out('nt_quebranozes', 120, 300, `
    <ellipse cx="60" cy="292" rx="50" ry="9" fill="#9a6a3a" ${OLQ}/>
    <rect x="34" y="252" width="22" height="34" rx="4" fill="#1d1d2a" ${OLQ}/><rect x="64" y="252" width="22" height="34" rx="4" fill="#1d1d2a" ${OLQ}/>
    <rect x="36" y="208" width="20" height="50" fill="#2f56c4" ${OLQ}/><rect x="64" y="208" width="20" height="50" fill="#2f56c4" ${OLQ}/>
    <path d="M42 210 V252 M78 210 V252" stroke="#ffd166" stroke-width="3"/>
    <rect x="16" y="150" width="18" height="66" rx="8" fill="#d62f3a" ${OLQ}/><rect x="86" y="150" width="18" height="66" rx="8" fill="#d62f3a" ${OLQ}/>
    <circle cx="25" cy="220" r="9" fill="#fff" ${OLQ}/><circle cx="95" cy="220" r="9" fill="#fff" ${OLQ}/>
    <rect x="30" y="146" width="60" height="68" rx="8" fill="#d62f3a" ${OLQ}/>
    <path d="M60 150 V200" stroke="#ffd166" stroke-width="3"/>${[160, 174, 188].map((y) => `<circle cx="48" cy="${y}" r="3.2" fill="#ffd166"/><circle cx="72" cy="${y}" r="3.2" fill="#ffd166"/>`).join('')}
    <rect x="16" y="146" width="20" height="10" rx="4" fill="#ffd166" ${OLQ}/><rect x="84" y="146" width="20" height="10" rx="4" fill="#ffd166" ${OLQ}/>
    <rect x="30" y="200" width="60" height="12" fill="#fff" ${OLQ}/><rect x="54" y="200" width="12" height="12" fill="#ffd166" ${OLQ}/>
    <rect x="34" y="84" width="52" height="66" rx="10" fill="#f6d2b4" ${OLQ}/>
    <ellipse cx="45" cy="112" rx="6" ry="4" fill="#ff8a9a" opacity=".7"/><ellipse cx="75" cy="112" rx="6" ry="4" fill="#ff8a9a" opacity=".7"/>
    <circle cx="49" cy="102" r="4" fill="#2a2233"/><circle cx="71" cy="102" r="4" fill="#2a2233"/>
    <path d="M42 94 Q49 90 55 94 M65 94 Q71 90 78 94" stroke="#2a2233" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="44" y="124" width="32" height="10" rx="3" fill="#3a1a1a"/>
    <path d="M60 108 L57 118 H63Z" fill="#e8a888"/>
    <path d="M40 120 Q50 112 60 120 Q70 112 80 120 Q70 126 60 122 Q50 126 40 120Z" fill="#fff" ${OLQ}/>
    <path d="M28 86 H92 L88 30 Q60 18 32 30Z" fill="#1d1d2a" ${OLQ}/>
    <rect x="26" y="78" width="68" height="10" rx="3" fill="#ffd166" ${OLQ}/>
    <path d="M44 40 H76 M44 54 H76" stroke="#ffd166" stroke-width="3"/>
    <circle cx="60" cy="47" r="6" fill="#ffd166" ${OLQ}/>
    <path d="M60 24 Q50 6 60 0 Q70 6 60 24Z" fill="#e63946" ${OLQ}/>`, '', 2);
  out('nt_quebranozes_queixo', 120, 300, `<path d="M38 128 Q60 132 82 128 L80 140 Q60 176 40 140Z" fill="#fff" ${OLQ}/>
    <path d="M46 132 Q60 136 74 132 L72 138 Q60 142 48 138Z" fill="#f6d2b4"/>
    <path d="M48 146 Q60 158 72 146" stroke="#d8d8d8" stroke-width="3" fill="none"/>`, '', 2);

  // Guirlanda de porta: 100x100, pendurada pelo meio de cima
  let folhas = '';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    folhas += `<ellipse cx="${f(50 + Math.cos(a) * 32)}" cy="${f(52 + Math.sin(a) * 32)}" rx="15" ry="9" transform="rotate(${f((a * 180) / Math.PI + 60)} ${f(50 + Math.cos(a) * 32)} ${f(52 + Math.sin(a) * 32)})" fill="${i % 2 ? '#2f8a4e' : '#3fa35e'}" stroke="#1f5a34" stroke-width="2"/>`;
  }
  out('nt_guirlanda', 100, 100, `${folhas}
    ${[[20, 40], [74, 30], [80, 70], [30, 78], [55, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#e63946" stroke="#7a1a22" stroke-width="1.5"/>`).join('')}
    <path d="M50 14 Q30 -2 26 12 Q24 24 50 18 Q76 24 74 12 Q70 -2 50 14Z" fill="#e63946" stroke="#7a1a22" stroke-width="2.5"/>
    <path d="M44 18 L36 40 M56 18 L64 40" stroke="#e63946" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="16" r="6" fill="#c8323c"/>`, '', 2);

  // Laçinho vermelho (topo dos postes de luz): 60x40, centro em (30,20)
  out('nt_laco', 60, 40, `<path d="M30 20 Q10 0 4 14 Q2 28 30 22 Q58 28 56 14 Q50 0 30 20Z" fill="#e63946" stroke="#7a1a22" stroke-width="2.5"/>
    <path d="M26 22 L18 40 M34 22 L42 40" stroke="#e63946" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="20" r="6" fill="#c8323c" stroke="#7a1a22" stroke-width="2"/>`, '', 2);
}

// Biscoito de gengibre (bonequinho): item de comer
out('item_biscoito', 70, 84, `<path d="M35 4 A15 15 0 1 1 34.9 4Z M24 30 H46 L64 34 Q70 40 64 46 L48 46 L56 76 Q56 84 48 82 L35 64 L22 82 Q14 84 14 76 L22 46 L6 46 Q0 40 6 34Z"
    fill="#c47a3a" stroke="#7a4518" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="30" cy="16" r="2.6" fill="#3a1a0a"/><circle cx="40" cy="16" r="2.6" fill="#3a1a0a"/>
  <path d="M29 23 Q35 28 41 23" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="35" cy="40" r="3" fill="#e63946"/><circle cx="35" cy="52" r="3" fill="#2fa35a"/>
  <path d="M9 38 Q12 42 9 44 M61 38 Q58 42 61 44 M20 74 Q23 77 26 74 M44 74 Q47 77 50 74" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`, '', 3);

// =================================================================== ANO NOVO
// Enfeites de Ano Novo (prefixo an_, usados por js/anonovo.js). O número do ano aceso é
// desenhado no jogo, para valer em qualquer ano.
{
  const OLA = 'stroke="#2b2340" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  // Relógio de rua: 160x380, pé em (80,380), centro do mostrador em (80,80)
  out('an_relogio', 160, 380, `
    <path d="M44 380 L52 356 H108 L116 380Z" fill="#3a3350" ${OLA}/>
    <rect x="71" y="150" width="18" height="208" fill="url(#o)" ${OLA}/>
    <rect x="62" y="230" width="36" height="14" rx="6" fill="#e2a91f" ${OLA}/>
    <path d="M80 210 Q46 186 46 204 Q46 222 80 214 Q114 222 114 204 Q114 186 80 210Z" fill="#fff3c4" ${OLA}/>
    <circle cx="80" cy="80" r="72" fill="url(#o)" ${OLA}/>
    <circle cx="80" cy="80" r="57" fill="#fffaf0" stroke="#2b2340" stroke-width="3"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<circle cx="${f(80 + Math.sin(a) * 48)}" cy="${f(80 - Math.cos(a) * 48)}" r="${i % 3 ? 2.5 : 4.5}" fill="#2b2340"/>`; }).join('')}
    <path d="M28 50 Q40 26 62 18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`,
    lin('o', [[0, '#ffe08a'], [1, '#e2a91f']]), 2);

  // Cacho de balões com peso no chão: 170x330, pé em (85,330)
  const B = [[50, 120, '#c9d2da'], [120, 124, '#ffd23f'], [85, 60, '#ffffff'], [36, 62, '#ffd23f'], [134, 62, '#f3a6cf'], [85, 150, '#e2a91f']];
  out('an_baloes', 170, 330, `
    ${B.map(([x, y]) => `<path d="M${x} ${y + 36} Q${f((x + 85) / 2)} 230 85 296" stroke="#8a8a9a" stroke-width="2.5" fill="none"/>`).join('')}
    ${B.map(([x, y, c]) => `<path d="M${x - 6} ${y + 42} L${x} ${y + 34} L${x + 6} ${y + 42}Z" fill="${c}" stroke="#2b2340" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="${x}" cy="${y}" rx="31" ry="37" fill="${c}" stroke="#2b2340" stroke-width="3.5"/>
      <path d="M${x - 17} ${y - 8} Q${x - 15} ${y - 24} ${x - 3} ${y - 27}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}
    <path d="M62 328 L68 296 H102 L108 328Z" fill="#3a3350" ${OLA}/>
    <path d="M85 298 Q62 280 62 294 Q64 306 85 299 Q106 306 108 294 Q108 280 85 298Z" fill="#ffd23f" stroke="#2b2340" stroke-width="3" stroke-linejoin="round"/>`, '', 2);

  // Mesa da festa: 290x240, pé em (145,240). Uvas, suco de uva, romã e estrelinhas.
  const uva = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#7d3fa8" stroke="#2b2340" stroke-width="2.5"/><circle cx="${x - 3}" cy="${y - 3}" r="2.5" fill="#fff" opacity=".7"/>`;
  const copo = (x) => `<path d="M${x - 13} 62 H${x + 13} L${x + 9} 108 H${x - 9}Z" fill="#eaf6ff" stroke="#2b2340" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 11} 74 H${x + 11} L${x + 8} 105 H${x - 8}Z" fill="#8a3fb0"/>`;
  out('an_mesa', 290, 240, `
    <rect x="40" y="190" width="16" height="50" fill="#8a5a32" ${OLA}/><rect x="234" y="190" width="16" height="50" fill="#8a5a32" ${OLA}/>
    <path d="M10 108 H280 L272 206 Q252 222 232 206 Q210 222 189 206 Q167 222 145 206 Q123 222 101 206 Q80 222 58 206 Q38 222 18 206Z" fill="#ffffff" ${OLA}/>
    <path d="M17 190 Q38 206 58 190 Q80 206 101 190 Q123 206 145 190 Q167 206 189 190 Q210 206 232 190 Q252 206 273 190" stroke="#e2a91f" stroke-width="5" fill="none"/>
    ${[60, 145, 230].map((x) => `<path d="M${x} 134 l5 11 12 1 -9 8 3 12 -11 -7 -11 7 3 -12 -9 -8 12 -1Z" fill="#ffd23f" stroke="#c99a0a" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}
    <rect x="4" y="100" width="282" height="16" rx="8" fill="#fff3c4" ${OLA}/>
    <path d="M36 100 Q82 116 128 100 L116 84 H48Z" fill="#c9d2da" ${OLA}/>
    ${[[60, 80], [78, 82], [96, 80], [106, 72], [68, 66], [86, 67], [77, 52], [94, 54]].map(([x, y]) => uva(x, y)).join('')}
    <path d="M84 44 Q88 32 100 30" stroke="#5a8a3a" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${copo(156)}${copo(192)}
    <path d="M216 100 V64 H262 V100Z" fill="#3a3350" ${OLA}/>
    ${[226, 239, 252].map((x, i) => `<path d="M${x} 64 L${x + (i - 1) * 8} 26" stroke="#8a8a9a" stroke-width="4" stroke-linecap="round"/><circle cx="${x + (i - 1) * 8}" cy="22" r="8" fill="#ffd23f" stroke="#c99a0a" stroke-width="2.5"/>`).join('')}`, '', 2);

  // Caixa de fogos: 150x160, pé em (75,160)
  const fog = (x, y, c, r) => `<g transform="rotate(${r} ${x} 90)"><rect x="${x - 11}" y="${y}" width="22" height="70" fill="${c}" stroke="#2b2340" stroke-width="3.5"/><path d="M${x - 11} ${y + 22} L${x + 11} ${y + 10} M${x - 11} ${y + 42} L${x + 11} ${y + 30}" stroke="#fff" stroke-width="6"/><path d="M${x - 16} ${y} L${x} ${y - 28} L${x + 16} ${y}Z" fill="#ffd23f" stroke="#2b2340" stroke-width="3.5" stroke-linejoin="round"/></g>`;
  out('an_fogos', 150, 160, `${fog(42, 38, '#e63946', -8)}${fog(108, 38, '#2f7de1', 8)}${fog(75, 32, '#a77ae6', 0)}
    <path d="M10 88 H140 L132 158 H18Z" fill="#3a3350" ${OLA}/>
    <rect x="4" y="82" width="142" height="16" rx="6" fill="#ffd23f" ${OLA}/>
    <text x="75" y="136" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="27" fill="#ffd23f">FOGOS</text>`, '', 2);

  // Globo de espelhos: 130x150, pendurado pelo meio de cima
  let esp = '';
  for (let r = -4; r <= 4; r++) for (let k = -4; k <= 4; k++) {
    const y = 85 + r * 13, w = Math.sqrt(Math.max(0, 1 - ((r * 13) / 60) ** 2)) * 60;
    const x1 = 65 + Math.sin(((k - 0.5) / 4.5) * (Math.PI / 2)) * w, x2 = 65 + Math.sin(((k + 0.5) / 4.5) * (Math.PI / 2)) * w;
    esp += `<rect x="${f(x1)}" y="${f(y - 6.5)}" width="${f(x2 - x1)}" height="13" fill="${['#eef6fb', '#b9c8d6', '#d6e2ec', '#ffe08a', '#c3b8f0', '#9fb3c6', '#ffffff'][Math.abs(r * 5 + k * 3 + 40) % 7]}" stroke="#7d8a96" stroke-width="1.5"/>`;
  }
  out('an_globo', 130, 150, `<rect x="54" y="0" width="22" height="26" rx="4" fill="#8a96a2" ${OLA}/><clipPath id="c"><circle cx="65" cy="85" r="58"/></clipPath>
    <circle cx="65" cy="85" r="58" fill="#b9c8d6"/><g clip-path="url(#c)">${esp}</g><circle cx="65" cy="85" r="58" fill="none" ${OLA}/>
    <path d="M42 56 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4Z" fill="#fff"/>`, '', 2);

  // Laço dourado dos postes: 60x40, centro em (30,20)
  out('an_laco', 60, 40, `<path d="M30 20 Q10 0 4 14 Q2 28 30 22 Q58 28 56 14 Q50 0 30 20Z" fill="#ffd23f" stroke="#a87a1a" stroke-width="2.5"/>
    <path d="M26 22 L18 40 M34 22 L42 40" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="20" r="6" fill="#e2a91f" stroke="#a87a1a" stroke-width="2"/>`, '', 2);
}
// Itens de Ano Novo: vela estrelinha (a ponta que brilha fica em y=10), suco de uva e cacho de uvas
out('item_estrelinha', 40, 104, `<path d="M20 100 V46" stroke="#8a8a9a" stroke-width="5" stroke-linecap="round"/><path d="M20 58 V14" stroke="#5b5566" stroke-width="8" stroke-linecap="round"/>
  <path d="M20 0 l4 8 9 3 -9 4 -4 8 -4 -8 -9 -4 9 -3Z" fill="#ffd23f" stroke="#c99a0a" stroke-width="2" stroke-linejoin="round"/>`, '', 3);
out('item_sucouva', 56, 96, `<path d="M36 20 L46 2" stroke="#ff8fd1" stroke-width="6" stroke-linecap="round"/><path d="M6 16 H50 L43 92 H13Z" fill="#eaf6ff" stroke="#2b2340" stroke-width="4" stroke-linejoin="round"/>
  <path d="M10 32 H46 L41 88 H15Z" fill="#8a3fb0"/><path d="M16 40 L19 78" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>`, '', 3);
out('item_uvas', 72, 88, `<path d="M36 24 Q36 10 46 4" stroke="#6a4a26" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M38 18 Q56 4 66 16 Q56 30 38 18Z" fill="#5fae4a" stroke="#2f6a2a" stroke-width="3" stroke-linejoin="round"/>
  ${[[18, 32], [36, 30], [54, 32], [27, 46], [45, 46], [36, 60], [20, 56], [52, 58], [36, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10.5" fill="#7d3fa8" stroke="#3a1a5a" stroke-width="3"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#fff" opacity=".7"/>`).join('')}`, '', 3);

// Pista de patinação de Natal na Torre de TV (gelo de verdade, montada em dezembro).
// Gelo: 960x250, canto de cima em (0,0); a borda de trás (placas brancas e vermelhas)
// fica em y 0..64 e o gelo de y 50 a 246.
{
  let placas = '';
  for (let i = 0; i < 16; i++) placas += `<rect x="${24 + i * 57}" y="8" width="57" height="50" fill="${i % 2 ? '#ffffff' : '#e63946'}" stroke="#7a1a22" stroke-width="2"/>`;
  let riscos = '';
  const r = rng(77);
  for (let i = 0; i < 26; i++) {
    const x = f(80 + r() * 800), y = f(90 + r() * 140), w = f(40 + r() * 120);
    riscos += `<path d="M${x} ${y} Q${f(x + w / 2)} ${f(y - 10 + r() * 20)} ${f(x + w)} ${f(y + r() * 10 - 5)}" stroke="#fff" stroke-width="2.5" fill="none" opacity=".55"/>`;
  }
  out('tv_pista', 960, 250, `
    ${placas}
    <rect x="20" y="4" width="920" height="10" rx="4" fill="#fbf8ef" stroke="#7d7d7d" stroke-width="2.5"/>
    <path d="M20 50 H940 Q958 50 958 70 V226 Q958 246 938 246 H22 Q2 246 2 226 V70 Q2 50 20 50Z" fill="#b8c3cc" stroke="#7d8a96" stroke-width="4"/>
    <path d="M24 60 H936 Q948 60 948 74 V222 Q948 236 934 236 H26 Q12 236 12 222 V74 Q12 60 24 60Z" fill="url(#gelo)"/>
    <path d="M60 80 L200 80 M640 210 L860 210" stroke="#fff" stroke-width="6" opacity=".7" stroke-linecap="round"/>
    ${riscos}
    <circle cx="480" cy="148" r="46" fill="none" stroke="#e63946" stroke-width="4" opacity=".35"/>
    <path d="M480 60 V236" stroke="#e63946" stroke-width="4" opacity=".25"/>`,
    lin('gelo', [[0, '#d9f3ff'], [0.5, '#bfe9fb'], [1, '#e9f8ff']], 1, 1), 1.5);
  // Placa em arco na entrada: 360x330, pés em (20,330) e (340,330)
  out('tv_pista_placa', 360, 330, `<rect x="14" y="60" width="14" height="270" fill="#e63946" stroke="#7a1a22" stroke-width="2"/>
    <rect x="332" y="60" width="14" height="270" fill="#e63946" stroke="#7a1a22" stroke-width="2"/>
    ${[...Array(9)].map((_, i) => `<path d="M14 ${76 + i * 28} L28 ${66 + i * 28} M332 ${76 + i * 28} L346 ${66 + i * 28}" stroke="#fff" stroke-width="7"/>`).join('')}
    <path d="M6 96 Q180 -10 354 96 L354 140 Q180 34 6 140Z" fill="#2fa35a" stroke="#1f5a34" stroke-width="4"/>
    <text x="180" y="98" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="30" fill="#fff">PATINAÇÃO</text>
    <text x="180" y="126" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="17" fill="#ffd166">NO GELO · NATAL</text>`, '', 2);
}

{
  // Objetos do apartamento e da pastelaria. co_ = objetos de pegar (casa e cozinha),
  // ap_ = móveis novos do apartamento, pa_ = cozinha da pastelaria (x de 2200 a 3540).
  // Como na escola: o que dá para pegar tem contorno escuro (OL).
  const OL = '#2b2340';
  const ol = (w = 4) => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const M = 'stroke="#4a3a30" stroke-width="3" stroke-linejoin="round"';

  // ---- comida e ingredientes
  out('co_ovo', 44, 54, `<path d="M22 4 Q40 18 40 34 Q38 50 22 50 Q6 50 4 34 Q4 18 22 4Z" fill="#fff3e0" ${ol()}/><path d="M14 24 Q16 16 22 13" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  out('co_leite', 58, 96, `<path d="M6 34 L18 14 H40 L52 34 V92 H6Z" fill="#fff" ${ol()}/><rect x="16" y="4" width="26" height="12" rx="3" fill="#2f8fd6" ${ol(3)}/><path d="M6 34 H52" ${ol(3)}/><path d="M6 54 H52 V76 H6Z" fill="#8fd3ff" ${ol(3)}/><text x="29" y="71" font-size="13" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" fill="${OL}">LEITE</text>`);
  out('co_queijo', 84, 60, `<path d="M4 32 L56 5 Q78 10 80 32 V55 H4Z" fill="#ffd23f" ${ol()}/><path d="M4 32 H80" ${ol(3)}/><circle cx="22" cy="44" r="5" fill="#e0a92a"/><circle cx="46" cy="42" r="4" fill="#e0a92a"/><circle cx="64" cy="46" r="5" fill="#e0a92a"/><circle cx="54" cy="20" r="4" fill="#e0a92a"/>`);
  out('co_banana', 80, 62, `<path d="M10 8 Q14 42 66 44 Q76 44 76 51 Q60 62 36 55 Q6 44 4 12 Q5 6 10 8Z" fill="#ffd93b" ${ol()}/><path d="M13 22 Q24 48 60 50" stroke="#d9a520" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  out('co_morango', 52, 60, `<path d="M26 56 Q4 42 5 24 Q8 13 26 16 Q44 13 47 24 Q48 42 26 56Z" fill="#e63946" ${ol()}/><path d="M26 17 L12 10 L22 10 L26 3 L30 10 L40 10Z" fill="#3fae6a" ${ol(3)}/>${[[16, 28], [28, 27], [38, 29], [21, 39], [33, 39]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#ffe08a"/>`).join('')}`);
  out('co_cenoura', 46, 96, `<path d="M23 26 Q10 14 14 4 M23 26 Q22 10 24 3 M23 26 Q36 14 33 5" stroke="${OL}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M23 26 Q10 14 14 4 M23 26 Q22 10 24 3 M23 26 Q36 14 33 5" stroke="#3fae6a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M6 30 Q23 18 40 30 Q38 62 23 92 Q8 62 6 30Z" fill="#f28c28" ${ol()}/><path d="M12 44 h10 M34 56 h-9 M16 66 h8" stroke="#b85f10" stroke-width="3" stroke-linecap="round"/>`);
  out('co_tomate', 58, 56, `<path d="M29 14 Q54 6 54 30 Q52 52 29 52 Q6 52 4 30 Q4 6 29 14Z" fill="#e8453c" ${ol()}/><path d="M29 15 L16 13 L25 9 L29 3 L33 9 L42 13Z" fill="#3fae6a" ${ol(3)}/><path d="M13 28 Q14 21 20 19" stroke="#ffb0a8" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  out('co_milho', 50, 100, `<path d="M25 5 Q41 14 39 60 H11 Q9 14 25 5Z" fill="#ffd23f" ${ol()}/>${[18, 30, 42, 54].map((y) => `<path d="M14 ${y} H36" stroke="#d99a1a" stroke-width="3" stroke-dasharray="5 4"/>`).join('')}<path d="M25 96 Q2 80 7 40 Q20 52 25 74 Q30 52 43 40 Q48 80 25 96Z" fill="#6bbf59" ${ol()}/>`);
  out('co_chocolate', 66, 84, `<rect x="5" y="5" width="56" height="74" rx="6" fill="#6b3e22" ${ol()}/><path d="M33 7 V42 M7 24 H59" stroke="#4a2814" stroke-width="3"/><path d="M5 42 L16 36 L27 43 L38 36 L49 43 L61 37 V73 Q61 79 55 79 H11 Q5 79 5 73Z" fill="#e63946" ${ol(3)}/><rect x="14" y="54" width="38" height="12" rx="4" fill="#ffd23f"/>`);
  out('co_carne', 84, 58, `<path d="M6 34 Q2 10 30 6 Q60 0 76 20 Q86 40 66 50 Q44 58 24 52 Q8 48 6 34Z" fill="#b5533c" ${ol()}/><path d="M16 32 Q16 18 34 16 Q58 12 68 26 Q72 38 58 42 Q36 48 24 42 Q16 40 16 32Z" fill="#d97a5a"/><circle cx="54" cy="28" r="7" fill="#fff3e0" ${ol(3)}/>`);
  out('co_frango', 86, 66, `<path d="M54 40 L72 54" stroke="${OL}" stroke-width="16" stroke-linecap="round"/><path d="M54 40 L72 54" stroke="#fff3e0" stroke-width="8" stroke-linecap="round"/><circle cx="76" cy="50" r="6" fill="#fff3e0" ${ol(3)}/><circle cx="70" cy="59" r="5" fill="#fff3e0" ${ol(3)}/><path d="M6 28 Q8 5 34 5 Q62 8 61 32 Q58 50 38 50 Q8 50 6 28Z" fill="#d98a3a" ${ol()}/><path d="M16 24 Q20 13 32 13" stroke="#ffd9a0" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  out('co_palmito', 84, 48, `<rect x="4" y="6" width="72" height="17" rx="8" fill="#fff6d8" ${ol()}/><rect x="10" y="25" width="70" height="18" rx="8" fill="#f4e8b8" ${ol()}/><ellipse cx="70" cy="14" rx="4" ry="6" fill="#d9c98a"/><ellipse cx="74" cy="34" rx="4" ry="6" fill="#c9b870"/>`);
  out('co_sopa', 92, 66, `<path d="M30 14 q-6 -6 0 -11 M46 14 q-6 -6 0 -11 M62 14 q-6 -6 0 -11" stroke="#b8c4d0" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M6 28 H86 Q84 60 60 62 H32 Q8 60 6 28Z" fill="#2f8fd6" ${ol()}/><ellipse cx="46" cy="28" rx="40" ry="9" fill="#f2a03d" ${ol()}/><circle cx="32" cy="28" r="4" fill="#e63946"/><circle cx="48" cy="30" r="4" fill="#3fae6a"/><circle cx="62" cy="27" r="4" fill="#ffd23f"/>`);
  out('co_ovofrito', 88, 46, `<path d="M8 26 Q2 12 22 11 Q32 1 48 8 Q70 2 76 16 Q90 26 74 36 Q58 45 42 39 Q16 45 8 26Z" fill="#fff" ${ol()}/><ellipse cx="44" cy="23" rx="16" ry="11" fill="#ffc12e" ${ol(3)}/><path d="M36 21 Q38 16 44 16" stroke="#fff3c4" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  out('co_tapioca', 88, 54, `<path d="M4 46 Q6 6 44 5 Q82 6 84 46 Q44 54 4 46Z" fill="#fffdf4" ${ol()}/><path d="M6 45 Q22 34 32 45 Q44 36 56 45 Q68 36 82 45" fill="#ffd23f" ${ol(3)}/>${[[26, 24], [44, 16], [58, 28], [40, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#d9ceb0"/>`).join('')}`);
  out('co_brigadeiro', 54, 52, `<path d="M8 28 L13 48 H41 L46 28Z" fill="#ffd23f" ${ol()}/><circle cx="27" cy="23" r="19" fill="#5a3018" ${ol()}/>${[[18, 16], [28, 11], [37, 19], [22, 26], [32, 28], [15, 23]].map(([x, y], i) => `<path d="M${x} ${y} l4 3" stroke="${['#ff8fb1', '#ffd23f', '#8fd3ff'][i % 3]}" stroke-width="3" stroke-linecap="round"/>`).join('')}`);
  out('co_torrada', 66, 64, `<path d="M8 22 Q2 5 20 5 H46 Q64 5 58 22 V54 Q58 59 52 59 H14 Q8 59 8 54Z" fill="#c9803a" ${ol()}/><path d="M16 24 Q12 13 22 13 H44 Q54 13 50 24 V51 H16Z" fill="#f0c27a"/><path d="M24 24 H42 V38 H24Z" fill="#ffe680" ${ol(3)}/>`);
  // suco: o líquido é tingido pelo jogo (copo todo em tons claros)
  out('co_suco', 54, 92, `<path d="M32 28 L40 4" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><path d="M32 28 L40 4" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M6 22 H48 L43 86 Q43 88 40 88 H14 Q11 88 11 86Z" fill="#f4f4f4" ${ol()}/><path d="M8 24 H46 L45 34 H9Z" fill="#fff"/><path d="M17 44 L19 76" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`);

  // ---- panelas e louça
  out('co_prato', 104, 40, `<ellipse cx="52" cy="22" rx="48" ry="15" fill="#fff" ${ol()}/><ellipse cx="52" cy="20" rx="30" ry="8" fill="#e6eef5" stroke="#2f8fd6" stroke-width="3"/>`);
  out('co_sujeira', 60, 18, `<ellipse cx="20" cy="9" rx="15" ry="5" fill="#a8682a"/><ellipse cx="42" cy="7" rx="10" ry="4" fill="#e0762a"/><circle cx="50" cy="13" r="3" fill="#3fae6a"/>`);
  out('co_panela', 100, 68, `<path d="M4 34 H18 M82 34 H96" stroke="${OL}" stroke-width="11" stroke-linecap="round"/><path d="M14 22 H86 V54 Q86 64 76 64 H24 Q14 64 14 54Z" fill="#e63946" ${ol()}/><ellipse cx="50" cy="21" rx="36" ry="9" fill="#5a2a30" ${ol()}/><path d="M24 36 V52" stroke="#ff9aa2" stroke-width="5" stroke-linecap="round"/>`);
  out('co_frigideira', 118, 40, `<path d="M74 18 H110" stroke="${OL}" stroke-width="13" stroke-linecap="round"/><path d="M76 18 H109" stroke="#c98a52" stroke-width="5" stroke-linecap="round"/><path d="M4 16 H80 L72 34 Q70 36 66 36 H18 Q14 36 12 34Z" fill="#4a5260" ${ol()}/><ellipse cx="42" cy="15" rx="38" ry="9" fill="#6b7482" ${ol()}/>`);
  out('co_liquidificador', 84, 146, `<rect x="24" y="4" width="36" height="13" rx="5" fill="#2b2340" ${ol(3)}/><path d="M64 32 H78 V72 H60" fill="none" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/><path d="M12 17 H70 L62 94 H20Z" fill="#d9f1ff" ${ol()}/><path d="M22 28 L27 82" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M48 40 H58 M47 54 H57 M46 68 H56" stroke="#7aa8c4" stroke-width="3"/><path d="M18 94 H64 L74 138 Q74 142 68 142 H14 Q8 142 8 138Z" fill="#ff8fb1" ${ol()}/><circle cx="41" cy="120" r="10" fill="#fff" ${ol(3)}/><path d="M41 120 L46 114" ${ol(3)}/>`);
  out('co_vitamina', 52, 52, `<path d="M2 2 H50 L46 50 H6Z" fill="#fff"/><path d="M2 2 q12 8 24 0 t24 0" fill="none" stroke="#fff" stroke-width="6"/>`);
  out('co_torradeira', 112, 82, `<path d="M8 76 V34 Q8 14 28 14 H84 Q104 14 104 34 V76Z" fill="#8fd3c8" ${ol()}/><rect x="24" y="9" width="64" height="11" rx="5" fill="#2b2340"/><path d="M4 77 H108" ${ol(7)}/><rect x="86" y="36" width="12" height="16" rx="3" fill="#fff" ${ol(3)}/><path d="M22 34 Q22 26 32 26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="34" cy="56" r="7" fill="#ffd23f" ${ol(3)}/>`);
  const bisnaga = (cor, claro, l) => `<path d="M20 26 L24 4 H28 L32 26Z" fill="${cor}" ${ol()}/><path d="M10 38 Q10 26 20 26 H32 Q42 26 42 38 V88 Q42 94 36 94 H16 Q10 94 10 88Z" fill="${cor}" ${ol()}/><rect x="12" y="48" width="28" height="26" fill="#fff"/><text x="26" y="68" font-size="20" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" fill="${OL}">${l}</text><path d="M17 36 V42" stroke="${claro}" stroke-width="4" stroke-linecap="round"/>`;
  out('co_ketchup', 52, 98, bisnaga('#e63946', '#ff9aa2', 'K'));
  out('co_mostarda', 52, 98, bisnaga('#fcbd1e', '#fff0b0', 'M'));
  out('co_rolo', 132, 40, `<path d="M8 20 H124" stroke="${OL}" stroke-width="16" stroke-linecap="round"/><path d="M8 20 H124" stroke="#a36a3d" stroke-width="8" stroke-linecap="round"/><rect x="24" y="5" width="84" height="30" rx="10" fill="#e0aa6c" ${ol()}/><path d="M36 14 H90" stroke="#f6d3a0" stroke-width="5" stroke-linecap="round"/>`);
  out('co_pastelcru', 100, 66, `<path d="M6 58 Q8 8 50 6 Q92 8 94 58Z" fill="#fff0cf" ${ol()}/>${[...Array(7)].map((_, i) => `<path d="M${14 + i * 12} 56 v-8" stroke="#cbb078" stroke-width="3" stroke-linecap="round"/>`).join('')}<path d="M28 28 Q50 16 72 28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`);

  out('co_molho', 60, 20, '<path d="M4 12 q6 -12 12 0 t12 0 t12 0 t14 -2" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>');

  // ---- coisas da casa
  out('co_ursinho', 92, 106, `<circle cx="22" cy="18" r="13" fill="#b9793f" ${ol()}/><circle cx="70" cy="18" r="13" fill="#b9793f" ${ol()}/><ellipse cx="14" cy="66" rx="11" ry="16" fill="#b9793f" ${ol()} transform="rotate(25 14 66)"/><ellipse cx="78" cy="66" rx="11" ry="16" fill="#b9793f" ${ol()} transform="rotate(-25 78 66)"/><ellipse cx="46" cy="74" rx="28" ry="26" fill="#b9793f" ${ol()}/><ellipse cx="46" cy="77" rx="16" ry="16" fill="#f0cf9c"/><circle cx="46" cy="33" r="29" fill="#c98a4c" ${ol()}/><ellipse cx="46" cy="42" rx="14" ry="11" fill="#f0cf9c"/><circle cx="35" cy="28" r="4" fill="${OL}"/><circle cx="57" cy="28" r="4" fill="${OL}"/><ellipse cx="46" cy="37" rx="5" ry="4" fill="${OL}"/><path d="M40 45 Q46 50 52 45" ${ol(3)} fill="none"/><ellipse cx="25" cy="95" rx="15" ry="9" fill="#c98a4c" ${ol()}/><ellipse cx="67" cy="95" rx="15" ry="9" fill="#c98a4c" ${ol()}/><path d="M34 60 L46 66 L58 60 V72 L46 66 L34 72Z" fill="#e63946" ${ol(3)}/>`);
  out('co_travesseiro', 116, 70, `<path d="M8 8 Q58 16 108 8 Q102 35 108 62 Q58 54 8 62 Q14 35 8 8Z" fill="#bfe3ff" ${ol()}/>${[[34, 26], [58, 40], [82, 26], [34, 46], [82, 46], [58, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join('')}`);
  out('co_violao', 72, 156, `<rect x="30" y="16" width="12" height="70" fill="#7a4a26" ${ol()}/><path d="M26 4 H46 L43 22 H29Z" fill="#5a3018" ${ol()}/><path d="M36 74 Q58 72 56 92 Q52 102 62 114 Q74 150 36 152 Q-2 150 10 114 Q20 102 16 92 Q14 72 36 74Z" fill="#e39a45" ${ol()}/><circle cx="36" cy="106" r="11" fill="#5a3018" ${ol(3)}/><rect x="24" y="130" width="24" height="6" rx="2" fill="#5a3018"/><path d="M33 20 V132 M39 20 V132" stroke="#fff6d8" stroke-width="1.6"/>`);
  out('co_telefone', 96, 72, `<path d="M18 34 Q20 26 28 26 H68 Q76 26 78 34 L88 64 Q88 68 84 68 H12 Q8 68 8 64Z" fill="#2fb5a5" ${ol()}/><circle cx="48" cy="48" r="13" fill="#fff" ${ol(3)}/>${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${f(48 + Math.cos(i * 1.047) * 8)}" cy="${f(48 + Math.sin(i * 1.047) * 8)}" r="2" fill="${OL}"/>`).join('')}<path d="M6 26 Q4 6 24 6 H72 Q92 6 90 26 H72 V20 H24 V26Z" fill="#3fd0be" ${ol()}/>`);
  out('co_controle', 42, 92, `<rect x="5" y="5" width="32" height="82" rx="10" fill="#4a4460" ${ol()}/><circle cx="21" cy="19" r="6" fill="#e63946"/>${[0, 1, 2].map((i) => [0, 1].map((j) => `<circle cx="${15 + j * 12}" cy="${36 + i * 12}" r="4" fill="#fff"/>`).join('')).join('')}<rect x="13" y="70" width="16" height="8" rx="4" fill="#8fd3ff"/>`);
  out('co_despertador', 78, 88, `<path d="M20 74 L12 84 M58 74 L66 84" ${ol(7)}/><path d="M6 26 Q6 8 26 10Z M72 26 Q72 8 52 10Z" fill="#fcbd1e" ${ol()}/><path d="M39 14 V6" ${ol(6)}/><circle cx="39" cy="47" r="32" fill="#ff6b8a" ${ol()}/><circle cx="39" cy="47" r="22" fill="#fff" ${ol(3)}/><path d="M39 47 V33 M39 47 L49 52" ${ol()}/>`);
  out('co_vassoura', 66, 168, `<path d="M33 6 V112" stroke="${OL}" stroke-width="13" stroke-linecap="round"/><path d="M33 7 V112" stroke="#c98a52" stroke-width="6" stroke-linecap="round"/><path d="M20 108 H46 L62 160 Q33 168 4 160Z" fill="#ffd166" ${ol()}/><path d="M18 118 H49" stroke="#e63946" stroke-width="7"/><path d="M22 128 L16 158 M33 128 V161 M44 128 L50 158" stroke="#c9922a" stroke-width="3" stroke-linecap="round"/>`);
  out('co_escova', 38, 108, `<path d="M12 28 H26 L25 102 Q19 106 13 102Z" fill="#8a4fb8" ${ol()}/><rect x="10" y="5" width="13" height="30" rx="4" fill="#8a4fb8" ${ol()}/><path d="M23 7 H33 V31 H23Z" fill="#fff" ${ol(3)}/><path d="M24 14 H33 M24 22 H33" stroke="#8fd3ff" stroke-width="3"/>`);

  // ---- móveis novos do apartamento
  out('ap_mesinha', 220, 96, `<rect x="4" y="8" width="212" height="20" rx="9" fill="#e0aa6c" ${M}/><path d="M26 28 L18 93 M194 28 L202 93" stroke="#4a3a30" stroke-width="15" stroke-linecap="round"/><path d="M26 28 L18 92 M194 28 L202 92" stroke="#a36a3d" stroke-width="9" stroke-linecap="round"/><rect x="30" y="56" width="160" height="10" rx="4" fill="#c98a52" ${M}/>`, '', 2);
  out('ap_comoda', 240, 170, `<rect x="6" y="10" width="228" height="150" rx="8" fill="#ff9fb8" ${M}/><rect x="0" y="4" width="240" height="18" rx="7" fill="#fff" ${M}/>
    ${[32, 76, 118].map((y) => `<rect x="18" y="${y}" width="204" height="${y === 118 ? 34 : 36}" rx="6" fill="#ffc2d1" ${M}/><circle cx="76" cy="${y + 18}" r="6" fill="#fcbd1e" ${M}/><circle cx="164" cy="${y + 18}" r="6" fill="#fcbd1e" ${M}/>`).join('')}<rect x="20" y="160" width="18" height="10" fill="#6b4a2e"/><rect x="202" y="160" width="18" height="10" fill="#6b4a2e"/>`, '', 2);
  out('ap_escrivaninha', 230, 160, `<rect x="0" y="4" width="230" height="18" rx="7" fill="#e0aa6c" ${M}/><rect x="140" y="22" width="80" height="134" rx="4" fill="#8fd3c8" ${M}/><rect x="150" y="34" width="60" height="32" rx="5" fill="#fff" ${M}/><rect x="150" y="76" width="60" height="66" rx="5" fill="#fff" ${M}/><circle cx="180" cy="50" r="5" fill="#e63946"/><circle cx="180" cy="108" r="5" fill="#e63946"/><rect x="10" y="22" width="14" height="134" fill="#c98a52" ${M}/>`, '', 2);
  out('ap_balcao', 200, 176, `<rect x="8" y="16" width="184" height="152" rx="6" fill="#8fd3c8" ${M}/><rect x="0" y="4" width="200" height="20" rx="7" fill="#fff" ${M}/><rect x="18" y="36" width="78" height="118" rx="6" fill="#b8e6de" ${M}/><rect x="104" y="36" width="78" height="118" rx="6" fill="#b8e6de" ${M}/><rect x="84" y="84" width="6" height="24" rx="3" fill="#4a3a30"/><rect x="110" y="84" width="6" height="24" rx="3" fill="#4a3a30"/><rect x="12" y="168" width="176" height="8" fill="#4a3a30"/>`, '', 2);
  out('ap_som', 210, 176, `<rect x="6" y="66" width="198" height="100" rx="8" fill="#a36a3d" ${M}/><rect x="0" y="54" width="210" height="18" rx="7" fill="#c98a52" ${M}/>
    <circle cx="50" cy="118" r="34" fill="#2b2340" ${M}/><circle cx="50" cy="118" r="14" fill="#8888c2"/><circle cx="160" cy="118" r="34" fill="#2b2340" ${M}/><circle cx="160" cy="118" r="14" fill="#8888c2"/><circle cx="105" cy="100" r="8" fill="#fcbd1e" ${M}/><circle cx="105" cy="132" r="8" fill="#e63946" ${M}/>
    <rect x="30" y="34" width="150" height="22" rx="6" fill="#e8746a" ${M}/><path d="M164 34 V10 L132 22" stroke="#4a3a30" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/><rect x="22" y="166" width="16" height="10" fill="#6b4a2e"/><rect x="172" y="166" width="16" height="10" fill="#6b4a2e"/>`, '', 2);
  out('ap_disco', 116, 26, `<ellipse cx="58" cy="13" rx="55" ry="11" fill="#2b2340"/><ellipse cx="58" cy="13" rx="38" ry="7" fill="none" stroke="#6b6488" stroke-width="2"/><ellipse cx="58" cy="13" rx="17" ry="4" fill="#fcbd1e"/><path d="M12 12 Q20 6 34 5" stroke="#fff" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>`, '', 2);
  // mais canais da TV: fundo do mar e foguete
  out('ap_tv_tela2', 216, 120, `<rect width="216" height="120" rx="6" fill="#1f78b8"/><path d="M0 100 Q54 86 108 100 T216 98 V120 H0Z" fill="#f2d38a"/><path d="M30 104 Q24 78 36 60 M184 104 Q192 80 180 56" stroke="#3fae6a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M70 52 Q96 22 128 52 Q96 82 70 52Z" fill="#f28c28" stroke="${OL}" stroke-width="3"/><path d="M126 52 L150 34 V70Z" fill="#f28c28" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><circle cx="86" cy="47" r="5" fill="${OL}"/><circle cx="56" cy="34" r="5" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="48" cy="18" r="3.5" fill="none" stroke="#fff" stroke-width="2.5"/>`, '', 2);
  out('ap_tv_tela3', 216, 120, `<rect width="216" height="120" rx="6" fill="#2b2360"/>${[[20, 20], [60, 90], [40, 56], [170, 24], [196, 70], [150, 100], [120, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`).join('')}<circle cx="176" cy="54" r="18" fill="#fcbd1e"/><ellipse cx="176" cy="54" rx="30" ry="7" fill="none" stroke="#ff8fb1" stroke-width="4"/><g transform="rotate(35 92 60)"><path d="M92 18 Q112 40 108 78 H76 Q72 40 92 18Z" fill="#fff" stroke="${OL}" stroke-width="3"/><circle cx="92" cy="50" r="8" fill="#8fd3ff" stroke="${OL}" stroke-width="3"/><path d="M76 62 L62 84 L78 78 M108 62 L122 84 L106 78" fill="#e63946" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M82 80 L92 106 L102 80Z" fill="#f28c28"/></g>`, '', 2);
  // pia (apartamento e pastelaria): tampo em y=70, bica em (150,24)
  out('co_pia', 236, 240, `<rect x="8" y="80" width="220" height="152" rx="6" fill="#6aaed6" ${M}/><rect x="0" y="66" width="236" height="20" rx="7" fill="#eef2f5" ${M}/><path d="M104 70 H214 L206 104 H112Z" fill="#c9d0d8" ${M}/>
    <path d="M192 68 V30 Q192 12 172 12 Q150 12 150 32" stroke="#4a3a30" stroke-width="16" fill="none"/><path d="M192 68 V30 Q192 12 172 12 Q150 12 150 32" stroke="#c9d0d8" stroke-width="10" fill="none"/><circle cx="206" cy="48" r="9" fill="#e63946" ${M}/>
    <rect x="18" y="114" width="96" height="106" rx="6" fill="#9ccbe8" ${M}/><rect x="122" y="114" width="96" height="106" rx="6" fill="#9ccbe8" ${M}/><rect x="102" y="154" width="6" height="24" rx="3" fill="#4a3a30"/><rect x="128" y="154" width="6" height="24" rx="3" fill="#4a3a30"/><rect x="12" y="232" width="212" height="8" fill="#4a3a30"/>`, '', 2);

  // ---- pastelaria: a cozinha
  let tiles = '';
  for (let x = 0; x < 1340; x += 50) for (let y = 120; y < 780; y += 50) tiles += `<rect x="${x + 2}" y="${y + 2}" width="46" height="46" rx="4" fill="${(x / 50 + (y - 20) / 50) % 2 ? '#fff4dc' : '#ffffff'}"/>`;
  let piso = '';
  for (let x = 0; x < 1340; x += 80) for (let y = 780; y < 1000; y += 55) piso += `<rect x="${x}" y="${y}" width="80" height="55" fill="${(x / 80 + Math.round((y - 780) / 55)) % 2 ? '#c9604a' : '#f1d9b6'}"/>`;
  out('pa_fundo2', 1340, 1000, `<rect width="1340" height="780" fill="#f2cf95"/><rect y="34" width="1340" height="86" fill="#ffe3a8"/>${tiles}
    <rect y="114" width="1340" height="14" fill="#e63946"/><rect y="770" width="1340" height="14" fill="#c9915a"/>${piso}<rect width="1340" height="34" fill="#c9915a"/>
    <rect x="0" y="34" width="26" height="752" fill="#9b5a2e" stroke="#5e3418" stroke-width="4"/>
    <rect x="300" y="262" width="380" height="76" rx="14" fill="#e63946" stroke="#9e1f2a" stroke-width="5"/><text x="490" y="314" font-size="42" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">COZINHA</text>`, '', 1);
  out('pa_bancada', 760, 200, `<rect x="0" y="4" width="760" height="22" rx="8" fill="#eef2f5" stroke="#7d879c" stroke-width="4"/><rect x="16" y="26" width="728" height="166" fill="#c9d0d8" stroke="#7d879c" stroke-width="4"/>${[0, 1, 2, 3].map((i) => `<rect x="${32 + i * 176}" y="44" width="162" height="130" rx="8" fill="#e3e8ee" stroke="#7d879c" stroke-width="4"/><rect x="${88 + i * 176}" y="58" width="50" height="8" rx="4" fill="#7d879c"/>`).join('')}<rect x="26" y="192" width="708" height="8" fill="#5b6b7a"/>`, '', 2);
  out('pa_tabua', 270, 50, `<ellipse cx="135" cy="28" rx="131" ry="20" fill="#a36a3d" stroke="#5e3418" stroke-width="4"/><ellipse cx="135" cy="23" rx="131" ry="19" fill="#e0aa6c" stroke="#5e3418" stroke-width="4"/>`, '', 2);
  out('pa_massa', 200, 42, `<ellipse cx="100" cy="22" rx="96" ry="17" fill="#d9c08a" stroke="${OL}" stroke-width="4"/><ellipse cx="100" cy="19" rx="94" ry="15" fill="#fff0cf"/><path d="M36 16 Q60 8 90 8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`, '', 2);
  out('pa_suporte', 760, 40, `<rect x="0" y="0" width="760" height="18" rx="5" fill="#9b5a2e" stroke="#5e3418" stroke-width="4"/><path d="M60 18 L60 38 L86 18Z M700 18 L700 38 L674 18Z" fill="#5e3418"/>`, '', 2);
  out('pa_pote', 104, 64, `<path d="M4 6 H100 L92 56 Q91 61 86 61 H18 Q13 61 12 56Z" fill="#dfe6ec" stroke="#5b6b7a" stroke-width="4" stroke-linejoin="round"/><path d="M4 6 H100" stroke="#5b6b7a" stroke-width="8" stroke-linecap="round"/><path d="M20 20 L24 50" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`, '', 2);
  // bandeja de entrega (o pastel posto nela vai para quem pediu) e a comanda na parede
  out('pa_bandeja', 150, 34, `<ellipse cx="75" cy="19" rx="71" ry="12" fill="#8a96a3" ${ol()}/><ellipse cx="75" cy="15" rx="67" ry="10" fill="#e9eef3" stroke="#fff" stroke-width="3"/>`, '', 2);
  out('pa_comanda', 190, 170, `<path d="M6 14 H184 V160 l-14 -8 -15 8 -15 -8 -15 8 -15 -8 -15 8 -15 -8 -15 8 -15 -8 -15 8 -15 -8 -15 8Z" fill="#fffdf4" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><rect x="66" y="2" width="58" height="22" rx="6" fill="#e63946" stroke="${OL}" stroke-width="4"/><text x="95" y="52" font-size="25" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" fill="${OL}">PEDIDO</text>`, '', 2);
  // refresqueira: três sabores (caju, uva, manga); torneiras em x = 40, 105 e 170
  out('pa_refresqueira', 210, 330, `<rect x="14" y="190" width="182" height="138" rx="8" fill="#2e9a4a" stroke="#1d5e2e" stroke-width="5"/><text x="105" y="272" font-size="34" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">SUCO</text>
    <rect x="4" y="120" width="202" height="72" rx="8" fill="#e3e8ee" stroke="#5b6b7a" stroke-width="5"/><rect x="16" y="180" width="178" height="12" rx="4" fill="#5b6b7a"/>
    ${[['#f28c28', 'Caju'], ['#8a4fb8', 'Uva'], ['#ffc12e', 'Manga']].map(([c, n], i) => `<rect x="${11 + i * 65}" y="14" width="58" height="106" rx="10" fill="#e9f6fb" stroke="#5b6b7a" stroke-width="4"/><path d="M${14 + i * 65} 40 h52 v70 q0 7 -7 7 h-38 q-7 0 -7 -7Z" fill="${c}"/><rect x="${15 + i * 65}" y="4" width="50" height="14" rx="5" fill="#5b6b7a"/><text x="${40 + i * 65}" y="84" font-size="${n.length > 4 ? 14 : 17}" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">${n}</text><path d="M${40 + i * 65} 126 v18" stroke="#2b2b2b" stroke-width="12" stroke-linecap="round"/>`).join('')}`, '', 2);
}

// =================================================================== ALTO PARAÍSO
// Chapada dos Veadeiros: cv_ (comum), cc_ (cachoeira), nv_ (aeroporto de naves),
// sj_ (vila de São Jorge) e ed_ (minijogo da estrada).
{
  const OL = '#4a3a30';
  const ol = (w = 4) => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const letra = 'font-weight="900" text-anchor="middle" font-family="Arial, sans-serif"';

  // ---- ao longe: chapadas de pedra, Morro da Baleia e a vereda de buritis (3000x420)
  {
    const r = rng(501);
    const mesa = (x, base, w, h, c, topo = '#a9bb6c') => `<path d="M${x} ${base} L${f(x + w * 0.09)} ${f(base - h * 0.75)} Q${f(x + w * 0.12)} ${base - h} ${f(x + w * 0.2)} ${base - h} L${f(x + w * 0.8)} ${f(base - h * 0.95)} Q${f(x + w * 0.89)} ${f(base - h * 0.95)} ${f(x + w * 0.92)} ${f(base - h * 0.6)} L${x + w} ${base}Z" fill="${c}"/>
      <path d="M${f(x + w * 0.11)} ${f(base - h * 0.86)} Q${f(x + w * 0.5)} ${f(base - h * 0.8)} ${f(x + w * 0.9)} ${f(base - h * 0.82)} L${f(x + w * 0.8)} ${f(base - h * 0.95)} L${f(x + w * 0.2)} ${base - h}Z" fill="${topo}"/>
      ${[...Array(9)].map((_, i) => { const px = x + w * (0.16 + i * 0.085); return `<path d="M${f(px)} ${f(base - h * 0.76)} l${f(4 + r() * 8)} ${f(h * (0.25 + r() * 0.3))}" stroke="#7a5442" stroke-width="5" opacity=".35" stroke-linecap="round"/>`; }).join('')}`;
    let verde = '';
    for (let i = 0; i < 90; i++) verde += `<ellipse cx="${f(r() * 3000)}" cy="${f(312 + r() * 26)}" rx="${f(18 + r() * 22)}" ry="${f(11 + r() * 9)}" fill="${['#7f9f45', '#6f9440', '#92ae52'][i % 3]}"/>`;
    let buritis = '';
    for (let i = 0; i < 16; i++) {
      const x = 1180 + i * 42 + r() * 20, h = 44 + r() * 30;
      buritis += `<g transform="translate(${f(x)} 306)"><path d="M0 0 V${f(-h)}" stroke="#7d705a" stroke-width="5"/>${[-70, -35, 0, 35, 70].map((a) => `<path d="M0 ${f(-h)} v-20" stroke="#4a8a3c" stroke-width="8" stroke-linecap="round" transform="rotate(${a} 0 ${f(-h)})"/>`).join('')}</g>`;
    }
    out('cv_far', 3000, 420, `
      ${mesa(-80, 250, 900, 150, '#b9a7a8', '#a9b79a')}${mesa(2050, 250, 1050, 170, '#b9a7a8', '#a9b79a')}
      <path d="M900 262 Q960 150 1120 128 Q1330 96 1500 150 Q1600 180 1660 200 Q1700 170 1740 176 Q1730 200 1712 216 Q1760 240 1800 262Z" fill="#a98f8a"/>
      <path d="M1000 178 Q1130 122 1330 124 Q1480 130 1600 184 Q1440 150 1300 150 Q1130 152 1000 178Z" fill="#a3b07c"/>
      ${mesa(300, 285, 620, 130, '#b98a6e')}${mesa(2330, 285, 560, 120, '#b98a6e')}
      <path d="M0 270 Q600 246 1200 272 T2300 266 T3000 272 L3000 420 L0 420Z" fill="url(#a)"/>
      <path d="M1080 300 Q1500 288 1960 300 Q1980 314 1500 318 Q1080 314 1080 300Z" fill="#8fca5e"/>${buritis}
      ${verde}<path d="M0 334 Q700 322 1500 336 T3000 332 L3000 420 L0 420Z" fill="url(#b)"/>`,
      lin('a', [[0, '#d2c978'], [1, '#b9be62']]) + lin('b', [[0, '#b5c05c'], [1, '#a3b850']]), 1.35);
  }
  const chao = (name, seed, corpo, defs) => {
    const r = rng(seed);
    let t = '';
    for (let i = 0; i < 210; i++) {
      const x = f(r() * 3000), y = f(16 + r() * 310);
      t += `<path d="M${x} ${y} l-6 -14 M${x} ${y} l1 -18 M${x} ${y} l7 -13" stroke="${['#8a9a3c', '#d1b24c', '#7a9a3a'][i % 3]}" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`;
    }
    for (let i = 0; i < 46; i++) { const x = f(r() * 3000), y = f(14 + r() * 300); t += `<circle cx="${x}" cy="${y}" r="${f(3 + r() * 3)}" fill="${['#fff', '#c77dff', '#ff9ab0', '#ffd23f'][i % 4]}"/>`; }
    out(name, 3000, 330, `<rect width="3000" height="330" fill="url(#g)"/><rect width="3000" height="10" fill="#dfe08a" opacity=".6"/>${t}${corpo(r)}`,
      lin('g', [[0, '#b5c05c'], [1, '#8dac48']]) + (defs || ''), 1.35);
  };
  // rede (atrás de quem deita e na frente): 460x170; ganchos em (6,14) e (454,14)
  const listras = (d, id) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><rect width="460" height="170" fill="#ff8a5c"/>${[...Array(12)].map((_, i) => `<rect x="${i * 40}" y="0" width="${i % 2 ? 12 : 18}" height="170" fill="${['#ffd23f', '#fff6e0', '#2fb5a5'][i % 3]}"/>`).join('')}</g><path d="${d}" fill="none" ${ol()}/>`;
  out('cv_rede_tras', 460, 170, `<path d="M6 14 L70 56 M6 14 L64 80 M454 14 L390 56 M454 14 L396 80" stroke="#fff6e0" stroke-width="5"/>${listras('M60 50 Q230 118 400 50 L404 92 Q230 170 56 92Z', 'l')}`, '', 2);
  out('cv_rede_frente', 460, 170, `${listras('M56 82 Q230 140 404 82 Q380 162 230 166 Q80 162 56 82Z', 'l')}${[...Array(13)].map((_, i) => { const x = 84 + i * 24.4; const y = 158 - Math.abs(i - 6) ** 2 * 1.1; return `<path d="M${f(x)} ${f(y)} v12" stroke="#fff6e0" stroke-width="4" stroke-linecap="round"/>`; }).join('')}`, '', 2);
  // cristal de quartzo (lembrança da Chapada)
  out('item_cristal', 60, 82, `<path d="M14 78 L8 34 L22 12 L34 36 L32 78Z" fill="#e9d5ff" ${ol()}/><path d="M30 78 L32 26 L42 6 L54 28 L50 78Z" fill="#c59bff" ${ol()}/><path d="M22 14 L22 76 M42 10 L41 76" stroke="#fff" stroke-width="3" opacity=".8"/><path d="M6 80 Q30 66 56 80Z" fill="#9a7bd0" ${ol(3)}/>`);

  // ================= cachoeira
  chao('cc_ground', 511, (r) => {
    let lajes = '';
    for (let i = 0; i < 34; i++) { const x = r() * 3000, y = 150 + r() * 160, w = 50 + r() * 70; lajes += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * 0.22)}" fill="${['#cbbba4', '#bda98f', '#d8cab4'][i % 3]}" stroke="#96846c" stroke-width="3"/><path d="M${f(x - w * 0.5)} ${f(y - 3)} q${f(w * 0.3)} -6 ${f(w * 0.6)} 0" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/>`; }
    return lajes;
  });
  // paredão 1180x660, base em y=660; a água cai do vão entre x=480 e x=700
  {
    const r = rng(512);
    const forma = 'M10 660 Q-6 560 40 470 Q24 380 78 300 Q76 210 150 170 Q190 90 290 96 Q360 44 440 66 L486 60 L486 660Z M694 660 L694 62 L760 70 Q850 40 910 100 Q1010 100 1050 190 Q1120 230 1112 330 Q1160 400 1144 500 Q1186 590 1172 660Z';
    let blocos = '';
    for (let i = 0; i < 64; i++) {
      const esq = i % 2 === 0;
      const y = 130 + r() * 490;
      const x = esq ? 60 + r() * 380 : 720 + r() * 380;
      const w = 50 + r() * 80, h = 26 + r() * 30;
      blocos += `<path d="M${f(x)} ${f(y)} l${f(w)} ${f(-6 + r() * 12)} l${f(-4 + r() * 8)} ${f(h)} l${f(-w)} ${f(-4 + r() * 8)}Z" fill="${['#b99b84', '#a5876f', '#c9ad94', '#96796a'][i % 4]}" opacity=".42"/>`;
    }
    const mato = [[100, 300], [220, 120], [400, 76], [330, 330], [830, 60], [980, 130], [1080, 330], [790, 380], [60, 480], [1130, 520]]
      .map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-40 12 Q-34 -16 -10 -10 Q0 -30 18 -12 Q42 -16 42 12Z" fill="#6f9f45" stroke="#456b28" stroke-width="3"/><path d="M-22 10 q-6 24 -2 40 M10 12 q6 30 0 52 M28 10 q6 18 2 32" stroke="#5a8a3a" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join('');
    out('cc_paredao', 1180, 660, `
      <rect x="470" y="70" width="240" height="590" fill="#7f6a5e"/>${[...Array(7)].map((_, i) => `<path d="M480 ${120 + i * 80} q110 ${14 + (i % 3) * 8} 222 0" stroke="#5f4d44" stroke-width="7" fill="none" opacity=".6"/>`).join('')}
      <clipPath id="c"><path d="${forma}"/></clipPath><path d="${forma}" fill="url(#p)"/><g clip-path="url(#c)">${blocos}</g><path d="${forma}" fill="none" ${ol(5)}/>
      <path d="M440 66 Q590 44 760 70 L700 88 Q590 72 486 86Z" fill="#7fc8e8"/>${mato}`,
      lin('p', [[0, '#c4a68e'], [1, '#957868']]), 1.6);
  }
  {
    const W = 1240, H = 190;
    const r = rng(513);
    const pedra = (x, y, a, b, c) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}" stroke="#7a6a5a" stroke-width="3"/><path d="M${f(x - a * 0.5)} ${f(y - b * 0.4)} q${f(a * 0.4)} ${f(-b * 0.3)} ${f(a * 0.8)} 0" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>`;
    const cores = ['#c9bba6', '#b5a48d', '#d8ccb8'];
    let tras = '', brilho = '', frente = '';
    for (let x = 14; x < W - 10; x += 46 + r() * 20) if (x < 470 || x > 770) tras += pedra(x, 26 + r() * 8, 32 + r() * 12, 17 + r() * 6, cores[Math.floor(r() * 3)]);
    for (let i = 0; i < 34; i++) brilho += `<path d="M${f(60 + r() * (W - 140))} ${f(54 + r() * 100)} q13 -5 26 0" stroke="#fff" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round"/>`;
    for (let x = 16; x < W; x += 44 + r() * 18) frente += pedra(x, H - 22 + r() * 6, 32 + r() * 12, 16 + r() * 5, cores[Math.floor(r() * 3)]);
    out('cc_poco', W, H, `<path d="M26 28 H${W - 26} Q${W} 100 ${W - 10} ${H - 24} H10 Q0 100 26 28Z" fill="url(#w)"/><ellipse cx="620" cy="50" rx="210" ry="24" fill="#fff" opacity=".45"/>${brilho}${tras}`,
      lin('w', [[0, '#2f9fb0'], [1, '#7fdccf']]), 1.6);
    out('cc_poco_frente', W, H, frente, '', 1.6);
  }
  // pedra do pulo: 380x340, base em y=340, topo em y≈24 (a ponta fica à esquerda)
  out('cc_pedra', 380, 340, `<path d="M100 338 Q74 250 104 170 Q60 110 14 62 Q4 30 40 26 L250 20 Q330 26 344 110 Q374 210 366 338Z" fill="url(#p)" ${ol(5)}/>
    <path d="M22 46 Q140 30 316 52" stroke="#fff" stroke-width="7" fill="none" opacity=".4" stroke-linecap="round"/><path d="M130 180 q60 -14 110 6 M150 250 q80 -10 150 6 M250 90 q40 20 50 60" stroke="#7a5f50" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>
    <path d="M300 338 q-6 -60 20 -70 q34 -4 40 70Z" fill="#6f9f45" stroke="#456b28" stroke-width="3"/>`, lin('p', [[0, '#cdb49c'], [1, '#96796a']]), 1.8);
  out('cc_pedrinha', 200, 90, `<path d="M8 88 Q2 40 50 26 Q100 0 152 22 Q200 40 194 88Z" fill="#b5a48d" ${ol()}/><path d="M50 40 q40 -20 84 -6" stroke="#fff" stroke-width="6" fill="none" opacity=".45" stroke-linecap="round"/>`, '', 2);
  const sapo = (canta) => `<ellipse cx="24" cy="62" rx="18" ry="10" fill="#4f9a45" ${ol()}/><ellipse cx="86" cy="62" rx="18" ry="10" fill="#4f9a45" ${ol()}/>
    <path d="M18 60 Q14 26 55 24 Q96 26 92 60 Q74 74 55 74 Q36 74 18 60Z" fill="#6cbf4f" ${ol()}/>${canta ? `<ellipse cx="55" cy="64" rx="28" ry="17" fill="#f3f0b0" ${ol(3)}/>` : '<path d="M34 58 Q55 68 76 58" stroke="#2f5a2a" stroke-width="4" fill="none" stroke-linecap="round"/>'}
    <circle cx="36" cy="22" r="13" fill="#6cbf4f" ${ol()}/><circle cx="74" cy="22" r="13" fill="#6cbf4f" ${ol()}/><circle cx="36" cy="21" r="7" fill="#fff"/><circle cx="74" cy="21" r="7" fill="#fff"/><circle cx="37" cy="21" r="4" fill="#222"/><circle cx="73" cy="21" r="4" fill="#222"/>`;
  out('cc_sapo1', 110, 80, sapo(false), '', 2);
  out('cc_sapo2', 110, 80, sapo(true), '', 2);
  out('cc_placa', 300, 220, `<rect x="44" y="110" width="16" height="110" fill="#7f5530" ${ol(3)}/><rect x="240" y="110" width="16" height="110" fill="#7f5530" ${ol(3)}/><rect x="8" y="8" width="284" height="118" rx="14" fill="#f4e6c4" ${ol(5)}/>
    <text x="150" y="56" font-size="34" ${letra} fill="#0e6f9f">CACHOEIRA</text><text x="150" y="94" font-size="20" ${letra} fill="#5b7a2a">Chapada dos Veadeiros</text>`, '', 2);
  out('cc_toalha', 330, 90, `<path d="M46 10 H284 L326 82 H4Z" fill="#fff" ${ol()}/><clipPath id="t"><path d="M46 10 H284 L326 82 H4Z"/></clipPath><g clip-path="url(#t)" fill="#e63946" opacity=".75">${[0, 1, 2, 3, 4].map((i) => `<path d="M${50 + i * 52} 0 h24 l${f((i - 2) * 9)} 90 h-32Z"/>`).join('')}<rect y="26" width="330" height="14"/><rect y="56" width="330" height="16"/></g>
    <g transform="translate(232 -2)"><path d="M4 26 H84 L76 66 H12Z" fill="#c98a52" ${ol()}/><path d="M14 26 Q44 -14 74 26" fill="none" ${ol(6)}/><path d="M12 40 H76 M14 52 H74" stroke="#8a5a32" stroke-width="3"/></g>`, '', 2);

  // ================= aeroporto de naves
  chao('nv_ground', 521, () => `
    <path d="M0 176 H3000 V262 H0Z" fill="#c9ccd6"/><path d="M0 176 H3000 M0 262 H3000" stroke="#9aa0b0" stroke-width="5"/>
    <ellipse cx="1650" cy="206" rx="600" ry="104" fill="#b9bdca" stroke="#8a90a2" stroke-width="7"/><ellipse cx="1650" cy="206" rx="540" ry="88" fill="none" stroke="#ffd23f" stroke-width="9" stroke-dasharray="40 24"/>
    <ellipse cx="1650" cy="206" rx="330" ry="52" fill="#cfd3de" stroke="#6a4fc4" stroke-width="8"/>
    <g transform="translate(1650 212) scale(1 .42)"><path d="M-70 40 Q-70 -60 0 -60 Q70 -60 70 40Z" fill="none" stroke="#6a4fc4" stroke-width="16"/><ellipse cx="0" cy="40" rx="140" ry="34" fill="none" stroke="#6a4fc4" stroke-width="16"/></g>`);
  // prédio em forma de disco voador: 820x560, base em y=560, porta em x=410
  out('nv_terminal', 820, 560, `
    <path d="M190 560 L250 330 M630 560 L570 330" ${ol(34)}/><path d="M190 560 L250 330 M630 560 L570 330" stroke="#aab2cc" stroke-width="24" stroke-linecap="round"/>
    <path d="M300 556 L320 320 H500 L520 556Z" fill="#dfe3ee" ${ol(5)}/><rect x="352" y="404" width="116" height="152" rx="50" fill="#5a4a9a" ${ol(5)}/><rect x="366" y="420" width="88" height="136" rx="40" fill="#9be8ff"/><path d="M410 420 V556" stroke="#5a4a9a" stroke-width="5"/>
    <path d="M250 190 Q256 40 410 36 Q564 40 570 190Z" fill="url(#v)" ${ol(5)}/><path d="M300 170 Q306 80 380 62" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M410 36 V12" ${ol(6)}/><circle cx="410" cy="12" r="10" fill="#ff4d6a" ${ol(3)}/>
    <path d="M14 262 Q60 180 410 176 Q760 180 806 262 Q760 346 410 350 Q60 346 14 262Z" fill="url(#d)" ${ol(5)}/>
    <path d="M40 244 Q200 200 410 198 Q620 200 780 244" stroke="#fff" stroke-width="8" fill="none" opacity=".6"/>
    <rect x="156" y="232" width="508" height="66" rx="33" fill="#2b2360" ${ol()}/><text x="410" y="277" font-size="34" ${letra} fill="#b9ff8a">AEROPORTO DE NAVES</text>
    ${[80, 120, 700, 740].map((x, i) => `<circle cx="${x}" cy="266" r="13" fill="${['#ffd23f', '#ff6b8a', '#7ed957', '#6cc6ee'][i]}" ${ol(3)}/>`).join('')}`,
    lin('v', [[0, '#d9f4ff'], [1, '#8fd0ee']]) + lin('d', [[0, '#d3d9ea'], [1, '#939cbd']]), 1.7);
  out('nv_antena', 160, 380, `<path d="M20 376 L74 60 H86 L140 376" fill="none" ${ol(16)}/><path d="M20 376 L74 60 H86 L140 376 M40 260 H120 M54 180 H106 M34 300 L112 220 M126 300 L52 220" fill="none" stroke="#c9ccd6" stroke-width="8"/><rect x="60" y="40" width="40" height="36" rx="8" fill="#6a4fc4" ${ol()}/>`, '', 1.8);
  out('nv_prato', 230, 210, `<path d="M30 20 Q10 160 150 196 Z" fill="#eef1f8" ${ol(5)}/><path d="M30 20 L150 196 Q110 80 30 20Z" fill="#b9c2da" ${ol(5)}/><path d="M92 106 L186 50" ${ol(9)}/><circle cx="190" cy="46" r="14" fill="#ff4d6a" ${ol()}/>`, '', 1.8);
  out('nv_painel', 400, 330, `<rect x="60" y="180" width="18" height="150" fill="#8a90a2" ${ol(3)}/><rect x="322" y="180" width="18" height="150" fill="#8a90a2" ${ol(3)}/><rect x="6" y="6" width="388" height="206" rx="20" fill="#2b2360" ${ol(6)}/><rect x="24" y="58" width="352" height="136" rx="12" fill="#120d33"/>
    <text x="200" y="44" font-size="26" ${letra} fill="#ffd23f">PRÓXIMO VOO</text>`, '', 2);
  out('nv_placa', 180, 260, `<rect x="82" y="130" width="16" height="130" fill="#9aa0b0" ${ol(3)}/><rect x="28" y="28" width="124" height="124" rx="14" fill="#ffd23f" ${ol(6)} transform="rotate(45 90 90)"/>
    <path d="M56 104 Q58 88 90 88 Q122 88 124 104 Q90 122 56 104Z" fill="#2b2340"/><path d="M70 88 Q72 60 90 60 Q108 60 110 88Z" fill="#2b2340"/><path d="M76 118 L66 142 M104 118 L114 142 M90 120 V144" stroke="#2b2340" stroke-width="6" stroke-linecap="round"/>`, '', 2);
  // disco voador: 1040x540, pés no chão em y=530. Fundo (bancos) + frente (vidro e casco)
  const CUPULA = 'M160 340 Q150 22 520 18 Q890 22 880 340Z';
  out('nv_nave_fundo', 1040, 540, `<path d="${CUPULA}" fill="#d5efff" ${ol(6)}/><path d="M176 330 Q200 230 520 226 Q840 230 864 330Z" fill="#8a7fd0"/>
    ${[290, 410, 530, 650].map((x) => `<rect x="${x - 50}" y="196" width="100" height="140" rx="30" fill="#ff8fb1" ${ol()}/>`).join('')}<path d="M810 330 V270 L850 250" fill="none" ${ol(12)}/><circle cx="850" cy="248" r="13" fill="#e63946" ${ol()}/>`, '', 1.7);
  out('nv_nave', 1040, 540, `
    <path d="M250 440 L210 524 M790 440 L830 524 M520 450 V520" ${ol(26)}/><path d="M250 440 L210 524 M790 440 L830 524 M520 450 V520" stroke="#c9ccd6" stroke-width="16" stroke-linecap="round"/>
    ${[[210, 526], [830, 526], [520, 526]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="40" ry="12" fill="#8a90a2" ${ol()}/>`).join('')}
    <path d="${CUPULA}" fill="#8fd8ff" opacity=".2"/><path d="${CUPULA}" fill="none" ${ol(6)}/><path d="M206 270 Q224 110 380 60" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" opacity=".75"/><path d="M212 310 v2" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".75"/>
    <path d="M14 388 Q70 312 520 308 Q970 312 1026 388 Q970 470 520 476 Q70 470 14 388Z" fill="url(#d)" ${ol(6)}/>
    <path d="M56 372 Q220 332 520 330 Q820 332 984 372" stroke="#fff" stroke-width="10" fill="none" opacity=".65"/><path d="M250 460 Q520 506 790 460 Q700 500 520 502 Q340 500 250 460Z" fill="#5a4a9a" ${ol()}/>`,
    lin('d', [[0, '#dfe4f4'], [0.5, '#aab3d4'], [1, '#7f88b4']]), 1.7);
  // ETs: 130x180, dois quadros de andar
  const et = (k, corpo = '#7ed957', roupa = '#ff8fb1') => `<path d="M50 140 L${k ? 40 : 56} 174 M80 140 L${k ? 90 : 74} 174" ${ol(16)}/><path d="M50 140 L${k ? 40 : 56} 174 M80 140 L${k ? 90 : 74} 174" stroke="${corpo}" stroke-width="9" stroke-linecap="round"/>
    <path d="M42 112 L${k ? 14 : 20} ${k ? 104 : 136} M88 112 L${k ? 118 : 110} ${k ? 136 : 104}" ${ol(15)}/><path d="M42 112 L${k ? 14 : 20} ${k ? 104 : 136} M88 112 L${k ? 118 : 110} ${k ? 136 : 104}" stroke="${corpo}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 100 Q65 90 90 100 L94 146 Q65 158 36 146Z" fill="${roupa}" ${ol()}/><circle cx="65" cy="124" r="9" fill="#ffd23f" ${ol(3)}/>
    <path d="M46 26 Q38 8 26 10 M84 26 Q92 8 104 10" fill="none" ${ol(5)}/><circle cx="24" cy="10" r="8" fill="#ffd23f" ${ol(3)}/><circle cx="106" cy="10" r="8" fill="#ffd23f" ${ol(3)}/>
    <path d="M10 56 Q10 20 65 18 Q120 20 120 56 Q118 98 65 104 Q12 98 10 56Z" fill="${corpo}" ${ol()}/>
    <ellipse cx="42" cy="60" rx="15" ry="19" fill="#2b2340" transform="rotate(-14 42 60)"/><ellipse cx="88" cy="60" rx="15" ry="19" fill="#2b2340" transform="rotate(14 88 60)"/><circle cx="47" cy="53" r="5" fill="#fff"/><circle cx="93" cy="53" r="5" fill="#fff"/><path d="M54 86 Q65 95 76 86" stroke="#2f5a2a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  out('nv_et1', 130, 180, et(0), '', 2);
  out('nv_et2', 130, 180, et(1), '', 2);
  out('nv_etb1', 130, 180, et(0, '#7bdcff', '#ff9f43'), '', 2);
  out('nv_etb2', 130, 180, et(1, '#7bdcff', '#ff9f43'), '', 2);
  out('nv_vaca', 260, 180, `<path d="M66 110 V172 M96 116 V172 M176 116 V172 M204 110 V172" ${ol(20)}/><path d="M66 110 V170 M96 116 V170 M176 116 V170 M204 110 V170" stroke="#fff" stroke-width="12"/>
    <path d="M44 66 Q50 44 90 44 H196 Q226 46 224 86 Q222 126 190 126 H80 Q44 124 44 66Z" fill="#fff" ${ol(5)}/><path d="M96 46 Q92 82 122 78 Q146 74 140 46Z M184 124 Q176 96 200 90 Q222 88 222 100 Q216 126 184 124Z" fill="#4a3a30"/><ellipse cx="150" cy="126" rx="22" ry="12" fill="#ffb3c1" ${ol(3)}/>
    <path d="M46 70 Q24 90 30 122" fill="none" ${ol(6)}/><path d="M196 30 Q190 10 200 6 M236 30 Q246 12 238 6" fill="none" ${ol(6)}/><path d="M182 44 Q188 22 216 22 Q246 22 250 46 L244 78 Q216 98 190 78Z" fill="#fff" ${ol(5)}/><ellipse cx="218" cy="78" rx="28" ry="17" fill="#ffb3c1" ${ol()}/><circle cx="208" cy="77" r="4" fill="${OL}"/><circle cx="228" cy="77" r="4" fill="${OL}"/><circle cx="204" cy="50" r="5" fill="#222"/><circle cx="234" cy="50" r="5" fill="#222"/>`, '', 2);
  // astros da viagem pelo espaço
  out('nv_lua', 320, 320, `<circle cx="160" cy="160" r="150" fill="url(#p)" ${ol(6)}/>${[[110, 100, 34], [210, 130, 24], [150, 210, 40], [230, 220, 20], [80, 180, 18]].map(([x, y, q]) => `<ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q * 0.8}" fill="#c3c6d2" stroke="#a5a9b8" stroke-width="4"/>`).join('')}`, rad('p', [[0, '#ffffff'], [1, '#d9dce6']], 0.4, 0.35, 0.7), 1.5);
  out('nv_marte', 320, 320, `<circle cx="160" cy="160" r="150" fill="url(#p)" ${ol(6)}/><path d="M30 120 Q100 90 170 116 T296 110 M20 190 Q110 160 180 196 T306 180 M60 260 Q140 230 250 256" stroke="#a8482a" stroke-width="13" fill="none" opacity=".6" stroke-linecap="round"/><path d="M110 22 Q160 44 212 22 Q160 4 110 22Z" fill="#fff"/>`, rad('p', [[0, '#ff9a6b'], [1, '#d9603a']], 0.4, 0.35, 0.7), 1.5);
  out('nv_saturno', 520, 320, `<path d="M20 200 Q0 150 260 130 Q520 100 500 130 " fill="none" stroke="#e8c48a" stroke-width="20" opacity=".7"/><circle cx="260" cy="160" r="122" fill="url(#p)" ${ol(6)}/><path d="M146 130 Q260 160 374 122 M146 190 Q260 220 372 182" stroke="#d99a4a" stroke-width="12" fill="none" opacity=".6"/>
    <path d="M20 200 Q40 246 262 208 Q500 168 502 126" fill="none" ${ol(30)}/><path d="M20 200 Q40 246 262 208 Q500 168 502 126" fill="none" stroke="#f3d9a4" stroke-width="20" stroke-linecap="round"/>`, rad('p', [[0, '#ffe3a8'], [1, '#f0b860']], 0.4, 0.35, 0.7), 1.5);

  // ================= vila de São Jorge
  chao('sj_ground', 531, (r) => {
    let t = '<path d="M0 118 Q800 106 1600 120 T3000 114 V318 Q2200 330 1500 316 T0 322Z" fill="url(#t)"/><path d="M0 118 Q800 106 1600 120 T3000 114" stroke="#b5623a" stroke-width="6" fill="none" opacity=".7"/>';
    for (let i = 0; i < 150; i++) t += `<ellipse cx="${f(r() * 3000)}" cy="${f(134 + r() * 170)}" rx="${f(3 + r() * 8)}" ry="${f(2 + r() * 3)}" fill="${['#e8b48c', '#a8552f', '#f0d0b0'][i % 3]}" opacity=".7"/>`;
    return t;
  }, lin('t', [[0, '#dc8a58'], [1, '#c8703f']]));
  const telhado = (x, y, w, h, c = '#c0582f') => { let t = `<path d="M${x} ${y + h} L${x + 40} ${y} H${x + w - 40} L${x + w} ${y + h}Z" fill="${c}" ${ol(5)}/>`; for (let i = 1; i < w / 30; i++) t += `<path d="M${f(x + 40 + ((w - 80) * i) / (w / 30))} ${y + 4} L${f(x + (w * i) / (w / 30))} ${y + h - 4}" stroke="#8e3a1c" stroke-width="3" opacity=".6"/>`; return t; };
  const janela = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffe9a8" ${ol()}/><path d="M${x + w / 2} ${y} V${y + h}" ${ol(3)}/><rect x="${x - w * 0.42}" y="${y - 3}" width="${w * 0.4}" height="${h + 6}" fill="${c}" ${ol()}/><rect x="${x + w * 1.02}" y="${y - 3}" width="${w * 0.4}" height="${h + 6}" fill="${c}" ${ol()}/><path d="M${x - 6} ${y + h + 8} h${w + 12}" ${ol(9)}/>${[0, 1, 2].map((i) => `<circle cx="${x + 8 + i * (w - 16) / 2}" cy="${y + h}" r="8" fill="${['#ff6b8a', '#ffd23f', '#fff'][i]}" ${ol(2)}/>`).join('')}`;
  const porta = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" ${ol(5)}/><path d="M${x + w / 2} ${y} V${y + h}" ${ol(3)}/><circle cx="${x + w / 2 + 10}" cy="${y + h * 0.55}" r="5" fill="#ffd23f"/>`;
  const faixa = (x, y, w, c) => `<rect x="${x}" y="${y}" width="${w}" height="34" fill="${c}" ${ol(4)}/>`;
  out('sj_casa1', 420, 350, `<rect x="24" y="110" width="372" height="236" fill="#ffd166" ${ol(5)}/>${faixa(24, 312, 372, '#2f7de1')}${telhado(2, 22, 416, 96)}${porta(170, 176, 80, 170, '#2f7de1')}${janela(72, 176, 52, 62, '#2f7de1')}${janela(304, 176, 52, 62, '#2f7de1')}`, '', 1.7);
  out('sj_casa2', 420, 350, `<rect x="24" y="110" width="372" height="236" fill="#9fdccb" ${ol(5)}/>${faixa(24, 312, 372, '#e8746a')}${telhado(2, 22, 416, 96, '#a8482a')}${porta(52, 176, 80, 170, '#e8746a')}${janela(196, 176, 52, 62, '#e8746a')}${janela(320, 176, 46, 62, '#e8746a')}`, '', 1.7);
  out('sj_igreja', 380, 540, `<rect x="60" y="230" width="260" height="306" fill="#fffdf4" ${ol(5)}/>${faixa(60, 502, 260, '#2f7de1')}<path d="M34 240 L190 110 L346 240Z" fill="#c0582f" ${ol(5)}/><path d="M96 232 L190 154 L284 232Z" fill="#fffdf4" ${ol(4)}/>
    <rect x="150" y="70" width="80" height="80" fill="#fffdf4" ${ol(5)}/><path d="M136 74 L190 28 L244 74Z" fill="#c0582f" ${ol(5)}/><path d="M170 148 V112 Q190 86 210 112 V148Z" fill="#7a5a46" ${ol(4)}/><path d="M190 28 V4 M180 13 H200" ${ol(6)}/>
    <circle cx="190" cy="204" r="19" fill="#8fd3ff" ${ol(4)}/><path d="M150 536 V390 Q190 336 230 390 V536Z" fill="#2f7de1" ${ol(5)}/><path d="M190 364 V536" ${ol(3)}/>
    ${[92, 258].map((x) => `<path d="M${x} 400 V346 Q${x + 15} 318 ${x + 30} 346 V400Z" fill="#ffe9a8" ${ol(4)}/>`).join('')}`, '', 1.7);
  out('sj_sino', 44, 46, `<path d="M6 36 Q12 32 12 18 Q12 5 22 5 Q32 5 32 18 Q32 32 38 36Z" fill="#fcbd1e" ${ol()}/><circle cx="22" cy="39" r="5" fill="#a36a1d"/>`, '', 2);
  out('sj_sorveteria', 440, 390, `<rect x="30" y="120" width="380" height="266" fill="#ffc2d8" ${ol(5)}/><rect x="60" y="196" width="210" height="104" fill="#fff6e0" ${ol(5)}/><rect x="46" y="296" width="238" height="24" rx="8" fill="#c98a52" ${ol(5)}/>
    ${[['#ffd23f', 90], ['#b07ae0', 140], ['#7ed957', 190], ['#ff8a5c', 240]].map(([c, x]) => `<path d="M${x - 12} 262 L${x} 292 L${x + 12} 262Z" fill="#e0aa6c" ${ol(3)}/><circle cx="${x}" cy="252" r="15" fill="${c}" ${ol(3)}/>`).join('')}
    ${porta(310, 196, 72, 190, '#ff5f8f')}<path d="M14 150 L46 104 H394 L426 150Z" fill="#fff" ${ol(5)}/>${[0, 1, 2, 3].map((i) => `<path d="M${54 + i * 96} 106 h40 l-4 42 h-46Z" fill="#ff5f8f" opacity=".9"/>`).join('')}<path d="M14 150 q26 26 52 0 q26 26 52 0 q26 26 51 0 q26 26 52 0 q26 26 51 0 q26 26 52 0 q26 26 51 0 q26 26 51 0" fill="#fff" ${ol(4)}/>
    <rect x="70" y="20" width="300" height="72" rx="20" fill="#7a3f9a" ${ol(5)}/><text x="220" y="51" font-size="27" ${letra} fill="#fff">SORVETES</text><text x="220" y="78" font-size="20" ${letra} fill="#ffe28a">DO CERRADO</text><path d="M110 92 V106 M330 92 V106" ${ol(6)}/>`, '', 1.7);
  out('sj_banca', 380, 330, `<rect x="36" y="80" width="14" height="246" fill="#8a5a32" ${ol(3)}/><rect x="330" y="80" width="14" height="246" fill="#8a5a32" ${ol(3)}/><rect x="16" y="216" width="348" height="108" rx="6" fill="#6a4fc4" ${ol(5)}/><rect x="6" y="202" width="368" height="24" rx="8" fill="#c98a52" ${ol(5)}/>
    ${[['#e9d5ff', 60], ['#ffb3d1', 112], ['#9be8ff', 166], ['#b9ff8a', 220], ['#ffd23f', 272], ['#e9d5ff', 322]].map(([c, x], i) => `<path d="M${x - 16} 204 L${x - 18} ${172 - (i % 2) * 14} L${x - 6} ${150 - (i % 2) * 14} L${x + 6} ${170 - (i % 2) * 14} L${x + 14} 182 L${x + 14} 204Z" fill="${c}" ${ol(4)}/>`).join('')}
    <text x="190" y="284" font-size="36" ${letra} fill="#fff">CRISTAIS</text><path d="M4 92 L44 22 H336 L376 92Z" fill="#fff6e0" ${ol(5)}/>${[0, 1, 2].map((i) => `<path d="M${70 + i * 100} 24 h48 l${(i - 1) * 9 + 4} 66 h-58Z" fill="#8a5cd6" opacity=".85"/>`).join('')}`, '', 1.7);
  out('sj_pousada', 760, 440, `<rect x="40" y="130" width="680" height="306" fill="#fff0cf" ${ol(5)}/>${faixa(40, 402, 680, '#3fae6a')}${porta(90, 246, 84, 190, '#3fae6a')}${janela(250, 226, 58, 66, '#3fae6a')}${janela(590, 226, 58, 66, '#3fae6a')}
    <rect x="366" y="196" width="150" height="44" rx="8" fill="#3fae6a" ${ol(4)}/><text x="441" y="226" font-size="26" ${letra} fill="#fff">POUSADA</text>
    ${telhado(4, 20, 752, 124)}<rect x="8" y="140" width="744" height="16" fill="#8a5a32" ${ol(4)}/>${[22, 206, 720].map((x) => `<rect x="${x}" y="150" width="18" height="288" fill="#a36a3d" ${ol(4)}/>`).join('')}`, '', 1.7);
  out('sj_fogueira', 190, 80, `<ellipse cx="95" cy="60" rx="90" ry="18" fill="#8a5a46"/>${[14, 48, 142, 176].map((x) => `<ellipse cx="${x}" cy="62" rx="18" ry="12" fill="#b9b2a8" ${ol()}/>`).join('')}<path d="M36 60 L150 26 M154 60 L40 26" ${ol(28)}/><path d="M36 60 L150 26 M154 60 L40 26" stroke="#9b6236" stroke-width="18" stroke-linecap="round"/><ellipse cx="80" cy="68" rx="20" ry="11" fill="#cfc8bd" ${ol()}/><ellipse cx="116" cy="69" rx="19" ry="11" fill="#b9b2a8" ${ol()}/>`, '', 2);
  const fogo = (a, b) => `<path d="M80 176 Q6 170 14 104 Q${18 + a} 84 34 ${66 + b} Q44 92 54 84 Q48 40 ${84 + a} ${10 + b} Q88 54 108 72 Q118 ${54 - b} 124 ${44 + b} Q152 90 146 118 Q144 172 80 176Z" fill="#ff7a1a" stroke="#d9480f" stroke-width="4"/><path d="M80 174 Q38 168 44 126 Q62 134 ${70 - a} 90 Q104 110 ${108 + a} 134 Q112 170 80 174Z" fill="#ffd23f"/><path d="M80 174 Q62 168 66 146 Q80 130 90 148 Q98 168 80 174Z" fill="#fff6c4"/>`;
  out('sj_fogo1', 160, 180, fogo(0, 0), '', 2);
  out('sj_fogo2', 160, 180, fogo(8, 14), '', 2);
  out('sj_tronco', 250, 76, `<rect x="6" y="14" width="238" height="50" rx="25" fill="#9b6236" ${ol(5)}/><ellipse cx="30" cy="39" rx="22" ry="25" fill="#e0b98a" ${ol(5)}/><ellipse cx="30" cy="39" rx="11" ry="13" fill="none" stroke="#a36a3d" stroke-width="4"/><path d="M76 30 h60 M100 48 h90 M168 28 h44" stroke="#6b3f1e" stroke-width="5" stroke-linecap="round" opacity=".6"/>`, '', 2);
  out('sj_telescopio', 230, 270, `<path d="M112 130 L58 266 M112 130 L166 266 M112 130 V262" ${ol(14)}/><path d="M112 130 L58 266 M112 130 L166 266 M112 130 V262" stroke="#c98a52" stroke-width="7" stroke-linecap="round"/><g transform="rotate(-32 112 118)"><rect x="24" y="94" width="150" height="46" rx="10" fill="#6a4fc4" ${ol(5)}/><rect x="164" y="84" width="40" height="66" rx="8" fill="#8f78e0" ${ol(5)}/><rect x="2" y="106" width="28" height="24" rx="5" fill="#2b2340" ${ol(4)}/></g>`, '', 2);
  out('sj_placa', 300, 230, `<rect x="140" y="120" width="18" height="110" fill="#7f5530" ${ol(3)}/><path d="M8 14 H262 L294 68 L262 122 H8Z" fill="#c0582f" ${ol(6)}/><text x="138" y="56" font-size="25" ${letra} fill="#ffe28a">VILA DE</text><text x="138" y="96" font-size="38" ${letra} fill="#fff">SÃO JORGE</text>`, '', 2);
  // vira-lata caramelo, 4 quadros: 220x170
  const cao = (a, b, rabo) => `<path d="M62 100 L${62 + a} 160 M84 104 L${84 - a} 160 M146 104 L${146 + b} 160 M166 100 L${166 - b} 160" ${ol(19)}/><path d="M62 100 L${62 + a} 158 M84 104 L${84 - a} 158 M146 104 L${146 + b} 158 M166 100 L${166 - b} 158" stroke="#d99a4e" stroke-width="11" stroke-linecap="round"/>
    <path d="M52 82 Q26 ${70 - rabo} 22 ${44 - rabo}" fill="none" ${ol(17)}/><path d="M52 82 Q26 ${70 - rabo} 22 ${44 - rabo}" fill="none" stroke="#d99a4e" stroke-width="9" stroke-linecap="round"/>
    <path d="M44 88 Q46 66 80 66 H146 Q180 66 178 96 Q174 124 146 122 H78 Q46 122 44 88Z" fill="#d99a4e" ${ol()}/><path d="M80 120 Q112 104 146 121Z" fill="#f3d9a8"/>
    <path d="M140 60 Q140 20 172 20 Q196 20 200 42 L214 54 Q218 70 200 74 Q190 92 164 90 Q142 86 140 60Z" fill="#d99a4e" ${ol()}/><path d="M188 58 Q206 48 214 58 Q214 72 200 74 Q188 74 188 58Z" fill="#f3d9a8"/><ellipse cx="211" cy="54" rx="7" ry="6" fill="#2b2340"/><circle cx="184" cy="44" r="5" fill="#2b2340"/><circle cx="186" cy="42" r="1.8" fill="#fff"/><path d="M150 28 Q132 34 136 66 Q150 74 160 54 Q166 36 150 28Z" fill="#a8682a" ${ol()}/><path d="M192 74 q4 12 12 4" fill="#ff6b8a" ${ol(3)}/><path d="M146 88 Q160 98 176 90" stroke="#e63946" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  [[14, -10, 0], [2, 2, 8], [-12, 12, 0], [2, -2, 8]].forEach(([a, b, q], i) => out(`sj_cao${i + 1}`, 220, 170, cao(a, b, q), '', 2));

  // ================= estrada (carros vistos de trás e de frente; lataria tingível)
  const lataria = (d) => `<path d="${d}" fill="url(#k)" stroke="#5a5a5a" stroke-width="5" stroke-linejoin="round"/>`;
  const LAT = lin('k', [[0, '#ffffff'], [0.5, '#ededed'], [1, '#bdbdbd']]);
  const FORMA = 'M36 228 Q20 222 20 190 L24 140 Q28 118 58 108 L88 46 Q96 28 124 26 H236 Q264 28 272 46 L302 108 Q332 118 336 140 L340 190 Q340 222 324 228Z';
  const pneus = `<rect x="34" y="206" width="56" height="48" rx="10" fill="#2b2733" stroke="#17141d" stroke-width="4"/><rect x="270" y="206" width="56" height="48" rx="10" fill="#2b2733" stroke="#17141d" stroke-width="4"/>`;
  out('ed_carro', 360, 256, lataria(FORMA), LAT, 2);
  out('ed_carro_det', 360, 256, `${pneus}<path d="M88 104 L108 56 Q112 48 124 47 H236 Q248 48 252 56 L272 104Z" fill="#9fdcf5" ${ol(5)}/><path d="M118 96 L134 56 M150 96 L162 56" stroke="#fff" stroke-width="7" opacity=".7" stroke-linecap="round"/>
    <path d="M40 136 h52 v30 h-54Z M268 136 h52 l2 30 h-54Z" fill="#ff4a4a" ${ol(4)}/><rect x="130" y="150" width="100" height="36" rx="5" fill="#fff" ${ol(4)}/><text x="180" y="177" font-size="24" ${letra} fill="#2b2340">BSB 60</text>
    <rect x="28" y="196" width="304" height="26" rx="12" fill="#e3e6ee" ${ol(4)}/><g transform="translate(0 3)"><path d="M104 28 H256" ${ol(7)}/><rect x="118" y="-2" width="58" height="28" rx="6" fill="#ff9f43" ${ol(4)}/><rect x="184" y="2" width="56" height="24" rx="6" fill="#2fb5a5" ${ol(4)}/></g>`, '', 2);
  // outros modelos para escolher (de trás): cada um é a lataria tingível + os detalhes por cima
  const chapa = (y, txt, cor = '#2b2340') => `<rect x="130" y="${y}" width="100" height="34" rx="5" fill="#fff" ${ol(4)}/><text x="180" y="${y + 26}" font-size="24" ${letra} fill="${cor}">${txt}</text>`;
  const brilho = (x, y, h) => `<path d="M${x} ${y + h} L${x + h * 0.4} ${y} M${x + 32} ${y + h} L${x + 32 + h * 0.3} ${y + h * 0.25}" stroke="#fff" stroke-width="7" opacity=".7" stroke-linecap="round"/>`;
  // elétrico: hatch redondinho, teto preto e lanterna que atravessa a traseira
  out('ed_eletrico', 360, 256, lataria('M34 230 Q16 224 16 188 Q16 134 48 112 L78 58 Q92 28 128 24 H232 Q268 28 282 58 L312 112 Q344 134 344 188 Q344 224 326 230Z'), LAT, 2);
  out('ed_eletrico_det', 360, 256, `${pneus}<path d="M74 66 L78 58 Q92 28 128 24 H232 Q268 28 282 58 L286 66 Q180 50 74 66Z" fill="#2b2733" ${ol(5)}/><path d="M84 110 L104 72 Q108 66 122 65 H238 Q252 66 256 72 L276 110Z" fill="#9fdcf5" ${ol(5)}/>${brilho(114, 74, 28)}
    <rect x="26" y="124" width="308" height="24" rx="12" fill="#ff4a4a" ${ol(4)}/><path d="M42 135 H318" stroke="#ffd0d0" stroke-width="5" stroke-linecap="round"/>${chapa(158, 'BSB 0', '#14803f')}
    <circle cx="290" cy="176" r="19" fill="#7ed957" ${ol(4)}/><path d="M294 162 L281 179 H290 L286 191 L300 173 H291Z" fill="#fff" stroke="#2b2340" stroke-width="2" stroke-linejoin="round"/>
    <path d="M30 202 H330 Q330 226 312 226 H48 Q30 226 30 202Z" fill="#3a3f4c" ${ol(4)}/><path d="M56 213 H304" stroke="#5ce0c8" stroke-width="6" stroke-linecap="round"/>`, '', 2);
  // fusquinha
  out('ed_fusca', 360, 256, lataria('M40 230 Q20 226 20 196 Q20 156 54 146 Q66 120 84 112 Q96 32 180 26 Q264 32 276 112 Q294 120 306 146 Q340 156 340 196 Q340 226 320 230Z'), LAT, 2);
  out('ed_fusca_det', 360, 256, `${pneus}<path d="M116 100 Q118 54 180 52 Q242 54 244 100Z" fill="#9fdcf5" ${ol(5)}/>${brilho(142, 64, 28)}<path d="M108 200 Q104 122 180 118 Q256 122 252 200" fill="none" ${ol(4)}/><path d="M150 132 h60 M144 142 h72" ${ol(4)}/>${chapa(154, 'BSB 60')}
    <path d="M54 146 Q88 154 92 200 M306 146 Q272 154 268 200" fill="none" ${ol(4)}/><ellipse cx="58" cy="174" rx="17" ry="21" fill="#ff4a4a" ${ol(4)}/><ellipse cx="302" cy="174" rx="17" ry="21" fill="#ff4a4a" ${ol(4)}/><circle cx="58" cy="168" r="7" fill="#ffd9a0"/><circle cx="302" cy="168" r="7" fill="#ffd9a0"/>
    <rect x="116" y="216" width="22" height="22" rx="6" fill="#9aa0b0" ${ol(4)}/><rect x="222" y="216" width="22" height="22" rx="6" fill="#9aa0b0" ${ol(4)}/><rect x="28" y="198" width="304" height="22" rx="11" fill="#e3e6ee" ${ol(4)}/>`, '', 2);
  // picape, com a caçamba cheia
  out('ed_picape', 360, 256, lataria('M32 230 Q18 228 18 212 V130 Q18 116 34 116 H66 L92 44 Q98 28 118 26 H242 Q262 28 268 44 L294 116 H326 Q342 116 342 130 V212 Q342 228 328 230Z'), LAT, 2);
  out('ed_picape_det', 360, 256, `${pneus}<path d="M86 112 L106 56 Q110 46 122 45 H238 Q250 46 254 56 L274 112Z" fill="#9fdcf5" ${ol(5)}/>${brilho(116, 54, 34)}
    <rect x="76" y="84" width="62" height="40" rx="6" fill="#ff9f43" ${ol(4)}/><path d="M107 84 V124" ${ol(3)}/><circle cx="172" cy="100" r="26" fill="#5fa84f" ${ol(4)}/><path d="M160 80 q-8 18 0 40 M178 76 q8 20 2 44" stroke="#2f6e2c" stroke-width="5" fill="none"/><rect x="206" y="78" width="78" height="46" rx="8" fill="#2fb5a5" ${ol(4)}/><path d="M232 78 v-10 h26 v10" fill="none" ${ol(5)}/>
    <path d="M18 124 H342" ${ol(6)}/><rect x="66" y="132" width="228" height="58" rx="8" fill="none" ${ol(4)}/>${chapa(144, 'BSB 60')}<rect x="28" y="132" width="26" height="58" rx="7" fill="#ff4a4a" ${ol(4)}/><rect x="306" y="132" width="26" height="58" rx="7" fill="#ff4a4a" ${ol(4)}/><path d="M30 162 h22 M308 162 h22" stroke="#ffd9a0" stroke-width="9"/>
    <rect x="24" y="200" width="312" height="26" rx="8" fill="#4a4a58" ${ol(4)}/>`, '', 2);
  // kombi, saia e blusa
  out('ed_kombi', 360, 320, lataria('M38 294 Q20 290 20 268 V112 Q20 46 82 38 H278 Q340 46 340 112 V268 Q340 290 322 294Z'), LAT, 2);
  out('ed_kombi_det', 360, 320, `<g transform="translate(0 64)">${pneus}</g><path d="M20 150 V112 Q20 46 82 38 H278 Q340 46 340 112 V150 Q180 174 20 150Z" fill="#fff8e8" ${ol(5)}/><rect x="86" y="66" width="188" height="66" rx="20" fill="#9fdcf5" ${ol(5)}/>${brilho(116, 76, 42)}
    <rect x="96" y="178" width="168" height="78" rx="12" fill="none" ${ol(4)}/>${chapa(200, 'BSB 60')}<ellipse cx="54" cy="212" rx="17" ry="26" fill="#ff4a4a" ${ol(4)}/><ellipse cx="306" cy="212" rx="17" ry="26" fill="#ff4a4a" ${ol(4)}/><circle cx="54" cy="202" r="8" fill="#ffd9a0"/><circle cx="306" cy="202" r="8" fill="#ffd9a0"/>
    <path d="M34 160 v14 M34 184 v0 M326 160 v14" ${ol(4)}/><rect x="26" y="262" width="308" height="24" rx="11" fill="#e3e6ee" ${ol(4)}/><path d="M92 40 v-10 H268 v10" fill="none" ${ol(6)}/><path d="M70 24 Q180 2 290 24 Q180 38 70 24Z" fill="#ffd23f" ${ol(4)}/><path d="M92 23 H268" stroke="#ff6b8a" stroke-width="5"/>`, '', 2);
  out('ed_frente_det', 360, 256, `${pneus}<path d="M84 104 L106 54 Q110 46 122 45 H238 Q250 46 254 54 L276 104Z" fill="#8fcdea" ${ol(5)}/><path d="M118 96 L134 56" stroke="#fff" stroke-width="7" opacity=".7" stroke-linecap="round"/><circle cx="64" cy="152" r="21" fill="#fff6c4" ${ol(5)}/><circle cx="296" cy="152" r="21" fill="#fff6c4" ${ol(5)}/><rect x="112" y="140" width="136" height="34" rx="10" fill="#4a4a58" ${ol(4)}/><path d="M122 152 h116 M122 163 h116" stroke="#9a9aa8" stroke-width="4"/><rect x="28" y="194" width="304" height="28" rx="12" fill="#e3e6ee" ${ol(4)}/>`, '', 2);
  out('ed_caminhao', 420, 480, `<rect x="54" y="410" width="70" height="66" rx="10" fill="#2b2733"/><rect x="296" y="410" width="70" height="66" rx="10" fill="#2b2733"/><rect x="40" y="392" width="340" height="40" rx="8" fill="#5a5f6e" ${ol(5)}/><rect x="22" y="70" width="376" height="326" rx="10" fill="#c98a52" ${ol(7)}/>
    ${[0, 1, 2, 3].map((i) => `<rect x="34" y="${132 + i * 64}" width="352" height="52" fill="#e0aa6c" ${ol(4)}/>`).join('')}<path d="M210 126 V392" ${ol(5)}/>
    <g>${[[60, 74], [120, 60], [190, 54], [262, 60], [330, 72], [92, 92], [160, 88], [232, 88], [300, 94], [366, 98]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="44" ry="32" fill="#5fa84f" ${ol(4)}/><path d="M${x - 22} ${y - 10} q22 -14 44 0 M${x - 26} ${y + 6} q26 -12 52 0" stroke="#2f6e2c" stroke-width="5" fill="none"/>`).join('')}</g><rect x="22" y="112" width="376" height="18" fill="#a36a3d" ${ol(4)}/>
    <rect x="50" y="400" width="48" height="22" rx="5" fill="#ff4a4a" ${ol(3)}/><rect x="322" y="400" width="48" height="22" rx="5" fill="#ff4a4a" ${ol(3)}/><rect x="90" y="196" width="240" height="52" rx="8" fill="#fff" ${ol(4)}/><text x="210" y="232" font-size="28" ${letra} fill="#c0582f">MELANCIA</text>`, '', 1.7);
  out('ed_buraco', 260, 64, '<path d="M10 34 Q20 8 80 12 Q130 0 180 12 Q246 10 252 34 Q240 60 170 54 Q120 66 74 54 Q14 58 10 34Z" fill="#5b5f6a"/><path d="M28 34 Q44 16 90 20 Q130 12 176 20 Q226 20 234 36 Q206 50 160 46 Q120 54 80 46 Q36 48 28 34Z" fill="#35313c"/><path d="M50 36 Q70 26 110 28" stroke="#7a7f8c" stroke-width="4" fill="none" stroke-linecap="round"/>', '', 2);
  out('ed_soja', 420, 90, `<path d="M0 90 Q0 34 40 30 Q60 8 100 26 Q130 6 164 26 Q200 6 236 26 Q270 8 304 26 Q340 8 372 28 Q420 34 420 90Z" fill="#7cae46" stroke="#4f7a2a" stroke-width="4"/>${[...Array(11)].map((_, i) => `<path d="M${22 + i * 38} 86 q-4 -26 6 -40" stroke="#a5cf62" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}`, '', 1.5);
  // portal de chegada: 1500x660; a estrada passa no meio (x 330 a 1170)
  out('ed_portal', 1500, 660, `${[210, 1170].map((x) => `<path d="M${x - 30} 656 L${x} 170 H${x + 120} L${x + 150} 656Z" fill="#c9ad94" ${ol(8)}/><path d="M${x} 300 h118 M${x - 12} 430 h142 M${x - 20} 550 h160 M${x + 60} 176 v122 M${x + 30} 304 v122 M${x + 84} 434 v112" stroke="#8a6d5a" stroke-width="6"/>`).join('')}
    <path d="M150 200 Q750 60 1350 200 V290 Q750 160 150 290Z" fill="#8a5a32" ${ol(8)}/><rect x="390" y="130" width="720" height="150" rx="26" fill="#14803f" stroke="#fff" stroke-width="12"/><text x="750" y="236" font-size="84" ${letra} fill="#fff">ALTO PARAÍSO</text>
    <g transform="translate(750 96)"><path d="M-60 -20 Q-58 -80 0 -80 Q58 -80 60 -20Z" fill="#bfeaff" ${ol(6)}/><circle cx="0" cy="-36" r="21" fill="#7ed957" ${ol(4)}/><ellipse cx="0" cy="-4" rx="130" ry="30" fill="#aab3d4" ${ol(6)}/>${[-80, -28, 28, 80].map((x, i) => `<circle cx="${x}" cy="-2" r="10" fill="${['#ffd23f', '#ff6b8a', '#7ed957', '#6cc6ee'][i]}"/>`).join('')}</g>`, '', 1.4);
  out('ed_portal_bsb', 1500, 660, `${[230, 1190].map((x) => `<path d="M${x - 20} 656 Q${x + 90} 400 ${x + 20} 150 H${x + 60} Q${x + 130} 400 ${x + 120} 656Z" fill="#fbf8ef" ${ol(8)}/>`).join('')}<rect x="190" y="110" width="1120" height="160" rx="26" fill="#14803f" stroke="#fff" stroke-width="12"/><text x="750" y="222" font-size="92" ${letra} fill="#fff">BRASÍLIA</text>`, '', 1.4);
  // ================= Parque Nacional da Chapada dos Veadeiros (cp_)
  chao('cp_ground', 541, (r) => {
    // trilha de terra que atravessa a cena, com pedrinhas de quartzo na beirada
    let t = '<path d="M0 176 Q500 140 1000 172 T2000 168 T3000 176 L3000 262 Q2500 236 2000 256 T1000 258 T0 262Z" fill="#dcb98c"/><path d="M0 186 Q500 150 1000 182 T2000 178 T3000 186" stroke="#f0d6ac" stroke-width="8" fill="none" opacity=".8"/>';
    for (let i = 0; i < 60; i++) { const x = r() * 3000, cima = i % 2; t += `<ellipse cx="${f(x)}" cy="${f(cima ? 162 + r() * 10 : 258 + r() * 10)}" rx="${f(9 + r() * 14)}" ry="${f(5 + r() * 5)}" fill="${['#f4efe6', '#e3d8cc', '#fff'][i % 3]}" stroke="#a8967e" stroke-width="2.5"/>`; }
    return t;
  });
  // centro de visitantes: 620x430
  out('cp_centro', 620, 430, `<rect x="36" y="140" width="548" height="286" fill="#f3e3c3" ${ol(5)}/><path d="M36 350 H584 V426 H36Z" fill="#b89a80" ${ol(4)}/>${[...Array(12)].map((_, i) => `<path d="M${60 + i * 44} ${368 + (i % 3) * 16} q16 -10 30 0" stroke="#7a5f50" stroke-width="4" fill="none"/>`).join('')}
    ${porta(82, 226, 96, 200, '#2f7d4f')}<rect x="230" y="206" width="180" height="116" fill="#ffe9a8" ${ol(5)}/><rect x="216" y="318" width="208" height="20" rx="6" fill="#c98a52" ${ol(4)}/><path d="M456 206 H550 V314 H456Z" fill="#9fdcf5" ${ol(5)}/><path d="M503 206 V314 M456 260 H550" ${ol(3)}/>
    ${telhado(4, 26, 612, 126, '#8a5a32')}<rect x="150" y="92" width="320" height="76" rx="12" fill="#1f6b3b" stroke="#fff" stroke-width="6"/><text x="310" y="124" font-size="24" ${letra} fill="#ffe28a">CENTRO DE</text><text x="310" y="154" font-size="30" ${letra} fill="#fff">VISITANTES</text>
    <rect x="22" y="160" width="16" height="266" fill="#7f5530" ${ol(4)}/><rect x="582" y="160" width="16" height="266" fill="#7f5530" ${ol(4)}/>`, '', 1.7);
  // placa de entrada: 340x250
  out('cp_placa', 340, 250, `<rect x="46" y="120" width="20" height="130" fill="#7f5530" ${ol(4)}/><rect x="274" y="120" width="20" height="130" fill="#7f5530" ${ol(4)}/><rect x="8" y="8" width="324" height="140" rx="16" fill="#7a4a26" ${ol(6)}/><rect x="20" y="20" width="300" height="116" rx="10" fill="none" stroke="#e0aa6c" stroke-width="4"/><text x="170" y="58" font-size="27" ${letra} fill="#ffe28a">PARQUE NACIONAL</text><text x="170" y="90" font-size="24" ${letra} fill="#fff">CHAPADA DOS</text><text x="170" y="120" font-size="27" ${letra} fill="#fff">VEADEIROS</text>`, '', 2);
  // setas das trilhas (cores de verdade: amarela, vermelha e azul): 250x280
  out('cp_setas', 250, 280, `<rect x="114" y="10" width="20" height="270" fill="#7f5530" ${ol(4)}/>${[[24, '#ffd23f', 'SALTOS', OL, 1], [92, '#e63946', 'CÂNIONS', '#fff', -1], [160, '#2f7de1', 'SERIEMA', '#fff', 1]].map(([y, c, t, k, d]) => `<path d="${d > 0 ? `M14 ${y} H198 L240 ${y + 28} L198 ${y + 56} H14Z` : `M236 ${y} H52 L10 ${y + 28} L52 ${y + 56} H236Z`}" fill="${c}" ${ol(5)}/><text x="${d > 0 ? 108 : 142}" y="${y + 38}" font-size="28" ${letra} fill="${k}">${t}</text>`).join('')}`, '', 2);
  // painel "Bichos do parque": 560x400; seis quadros de 150x112 (os bichos entram pelo jogo)
  out('cp_painel', 560, 400, `<rect x="62" y="300" width="20" height="98" fill="#7f5530" ${ol(4)}/><rect x="478" y="300" width="20" height="98" fill="#7f5530" ${ol(4)}/><path d="M0 34 L40 4 H520 L560 34Z" fill="#8a5a32" ${ol(5)}/><rect x="16" y="32" width="528" height="318" rx="12" fill="#c98a52" ${ol(6)}/><text x="280" y="74" font-size="31" ${letra} fill="#fff">BICHOS DO PARQUE</text>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${39 + (i % 3) * 166}" y="${88 + Math.floor(i / 3) * 127}" width="150" height="116" rx="10" fill="#fff6e0" ${ol(4)}/>`).join('')}`, '', 1.8);
  // cânion com o salto ao longe: 1000x620, base em y=620; a água cai entre x=462 e x=538, de y=112 a y=520
  {
    const r = rng(542);
    const esq = 'M4 620 Q34 540 18 460 Q48 390 32 310 Q50 190 110 156 Q170 90 270 104 Q350 78 462 104 L470 300 L452 520 Q440 590 400 620Z';
    const dir = 'M996 620 Q962 540 984 460 Q950 390 970 310 Q952 190 880 150 Q800 80 700 100 Q620 74 538 104 L532 300 L548 520 Q560 590 610 620Z';
    let risco = '';
    for (let i = 0; i < 54; i++) { const lado = i % 2, x = lado ? 570 + r() * 390 : 20 + r() * 390, y = 180 + r() * 390; risco += `<path d="M${f(x)} ${f(y)} h${f(40 + r() * 70)} M${f(x + 16)} ${f(y)} v${f(18 + r() * 34)}" stroke="#6d4c3c" stroke-width="5" opacity=".32" stroke-linecap="round"/>`; }
    const tufo = [[70, 178], [190, 118], [330, 98], [420, 104], [600, 96], [740, 100], [860, 142], [950, 196], [110, 380], [330, 460], [690, 420], [900, 400], [250, 270], [790, 260]].map(([x, y]) => `<path d="M${x - 40} ${y + 12} Q${x - 34} ${y - 16} ${x - 10} ${y - 10} Q${x} ${y - 30} ${x + 18} ${y - 12} Q${x + 42} ${y - 16} ${x + 42} ${y + 12}Z" fill="#6f9f45" stroke="#456b28" stroke-width="3"/>`).join('');
    out('cp_canion', 1000, 620, `<path d="M452 100 H548 V560 H452Z" fill="#6f5a50"/><clipPath id="e"><path d="${esq}"/><path d="${dir}"/></clipPath><path d="${esq}" fill="url(#p)" ${ol(5)}/><path d="${dir}" fill="url(#p)" ${ol(5)}/><g clip-path="url(#e)"><path d="M0 270 Q240 236 470 262 M0 400 Q220 372 460 396 M540 262 Q760 238 1000 260 M544 396 Q780 372 1000 398" stroke="#e0c3a6" stroke-width="16" fill="none" opacity=".45"/>${risco}</g>${tufo}
      <path d="M380 620 Q400 540 462 520 H538 Q602 540 630 620Z" fill="url(#w)" ${ol(4)}/><path d="M440 572 q30 -8 60 0 M510 596 q34 -8 64 0" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/><path d="M446 104 Q500 88 554 104 L540 116 H460Z" fill="#7fc8e8"/>`,
      lin('p', [[0, '#c99a7c'], [1, '#8f6a58']]) + lin('w', [[0, '#4fb8c4'], [1, '#2f8fa0']]), 1.6);
  }
  // mirante: grade de madeira (720x130) e luneta (120x210)
  out('cp_grade', 720, 130, `${[10, 180, 350, 520, 690].map((x) => `<rect x="${x}" y="10" width="20" height="120" fill="#9b6236" ${ol(4)}/>`).join('')}<rect x="2" y="16" width="716" height="20" rx="8" fill="#c98a52" ${ol(4)}/><rect x="2" y="66" width="716" height="16" rx="7" fill="#c98a52" ${ol(4)}/>`, '', 1.8);
  out('cp_luneta', 120, 210, `<rect x="52" y="90" width="18" height="116" fill="#8a90a2" ${ol(4)}/><ellipse cx="61" cy="204" rx="36" ry="7" fill="#5b6070" ${ol(3)}/><path d="M40 92 Q61 116 82 92Z" fill="#5b6070" ${ol(4)}/><g transform="rotate(-8 60 58)"><rect x="8" y="30" width="96" height="60" rx="26" fill="#2f7de1" ${ol(5)}/><circle cx="86" cy="60" r="18" fill="#9fdcf5" ${ol(4)}/><rect x="0" y="46" width="16" height="28" rx="5" fill="#2b2340" ${ol(3)}/></g>`, '', 2);
  // corredeira: escorregador de pedra 760x420; canal de água da direita em cima à esquerda embaixo
  {
    const canal = 'M650 58 Q560 70 520 130 Q490 186 400 196 Q310 206 270 270 Q240 330 120 372';
    out('cp_corredeira', 760, 420, `<path d="M20 418 Q30 330 130 306 Q190 290 210 226 Q250 140 380 130 Q450 124 470 70 Q500 10 620 8 Q730 10 744 120 Q770 260 750 418Z" fill="url(#p)" ${ol(6)}/><path d="M560 300 q60 -20 130 4 M420 330 q70 -24 150 0 M620 200 q40 -16 90 0 M330 380 q60 -16 130 0" stroke="#7a5f50" stroke-width="6" fill="none" opacity=".5" stroke-linecap="round"/>
      <path d="${canal}" stroke="#7a5f50" stroke-width="104" fill="none" stroke-linecap="round"/><path d="${canal}" stroke="#58bdd6" stroke-width="88" fill="none" stroke-linecap="round"/><path d="${canal}" stroke="#a9e6f2" stroke-width="44" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M690 416 q-6 -70 26 -80 q30 6 34 80Z M470 416 q0 -50 30 -56 q34 4 34 56Z" fill="#6f9f45" stroke="#456b28" stroke-width="3"/>`, lin('p', [[0, '#cdb49c'], [1, '#96796a']]), 1.7);
  }
  // chuveirinho, a flor símbolo da Chapada: 130x200
  out('cp_chuveirinho', 130, 200, `<path d="M65 198 V84" stroke="#5f7d36" stroke-width="7"/><path d="M65 196 Q30 180 14 190 M65 196 Q100 180 116 190 M65 192 Q44 168 26 168 M65 192 Q86 168 104 168" stroke="#7fa543" stroke-width="7" fill="none" stroke-linecap="round"/>${[...Array(17)].map((_, i) => { const a = Math.PI * (0.94 + (i / 16) * 1.12), R = i % 2 ? 56 : 42; const x = f(65 + Math.cos(a) * R), y = f(80 + Math.sin(a) * R); return `<path d="M65 84 L${x} ${y}" stroke="#8aa552" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="7.5" fill="#fffdf4" stroke="#b7a468" stroke-width="2.5"/>`; }).join('')}`, '', 2);
  // moita de esconder bicho: 320x170
  out('cp_moita', 320, 170, `<path d="M14 168 Q-8 120 34 100 Q28 58 78 56 Q98 14 150 30 Q196 0 230 40 Q284 40 284 88 Q326 112 306 168Z" fill="url(#m)" stroke="#3f6b2a" stroke-width="5" stroke-linejoin="round"/><path d="M52 118 q18 -22 40 -4 M120 76 q20 -22 44 -4 M206 96 q20 -22 44 -4 M96 146 q18 -18 36 -2 M196 146 q18 -18 38 -2" stroke="#4f7f34" stroke-width="6" fill="none" stroke-linecap="round"/>${[[70, 84], [190, 58], [262, 118], [140, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#c77dff" stroke="#7d4aa8" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="3" fill="#ffe28a"/>`).join('')}`, lin('m', [[0, '#93bd55'], [1, '#5f9440']]), 2);

  // ---- bichos (olham para a direita; quadro 1 = parado)
  const perna = (x, y, h, a, cor, w, pe = '') => `<path d="M${x} ${y} L${f(x + a * 0.4)} ${f(y + h * 0.5)} L${x + a} ${y + h}" fill="none" ${ol(w + 7)}/><path d="M${x} ${y} L${f(x + a * 0.4)} ${f(y + h * 0.5)} L${x + a} ${y + h}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>${pe}`;
  const PASSO = [0, 15, 0, -15];
  // lobo-guará: pernas longas e pretas, crina preta, orelhas grandes, ponta do rabo branca (300x270, pé em 262)
  PASSO.forEach((p, i) => out(`cp_lobo${i + 1}`, 300, 270, `${perna(92, 150, 104, -p, '#3a2c2a', 10)}${perna(192, 150, 104, p, '#3a2c2a', 10)}
    <path d="M74 118 Q34 128 26 ${178 + p * 0.3}" fill="none" ${ol(27)}/><path d="M74 118 Q34 128 26 ${178 + p * 0.3}" fill="none" stroke="#d9702e" stroke-width="19" stroke-linecap="round"/><path d="M29 ${160 + p * 0.3} L26 ${178 + p * 0.3}" stroke="#fff8ea" stroke-width="19" stroke-linecap="round"/>
    <path d="M62 124 Q66 92 110 94 Q160 98 188 84 L214 62 L238 92 Q222 128 212 150 Q192 172 150 164 Q104 172 78 160 Q60 146 62 124Z" fill="#e07c34" ${ol(5)}/>
    ${perna(108, 154, 102, p, '#3a2c2a', 12)}${perna(204, 152, 104, -p, '#3a2c2a', 12)}<path d="M96 146 h24 M192 142 h24" stroke="#e07c34" stroke-width="13" stroke-linecap="round"/>
    <path d="M128 97 Q168 92 196 64 L210 74 Q186 108 140 110Z" fill="#3a2c2a"/>
    <path d="M200 52 L190 4 Q214 8 224 40Z M232 40 L240 0 Q262 14 252 50Z" fill="#e07c34" ${ol(5)}/><path d="M206 40 L200 16 Q212 22 216 40Z M238 38 L243 14 Q252 24 246 42Z" fill="#fff0dc"/>
    <path d="M196 60 Q204 32 234 34 Q258 38 266 62 L294 78 Q298 92 280 94 Q244 104 218 94 Q196 84 196 60Z" fill="#e07c34" ${ol(5)}/><path d="M222 92 Q240 78 284 90 Q270 98 246 99 Q230 98 222 92Z" fill="#fff8ea"/><circle cx="291" cy="80" r="7" fill="#2b2340"/><circle cx="244" cy="60" r="7.5" fill="#2b2340"/><circle cx="246.500" cy="57" r="2.6" fill="#fff"/>`, '', 2));
  // veado-campeiro: galhada curta, barriga clara (270x270, pé em 262)
  PASSO.forEach((p, i) => out(`cp_veado${i + 1}`, 270, 270, `${perna(74, 164, 92, -p, '#a8693a', 9)}${perna(172, 164, 92, p, '#a8693a', 9)}
    <path d="M52 128 Q30 124 26 146 Q40 158 58 146Z" fill="#fff8ea" ${ol(5)}/>
    <path d="M50 136 Q52 108 92 110 Q140 112 164 106 L190 62 L222 78 Q206 128 192 158 Q176 178 128 174 Q84 180 62 168 Q48 156 50 136Z" fill="#cf8a4e" ${ol(5)}/><path d="M74 172 Q120 156 184 164 Q172 178 128 174 Q92 180 74 172Z" fill="#fff0dc"/><path d="M190 100 Q196 124 184 146" stroke="#fff0dc" stroke-width="12" fill="none" stroke-linecap="round"/>
    ${perna(88, 168, 88, p, '#cf8a4e', 11)}${perna(184, 164, 92, -p, '#cf8a4e', 11)}
    <path d="M200 46 Q190 18 202 2 M196 22 L182 12 M216 44 Q222 18 238 8 M223 24 L212 10" fill="none" ${ol(12)}/><path d="M200 46 Q190 18 202 2 M196 22 L182 12 M216 44 Q222 18 238 8 M223 24 L212 10" fill="none" stroke="#c9ad94" stroke-width="6" stroke-linecap="round"/>
    <path d="M194 60 Q168 58 162 40 Q188 34 204 50Z" fill="#cf8a4e" ${ol(5)}/><path d="M188 72 Q190 42 218 42 Q238 46 246 66 L262 80 Q264 94 246 96 Q214 100 196 90 Q188 84 188 72Z" fill="#cf8a4e" ${ol(5)}/><path d="M228 92 Q236 80 258 86 Q256 96 240 97Z" fill="#fff0dc"/><circle cx="259" cy="80" r="6" fill="#2b2340"/><circle cx="224" cy="66" r="11" fill="#fff0dc"/><circle cx="225" cy="66" r="7.5" fill="#2b2340"/><circle cx="227.500" cy="63" r="2.6" fill="#fff"/>`, '', 2));
  // seriema: pernas vermelhas compridas e topete (210x260, pé em 252)
  PASSO.forEach((p, i) => out(`cp_seriema${i + 1}`, 210, 260, `${perna(98, 160, 84, -p, '#d9573f', 6)}${perna(112, 160, 84, p, '#e8705a', 6)}<path d="M${98 - p - 8} 246 h22 M${112 + p - 8} 246 h24" ${ol(8)}/>
    <path d="M70 134 L6 172 L14 184 L78 164Z" fill="#8d7a68" ${ol(5)}/><path d="M22 168 L30 178 M42 157 L50 170" stroke="#fff0dc" stroke-width="7"/>
    <path d="M56 140 Q62 104 112 108 L134 60 L160 72 Q158 120 142 148 Q124 176 88 170 Q58 164 56 140Z" fill="#b9a48e" ${ol(5)}/><path d="M66 136 Q92 116 122 134 Q112 160 84 160 Q68 154 66 136Z" fill="#8d7a68" ${ol(4)}/><path d="M80 138 q14 -6 28 0 M82 150 q12 -5 22 0" stroke="#fff0dc" stroke-width="4" fill="none"/>
    <path d="M134 40 Q126 16 136 2 M144 36 Q144 14 156 6 M152 36 Q160 20 172 18" fill="none" ${ol(6)}/><path d="M126 60 Q126 32 150 32 Q174 34 174 56 Q172 78 150 80 Q128 80 126 60Z" fill="#b9a48e" ${ol(5)}/><path d="M172 48 L204 58 L172 68Z" fill="#e8503a" ${ol(4)}/><circle cx="156" cy="52" r="11" fill="#8fd3ff"/><circle cx="157" cy="52" r="6.500" fill="#2b2340"/><circle cx="159" cy="50" r="2.200" fill="#fff"/>`, '', 2));
  // tatu: casco com cintas (230x140, pé em 132)
  [0, 8, 0, -8].forEach((p, i) => out(`cp_tatu${i + 1}`, 230, 140, `<path d="M40 96 Q14 100 4 122" fill="none" ${ol(16)}/><path d="M40 96 Q14 100 4 122" fill="none" stroke="#b98f7a" stroke-width="8" stroke-linecap="round"/>${perna(66, 104, 24, -p, '#b98f7a', 12)}${perna(136, 104, 24, p, '#b98f7a', 12)}
    <path d="M150 84 Q154 60 178 60 Q200 64 226 98 Q226 108 212 108 Q176 114 158 106Z" fill="#d3a78f" ${ol(5)}/><path d="M160 66 Q152 40 166 34 Q180 42 178 62Z M178 62 Q176 40 190 38 Q200 48 192 66Z" fill="#d3a78f" ${ol(4)}/>
    <path d="M30 112 Q26 34 100 30 Q168 34 170 112 Q100 126 30 112Z" fill="#a5796a" ${ol(5)}/><path d="M72 36 Q56 74 64 116 M88 32 Q76 74 82 118 M104 31 Q98 74 101 119 M120 34 Q120 74 120 118 M136 42 Q142 76 138 116" stroke="#7a5348" stroke-width="5" fill="none"/>
    ${perna(82, 108, 20, p, '#d3a78f', 13)}${perna(150, 108, 20, -p, '#d3a78f', 13)}<circle cx="190" cy="82" r="6" fill="#2b2340"/><circle cx="192" cy="80" r="2" fill="#fff"/><circle cx="222" cy="101" r="5.500" fill="#2b2340"/>`, '', 2));
  // tucano-toco: pousado e dois quadros de voo (200x170)
  const cabecaTucano = `<path d="M128 70 Q130 38 160 40 Q196 44 198 84 Q194 98 186 86 Q172 74 132 86Z" fill="#ff9a1f" ${ol(5)}/><path d="M186 58 Q200 68 197 92 Q190 96 186 86 Q190 70 186 58Z" fill="#2b2340"/><path d="M80 80 Q78 40 112 38 Q142 42 138 78 Q130 104 104 104 Q84 100 80 80Z" fill="#2f2a38" ${ol(5)}/><path d="M104 104 Q100 78 122 72 Q142 74 136 86 Q128 104 104 104Z" fill="#fffdf4"/><circle cx="120" cy="60" r="11" fill="#ffb347"/><circle cx="121" cy="60" r="7.500" fill="#2f7de1"/><circle cx="121" cy="60" r="4.500" fill="#1b1626"/><circle cx="123" cy="58" r="2" fill="#fff"/>`;
  out('cp_tucano1', 200, 170, `<path d="M58 130 L20 168 L40 168 L76 142Z" fill="#2f2a38" ${ol(5)}/><path d="M50 118 Q58 72 100 74 Q132 84 122 122 Q108 156 74 152 Q48 146 50 118Z" fill="#2f2a38" ${ol(5)}/><path d="M56 118 Q72 92 100 108 Q92 138 64 142Z" fill="#46405a" ${ol(3)}/><path d="M82 152 v12 M98 150 v12" ${ol(7)}/>${cabecaTucano}`, '', 2);
  [['M90 92 Q60 20 20 6 Q30 60 58 108Z', 2], ['M90 104 Q60 150 26 164 Q32 122 58 96Z', 3]].forEach(([asa, n]) => out(`cp_tucano${n}`, 200, 170, `<path d="M52 100 L4 92 L6 114 L56 118Z" fill="#2f2a38" ${ol(5)}/><path d="M42 108 Q52 80 100 78 Q130 88 116 112 Q92 132 60 126 Q44 120 42 108Z" fill="#2f2a38" ${ol(5)}/>${cabecaTucano}<path d="${asa}" fill="#46405a" ${ol(5)}/>`, '', 2));

  // ================= Vale da Lua (vl_): pedras cinzentas alisadas pelo rio, cheias de buracos
  {
    const cinzas = ['#d9d6d0', '#c6c2bc', '#b3afaa'];
    // buraco redondo: fundo escuro com a borda de baixo iluminada
    const buraco = (x, y, a, b, g = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${g})"><ellipse rx="${f(a)}" ry="${f(b)}" fill="#8d8884" stroke="#6f6a68" stroke-width="3"/><ellipse cy="${f(-b * 0.14)}" rx="${f(a * 0.84)}" ry="${f(b * 0.76)}" fill="#5f5a5c"/><path d="M${f(-a * 0.72)} ${f(b * 0.62)} Q0 ${f(b * 1.24)} ${f(a * 0.72)} ${f(b * 0.62)}" stroke="#f3f1ec" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
    // morro liso de pedra, com as listras que a água deixou
    const morro = (x, y, w, h, furos = []) => {
      const p = (kx, ky) => `${f(x + w * kx)} ${f(y - h * ky)}`;
      return `<path d="M${p(0, 0)} C${p(0.01, 0.62)} ${p(0.16, 1)} ${p(0.44, 1)} C${p(0.76, 1)} ${p(0.98, 0.66)} ${p(1, 0)}Z" fill="url(#p)" ${ol(5)}/>
        <path d="M${p(0.12, 0.6)} Q${p(0.24, 0.9)} ${p(0.48, 0.9)}" stroke="#fff" stroke-width="9" fill="none" opacity=".55" stroke-linecap="round"/>
        <path d="M${p(0.1, 0.3)} Q${p(0.45, 0.62)} ${p(0.88, 0.36)} M${p(0.08, 0.14)} Q${p(0.5, 0.36)} ${p(0.93, 0.14)}" stroke="#8f8a87" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/>
        ${furos.map(([kx, ky, a, b, g]) => buraco(x + w * kx, y - h * ky, a, b, g)).join('')}`;
    };
    const pedraP = lin('p', [[0, '#e2dfd9'], [0.55, '#c2beb8'], [1, '#98938f']]);
    const tufo = (x, y) => `<path d="M${x - 34} ${y + 10} Q${x - 30} ${y - 16} ${x - 8} ${y - 10} Q${x} ${y - 28} ${x + 16} ${y - 11} Q${x + 36} ${y - 14} ${x + 36} ${y + 10}Z" fill="#7f9f55" stroke="#4f6b30" stroke-width="3"/>`;
    // chão de laje: 3000x330
    {
      const r = rng(551);
      let t = '';
      for (let i = 0; i < 40; i++) { const x = r() * 3000, y = 40 + r() * 280, w = 90 + r() * 150; t += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * 0.17)}" fill="${cinzas[i % 3]}" opacity=".6"/>`; }
      for (let i = 0; i < 44; i++) { const x = r() * 3000, y = 24 + r() * 290; t += `<path d="M${f(x)} ${f(y)} q${f(50 + r() * 50)} ${f(-14 + r() * 28)} ${f(120 + r() * 90)} 0" stroke="#918c88" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>`; }
      for (let i = 0; i < 40; i++) { const x = r() * 3000, y = 170 + r() * 145, a = 14 + r() * 26; t += buraco(x, y, a, a * 0.36); }
      for (let i = 0; i < 26; i++) { const x = f(r() * 3000), y = f(20 + r() * 300); t += `<path d="M${x} ${y} l-7 -15 M${x} ${y} l1 -20 M${x} ${y} l8 -14" stroke="${i % 2 ? '#8a9a3c' : '#b5a04a'}" stroke-width="3" stroke-linecap="round"/>`; }
      out('vl_ground', 3000, 330, `<rect width="3000" height="330" fill="url(#g)"/>${t}`, lin('g', [[0, '#cfcbc4'], [1, '#aeaaa5']]), 1.35);
    }
    // rochas da cachoeirinha: 1500x460, base em y=460; a água cai entre x=692 e x=808, de y=212 até o poço
    out('vl_rochas', 1500, 460, `${morro(330, 460, 440, 400, [[0.42, 0.7, 40, 26, -8]])}${morro(740, 460, 430, 370, [[0.6, 0.7, 34, 24, 10]])}
      <path d="M676 460 V226 Q750 190 824 226 V460Z" fill="#57525a"/><path d="M664 236 Q750 186 836 236 L812 252 Q750 226 688 252Z" fill="#7fd0cf"/>
      ${morro(6, 460, 380, 250, [[0.36, 0.62, 42, 27, -6], [0.68, 0.4, 30, 19, 8]])}${morro(300, 460, 396, 320, [[0.3, 0.66, 36, 25, -10], [0.6, 0.5, 52, 34, 4], [0.28, 0.32, 26, 16]])}
      ${morro(806, 460, 380, 300, [[0.36, 0.64, 48, 32, 6], [0.7, 0.42, 34, 22, 12]])}${morro(1110, 460, 384, 230, [[0.36, 0.6, 44, 27], [0.68, 0.36, 28, 18, 8]])}
      ${tufo(90, 262)}${tufo(560, 74)}${tufo(1010, 100)}${tufo(1400, 296)}`, pedraP, 1.6);
    // rochas do lado do ateliê do rio: 1300x320
    out('vl_rochas2', 1300, 320, `${morro(190, 320, 420, 296, [[0.42, 0.7, 46, 30, -6], [0.74, 0.5, 26, 17]])}${morro(640, 320, 440, 270, [[0.34, 0.68, 34, 23], [0.62, 0.6, 50, 31, 8]])}
      ${morro(6, 320, 320, 190, [[0.4, 0.58, 40, 25]])}${morro(470, 320, 330, 176, [[0.44, 0.56, 44, 26]])}${morro(970, 320, 324, 210, [[0.4, 0.62, 42, 27, 6], [0.7, 0.34, 24, 15]])}${tufo(420, 34)}${tufo(900, 58)}${tufo(60, 196)}`, pedraP, 1.6);
    // poço de água verde: 1000x190 (mesma medida de altura do poço da cachoeira)
    {
      const W = 1000, H = 190, r = rng(552);
      const pedra = (x, y, a, b, c) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}" stroke="#77716f" stroke-width="3"/><path d="M${f(x - a * 0.5)} ${f(y - b * 0.4)} q${f(a * 0.4)} ${f(-b * 0.3)} ${f(a * 0.8)} 0" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`;
      let tras = '', brilho = '', frente = '';
      for (let x = 16; x < W - 10; x += 50 + r() * 24) if (x < 400 || x > 600) tras += pedra(x, 27 + r() * 7, 34 + r() * 14, 16 + r() * 6, cinzas[Math.floor(r() * 3)]);
      for (let i = 0; i < 28; i++) brilho += `<path d="M${f(60 + r() * (W - 140))} ${f(54 + r() * 100)} q13 -5 26 0" stroke="#fff" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round"/>`;
      for (let x = 18; x < W; x += 52 + r() * 24) frente += pedra(x, H - 21 + r() * 5, 36 + r() * 14, 16 + r() * 5, cinzas[Math.floor(r() * 3)]);
      out('vl_poco', W, H, `<path d="M26 28 H${W - 26} Q${W} 100 ${W - 10} ${H - 24} H10 Q0 100 26 28Z" fill="url(#w)"/><ellipse cx="500" cy="50" rx="130" ry="20" fill="#fff" opacity=".4"/>${brilho}${tras}`, lin('w', [[0, '#1f8f86'], [1, '#79d9bd']]), 1.6);
      out('vl_poco_frente', W, H, frente, '', 1.6);
    }
    // pedras que fecham as pontas do poço: 190x230
    out('vl_ponta', 190, 230, `${morro(30, 196, 140, 176, [[0.46, 0.6, 24, 16, -6]])}${morro(4, 226, 104, 96)}${morro(92, 228, 94, 74)}`, pedraP, 1.8);
    // cadeira alta do salva-vidas: 220x330; assento em y=170
    out('vl_cadeira', 220, 330, `<path d="M52 328 L74 150 M168 328 L146 150" stroke="${OL}" stroke-width="22" stroke-linecap="round"/><path d="M52 328 L74 150 M168 328 L146 150" stroke="#fff" stroke-width="13" stroke-linecap="round"/>
      ${[216, 256, 296].map((y) => `<rect x="${f(66 - (y - 216) * 0.12)}" y="${y}" width="${f(88 + (y - 216) * 0.24)}" height="13" rx="5" fill="#fff" ${ol(3)}/>`).join('')}
      <rect x="54" y="60" width="112" height="104" rx="12" fill="#e63946" ${ol(5)}/><rect x="42" y="162" width="136" height="24" rx="8" fill="#ffd23f" ${ol(5)}/>`, '', 2);
    out('vl_placa', 320, 230, `<rect x="48" y="120" width="18" height="110" fill="#7f5530" ${ol(3)}/><rect x="254" y="120" width="18" height="110" fill="#7f5530" ${ol(3)}/><rect x="8" y="8" width="304" height="126" rx="16" fill="#3d3a5c" ${ol(5)}/><circle cx="54" cy="70" r="28" fill="#ffe9a8"/><circle cx="66" cy="62" r="25" fill="#3d3a5c"/>
      <text x="190" y="64" font-size="36" ${letra} fill="#fff">VALE DA</text><text x="190" y="108" font-size="44" ${letra} fill="#ffe28a">LUA</text>`, '', 2);
  }

  // chapadas no horizonte (a imagem repete dos lados): 2048x300
  {
    const m = (x, w, h, c, t) => [x, x - 2048].map((q) => `<path d="M${q} 296 L${f(q + w * 0.1)} ${f(296 - h * 0.78)} Q${f(q + w * 0.13)} ${296 - h} ${f(q + w * 0.22)} ${296 - h} H${f(q + w * 0.78)} Q${f(q + w * 0.88)} ${296 - h} ${f(q + w * 0.91)} ${f(296 - h * 0.7)} L${q + w} 296Z" fill="${c}"/><path d="M${f(q + w * 0.12)} ${f(296 - h * 0.86)} Q${f(q + w * 0.5)} ${f(296 - h * 0.78)} ${f(q + w * 0.89)} ${f(296 - h * 0.84)} L${f(q + w * 0.78)} ${296 - h} H${f(q + w * 0.22)}Z" fill="${t}"/>${[0.24, 0.38, 0.52, 0.66, 0.78].map((k) => `<path d="M${f(q + w * k)} ${f(296 - h * 0.74)} l8 ${f(h * 0.45)}" stroke="#7a5442" stroke-width="5" opacity=".3" stroke-linecap="round"/>`).join('')}`).join('');
    out('ed_serras', 2048, 300, `${m(200, 760, 200, '#b9a7a8', '#a9b79a')}${m(1150, 820, 230, '#b9a7a8', '#a9b79a')}${m(700, 620, 150, '#b98a6e', '#a3b06a')}${m(1780, 600, 170, '#b98a6e', '#a3b06a')}`, '', 1.3);
  }
}

writeFileSync(new URL('manifest.json', OUT), `${JSON.stringify(manifest, null, 1)}\n`);
console.log(`${Object.keys(manifest).length} arquivos gerados em jogo/assets/`);
