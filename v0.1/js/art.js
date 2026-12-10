// Peças de arte reutilizáveis para os cenários (SVG, viewBox 1600 x 900).

export function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

const DEFS = `<defs>
  <linearGradient id="gDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb6f0"/><stop offset="1" stop-color="#cdeeff"/></linearGradient>
  <linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3584"/><stop offset="1" stop-color="#7a6fc0"/></linearGradient>
  <linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#63c5ee"/><stop offset="1" stop-color="#2d88c8"/></linearGradient>
  <radialGradient id="gGlow"><stop offset="0" stop-color="#fff6b0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffe27a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient>
  <mask id="mMoon"><circle cx="1420" cy="120" r="48" fill="#fff"/><circle cx="1444" cy="104" r="44" fill="#000"/></mask>
</defs>`;

/** Céu de dia e de noite (a noite aparece via classe CSS .night). */
export const skyBack = () =>
  DEFS + '<rect class="sky-day" width="1600" height="900" fill="url(#gDay)"/><rect class="sky-night" width="1600" height="900" fill="url(#gNight)"/>';

/** Sombra noturna + estrelas, lua e sol. Vai depois da paisagem e antes das luzes. */
export function celestial(seed = 1) {
  const r = rng(seed);
  let stars = '';
  for (let i = 0; i < 60; i++) {
    stars += `<circle cx="${(r() * 1600) | 0}" cy="${(r() * 420) | 0}" r="${(1 + r() * 2.5).toFixed(1)}" fill="#fff"/>`;
  }
  return `<rect class="shade" width="1600" height="900" fill="#0d1240" pointer-events="none"/>
  <g class="stars" pointer-events="none">${stars}</g>
  <g class="moon" data-tap="daynight"><circle cx="1420" cy="120" r="70" fill="#fff6c8" opacity=".12"/><circle cx="1420" cy="120" r="48" fill="#fff6c8" mask="url(#mMoon)"/></g>
  <g class="sun" data-tap="daynight"><circle cx="1420" cy="120" r="84" fill="#ffe680" opacity=".35"/><circle cx="1420" cy="120" r="54" fill="#ffd23f"/><circle cx="1404" cy="104" r="14" fill="#fff" opacity=".35"/></g>`;
}

export function cloud(x, y, s = 1, dur = 70) {
  return `<g class="drift" style="animation-duration:${dur}s"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".92">
    <ellipse cx="0" cy="0" rx="70" ry="30"/><ellipse cx="-48" cy="10" rx="45" ry="24"/><ellipse cx="48" cy="12" rx="50" ry="22"/><ellipse cx="8" cy="-22" rx="40" ry="28"/></g></g>`;
}

export function tree(x, y, s = 1, c = '#3f9a3a') {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 0 Q-4 -40 -10 -70 L10 -70 Q4 -40 8 0Z" fill="#7a5230"/>
    <circle cx="0" cy="-98" r="48" fill="${c}"/><circle cx="-34" cy="-76" r="30" fill="${c}"/><circle cx="34" cy="-80" r="32" fill="${c}"/>
    <circle cx="-14" cy="-116" r="20" fill="#fff" opacity=".12"/></g>`;
}

export function bush(x, y, s = 1, c = '#4fae45') {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><circle cx="-26" cy="-16" r="22"/><circle cx="0" cy="-26" r="28"/><circle cx="28" cy="-16" r="22"/><rect x="-46" y="-18" width="92" height="18" rx="9"/></g>`;
}

export function lamp(x, y, h = 210) {
  return `<g><rect x="${x - 4}" y="${y - h}" width="8" height="${h}" rx="3" fill="#4a5060"/>
    <path d="M${x} ${y - h} q0 -20 26 -20" stroke="#4a5060" stroke-width="7" fill="none"/>
    <rect x="${x + 12}" y="${y - h - 28}" width="28" height="12" rx="5" fill="#4a5060"/>
    <ellipse cx="${x + 26}" cy="${y - h - 14}" rx="10" ry="5" fill="#f4f0d0"/></g>`;
}
export const lampGlow = (x, y, h = 210) => `<circle cx="${x + 26}" cy="${y - h - 12}" r="80" fill="url(#gGlow)"/>`;

export const glowDot = (x, y, r = 40) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gGlow)"/>`;

/** Ipê florido: tocar troca a cor das flores (amarelo, rosa, branco, roxo). */
export function ipe(x, y, s = 1, seed = 5) {
  const r = rng(seed);
  let flowers = '';
  for (let i = 0; i < 80; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 112;
    flowers += `<circle cx="${(Math.cos(a) * d * 1.2).toFixed(1)}" cy="${(-190 + Math.sin(a) * d * 0.72).toFixed(1)}" r="${(9 + r() * 11).toFixed(1)}" opacity="${(0.75 + r() * 0.25).toFixed(2)}"/>`;
  }
  let fallen = '';
  for (let i = 0; i < 22; i++) {
    fallen += `<ellipse cx="${((r() - 0.5) * 300).toFixed(1)}" cy="${(r() * 16).toFixed(1)}" rx="7" ry="3.5"/>`;
  }
  return `<g class="ipe" data-tap="ipe" transform="translate(${x} ${y}) scale(${s})">
    <g style="fill:var(--ipe,#f7c815)" opacity=".85">${fallen}</g>
    <path d="M-12 0 Q-4 -60 -14 -112" stroke="#6b4a2e" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M-14 -110 Q-34 -150 -70 -176 M-14 -110 Q12 -150 54 -180 M-10 -84 Q34 -104 78 -146" stroke="#6b4a2e" stroke-width="11" fill="none" stroke-linecap="round"/>
    <g style="fill:var(--ipe,#f7c815)">${flowers}</g>
  </g>`;
}

/** Varal de bandeirinhas entre x1 e x2. */
export function bunting(x1, x2, y, sag = 50, colors = ['#e63946', '#ffd23f', '#2f7de1', '#14984a', '#ff8fc4']) {
  const mx = (x1 + x2) / 2;
  const n = Math.round((x2 - x1) / 46);
  let flags = '';
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const px = x1 + (x2 - x1) * t;
    const py = y + 4 * sag * t * (1 - t);
    flags += `<path d="M${(px - 15).toFixed(1)} ${py.toFixed(1)} L${(px + 15).toFixed(1)} ${py.toFixed(1)} L${px.toFixed(1)} ${(py + 30).toFixed(1)}Z" fill="${colors[i % colors.length]}"/>`;
  }
  return `<path d="M${x1} ${y} Q${mx} ${y + 2 * sag} ${x2} ${y}" stroke="#6b4a2e" stroke-width="3" fill="none"/>${flags}`;
}

/** Ponto em uma curva de Bézier cúbica. */
export function cubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}
