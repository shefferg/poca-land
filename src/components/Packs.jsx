import { PACK_COST, PITY } from '../data.js';
import { LIVE_GROUPS, LIVE_CARDS } from '../live.js';
import { Icon } from './Icons.jsx';

// One pack per band (+ a general pack). Each pack gives one card you don't have yet — a surprise.
export function Packs({ game, onPreview }) {
  const can = game.points >= PACK_COST;
  const bars = [
    { label: 'נדיר מאוד ומעלה מובטח', n: game.pity.v, max: PITY.veryRare, color: 'var(--violet)' },
    { label: 'אגדי מובטח', n: game.pity.l, max: PITY.legendary, color: 'var(--gold)' },
    { label: 'קלף קליפ מובטח', n: game.pity.m || 0, max: PITY.mythic, color: '#FF6BE8' }
  ];
  const packs = [{ id: null, name: 'חבילה כללית', dot: '#FF3D8B', all: LIVE_CARDS }].concat(
    LIVE_GROUPS.map((g) => ({ id: g.id, name: g.name, dot: g.dot, all: LIVE_CARDS.filter((c) => c.gid === g.id) }))
  );
  return (
    <div className="wrap">
      <p className="note" style={{ fontSize: 14, marginBottom: 12 }}>בוחרים להקה, קונים חבילה ב-{PACK_COST} נק׳ — ומקבלים קלף הפתעה שעוד אין לך. הכי נדירים: <b style={{ color: '#FF6BE8' }}>קלפי קליפ</b>, שבהם הקליף של הלהקה מתנגן על הקלף.</p>
      {!can && <div className="warn">חסרות לך {PACK_COST - game.points} נקודות לחבילה — שחק/י במשחקים כדי לצבור.</div>}
      <div className="packs">
        {packs.map((p) => {
          const have = p.all.filter((c) => game.owned[c.id]).length, done = have === p.all.length;
          return (
            <button key={p.name} className="pack" onClick={() => onPreview(p.id, p.name, p.dot)} aria-label={`${p.name} · הצג קלפים אפשריים`}>
              <div className="art" style={{ borderColor: p.dot, background: p.dot + '22' }}><Icon.packs width="30" height="30" style={{ color: p.dot }} /></div>
              <b style={{ fontSize: 15 }}>{p.name}</b>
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
