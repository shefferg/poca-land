// Game state: what the player owns and the rules that change it.
// Everything is kept in localStorage, so no sign-in is needed.
import { LIVE_CARDS, liveEventCards } from './live.js';
import { CAPSULE_COST, CLAW_COST, rollCapsule } from './shop.js';
import { CARDS, RARITIES, PACK_COST, PITY, DECAY, EVENTS, EVENT_CARDS, MISSIONS, eventStatus } from './data.js';

const KEY = 'pocaland-v1';

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function initialState() {
  return {
    owned: {}, points: PACK_COST, dust: 0, pity: { v: 0, l: 0, m: 0 },
    plays: { date: today() }, onboarded: false, bias: null, biasKey: null, biases: {}, events: {}
  };
}

const MOVED = { 'aegyo-bp-1': 'bp-0-7' };

export function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && s.owned) {
      // The old single "whole band" card (grp-<band>-0) became the band's legendary card.
      Object.keys(s.owned).forEach((id) => {
        const m = /^grp-(.+)-0$/.exec(id);
        if (m) { s.owned[`band-${m[1]}-6`] = (s.owned[`band-${m[1]}-6`] || 0) + s.owned[id]; delete s.owned[id]; }
      });
      // Cards that moved to another id (e.g. a band aegyo video that turned out to be one member)
      Object.entries(MOVED).forEach(([from, to]) => { if (s.owned[from]) { s.owned[to] = (s.owned[to] || 0) + s.owned[from]; delete s.owned[from]; } });
      return { ...initialState(), ...s, pity: { m: 0, ...s.pity } };
    }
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
  if ((s.pity.m || 0) + 1 >= PITY.mythic) return 4;
  if (s.pity.l + 1 >= PITY.legendary) return 3;
  let x = Math.random() * 100, rr = 0;
  for (let i = 0; i < RARITIES.length; i++) { x -= RARITIES[i].weight; if (x <= 0) { rr = i; break; } }
  if (s.pity.v + 1 >= PITY.veryRare) rr = Math.max(rr, 2);
  if (s.pity.l + 1 >= PITY.legendary) rr = Math.max(rr, 3);
  return rr;
}

// Opens a one-card pack. gid = group id for a group pack, null for the general pack.
export function openPack(s, gid) {
  if (s.points < PACK_COST) return null;
  // Only cards you don't have yet, so every pack is a new surprise
  const pool = LIVE_CARDS.filter((c) => (!gid || c.gid === gid) && !s.owned[c.id]);
  if (!pool.length) return null;
  // Rarity by its chance, among the rarities you can still get from this pack; the pity counters force a rarity when due
  const has = (r) => pool.some((c) => c.r === r);
  let rr = null;
  if ((s.pity.m || 0) + 1 >= PITY.mythic && has(4)) rr = 4;
  else if (s.pity.l + 1 >= PITY.legendary && has(3)) rr = 3;
  else if (s.pity.v + 1 >= PITY.veryRare && [2, 3, 4].some(has)) rr = [2, 3, 4].filter(has)[0];
  if (rr === null) {
    const avail = RARITIES.map((r, i) => (has(i) ? r.weight : 0));
    let x = Math.random() * avail.reduce((a, b) => a + b, 0);
    rr = avail.findIndex((w) => (x -= w) < 0 && w > 0);
    if (rr < 0) rr = avail.findIndex((w) => w > 0);
  }
  const tier = pool.filter((c) => c.r === rr);
  const card = tier[Math.floor(Math.random() * tier.length)];
  const dup = !!s.owned[card.id], gain = dup ? RARITIES[rr].dust : 0;
  const state = {
    ...s, points: s.points - PACK_COST, dust: s.dust + gain,
    pity: { v: rr >= 2 ? 0 : s.pity.v + 1, l: rr >= 3 ? 0 : s.pity.l + 1, m: rr === 4 ? 0 : (s.pity.m || 0) + 1 },
    owned: { ...s.owned, [card.id]: (s.owned[card.id] || 0) + 1 }
  };
  return { state: track(state, 'packs'), card, dup, gain };
}

// Buy one card: points for regular cards, the event's tokens for event cards.
export const priceOf = (card) => (card.event ? EVENTS.find((e) => e.id === card.event)?.packCost || 2 : RARITIES[card.r].price);
export function buyCard(s, card) {
  if (s.owned[card.id]) return null;
  const price = priceOf(card);
  if (card.event) {
    const e = evState(s, card.event);
    if (e.tokens < price) return null;
    return track({ ...s, owned: { ...s.owned, [card.id]: 1 }, events: { ...(s.events || {}), [card.event]: { ...e, tokens: e.tokens - price } } }, 'eventPacks');
  }
  if (s.points < price) return null;
  return track({ ...s, points: s.points - price, owned: { ...s.owned, [card.id]: 1 } }, 'packs');
}

