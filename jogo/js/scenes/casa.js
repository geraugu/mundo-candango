// Objetos da casa (apartamento): violão, telefone, controle da TV, despertador, ursinho,
// travesseiro, vassoura e escova de dentes. K vem de prepararObjetos.
const DEFS = {
  ursinho: { file: 'co_ursinho', grip: [0.5, 0.6], icon: '🧸' },
  travesseiro: { file: 'co_travesseiro', grip: [0.2, 0.5], icon: '🛏️' },
  violao: { file: 'co_violao', grip: [0.5, 0.65], icon: '🎸' },
  telefone: { file: 'co_telefone', grip: [0.5, 0.5], icon: '☎️' },
  controle: { file: 'co_controle', grip: [0.5, 0.75], icon: '📺' },
  despertador: { file: 'co_despertador', grip: [0.5, 0.6], icon: '⏰' },
  vassoura: { file: 'co_vassoura', grip: [0.5, 0.35], icon: '🧹' },
  escova: { file: 'co_escova', grip: [0.5, 0.75], icon: '🪥' },
};
const CORACOES = [0xff6b8a, 0xff8fb1, 0xe63946];
const PENAS = [0xffffff, 0xeef6ff, 0xd8ecff];

export function prepararCasa(ctx, K) {
  const { burst, sfx, clamp } = ctx;
  Object.assign(ctx.itemDefs, DEFS);
  const { pos, flutua, vizinho, pick, toca, BAIAO } = K;
  ctx.tvs = [];                                 // { x(), muda() } de cada TV da cena

  // violão: toca o baião e quem está perto dança
  const corda = (f) => { sfx.note(f / 2, 0.5); sfx.note(f, 0.3); };
  ctx.itemActions.violao = (c) => toca(c, BAIAO, corda);
  ctx.itemTaps.violao = (it) => { [330, 415, 494].forEach((f, i) => setTimeout(() => corda(f), i * 70)); flutua('♫', it.sprite.x, it.sprite.y - 180, { cor: 0xf28c28 }); };

  // telefone: na mão liga para alguém; solto, toca e quem está perto atende
  const LIGA = [['Alô, vovó? Tô com saudade!', 'Eu também, meu amor!'], ['Alô! Quer vir brincar aqui em casa?', 'Oba, já tô indo!'], ['Alô! Uma pizza de queijo, por favor!', 'Pizza? Eu quero também!'], ['Alô? Quem fala?', 'Quem é? Quem é?']];
  let nl = 0;
  function liga(c) {
    const [fala, resposta] = LIGA[nl++ % LIGA.length];
    ctx.say(c, fala);
    const v = vizinho(c);
    if (v) setTimeout(() => { if (ctx.chars.includes(v)) { v.cheer(); ctx.say(v, resposta); } }, 2700);
  }
  ctx.itemActions.telefone = liga;
  ctx.itemTaps.telefone = (it) => {
    const { x, y } = it.sprite;
    [0, 450].forEach((t) => setTimeout(() => { sfx.bell(1100); flutua('Trim!', x, y - 110, { size: 48, cor: 0x2fb5a5, life: 0.9 }); }, t));
    const quem = ctx.chars.filter((c) => !c.item && !c.seat && !c.swim && c.pose === 'idle' && Math.abs(c.root.x - it.sprite.x) < 900)
      .sort((a, b) => Math.abs(a.root.x - it.sprite.x) - Math.abs(b.root.x - it.sprite.x))[0];
    if (quem) {
      quem.walkTo(clamp(it.sprite.x - 70, ctx.WALK.left, ctx.WALK.right), clamp(it.landY + 40, ctx.WALK.top, ctx.WALK.bottom));
      quem.afterWalk = () => { if (!quem.item && ctx.items.includes(it) && !it.holder && ctx.dragItem !== it) { ctx.giveItem(quem, it); liga(quem); } };
    }
    return true;
  };

  // controle: muda o canal da TV mais perto
  function canal(x) {
    const tv = [...ctx.tvs].sort((a, b) => Math.abs(a.x() - x) - Math.abs(b.x() - x))[0];
    sfx.click();
    if (tv) tv.muda();
    return tv;
  }
  ctx.itemActions.controle = (c) => { if (!canal(c.root.x)) ctx.say(c, 'Cadê a TV?'); };
  ctx.itemTaps.controle = (it) => { canal(it.sprite.x); return true; };

  // despertador: trim! e quem está deitado levanta
  function desperta(it) {
    if (it.toca > 0) return;
    it.toca = 1.6;
    [0, 250, 500, 750, 1000].forEach((t) => setTimeout(() => sfx.bell(1500), t));
    const { x } = pos(it);
    const dormindo = ctx.chars.filter((c) => c.seat?.lie && Math.abs(c.root.x - x) < 1800);
    setTimeout(() => dormindo.forEach((c, i) => {
      if (!c.seat?.lie) return;
      c.leaveSeat(true);
      c.cheer();
      if (!i) ctx.say(c, 'Bom dia!');
    }), 1100);
  }
  ctx.itemActions.despertador = (c, it) => desperta(it);
  ctx.itemTaps.despertador = (it) => { desperta(it); return true; };

  // ursinho: abraço
  const amor = (x, y) => burst(x, y, { n: 12, colors: CORACOES, size: [9, 8], spread: [40, 20], vy: [-200, -90], gravity: 60, life: [0.8, 1.4] });
  ctx.itemActions.ursinho = (c) => { ctx.say(c, pick(['Abraço de urso!', 'Meu ursinho fofinho!', 'Eu te amo, ursinho!'])); amor(c.root.x, c.root.y - 170); sfx.magic(); };
  ctx.itemTaps.ursinho = (it) => { amor(it.sprite.x, it.sprite.y - 90); };

  // guerra de travesseiro: voa até o amigo e solta penas
  const penas = (x, y, n = 20) => burst(x, y, { n, colors: PENAS, size: [10, 4], spread: [50, 40], vx: [-90, 90], vy: [-60, 60], gravity: 0, life: [1.4, 2.6] });
  ctx.itemActions.travesseiro = (c, it) => {
    const p = pos(it), v = vizinho(c, 900);
    const chao = c.seat ? c.seat.standY : c.root.y;
    const T = 0.6;
    if (v) c.facing = v.root.x < c.root.x ? -1 : 1;
    const dx = v ? v.root.x - p.x : c.facing * 420, dy = v ? v.root.y - 170 - p.y : 0;
    c.releaseItem();
    ctx.launch(it, p.x, p.y, dx / T, (dy - 0.5 * 2200 * T * T) / T, chao);
    it.quem = c;
    sfx.whoosh();
  };
  ctx.itemTaps.travesseiro = (it) => { penas(it.sprite.x, it.sprite.y - 40, 8); };

  // vassoura: varre a poeira e o papel amassado que estiver perto
  ctx.itemActions.vassoura = (c) => {
    sfx.risca();
    const x = c.root.x + c.facing * 60;
    burst(x, c.root.y - 12, { n: 16, colors: [0xd9cbb0, 0xf2ead8], size: [9, 6], spread: [40, 6], vx: [c.facing * 40, c.facing * 260].sort((a, b) => a - b), vy: [-120, -20], gravity: 120, life: [0.6, 1.1] });
    const lixo = ctx.items.filter((i) => i.type === 'bolinha' && !i.holder && Math.abs(i.sprite.x - c.root.x) < 260);
    lixo.forEach((i) => ctx.removeItem(i));
    if (lixo.length || Math.random() < 0.35) ctx.say(c, 'Tudo limpinho!');
  };

  // escova de dentes: espuma!
  ctx.itemActions.escova = (c) => {
    if (c.escovando > 0) return;
    c.escovando = 1.8;
    c.bite = 1.8;
    sfx.bolhas();
    setTimeout(() => { if (ctx.chars.includes(c)) { ctx.say(c, 'Dentes limpinhos!'); c.cheer(); } }, 1900);
  };

  ctx.updaters.push((dt, time) => {
    for (const it of ctx.items) {
      if (it.type === 'despertador' && it.toca > 0) {
        it.toca -= dt;
        it.sprite.rotation = it.toca > 0 ? Math.sin(time * 60) * 0.12 : 0;
      } else if (it.type === 'travesseiro') {
        if (!it.flying) { if (!it.holder && it.sprite.rotation) it.sprite.rotation = 0; continue; }
        const alvo = ctx.chars.find((c) => c !== it.quem && Math.abs(c.root.x - it.sprite.x) < 60 && it.sprite.y > c.root.y - 260 && it.sprite.y < c.root.y);
        if (!alvo || !it.quem) continue;
        it.quem = null;
        penas(it.sprite.x, it.sprite.y);
        sfx.pop();
        it.vx *= -0.2;
        it.vy = -200;
        if (!alvo.seat && alvo.pose === 'idle') { alvo.squash = 1; alvo.cheer(); }
      }
    }
    for (const c of ctx.chars) {
      if (!(c.escovando > 0)) continue;
      c.escovando -= dt;
      if (Math.random() < dt * 22) burst(c.root.x + c.facing * 10, c.root.y - (165 + c.tall) * c.size, { n: 1, colors: [0xffffff, 0xd8f1ff], size: [8, 8], spread: [16, 8], vx: [-30, 30], vy: [-50, 40], gravity: 60, life: [0.6, 1.1] });
    }
  });
}
