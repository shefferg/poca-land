// What the site actually shows: cards that have a photo, plus "clip cards".
// Clip cards are the rarest: the band's official music video plays on the card
// (YouTube's own player, muted and looping). They exist only for artists that already have photo cards.
import { GROUPS, CARDS, RARITIES, EVENT_CARDS } from './data.js';
import { VIDEOS } from './videos.js';
import { hasImage, mediaIds } from './images.js';

const PHOTO_CARDS = CARDS.filter((c) => hasImage(c.id));
// Clip cards from YouTube are off: the moving cards now come from short videos we upload
// (src/cards/<card id>.mp4 on a member's 'קליפ' card). Set to 2 to bring the YouTube ones back.
const CLIPS_PER_ARTIST = 0;
const R = RARITIES[4];

export const CLIP_CARDS = [];
GROUPS.forEach((g) => {
  // A band, or each soloist on their own
  const artists = g.solo ? g.m.map((name, i) => ({ key: `${g.id}-${i}`, name, mkey: `${g.id}-${i}` })) : [{ key: g.id, name: g.name }];
  artists.forEach((a) => {
    const hasPhotos = PHOTO_CARDS.some((c) => c.gid === g.id && (!a.mkey || c.mkey === a.mkey));
    if (!hasPhotos) return;
    (VIDEOS[a.key] || []).slice(0, CLIPS_PER_ARTIST).forEach(([vid, title], i) => {
      CLIP_CARDS.push({
        id: `clip-${a.key}-${i}`, gid: g.id, mkey: a.mkey || `clip-${g.id}`, group: g.solo ? a.name : g.name, member: a.name, vname: title,
        kind: 'clip', clip: vid, r: 4, rarityLabel: R.label, rc: R.color, num: i + 1,
        initial: a.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase(),
        bg: `linear-gradient(135deg, hsl(${g.hue}, 50%, 28%), hsl(${g.hue + 50}, 50%, 18%))`
      });
    });
  });
});

// Band aegyo cards: a short video of the whole band (or several members) being cute —
// src/cards/aegyo-<band id>-<n>.mp4
export const AEGYO_CARDS = mediaIds().map((id) => /^aegyo-(\w+)-(\d+)$/.exec(id)).filter(Boolean).map(([id, gid, n]) => {
  const g = GROUPS.find((x) => x.id === gid);
  return g && {
    id, gid, mkey: `aegyo-${gid}`, group: g.name, member: g.name, vname: 'אגיו', kind: 'aegyo', r: 4, rarityLabel: R.label, rc: R.color, num: +n + 1,
    initial: g.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase(), bg: `linear-gradient(135deg, hsl(${g.hue}, 50%, 28%), hsl(${g.hue + 50}, 50%, 18%))`
  };
}).filter(Boolean);

export const LIVE_CARDS = PHOTO_CARDS.concat(CLIP_CARDS, AEGYO_CARDS);
export const LIVE_GROUPS = GROUPS.filter((g) => LIVE_CARDS.some((c) => c.gid === g.id));
export const liveEventCards = (evId) => EVENT_CARDS[evId].filter((c) => hasImage(c.id));
export const isLive = (c) => !!c.clip || hasImage(c.id);

// Chance of each card in a band's pack (gid = null: the general pack).
// The rarity's chance is shared by the cards of that rarity in the pack; rarities with no cards are left out.
export function packOdds(gid) {
  const pool = LIVE_CARDS.filter((c) => !gid || c.gid === gid);
  const present = RARITIES.map((r, i) => pool.some((c) => c.r === i));
  const total = RARITIES.reduce((t, r, i) => t + (present[i] ? r.weight : 0), 0);
  const byRarity = RARITIES.map((r, i) => (present[i] ? r.weight / total * 100 : 0));
  const perCard = {};
  pool.forEach((c) => { perCard[c.id] = byRarity[c.r] / pool.filter((x) => x.r === c.r).length; });
  return { byRarity, perCard, count: pool.length };
}
export const pct = (x) => (x >= 10 ? Math.round(x) : x >= 1 ? x.toFixed(1) : x.toFixed(2).replace(/0$/, '')) + '%';