export function craft(s, card) {
  const cost = RARITIES[card.r].craft;
  if (s.dust < cost || s.owned[card.id]) return null;
  return { ...s, dust: s.dust - cost, owned: { ...s.owned, [card.id]: 1 } };
}

export function chooseUltimateBias(s, mkey) {
  // The gift: this person's least rare card that has a photo
  const card = LIVE_CARDS.filter((c) => c.mkey === mkey && !c.clip && !c.kind).sort((a, b) => a.r - b.r || a.num - b.num)[0];
  if (!card) return { state: s, card: null };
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

// ---------- Events ----------
export function activeEvents() {
  return EVENTS.filter((ev) => eventStatus(ev).state === 'active');
}

function evState(s, id) {
  const e = (s.events && s.events[id]) || { tokens: 0, counts: {}, claimed: {}, daily: { date: today(), counts: {}, claimed: {} } };
  return e.daily.date === today() ? e : { ...e, daily: { date: today(), counts: {}, claimed: {} } };
}
export function eventState(s, id) { return evState(s, id); }

// Counts an action toward the missions of every running event.
// mode 'max' keeps the best value (e.g. longest streak) instead of adding.
export function track(s, key, amount = 1, mode = 'add') {
  const evs = activeEvents();
  if (!evs.length) return s;
  const events = { ...(s.events || {}) };
  evs.forEach((ev) => {
    const e = evState(s, ev.id);
    const bump = (counts) => ({ ...counts, [key]: mode === 'max' ? Math.max(counts[key] || 0, amount) : (counts[key] || 0) + amount });
    events[ev.id] = { ...e, counts: bump(e.counts), daily: { ...e.daily, counts: bump(e.daily.counts) } };
  });
  return { ...s, events };
}

export function missionProgress(s, evId, m) {
  const e = evState(s, evId);
  const counts = m.daily ? e.daily.counts : e.counts;
  const claimed = m.daily ? e.daily.claimed : e.claimed;
  return { value: Math.min(counts[m.key] || 0, m.goal), done: (counts[m.key] || 0) >= m.goal, claimed: !!claimed[m.id] };
}

export function claimMission(s, evId, missionId) {
  const m = MISSIONS.find((x) => x.id === missionId);
  const pr = missionProgress(s, evId, m);
  if (!pr.done || pr.claimed) return s;
  const e = evState(s, evId);
  const ne = m.daily
    ? { ...e, tokens: e.tokens + m.reward, daily: { ...e.daily, claimed: { ...e.daily.claimed, [m.id]: true } } }
    : { ...e, tokens: e.tokens + m.reward, claimed: { ...e.claimed, [m.id]: true } };
  return { ...s, events: { ...(s.events || {}), [evId]: ne } };
}

export function openEventPack(s, evId, gid) {
  const ev = EVENTS.find((x) => x.id === evId);
  const e = evState(s, evId);
  if (e.tokens < ev.packCost) return null;
  const pool = liveEventCards(evId).filter((c) => !gid || c.gid === gid);
  if (!pool.length) return null;
  const card = pool[Math.floor(Math.random() * pool.length)];
  const dup = !!s.owned[card.id], gain = dup ? RARITIES[2].dust : 0;
  let state = { ...s, dust: s.dust + gain, owned: { ...s.owned, [card.id]: (s.owned[card.id] || 0) + 1 }, events: { ...(s.events || {}), [evId]: { ...e, tokens: e.tokens - ev.packCost } } };
  state = track(state, 'eventPacks');
  return { state, card, dup, gain };
}

// ---- Shop ----
export function buyCapsule(s, gid) {
  if (s.points < CAPSULE_COST) return null;
  const item = rollCapsule(gid), gacha = { ...(s.gacha || {}) };
  gacha[item.id] = (gacha[item.id] || 0) + 1;
  return { state: { ...s, points: s.points - CAPSULE_COST, gacha }, item, isNew: gacha[item.id] === 1, count: gacha[item.id] };
}
export function payClaw(s) {
  return s.points < CLAW_COST ? null : { ...s, points: s.points - CLAW_COST };
}
export function winLightstick(s, id) {
  const lightsticks = { ...(s.lightsticks || {}) };
  lightsticks[id] = (lightsticks[id] || 0) + 1;
  return { state: { ...s, lightsticks }, isNew: lightsticks[id] === 1, count: lightsticks[id] };
}
