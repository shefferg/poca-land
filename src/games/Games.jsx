import { useState } from 'react';
import { Memory } from './Memory.jsx';
import { Trivia } from './Trivia.jsx';
import { Who } from './Who.jsx';

export function Games({ game, mult, award, track }) {
  const [active, setActive] = useState(null); // { id, level? }
  const pct = (k) => Math.round(mult(k) * 100);
  const color = (k) => { const p = pct(k); return p >= 80 ? 'var(--green)' : p >= 50 ? 'var(--gold)' : 'var(--pink2)'; };
  const props = { game, mult, award, track, onExit: () => setActive(null) };

  if (active?.id === 'memory') return <Memory key={active.n} level={active.level} {...props} onAgain={() => setActive({ ...active, n: (active.n || 0) + 1 })} />;
  if (active?.id === 'trivia') return <Trivia key={active.n} {...props} onAgain={() => setActive({ ...active, n: (active.n || 0) + 1 })} />;
  if (active?.id === 'who') return <Who key={active.n} {...props} onAgain={() => setActive({ ...active, n: (active.n || 0) + 1 })} />;

  const list = [
    { id: 'memory', name: 'זיכרון קלפים', desc: 'מצא/י זוגות מתוך הקלפים באוסף שלך. סיום במעט מהלכים = בונוס 25%.',
      btns: [['קל · 6 זוגות · 40', 'easy', 'var(--green)'], ['בינוני · 8 זוגות · 60', 'med', 'var(--cyan)'], ['קשה · 12 זוגות · 90', 'hard', 'var(--gold)']] },
    { id: 'trivia', name: 'טריוויה מהירה', desc: '10 שאלות, 15 שניות לכל אחת. 10 נק׳ לתשובה נכונה, ומהתשובה השלישית ברצף +5 בונוס.', btns: [['התחל טריוויה', null, 'var(--cyan)']] },
    { id: 'who', name: 'מי חבר הלהקה?', desc: 'שם מופיע — בחר/י את הלהקה הנכונה מתוך 5 אפשרויות. בלי שעון, 3 חיים, עד 25 סיבובים.', btns: [['התחל', null, 'var(--cyan)']] }
  ];
  return (
    <div className="wrap">
      <p className="note" style={{ fontSize: 13, marginBottom: 14 }}>כל משחק נותן פחות נקודות בכל פעם שמשחקים בו שוב באותו יום: 100% ← 80% ← 60% ← 40% ← 20%. מתאפס בחצות.</p>
      <div className="games">
        {list.map((g) => (
          <div className="game" key={g.id}>
            <div className="bar"><h3>{g.name}</h3><span className="mult" style={{ color: color(g.id) }}>המשחק הבא: {pct(g.id)}%</span></div>
            <p>{g.desc}</p>
            <div className="actions" style={{ justifyContent: 'flex-start', gap: 8, marginTop: 6 }}>
              {g.btns.map(([label, level, bg]) => (
                <button key={label} className="btn" style={{ background: bg, color: 'var(--bg)', minHeight: 44, padding: '0 14px', fontSize: 14 }} onClick={() => setActive({ id: g.id, level, n: 0 })}>{label}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
