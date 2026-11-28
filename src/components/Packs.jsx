import { LIVE_GROUPS as GROUPS, LIVE_CARDS as CARDS, PACK_COST, PITY, RARITIES } from '../data.js';
import { Icon } from './Icons.jsx';

export function Packs({ game, onPreview }) {
  const can = game.points >= PACK_COST;
  const bars = [
    { label: 'נדיר מאוד ומעלה מובטח', n: game.pity.v, max: PITY.veryRare, color: 'var(--violet)' },
    { label: 'אגדי מובטח', n: game.pity.l, max: PITY.legendary, color: 'var(--gold)' },
    { label: 'מיתי מובטח', n: game.pity.m || 0, max: PITY.mythic, color: '#FF6BE8' }
  ];
  const packs = [{ id: null, name: 'חבילה כללית', dot: '#FF3D8B', sub: `כל ${GROUPS.length} הלהקות` }].concat(
    GROUPS.map((g) => {
      const all = CARDS.filter((c) => c.gid === g.id);
      return { id: g.id, name: g.name, dot: g.dot, sub: `${all.filter((c) => game.owned[c.id]).length}/${all.length} באוסף` };
    })
  );
  return (
    <div className="wrap">
      <div className="pity">
        {bars.map((b) => (
          <div className="box" key={b.label}>
            <div className="bar" style={{ fontSize: 13, marginBottom: 8 }}><span>{b.label}</span><b style={{ color: b.color }}>בעוד {b.max - b.n} חבילות</b></div>
            <div className="progress"><div style={{ width: `${Math.round(b.n / b.max * 100)}%`, background: b.color }} /></div>
          </div>
        ))}
      </div>
      <p className="note" style={{ fontSize: 13 }}>כל חבילה: קלף אחד · {PACK_COST} נק׳ · סיכויים: {RARITIES.map((r) => `${r.label} ${r.weight}%`).join(' · ')}. מונה ההבטחה משותף לכל החבילות. קלף כפול הופך לאבקת כוכבים.</p>
      {!can && <div className="warn">חסרות לך {PACK_COST - game.points} נקודות לחבילה — שחק/י במשחקים כדי לצבור.</div>}
      <div className="packs">
        {packs.map((p) => (
          <button key={p.name} className="pack" onClick={() => onPreview(p.id, p.name, p.dot)} aria-label={`${p.name} · הצג קלפים אפשריים`}>
            <div className="art" style={{ borderColor: p.dot, background: p.dot + '22' }}><Icon.packs width="30" height="30" style={{ color: p.dot }} /></div>
            <b style={{ fontSize: 15 }}>{p.name}</b>
            <span className="note">{p.sub}</span>
            <span className="note" style={{ color: 'var(--pink2)' }}>הצג קלפים ←</span>
          </button>
        ))}
      </div>
    </div>
  );
}
