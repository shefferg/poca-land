import { PACK_COST, PITY } from '../data.js';
import { LIVE_GROUPS, LIVE_CARDS } from '../live.js';
import { Icon } from './Icons.jsx';
import { packImage } from '../packs.js';
import { cardImage } from '../images.js';
import { faceStyle } from '../focus.js';

// No band photo yet: a collage of the band's member cards that are already on the site (one photo per person, up to 4)
function memberCollage(gid) {
  const seen = new Set(), out = [];
  [...LIVE_CARDS].filter((c) => c.gid === gid && c.mkey && cardImage(c.id)?.url).sort((a, b) => a.r - b.r).forEach((c) => {
    if (!seen.has(c.mkey) && out.length < 4) { seen.add(c.mkey); out.push({ ...cardImage(c.id), fkey: `cards/${c.id}` }); }
  });
  return out;
}

// One pack per band (+ a general pack). Each pack gives one card you don't have yet — a surprise.
export function Packs({ game, onPreview }) {
  const can = game.points >= PACK_COST;
  const bars = [
    { label: 'נדיר מאוד ומעלה מובטח', n: game.pity.v, max: PITY.veryRare, color: 'var(--violet)' },
    { label: 'אגדי מובטח', n: game.pity.l, max: PITY.legendary, color: 'var(--gold)' },
    { label: 'קלף אגיו מובטח', n: game.pity.m || 0, max: PITY.mythic, color: '#FF6BE8' }
  ];
  const packs = [{ id: null, name: 'חבילה כללית', dot: '#FF3D8B', all: LIVE_CARDS }].concat(
    LIVE_GROUPS.map((g) => ({ id: g.id, name: g.name, dot: g.dot, all: LIVE_CARDS.filter((c) => c.gid === g.id) }))
  );
  return (
    <div className="wrap">
      <p className="note" style={{ fontSize: 14, marginBottom: 12 }}>בוחרים להקה, קונים חבילה ב-{PACK_COST} נק׳ — ומקבלים קלף הפתעה שעוד אין לך. הכי נדירים: <b style={{ color: '#FF6BE8' }}>קלפי אגיו</b> 💕 — הרגעים הכי חמודים.</p>
      {!can && <div className="warn">חסרות לך {PACK_COST - game.points} נקודות לחבילה — שחק/י במשחקים כדי לצבור.</div>}
      <div className="packs">
        {packs.map((p) => {
          const have = p.all.filter((c) => game.owned[c.id]).length, done = have === p.all.length;
          return (
            <button key={p.name} className="pack" onClick={() => onPreview(p.id, p.name, p.dot)} aria-label={`${p.name} · הצג קלפים אפשריים`}>
              <PackArt gid={p.id} color={p.dot} name={p.name} />
              <span className="note" style={{ color: done ? 'var(--green)' : undefined }}>{done ? '✓ כל הקלפים באוסף' : `${have}/${p.all.length} באוסף`}</span>
              <span className="note" style={{ color: 'var(--pink2)' }}>מה יש בחבילה? ←</span>
            </button>
          );
        })}
      </div>
      <div className="pity" style={{ marginTop: 22 }}>
        {bars.map((b) => (
          <div className="box" key={b.label}>
            <div className="bar" style={{ fontSize: 13, marginBottom: 8 }}><span>{b.label}</span><b style={{ color: b.color }}>בעוד {b.max - b.n} חבילות</b></div>
            <div className="progress"><div style={{ width: `${Math.round(b.n / b.max * 100)}%`, background: b.color }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

// The pack itself: the band's photo (or a mix of bands for the general pack) with a shiny wrapper
export function PackArt({ gid, color, name, big }) {
  const band = gid && packImage(gid);
  const imgs = gid ? (band ? [band] : memberCollage(gid)) : LIVE_GROUPS.map((g) => packImage(g.id) && { ...packImage(g.id), fkey: `packs/${g.id}` }).filter(Boolean).slice(0, 4);
  return (
    <div className={`pack-wrap${big ? ' big' : ''}`} style={{ '--c': color }}>
      {imgs.length ? (
        gid && band ? (
          // Whole band photo, never cropped: sharp in the middle, the same photo blurred behind it
          <div className="pack-photo one"><img className="bgblur" src={imgs[0].url} alt="" /><img className="whole" src={imgs[0].url} alt="" loading="lazy" /></div>
        ) : <div className={`pack-photo n${imgs.length}`}>{imgs.map((im) => <img key={im.url} src={im.url} alt="" loading="lazy" style={faceStyle(im.fkey)} />)}</div>
      ) : <Icon.packs width="34" height="34" style={{ color }} />}
      <span className="pack-shine" />
      <span className="pack-name" dir="auto">{name}</span>
      {big && <span className="pack-q">?</span>}
    </div>
  );
}
