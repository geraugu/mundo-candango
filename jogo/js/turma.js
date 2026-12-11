// A turma: Isabela e Theo, mais os personagens que a criança cria no botão ➕.
// O visual de cada um fica no aparelho (localStorage) e vale em todas as cenas e minijogos.
import { SKINS, HAIR_COLORS } from './rig.js';

const LOOKS_KEY = 'mundo-candango-looks';
const TURMA_KEY = 'mundo-candango-turma';
const FAMILIA_KEY = 'mundo-candango-familia';
export const MAX_NOVOS = 6; // PALPITE: limite para o tablet antigo não pesar

export const BASE = {
  Isabela: { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' },
  Theo: { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' },
};

// Visual inicial de cada tipo (PALPITE: cores e roupas de partida).
export const START_LOOK = {
  crianca: { body: 'crianca', top: 'camiseta', topColor: '#ffd23f', bottom: 'short', bottomColor: '#2457c9' },
  adulto: { body: 'adulto', hairStyle: 'curto', top: 'camiseta', topColor: '#3fae6a', bottom: 'calca', bottomColor: '#1f3a8a', shoes: 'tenis', shoeColor: '#3b3b4a' },
  vovo: { body: 'vovo', hairStyle: 'curto', hairColor: '#d9d9d9', glasses: 'redondo', top: 'camiseta', topColor: '#8888c2', jacket: 'moletom', jacketColor: '#f28c28', bottom: 'calca', bottomColor: '#6b5a4a', shoes: 'sandalia', shoeColor: '#7a4a26' },
};

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem espaço */ } };

export const savedLooks = () => read(LOOKS_KEY, {}) || {};
export function saveLook(name, look) { write(LOOKS_KEY, { ...savedLooks(), [name]: look }); }

/** Nomes dos personagens criados (na ordem em que foram criados). */
export const novos = () => (read(TURMA_KEY, []) || []).filter((n) => typeof n === 'string');

/** Todos da turma: [{ name, look, novo }]. */
export function turma() {
  const looks = savedLooks();
  return [
    ...Object.keys(BASE).map((name) => ({ name, look: { ...BASE[name], ...looks[name] }, novo: false })),
    ...novos().map((name) => ({ name, look: { ...looks[name] }, novo: true })),
  ];
}

/** Visual guardado (ou o inicial) de alguém da turma. */
export const lookOf = (name) => ({ ...BASE[name], ...savedLooks()[name] });

/** Ajeita o nome digitado e evita repetir um nome que já existe. */
export function freeName(raw) {
  let base = String(raw || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
  if (!base) base = 'Amigo';
  base = base[0].toUpperCase() + base.slice(1);
  const taken = new Set([...Object.keys(BASE), ...novos()].map((n) => n.toLowerCase()));
  let name = base;
  for (let i = 2; taken.has(name.toLowerCase()); i++) name = `${base} ${i}`;
  return name;
}

/** Cria alguém novo na turma e devolve { name, look }. */
export function criar(rawName, body, extra = {}) {
  const name = freeName(rawName);
  const skin = SKINS[Math.floor(Math.random() * SKINS.length)];
  const hairColor = HAIR_COLORS[Math.floor(Math.random() * 4)];
  const look = { skin, hairColor, ...(START_LOOK[body] || START_LOOK.crianca), ...extra };
  write(TURMA_KEY, [...novos(), name]);
  saveLook(name, look);
  return { name, look };
}

export function remover(name) {
  write(TURMA_KEY, novos().filter((n) => n !== name));
  const looks = savedLooks();
  delete looks[name];
  write(LOOKS_KEY, looks);
}

/** Nome da família (o sobrenome que a criança escolheu). */
export const sobrenome = () => String(read(FAMILIA_KEY, {})?.nome || '');
export function salvarSobrenome(raw) {
  const nome = String(raw || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  write(FAMILIA_KEY, { nome: nome && nome[0].toUpperCase() + nome.slice(1) });
}
