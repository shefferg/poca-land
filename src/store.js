// Game state: what the player owns and the rules that change it.
// Everything is kept in localStorage, so no sign-in is needed.
import { CARDS, RARITIES, PACK_COST, PITY, DECAY } from './data.js';

const KEY = 'pocaland-v1';

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function initialState() {
  return {
    owned: {}, points: PACK_COST, dust: 0, pity: { v: 0, l: 0 },
    plays: { date: today() }, onboarded: false, bias: null, biasKey: null, biases: {}
  };
}

export function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && s.owned) return { ...initialState(), ...s };
  } catch (e) { /* storage unavailable */ }
  return initialState();
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
}

export function requestPersistentStorage() {
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { /* ignore */ }
}

function playsToday(s) {
  return s.plays && s.plays.date === today() ? s.plays : { date: today() };
}

// Each replay of the same game on the same day earns less: 100% → 80% → … → 20%.
export function multiplier(s, game) {
  return DECAY[Math.min(playsToday(s)[game] || 0, DECAY.length - 1)];
}

export function award(s, game, raw) {
  const m = multiplier(s, game), pts = Math.round(raw * m), p = playsToday(s);
  return { state: { ...s, points: s.points + pts, plays: { ...p, [game]: (p[game] || 0) + 1 } }, pts, m };
}

function pickRarity(s) {
  if (s.pity.l + 1 >= PITY.legendary) return 3;
  let x = Math.random() * 100, rr = 0;
  for (let i = 0; i < RARITIES.length; i++) { x -= RARITIES[i].weight; if (x <= 0) { rr = i; break; } }
  if (s.pity.v + 1 >= PITY.veryRare) rr = Math.max(rr, 2);
  return rr;
}

// Opens a one-card pack. gid = group id for a group pack, null for the general pack.
export function openPack(s, gid) {
  if (s.points < PACK_COST) return null;
  const rr = pickRarity(s);
  const tier = CARDS.filter((c) => c.r === rr && (!gid || c.gid === gid));
  const card = tier[Math.floor(Math.random() * tier.length)];
  const dup = !!s.owned[card.id], gain = dup ? RARITIES[rr].dust : 0;
  const state = {
    ...s, points: s.points - PACK_COST, dust: s.dust + gain,
    pity: { v: rr >= 2 ? 0 : s.pity.v + 1, l: rr === 3 ? 0 : s.pity.l + 1 },
    owned: { ...s.owned, [card.id]: (s.owned[card.id] || 0) + 1 }
  };
  return { state, card, dup, gain };
}

export function craft(s, card) {
  const cost = RARITIES[card.r].craft;
  if (s.dust < cost || s.owned[card.id]) return null;
  return { ...s, dust: s.dust - cost, owned: { ...s.owned, [card.id]: 1 } };
}

export function chooseUltimateBias(s, mkey) {
  const card = CARDS.find((c) => c.mkey === mkey); // version 0 = official card
  return { state: { ...s, onboarded: true, bias: card.member, biasKey: mkey, biases: { ...s.biases, [mkey]: true }, owned: { ...s.owned, [card.id]: 1 } }, card };
}

export function toggleBias(s, mkey) {
  const b = { ...s.biases };
  if (b[mkey]) delete b[mkey]; else b[mkey] = true;
  return { ...s, biases: b };
}

export const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
