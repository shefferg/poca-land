// The shop: a gacha capsule machine and a claw machine.
// Everything here is an original design made for the site (no real merchandise or logos).
import { GROUPS } from './data.js';
import { VIDEOS } from './videos.js';
import { ALBUMS } from './albums.js';

export const CAPSULE_COST = 50;
export const CLAW_COST = 50;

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
  nctdream: 'NCTzen', exo: 'EXO-L', rv: 'ReVeluv', itzy: 'MIDZY', nmixx: 'NSWER', zb1: 'ZEROSE', treasure: 'Teume', kiiikiii: 'TiiiKiii', meovv: 'PAWMPAWM', h2h: 'S2U'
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

// Light sticks for the claw machine: one per band, in the band's color, with its name.
// Original designs made for the site — not copies of the official light sticks.
const SHAPES = ['heart', 'star', 'ball', 'crown', 'moon', 'diamond', 'cloud', 'bolt'];
// Colors close to each band's light stick / fandom colors: [head, handle, accent]
const LS_COLORS = {
  bts: ['#B497FF', '#E8E5F2', '#8A5CF6'], bp: ['#FF5C9E', '#151218', '#FF5C9E'], skz: ['#F4F2FA', '#151218', '#E0242F'],
  twice: ['#FFB98A', '#F4F2FA', '#FF4FA0'], aespa: ['#C7B9FF', '#D9DCE6', '#8EF0E0'], ive: ['#FF4D6D', '#F4F2FA', '#FF4D6D'],
  enh: ['#FF7A45', '#151218', '#FF7A45'], svt: ['#F7CAC9', '#F4F2FA', '#92A8D1'], cortis: ['#C6F27A', '#151218', '#C6F27A'],
  illit: ['#FFC2E2', '#F4F2FA', '#B5E3FF'], lsf: ['#9BC3FF', '#F4F2FA', '#C7D9FF'], txt: ['#7FD3FF', '#F4F2FA', '#4AA8FF'],
  ateez: ['#FF8A3D', '#151218', '#FF8A3D'], idle: ['#FF5C8A', '#F4F2FA', '#B497FF'], bm: ['#FF3D5A', '#151218', '#FF3D5A'],
  nct127: ['#C9FF4A', '#151218', '#C9FF4A'], nctdream: ['#B8F28A', '#F4F2FA', '#7FE8A8'], exo: ['#E8E5F2', '#C9C4D9', '#B9C7D8'],
  rv: ['#FF7A85', '#F4F2FA', '#FFB3A8'], itzy: ['#FF5FD2', '#151218', '#FF5FD2'], nmixx: ['#6BE8D2', '#F4F2FA', '#6BB6E8'],
  zb1: ['#8FA8FF', '#F4F2FA', '#C9D4FF'], treasure: ['#7FD0FF', '#F4F2FA', '#4AA8FF'], kiiikiii: ['#FFB3D9', '#F4F2FA', '#C9A6FF'], tuide: ['#5CD6E8', '#F4F2FA', '#2F8FD8'], meovv: ['#F4F2FA', '#1C1A24', '#B8B4C8'], h2h: ['#FF8FB8', '#F4F2FA', '#FFD1E3']
};
export const LIGHTSTICKS = GACHA_BANDS.map((g, i) => {
  const [color, handle, accent] = LS_COLORS[g.id] || [g.dot, '#2A2638', g.dot];
  return { id: `ls-${g.id}`, gid: g.id, band: g.name, name: `לייטסטיק ${g.name}`, shape: SHAPES[i % SHAPES.length], color, handle, accent, fan: FANDOMS[g.id] };
});
export const LS_BY_ID = Object.fromEntries(LIGHTSTICKS.map((l) => [l.id, l]));
