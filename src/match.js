// Guesses which card an image belongs to from its file name (and folder name).
// Examples:
//   "Felix.jpg"                      -> Felix, official card (or the next card without an image)
//   "Felix - הולו.jpg", "felix holo" -> Felix, holo card
//   "Stray Kids/Felix מיתי.mp4"      -> Felix, mythic (moving) card
//   "Jimin christmas.jpg"            -> Jimin, Christmas event card
//   "3RACHA.jpg", "כל BTS.jpg"       -> unit / whole-group cards
import { GROUPS, CARDS, VERSIONS, EVENTS, EVENT_CARDS } from './data.js';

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
  [7, ['בתנועה', 'מיתי', 'mythic', 'moving', 'motion', 'gif', 'video']],
  [6, ['חתימה', 'אגדי', 'signed', 'signature', 'sign', 'legendary']],
  [5, ['הולו', 'נדיר מאוד', 'holo', 'hologram']],
  [4, ['קונספט', 'concept']],
  [3, ['על הבמה', 'במה', 'stage', 'live', 'concert']],
  [2, ['סלפי', 'selfie']],
  [1, ['מאחורי הקלעים', 'behind', 'bts behind', 'backstage']],
  [0, ['רשמי', 'official', 'profile']]
];
const EVENT_WORDS = { xmas: ['כריסמס', 'christmas', 'xmas'], halloween: ['הלווין', 'halloween'] };

export function guessCard(path, taken = new Set()) {
  const parts = path.split(/[\\/]/);
  const file = parts.pop().replace(/\.[^.]+$/, '');
  const folder = parts.join(' ');
  const text = norm(`${folder} ${file}`), fileN = norm(file), sq = squash(`${folder} ${file}`);
  const isVideo = /\.(mp4|webm|mov)$/i.test(path);

  // Group from folder or file name
  const group = GROUPS.filter((g) => !g.solo).sort((a, b) => b.name.length - a.name.length).find((g) => sq.includes(squash(g.name)))
    || (squash(folder).includes(squash('סולו')) || squash(folder).includes('solo') ? GROUPS.find((g) => g.solo) : null);

  // Unit and whole-group cards
  const groupCards = CARDS.filter((c) => c.kind === 'group' && (!group || c.gid === group.id));
  const unit = groupCards.filter((c) => c.num > 1).sort((a, b) => b.member.length - a.member.length).find((c) => squash(fileN).includes(squash(c.member)));
  if (unit) return { card: unit, why: 'יחידה' };

  // Member (longest name first, so "Jeongyeon" beats "Jeon…")
  const candidates = [];
  GROUPS.forEach((g) => g.m.forEach((m, i) => {
    if (group && g.id !== group.id) return;
    const ms = squash(m);
    if (ms && nameIn(fileN, ms)) candidates.push({ g, i, m, len: ms.length });
  }));
  if (!candidates.length) {
    if (group && /(^|\s)(כל|all|group|full|קבוצתי|ot\d+)(\s|$)/.test(text) || (group && squash(fileN) === squash(group.name))) {
      const whole = CARDS.find((c) => c.id === `grp-${group.id}-0`);
      if (whole) return { card: whole, why: 'כל הלהקה' };
    }
    return { card: null, why: group ? `לא זיהיתי חבר ב-${group.name}` : 'לא זיהיתי שם של חבר' };
  }
  const best = Math.max(...candidates.map((c) => c.len));
  const top = candidates.filter((c) => c.len === best);
  const groupsOfTop = new Set(top.map((c) => c.g.id));
  if (groupsOfTop.size > 1) return { card: null, why: `${top[0].m} נמצא ביותר מלהקה אחת — שימי את התמונה בתיקייה עם שם הלהקה` };
  const { g, i } = top[0];

  // Event card?
  const ev = EVENTS.find((e) => (EVENT_WORDS[e.id.replace(/\d+$/, '')] || []).some((w) => text.includes(w)));
  if (ev) {
    const card = EVENT_CARDS[ev.id].find((c) => c.gid === g.id && c.mkey === `${g.id}-${i}`);
    return { card, why: ev.short };
  }

  // Version
  let v = null;
  for (const [idx, words] of VERSION_WORDS) if (words.some((w) => text.includes(norm(w)))) { v = idx; break; }
  if (isVideo) v = 7;
  if (v === null) {
    // No version named: take the first card of this member that isn't taken yet
    v = VERSIONS.findIndex((_, j) => j < 7 && !taken.has(`${g.id}-${i}-${j}`));
    if (v < 0) v = 0;
  }
  return { card: CARDS.find((c) => c.id === `${g.id}-${i}-${v}`), why: VERSIONS[v].name };
}
