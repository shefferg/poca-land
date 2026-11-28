import { useState } from 'react';
import { GROUPS, CARDS, RARITIES } from '../data.js';
import { CardMini } from './Cards.jsx';
import { Icon } from './Icons.jsx';

export function Album({ game, onOpen, onToggleBias }) {
  const [group, setGroup] = useState(() => (game.biasKey ? game.biasKey.split('-')[0] : GROUPS[0].id));
  const [rar, setRar] = useState('all');
  const own = game.owned;
  const count = (list) => `${list.filter((c) => own[c.id]).length}/${list.length}`;

  const inG = CARDS.filter((c) => group === 'all' || c.gid === group);
  const shown = inG.filter((c) => rar === 'all' || c.r === rar);
  const ownedN = shown.filter((c) => own[c.id]).length;

  const sections = [];
  shown.forEach((c) => {
    let s = sections[sections.length - 1];
    if (!s || s.key !== c.mkey) { s = { key: c.mkey, gid: c.gid, member: c.member, group: c.group, cards: [], idx: sections.length }; sections.push(s); }
    s.cards.push(c);
  });
  const gidx = Object.fromEntries(GROUPS.map((g, i) => [g.id, i]));
  const isGrp = (x) => x.key.startsWith('grp-');
  const isBand = (x) => x.key.startsWith('band-');
  const order = (x) => (isBand(x) ? 2 : isGrp(x) ? 1 : 0);
  sections.sort((a, b) => gidx[a.gid] - gidx[b.gid] || order(b) - order(a) || (game.biases[b.key] ? 1 : 0) - (game.biases[a.key] ? 1 : 0) || a.idx - b.idx);

  return (
    <div className="wrap">
      <label className="group-select">
        <span className="note">להקה</span>
        <select value={group} onChange={(e) => setGroup(e.target.value)}>
          <option value="all">הכול ({count(CARDS)})</option>
          {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.name} ({count(CARDS.filter((c) => c.gid === g.id))})</option>)}
        </select>
      </label>
      <div className="chips group-chips" role="group" aria-label="סינון לפי להקה">
        <button className="chip" aria-pressed={group === 'all'} onClick={() => setGroup('all')}>הכול <span className="n">{count(CARDS)}</span></button>
        {GROUPS.map((g) => (
          <button key={g.id} className="chip" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>
            <span className="dot" style={{ background: g.dot }} />{g.name} <span className="n">{count(CARDS.filter((c) => c.gid === g.id))}</span>
          </button>
        ))}
      </div>
      <div className="chips" role="group" aria-label="סינון לפי נדירות">
        <button className="chip soft" aria-pressed={rar === 'all'} onClick={() => setRar('all')}><span className="dot" style={{ background: '#F4F2FA' }} />כל הנדירויות <span className="n">{count(inG)}</span></button>
        {RARITIES.map((r, i) => (
          <button key={i} className="chip soft" aria-pressed={rar === i} onClick={() => setRar(i)}>
            <span className="dot" style={{ background: r.color }} />{r.label} <span className="n">{count(inG.filter((c) => c.r === i))}</span>
          </button>
        ))}
      </div>
      <div className="progress" style={{ marginTop: 4 }}><div style={{ width: `${shown.length ? Math.round(ownedN / shown.length * 100) : 0}%`, background: 'var(--pink)' }} /></div>
      <div className="note" style={{ marginTop: 6 }}>נאספו {ownedN} מתוך {shown.length} קלפים · 8 קלפי להקה ו-8 קלפים לכל חבר: 3 רגילים, 2 נדירים, נדיר מאוד, אגדי ומיתי (קלף בתנועה), ועוד קלפי יחידות</div>

      {sections.map((s) => {
        const on = !!game.biases[s.key], ult = game.biasKey === s.key;
        const n = s.cards.filter((c) => own[c.id]).length;
        if (isBand(s)) return (
          <section key={s.key}>
            <div className="section-head">
              <span className="name"><span className="dot" style={{ background: (GROUPS.find((g) => g.id === s.gid) || {}).dot }} /> {s.group} <span className="grp">קלפי הלהקה</span></span>
              <span className="note" style={{ color: n === s.cards.length ? 'var(--green)' : undefined }}>{n}/{s.cards.length}</span>
            </div>
            <div className="grid">{s.cards.map((c) => <CardMini key={c.id} card={c} owned={!!own[c.id]} onOpen={onOpen} />)}</div>
          </section>
        );
        if (isGrp(s)) return (
          <section key={s.key}>
            <div className="section-head">
              <span className="name">קלפים קבוצתיים <span className="grp">{s.group}</span></span>
              <span className="note" style={{ color: n === s.cards.length ? 'var(--green)' : undefined }}>{n}/{s.cards.length}</span>
            </div>
            <div className="grid">{s.cards.map((c) => <CardMini key={c.id} card={c} owned={!!own[c.id]} showName onOpen={onOpen} />)}</div>
          </section>
        );
        return (
          <section key={s.key}>
            <div className="section-head">
              <div className="who">
                <button className="heart" aria-pressed={on} aria-label={on ? `הסר את ${s.member} מהביאסים` : `סמן את ${s.member} כביאס`} title={on ? 'הסר מהביאסים' : 'סמן כביאס'} onClick={() => onToggleBias(s.key)}>
                  <Icon.heart filled={on} />
                </button>
                <span className="name">{s.member} <span className="grp">{s.group}</span></span>
                {ult && <span className="tag">אולטימטיבי</span>}
                {on && !ult && <span className="tag" style={{ background: '#2A1A2C', color: '#FF5C9E' }}>ביאס</span>}
              </div>
              <span className="note" style={{ color: n === s.cards.length ? 'var(--green)' : undefined }}>{n}/{s.cards.length}</span>
            </div>
            <div className="grid">
              {s.cards.map((c) => <CardMini key={c.id} card={c} owned={!!own[c.id]} onOpen={onOpen} />)}
            </div>
          </section>
        );
      })}
    </div>
  );
}
