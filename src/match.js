// Guesses which card an image belongs to from its file name (and folder name).
// Examples:
//   "Felix.jpg"                      -> Felix, official card (or the next card without an image)
//   "Felix - הולו.jpg", "felix holo" -> Felix, holo card
//   "Stray Kids/Felix מיתי.mp4"      -> Felix, mythic (moving) card
//   "Jimin christmas.jpg"            -> Jimin, Christmas event card
//   "3RACHA.jpg"                     -> unit card
//   "TWICE/anything.jpg" (band mode) -> TWICE band cards, one after another
//   "IU/anything.jpg"                -> IU's cards (soloists)
import { GROUPS, CARDS, VERSIONS, EVENTS, EVENT_CARDS } from './data.js';

// Other names a folder may have (for example the names used on Wikimedia Commons)
const ALIASES = {
  txt: ['Tomorrow X Together'], idle: ['(G)I-dle', 'gidle'], zb1: ['ZB1'], skz: ['SKZ'], svt: ['SVT'],
  nct127: ['NCT127'], nctdream: ['NCTDream'], lsf: ['Lesserafim'], bm: ['Baby Monster'],
  'solo-0': ['IU (vocalist)'], 'solo-3': ['Lee Tae-min', 'Lee Taemin'], 'solo-5': ['Zico (rapper)']
};

const norm = (s) => s.toLowerCase().normalize('NFKC').replace(/[_\-.()[\]·,]+/g, ' ').replace(/\s+/g, ' ').trim();
const squash = (s) => norm(s).replace(/[^a-z0-9֐-׿]/g, '');
// Long names may appear anywhere ("felixholo"); short ones (V, D.O., IU, Kai…) must be a whole word,
// so "random.jpg" doesn't match D.O.
function nameIn(text, ms) {
  if (ms.length > 4) return squash(text).includes(ms);
  const t = norm(text).split(' ').map(squash).filter(Boolean);
  for (let a = 0; a < t.length; a++) for (let b = a; b < Math.min(t.length, a + 3); b++) if (t.slice(a, b + 1).join('') === ms) return true;
  return false;
}

// Words that pick a version (index into VERSIONS)
const VERSION_WORDS = [
  [7, ['אגיו', 'aegyo', 'cute', 'בתנועה', 'מיתי', 'mythic', 'moving', 'motion', 'gif', 'video']],
  [6, ['חתימה', 'אגדי', 'signed', 'signature', 'sign', 'legendary']],
  [5, ['הולו', 'נדיר מאוד', 'holo', 'hologram']],
  [4, ['קונספט', 'concept']],
  [3, ['על הבמה', 'במה', 'stage', 'live', 'concert']],
  [2, ['סלפי', 'selfie']],
  [1, ['מאחורי הקלעים', 'behind', 'bts behind', 'backstage']],
  [0, ['רשמי', 'official', 'profile']]
];
const EVENT_WORDS = { xmas: ['כריסמס', 'christmas', 'xmas'], halloween: ['הלווין', 'halloween'] };

const BAND_GROUPS = GROUPS.filter((g) => !g.solo);
const SOLO = GROUPS.find((g) => g.solo);
const namesOf = (key, name) => [name, ...(ALIASES[key] || [])].map(squash).filter(Boolean).sort((x, y) => y.length - x.length);
// Band whose name (or alias) appears in the text; longest name first ("NCT DREAM" before "NCT")
function findBand(text) {
  let best = null, len = 0;
  BAND_GROUPS.forEach((g) => namesOf(g.id, g.name).forEach((n) => { if (n.length > len && nameIn(text, n)) { best = g; len = n.length; } }));
  return best;
}
// Soloist whose name is the folder name (or appears in the text)
function findSoloist(text) {
  let best = null, len = 0;
  SOLO.m.forEach((m, i) => namesOf(`${SOLO.id}-${i}`, m).forEach((n) => { if (n.length > len && nameIn(text, n)) { best = i; len = n.length; } }));
  return best;
}
// Aegyo cards (7) are videos only: a video always goes there, a photo never does
function versionFrom(text, isVideo) {
  if (isVideo) return 7;
  for (const [idx, words] of VERSION_WORDS) if (words.some((w) => text.includes(norm(w)))) return idx === 7 ? null : idx;
  return null;
}
// The named version if it's free, otherwise the next card of this set without an image
function pick(prefix, v, taken, isVideo) {
  if (v !== null && !taken.has(`${prefix}-${v}`)) return v;
  const last = isVideo ? 8 : 7; // photos fill cards 1–7 first; the moving card prefers a video
  let j = VERSIONS.findIndex((_, k) => k < last && !taken.has(`${prefix}-${k}`));
  if (j < 0) j = VERSIONS.findIndex((_, k) => !taken.has(`${prefix}-${k}`));
  return j; // -1 = every card of this set already has an image
}

