import { useState } from 'react';
import { GROUPS, RARITIES } from '../data.js';
import { LIVE_GROUPS, LIVE_CARDS as CARDS, packOdds, pct } from '../live.js';
import { CardMini } from './Cards.jsx';
import { MyCards } from './MyCards.jsx';
import { Icon } from './Icons.jsx';

// "My album": your cards, one row per person (with the bias heart).
// "Gallery": every card you can get, its rarity and its chance in the band's pack.
export function Album({ game, onOpen, onPacks, onToggleBias, start }) {
  const own = game.owned;
  const mine = CARDS.filter((c) => own[c.id]);
  const [mode, setMode] = useState(start || (mine.length ? 'mine' : 'gallery'));
  const [group, setGroup] = useState('all');
  const [rar, setRar] = useState('all');
  const base = mode === 'mine' ? mine : CARDS;
  const groups = LIVE_GROUPS.filter((g) => base.some((c) => c.gid === g.id));
  const g = groups.some((x) => x.id === group) ? group : 'all';
  const inG = base.filter((c) => g === 'all' || c.gid === g);
  const shown = inG.filter((c) => rar === 'all' || c.r === rar);
  const odds = Object.fromEntries(LIVE_GROUPS.map((x) => [x.id, packOdds(x.id).perCard]));

  // One row per person; a band's clip cards get their own row
  const gidx = Object.fromEntries(GROUPS.map((x, i) => [x.id, i]));
  const rows = [];
  shown.forEach((c) => {
    let r = rows.find((x) => x.key === c.mkey);
    if (!r) {
      const isClips = c.mkey.startsWith('clip-'), isAegyo = c.mkey.startsWith('aegyo-');
      r = { key: c.mkey, gid: c.gid, person: !isClips && !isAegyo, name: isAegyo ? `אגיו של ${c.group} 💕` : isClips ? `קליפים של ${c.group}` : c.member, group: c.gid === 'solo' ? 'סולו' : c.group, cards: [] };
      rows.push(r);
    }
    r.cards.push(c);
  });
  rows.forEach((r) => r.cards.sort((a, b) => a.r - b.r));
  rows.sort((a, b) => (b.key === game.biasKey ? 1 : 0) - (a.key === game.biasKey ? 1 : 0) || (game.biases[b.key] ? 1 : 0) - (game.biases[a.key] ? 1 : 0) || gidx[a.gid] - gidx[b.gid] || (a.person ? 0 : 1) - (b.person ? 0 : 1));

  return (
    <div className="wrap">
      <div className="seg" role="tablist" aria-label="חלק באלבום">
        <button role="tab" aria-selected={mode === 'mine'} onClick={() => setMode('mine')}>האלבום שלי <span className="n">{mine.length}</span></button>
        <button role="tab" aria-selected={mode === 'gallery'} onClick={() => setMode('gallery')}>גלריה — כל הקלפים <span className="n">{CARDS.length}</span></button>
      </div>

      {mode === 'mine' && <MyCards />}
      {mode === 'gallery' && <p className="note" style={{ margin: '4px 0 12px', lineHeight: 1.7 }}>כל הקלפים שאפשר לקבל בחבילות. מתחת לכל קלף — הנדירות שלו והסיכוי לקבל אותו בחבילה של הלהקה. קלפים שכבר יש לך צבעוניים ומסומנים ב-✓.</p>}

      {base.length === 0 ? (
        <div className="box empty-box">עוד אין לך קלפים באלבום. <button className="link" onClick={onPacks}>לחבילות ←</button> — צוברים נקודות במשחקים ופותחים חבילות הפתעה.</div>
      ) : (
        <>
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
          {rows.map((r) => {
            const on = !!game.biases[r.key];
            return (
              <section key={r.key}>
                <div className="section-head">
                  <div className="who">
                    {r.person && (
                      <button className="heart" aria-pressed={on} aria-label={on ? `הסר את ${r.name} מהביאסים` : `סמן את ${r.name} כביאס`} title={on ? 'הסר מהביאסים' : 'סמן כביאס'} onClick={() => onToggleBias(r.key)}>
                        <Icon.heart filled={on} />
                      </button>
                    )}
                    <span className="name">{r.name} {r.person && r.group !== r.name && <span className="grp">{r.group}</span>}</span>
                    {game.biasKey === r.key ? <span className="tag">אולטימטיבי</span> : on && <span className="tag" style={{ background: '#2A1A2C', color: '#FF5C9E' }}>ביאס</span>}
                  </div>
                  <span className="note">{r.cards.filter((c) => own[c.id]).length}/{r.cards.length}</span>
                </div>
                <div className="grid">
                  {r.cards.map((c) => mode === 'gallery'
                    ? <CardMini key={c.id} card={c} owned={!!own[c.id]} reveal rarityTag odd={`${pct(odds[c.gid][c.id])} בחבילה`} onOpen={onOpen} />
                    : <CardMini key={c.id} card={c} owned rarityTag onOpen={onOpen} />)}
                </div>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
