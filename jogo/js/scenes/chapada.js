// Peças comuns dos lugares de Alto Paraíso (Cachoeira, Aeroporto de Naves e São Jorge).

/** Fundo com as chapadas ao longe e o chão da cena. */
export function fundoChapada(ctx, chao) {
  const far = ctx.sprite('cv_far');
  far.y = 330;
  ctx.far.addChild(far, ...ctx.clouds);
  const ground = ctx.sprite(chao);
  ground.y = 670;
  ctx.backdrop.addChild(ground);
}

/** Rede de deitar pendurada em (x, y = altura dos ganchos). Solte alguém nela e ela balança. */
export function rede(ctx, x, y, z) {
  const tras = ctx.place('cv_rede_tras', x, y - 14, z, 0.5, 0);
  const frente = ctx.place('cv_rede_frente', x, y - 14, z + 2, 0.5, 0);
  const seat = { kind: 'bed', lie: true, x, headX: x - 130, hipY: y + 104, z: z + 1, standY: 900, facing: 1, who: null };
  let vai = 0;
  seat.onSit = () => { vai = 1; ctx.sfx.whoosh(); };
  ctx.seats.push(seat);
  ctx.onTap(tras, () => { vai = 1; ctx.sfx.whoosh(); });
  ctx.updaters.push((dt, time) => {
    vai = Math.max(seat.who ? 0.35 : 0, vai - dt * 0.25);
    const dx = Math.sin(time * 2) * 16 * vai;
    tras.skew.x = frente.skew.x = -dx / 120;
    seat.headX = x - 130 + dx * 0.8;
  });
}

/** Balão de fala em cima de qualquer coisa da cena (bicho, casa, ET…). */
export function falaEm(ctx, alvo, texto, opts) {
  const root = alvo.root || alvo;
  alvo.dono ||= { root, tall: alvo.altura ?? 0, size: 1 };
  ctx.say(alvo.dono, texto, opts);
}

/** Cristal da Chapada: brilha e toca uma escadinha de notas quando quem segura é tocado. */
export function cristais(ctx) {
  ctx.itemDefs.cristal = { file: 'item_cristal', grip: [0.5, 0.75], icon: '💎' };
  const brilho = (x, y) => {
    [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => ctx.sfx.note(f, 0.5), i * 90));
    ctx.burst(x, y, { n: 16, colors: [0xe9d5ff, 0xffffff, 0x9be8ff, 0xffd23f], size: [5, 5], spread: [36, 36], vx: [-80, 80], vy: [-130, -20], life: [0.7, 1.3], z: 99980 });
  };
  ctx.itemActions.cristal = (c) => { c.cheer(); brilho(c.root.x, c.root.y - 150); };
  ctx.itemTaps.cristal = (it) => { brilho(it.sprite.x, it.sprite.y - 40); return true; };
}