// bandOnly: every photo in a band's folder goes to that band's own cards (not to a member).
export function guessCard(path, taken = new Set(), { bandOnly = false } = {}) {
  const parts = path.split(/[\\/]/);
  const file = parts.pop().replace(/\.[^.]+$/, '');
  const folder = parts.join(' ');
  const text = norm(`${folder} ${file}`), fileN = norm(file);
  // "Stray Kids - Felix/photo.jpg": the person's name may be in the folder instead of the file
  const who = norm(`${parts[parts.length - 1] || ''} ${file}`);
  const isVideo = /\.(mp4|webm|mov)$/i.test(path);

  // Band or soloist: the folder decides first, then the file name
  const folderBand = folder ? findBand(folder) : null;
  const folderSolo = folder && !folderBand ? findSoloist(folder) : null;
  const group = folderBand || (folderSolo !== null ? SOLO : null) || findBand(fileN)
    || (squash(folder).includes(squash('סולו')) || squash(folder).includes('solo') ? SOLO : null);

  // Unit cards, when the file names one ("3RACHA.jpg") — none exist now, kept for later
  const unit = CARDS.filter((c) => c.kind === 'group' && (!group || c.gid === group.id))
    .sort((a, b) => b.member.length - a.member.length).find((c) => squash(fileN).includes(squash(c.member)));
  if (unit) return { card: unit, why: 'יחידה' };

  // Event card for a soloist / member is handled below; band mode goes straight to band cards
  const v0 = versionFrom(text, isVideo);
  const bandCard = (g) => {
    const j = pick(`band-${g.id}`, v0, taken, isVideo);
    if (j < 0) return { card: null, full: true, why: `כבר יש תמונה לכל 8 הקלפים של ${g.name}` };
    return { card: CARDS.find((c) => c.id === `band-${g.id}-${j}`), why: 'קלף להקה' };
  };

  // Member (longest name first, so "Jeongyeon" beats "Jeon…")
  const candidates = [];
  if (folderSolo !== null) candidates.push({ g: SOLO, i: folderSolo, m: SOLO.m[folderSolo], len: 99 });
  else GROUPS.forEach((g) => g.m.forEach((m, i) => {
    if (group && g.id !== group.id) return;
    const ms = squash(m);
    if (ms && nameIn(who, ms)) candidates.push({ g, i, m, len: ms.length });
  }));
  if (!candidates.length) {
    return { card: null, why: group ? `לא זיהיתי מי מ-${group.name} בתמונה — כרטיסים הם רק של חברים, לא של כל הלהקה` : 'לא זיהיתי להקה או שם — שימי את התמונות בתיקייה בשם "להקה - חבר"' };
  }
  const best = Math.max(...candidates.map((c) => c.len));
  const top = candidates.filter((c) => c.len === best);
  if (new Set(top.map((c) => c.g.id)).size > 1) return { card: null, why: `${top[0].m} נמצא ביותר מלהקה אחת — שימי את התמונה בתיקייה עם שם הלהקה` };
  const { g, i } = top[0];

  // Event card?
  const ev = EVENTS.find((e) => (EVENT_WORDS[e.id.replace(/\d+$/, '')] || []).some((w) => text.includes(w)));
  if (ev) return { card: EVENT_CARDS[ev.id].find((c) => c.mkey === `${g.id}-${i}`), why: ev.short };

  const j = pick(`${g.id}-${i}`, v0, taken, isVideo);
  if (j < 0) return { card: null, full: true, why: `כבר יש תמונה לכל 8 הקלפים של ${g.m[i]}` };
  return { card: CARDS.find((c) => c.id === `${g.id}-${i}-${j}`), why: VERSIONS[j].name };
}
