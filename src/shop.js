// The shop: a gacha capsule machine and a claw machine.
// Everything here is an original design made for the site (no real merchandise or logos).
import { GROUPS } from './data.js';
import { VIDEOS } from './videos.js';
import { ALBUMS } from './albums.js';

export const CAPSULE_COST = 50;
export const CLAW_COST = 100;

// Capsule rarities: chance (%) and colors of the capsule
export const GACHA_TIERS = [
  { id: 'c', label: 'רגיל', chance: 58, color: '#8A8AA3', cap: ['#FFD1E6', '#FFFFFF'] },
  { id: 'r', label: 'נדיר', chance: 28, color: '#3DD9FF', cap: ['#9BE7FF', '#FFFFFF'] },
  { id: 'e', label: 'מיוחד', chance: 11.5, color: '#B98CFF', cap: ['#CDB2FF', '#FFF3B0'] },
  { id: 's', label: 'סודי', chance: 2.5, color: '#FFC94D', cap: ['#FFD86B', '#FF8FB5'] }
];

// Every band has its own set of surprises, made from the band's fandom, colors, hits and albums.
const FANDOMS = {
  bts: 'ARMY', bp: 'BLINK', skz: 'STAY', twice: 'ONCE', aespa: 'MY', ive: 'DIVE', enh: 'ENGENE', svt: 'CARAT',
  illit: 'GLLIT', lsf: 'FEARNOT', txt: 'MOA', ateez: 'ATINY', idle: 'Neverland', bm: 'MONSTIEZ', nct127: 'NCTzen',
  nctdream: 'NCTzen', exo: 'EXO-L', rv: 'ReVeluv', itzy: 'MIDZY', nmixx: 'NSWER', zb1: 'ZEROSE', treasure: 'Teume', kiiikiii: 'TiiiKiii'
};
export const GACHA_BANDS = GROUPS.filter((g) => !g.solo);

export const GACHA_ITEMS = []; // { id, gid, band, color, name, emoji, tier, line }
GACHA_BANDS.forEach((g) => {
  const hit = (VIDEOS[g.id] || [])[0]?.[1];
  const albums = (ALBUMS[g.id] || []).filter((a) => a[1]).sort((x, y) => y[1].localeCompare(x[1]));
  const album = albums[0]?.[0];
  const fan = FANDOMS[g.id];
  // Latin names inside Hebrew text are isolated (⁦…⁩) so they don't flip around
  const L = (t) => `\u2066${t}\u2069`;
  const add = (key, name, emoji, tier, line) => GACHA_ITEMS.push({ id: `${g.id}-${key}`, gid: g.id, band: g.name, color: g.dot, name, emoji, tier, line });
  add('sticker', `סטיקר ${L(`"I ♡ ${fan || g.name}"`)}`, '💌', 'c', fan ? `לכל ה-${fan} שבחוץ` : `לכל המעריצים של ${g.name}`);
  add('pin', `פין בצבע של ${g.name}`, '📌', 'c', 'לנעוץ על התיק לפני ההופעה');
  add('bracelet', `צמיד חרוזים ${g.name}`, '📿', 'c', `עם השם ${g.name} באותיות חרוזים`);
  if (hit) add('key', `מחזיק מפתחות ${L(`"${hit}"`)}`, '🔑', 'r', `הלהיט של ${g.name} — תמיד איתך`);
  add('photo', `תמונה ממוסגרת של ${g.name}`, '🖼️', 'r', 'למדף ליד המיטה');
  if (album) add('album', `מיני אלבום ${L(`"${album}"`)}`, '💿', 'e', `האלבום של ${g.name}, בגודל כף יד`);
  add('mic', `מיקרופון זהב של ${g.name}`, '🎤', 'e', 'מקום ראשון בתוכנית המוזיקה!');
  add('vip', `כרטיס VIP להופעה של ${g.name}`, '🎟️', 's', 'שורה ראשונה, וירטואלית — הפריט הכי נדיר');
});
export const ITEM_BY_ID = Object.fromEntries(GACHA_ITEMS.map((i) => [i.id, i]));

// gid = a band's machine, or null for the mixed machine
export function rollCapsule(gid) {
  let x = Math.random() * 100;
  const tier = GACHA_TIERS.find((t) => (x -= t.chance) < 0) || GACHA_TIERS[0];
  const pool = GACHA_ITEMS.filter((i) => i.tier === tier.id && (!gid || i.gid === gid));
  return pool[Math.floor(Math.random() * pool.length)];
}

// Light sticks for the claw machine: original designs (shape + color), not copies of real ones
export const LIGHTSTICKS = [
  { id: 'ls-heart', name: 'לייטסטיק לב ורוד', shape: 'heart', color: '#FF5C9E' },
  { id: 'ls-star', name: 'לייטסטיק כוכב זהב', shape: 'star', color: '#FFC94D' },
  { id: 'ls-ball', name: 'לייטסטיק כדור תכלת', shape: 'ball', color: '#3DD9FF' },
  { id: 'ls-crown', name: 'לייטסטיק כתר סגול', shape: 'crown', color: '#B98CFF' },
  { id: 'ls-moon', name: 'לייטסטיק ירח כסוף', shape: 'moon', color: '#DCE6FF' },
  { id: 'ls-diamond', name: 'לייטסטיק יהלום מנטה', shape: 'diamond', color: '#6BE8D2' },
  { id: 'ls-cloud', name: 'לייטסטיק ענן קשת', shape: 'cloud', color: '#FFB3D9' },
  { id: 'ls-bolt', name: 'לייטסטיק ברק כתום', shape: 'bolt', color: '#FFA96B' }
];
export const LS_BY_ID = Object.fromEntries(LIGHTSTICKS.map((l) => [l.id, l]));
