// O que cada profissão faz quando a criança toca no personagem.
// Em qualquer lugar há uma ação simples; as cenas do lugar certo (Pastelaria,
// Aeroporto, sala da Arvense) trocam por uma ação especial em ctx.jobActions.
import { JOBS } from './rig.js';

const FALAS = {
  professora: ['Bom dia, turma!', 'Quanto é dois mais dois?', 'Hora da leitura!', 'Muito bem, parabéns!'],
  piloto: ['Aqui fala o comandante!', 'Apertem os cintos!', 'Boa viagem a todos!'],
  pasteleiro: ['Olha o pastel quentinho!', 'Pastel de queijo saindo!', 'Quem quer pastel?'],
  guarda: ['Fila indiana, pessoal!', 'Atravessem na faixa!', 'Pode passar!'],
};
let n = 0;
export const fala = (job) => { const f = FALAS[job] || ['Oi!']; return f[n++ % f.length]; };

// Voz do aparelho (quando houver) falando em português
export function speak(texto) {
  const s = window.speechSynthesis;
  if (!s || !window.SpeechSynthesisUtterance) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = 'pt-BR';
  u.rate = 0.95;
  const voz = s.getVoices().find((v) => /^pt[-_]BR/i.test(v.lang)) || s.getVoices().find((v) => /^pt/i.test(v.lang));
  if (voz) u.voice = voz;
  s.speak(u);
}

/** Ações em qualquer cena. `ctx.say(c, texto)` mostra o balão e fala. */
export const DEFAULT_JOB_ACTIONS = {
  professora(c, ctx) {
    ctx.say(c, fala('professora'));
    ctx.sfx.bell(784);
    for (const o of ctx.chars) if (o !== c && !o.swim && Math.abs(o.root.x - c.root.x) < 700) setTimeout(() => o.cheer(), 300 + Math.random() * 400);
  },
  piloto(c, ctx) {
    ctx.sfx.aviso();
    ctx.say(c, fala('piloto'));
    c.cheer();
  },
  pasteleiro(c, ctx) {
    ctx.say(c, fala('pasteleiro'));
    ctx.sfx.frita();
    // um pastel aparece na mão de quem está mais perto sem nada na mão (ou na dele)
    setTimeout(() => {
      const quem = ctx.chars.filter((o) => o !== c && !o.item && !o.swim && o.pose !== 'held')
        .sort((a, b) => Math.abs(a.root.x - c.root.x) - Math.abs(b.root.x - c.root.x))[0];
      const dono = quem && Math.abs(quem.root.x - c.root.x) < 600 ? quem : (!c.item ? c : null);
      if (!dono || ctx.items.filter((i) => i.type === 'pastel').length >= 8) return;
      const it = ctx.spawnItem('pastel', dono.root.x, dono.root.y - 200, dono.root.y);
      ctx.giveItem(dono, it);
      ctx.sfx.grab();
      ctx.burst(dono.root.x, dono.root.y - 160, { n: 8, colors: [0xffd166, 0xfff6c8], spread: [20, 20], vy: [-160, -60], gravity: 300, life: [0.4, 0.7] });
    }, 900);
  },
  guarda(c, ctx) {
    ctx.sfx.apito();
    ctx.say(c, fala('guarda'));
    ctx.fila(c);
  },
};

export const jobOf = (c) => (c.look.job && JOBS[c.look.job]?.look ? c.look.job : null);
