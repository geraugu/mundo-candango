// Mapa do Plano Piloto (o "avião") com os lugares para visitar.
import { avatarSVG } from './avatar.js';
import { SCENES } from './scenes.js';
import { rng } from './art.js';

const quad = (p0, p1, p2, t) => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
};
const quadTan = (p0, p1, p2, t) => [
  2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]),
  2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]),
];

export function mapSVG(chars) {
  const r = rng(42);
  let dots = '';
  for (let i = 0; i < 150; i++) {
    dots += `<circle cx="${(r() * 1600) | 0}" cy="${(r() * 900) | 0}" r="${(6 + r() * 12) | 0}" fill="#86bb5a" opacity=".5"/>`;
  }

  // Eixo Rodoviário (as asas) e superquadras ao longo dele.
  const P0 = [990, 120];
  const P1 = [630, 450];
  const P2 = [990, 780];
  let quadras = '';
  for (let i = 0; i <= 24; i++) {
    const t = 0.04 + (i * 0.92) / 24;
    if (Math.abs(t - 0.5) < 0.06) continue;
    const [x, y] = quad(P0, P1, P2, t);
    const [tx, ty] = quadTan(P0, P1, P2, t);
    const len = Math.hypot(tx, ty);
    const nx = -ty / len;
    const ny = tx / len;
    const ang = (Math.atan2(ty, tx) * 180) / Math.PI;
    for (const side of [-1, 1]) {
      for (const d of [54, 98]) {
        const qx = x + nx * d * side;
        const qy = y + ny * d * side;
        quadras += `<g transform="translate(${qx.toFixed(1)} ${qy.toFixed(1)}) rotate(${ang.toFixed(1)})"><rect x="-17" y="-17" width="34" height="34" rx="6" fill="#74b54c"/><rect x="-11" y="-4" width="22" height="8" rx="2" fill="#fbf6e8"/></g>`;
      }
    }
  }
  let ministries = '';
  for (let i = 0; i < 8; i++) {
    const x = 1060 + i * 18;
    ministries += `<rect x="${x}" y="398" width="10" height="26" fill="#fbf6e8"/><rect x="${x}" y="476" width="10" height="26" fill="#fbf6e8"/>`;
  }

  const byScene = {};
  for (const c of chars) (byScene[c.scene] ||= []).push(c);

  const markers = SCENES.map((s) => {
    const [x, y] = s.map;
    const w = s.name.length * 15 + 40;
    const here = (byScene[s.id] || []).slice(0, 5);
    const heads = here.map((c, i) => {
      const hx = x - 22 + (i - (here.length - 1) / 2) * 38;
      return avatarSVG(c.look, { head: true, attrs: `x="${hx.toFixed(0)}" y="${y - 118}" width="44" height="45"` });
    }).join('');
    return `<g class="marker" data-scene="${s.id}" role="button" aria-label="${s.name}">
      ${heads}
      <g class="pin"><circle cx="${x}" cy="${y}" r="52" fill="#fff" stroke="${s.color}" stroke-width="8"/>
      <text x="${x}" y="${y + 18}" font-size="50" text-anchor="middle">${s.icon}</text></g>
      <rect x="${x - w / 2}" y="${y + 60}" width="${w}" height="42" rx="21" fill="${s.color}"/>
      <text x="${x}" y="${y + 89}" font-size="26" font-weight="800" fill="#fff" text-anchor="middle" font-family="'Baloo 2', sans-serif">${s.name}</text>
    </g>`;
  }).join('');

  return `<svg class="map-svg" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg">
    <rect width="1600" height="900" fill="#b8d88a"/>
    ${dots}
    <path d="M560 0 L1600 0 L1600 900 L520 900 C700 870 980 880 1120 830 C1260 780 1330 650 1340 520 C1350 400 1320 260 1210 160 C1080 50 820 50 560 0Z" fill="#5cb6e6" stroke="#f1e3b5" stroke-width="10"/>
    <text x="1430" y="460" font-size="34" font-style="italic" font-weight="700" fill="#e6f6ff" text-anchor="middle" font-family="'Baloo 2', sans-serif">Lago</text>
    <text x="1430" y="496" font-size="34" font-style="italic" font-weight="700" fill="#e6f6ff" text-anchor="middle" font-family="'Baloo 2', sans-serif">Paranoá</text>
    <g stroke="#f6f6f2" stroke-width="5" fill="none"><path d="M1150 818 L1262 900"/><path d="M1146 840 C1160 800 1180 810 1186 846 M1176 860 C1190 822 1210 832 1216 868 M1206 882 C1220 846 1240 856 1246 890"/></g>
    ${quadras}
    <path d="M${P0.join(' ')} Q${P1.join(' ')} ${P2.join(' ')}" stroke="#f1ead6" stroke-width="44" fill="none" stroke-linecap="round"/>
    <path d="M${P0.join(' ')} Q${P1.join(' ')} ${P2.join(' ')}" stroke="#d9cfb4" stroke-width="4" fill="none" stroke-dasharray="18 14"/>
    <rect x="220" y="424" width="1050" height="52" rx="26" fill="#f1ead6"/>
    <rect x="250" y="440" width="990" height="20" rx="10" fill="#8fca5e"/>
    ${ministries}
    <path d="M1270 450 L1300 428 L1300 472Z" fill="#f1ead6"/>
    <text x="1010" y="160" font-size="26" font-weight="700" fill="#4f7a34" font-family="'Baloo 2', sans-serif">Asa Norte</text>
    <text x="1010" y="760" font-size="26" font-weight="700" fill="#4f7a34" font-family="'Baloo 2', sans-serif">Asa Sul</text>
    <text x="250" y="506" font-size="22" font-weight="700" fill="#4f7a34" font-family="'Baloo 2', sans-serif">Eixo Monumental</text>
    <g><animateMotion dur="22s" repeatCount="indefinite" path="M-120 220 C400 60 1100 120 1760 280"/>
      <text font-size="56">✈️</text></g>
    ${markers}
    <g transform="translate(90 90)"><circle r="44" fill="#fff" opacity=".85"/><path d="M0 -34 L12 0 L0 34 L-12 0Z" fill="#e63946"/><path d="M0 0 L12 0 L0 34 L-12 0Z" fill="#4a5060"/>
      <text y="-46" font-size="24" font-weight="800" text-anchor="middle" fill="#2b2340" font-family="'Baloo 2', sans-serif">N</text></g>
  </svg>`;
}
