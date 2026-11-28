import { useState } from 'react';
import { LIVE_GROUPS as GROUPS, LIVE_CARDS as CARDS, RARITIES } from '../data.js';
import { priceOf } from '../store.js';
import { CardMini } from './Cards.jsx';
import { MyCards } from './MyCards.jsx';

// Two parts: "My album" (cards you have + cards you made) and "Cards to buy" (single cards for points).
export function Album({ game, onOpen }) {
  const own = game.owned;
  const mine = CARDS.filter((c) => own[c.id]);
  const shop = CARDS.filter((c) => !own[c.id]);
  const [mode, setMode] = useState(mine.length ? 'mine' : 'shop');
  const [group, setGroup] = useState('all');
  const [rar, setRar] = useState('all');
  const base = mode === 'mine' ? mine : shop;
  const groups = GROUPS.filter((g) => base.some((c) => c.gid === g.id));
  const g = groups.some((x) => x.id === group) ? group : 'all';
  const inG = base.filter((c) => g === 'all' || c.gid === g);
  const shown = inG.filter((c) => rar === 'all' || c.r === rar);
  const list = mode === 'shop' ? shown.slice().sort((a, b) => priceOf(a) - priceOf(b)) : shown;

  // Group by band for "all", otherwise one grid
  const sections = [];
  list.forEach((c) => {
    let s = sections.find((x) => x.gid === c.gid);
    if (!s) { s = { gid: c.gid, name: c.gid === 'solo' ? 'סולו' : c.group, dot: (GROUPS.find((x) => x.id === c.gid) || {}).dot, cards: [] }; sections.push(s); }
    s.cards.push(c);
  });

  return (
    <div className="wrap">
      <div className="seg" role="tablist" aria-label="חלק בדף הקלפים">
        <button role="tab" aria-selected={mode === 'mine'} onClick={() => setMode('mine')}>האלבום שלי <span className="n">{mine.length}</span></button>
        <button role="tab" aria-selected={mode === 'shop'} onClick={() => setMode('shop')}>קלפים לקנייה <span className="n">{shop.length}</span></button>
      </div>

      {mode === 'mine' && <MyCards />}

      {base.length === 0 ? (
        mode === 'mine'
          ? <div className="box empty-box">עוד אין לך קלפים באלבום. <button className="link" onClick={() => setMode('shop')}>לקלפים לקנייה ←</button> — צוברים נקודות במשחקים וקונים.</div>
          : <div className="box empty-box">יש לך את כל הקלפים! 🎉 קלפים חדשים יתווספו בקרוב.</div>
      ) : (
        <>
          {mode === 'shop' && <p className="note" style={{ margin: '4px 0 12px' }}>יש לך <b style={{ color: 'var(--gold)' }}>{game.points} נק׳</b>. מחירים: {RARITIES.map((r) => `${r.label} ${r.price}`).join(' · ')}. לחצו על קלף כדי לראות אותו בגדול ולקנות.</p>}
          {groups.length > 1 && (
            <>
              <label className="group-select">
                <span className="note">להקה</span>
                <select value={g} onChange={(e) => setGroup(e.target.value)}>
                  <option value="all">הכול ({base.length})</option>
                  {groups.map((x) => <option key={x.id} value={x.id}>{x.name} ({base.filter((c) => c.gid === x.id).length})</option>)}
                </select>
              </label>
              <div className="chips group-chips" role="group" aria-label="סינון לפי להקה">
                <button className="chip" aria-pressed={g === 'all'} onClick={() => setGroup('all')}>הכול <span className="n">{base.length}</span></button>
                {groups.map((x) => (
                  <button key={x.id} className="chip" aria-pressed={g === x.id} onClick={() => setGroup(x.id)}>
                    <span className="dot" style={{ background: x.dot }} />{x.name} <span className="n">{base.filter((c) => c.gid === x.id).length}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="chips" role="group" aria-label="סינון לפי נדירות">
            <button className="chip soft" aria-pressed={rar === 'all'} onClick={() => setRar('all')}><span className="dot" style={{ background: '#F4F2FA' }} />כל הנדירויות</button>
            {RARITIES.map((r, i) => inG.some((c) => c.r === i) && (
              <button key={i} className="chip soft" aria-pressed={rar === i} onClick={() => setRar(i)}>
                <span className="dot" style={{ background: r.color }} />{r.label} <span className="n">{inG.filter((c) => c.r === i).length}</span>
              </button>
            ))}
          </div>
          {sections.map((s) => (
            <section key={s.gid}>
              <div className="section-head"><span className="name"><span className="dot" style={{ background: s.dot }} /> {s.name}</span><span className="note">{s.cards.length}</span></div>
              <div className="grid">
                {s.cards.map((c) => mode === 'shop'
                  ? <CardMini key={c.id} card={c} reveal showName={c.kind !== 'band'} price={priceOf(c)} canAfford={game.points >= priceOf(c)} onOpen={onOpen} />
                  : <CardMini key={c.id} card={c} owned showName={c.kind !== 'band'} onOpen={onOpen} />)}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
