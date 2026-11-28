import { useEffect, useRef, useState } from 'react';
import { GROUPS } from '../data.js';
import { shuffle } from '../store.js';
import { Result, ExitButton } from './Common.jsx';

const BANDS = GROUPS.filter((g) => !g.solo);
// Names that appear in more than one group (e.g. Haechan, Doyoung) are skipped — the answer would be ambiguous.
const count = {}; BANDS.forEach((g) => g.m.forEach((n) => { count[n] = (count[n] || 0) + 1; }));
const NAMES = BANDS.flatMap((g) => g.m.filter((n) => count[n] === 1).map((name) => ({ name, gid: g.id })));
const ROUNDS = 25;

function makeRound(prev) {
  let q; do { q = NAMES[Math.floor(Math.random() * NAMES.length)]; } while (prev && q.name === prev.name);
  const others = shuffle(BANDS.filter((g) => g.id !== q.gid)).slice(0, 4);
  return { ...q, opts: shuffle(others.concat(BANDS.find((g) => g.id === q.gid))) };
}

export function Who({ mult, award, track, onExit, onAgain }) {
  const [q, setQ] = useState(() => makeRound(null));
  const [round, setRound] = useState(1);
  const [picked, setPicked] = useState(null);
  const [st, setSt] = useState({ lives: 3, score: 0, streak: 0, best: 0, correct: 0, gain: 0, ok: false });
  const [res, setRes] = useState(null);
  const next = useRef();
  useEffect(() => () => clearTimeout(next.current), []);

  const answer = (gid) => {
    if (picked !== null) return;
    const ok = gid === q.gid, streak = ok ? st.streak + 1 : 0;
    const gain = ok ? 5 + (streak % 5 === 0 ? 10 : 0) : 0;
    const ns = { lives: st.lives - (ok ? 0 : 1), score: st.score + gain, streak, best: Math.max(st.best, streak), correct: st.correct + (ok ? 1 : 0), gain, ok };
    setSt(ns); setPicked(gid);
    next.current = setTimeout(() => {
      if (ns.lives <= 0 || round >= ROUNDS) { setRes({ ...award('who', ns.score), ...ns }); track('whoStreak', ns.best, 'max'); track('games'); }
      else { setQ(makeRound(q)); setRound(round + 1); setPicked(null); }
    }, 1100);
  };

  const answered = picked !== null;
  const gName = GROUPS.find((g) => g.id === q.gid).name;
  return (
    <div className="wrap"><div className="play" style={{ maxWidth: 600 }}>
      <div className="bar">
        <ExitButton onExit={onExit} />
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="stat" style={{ color: 'var(--pink2)', letterSpacing: 2 }} aria-label={`${st.lives} חיים`}>{'♥'.repeat(Math.max(0, st.lives)) + '♡'.repeat(3 - Math.max(0, st.lives))}</span>
          <span className="stat">{round}/{ROUNDS}</span>
          <span className="stat" style={{ color: 'var(--gold)', fontWeight: 700 }}>{st.score} נק׳</span>
        </div>
      </div>
      <div className="qcard" style={{ textAlign: 'center', padding: '36px 20px', background: answered ? (st.ok ? '#132A1E' : '#2E1520') : undefined, borderColor: answered ? (st.ok ? 'var(--green)' : 'var(--pink2)') : undefined }}>
        <div className="note" style={{ fontSize: 13 }}>לאיזו להקה שייך/ת…</div>
        <div style={{ fontSize: 'clamp(32px, 6vw, 44px)', fontWeight: 800, margin: '6px 0' }}>{q.name}</div>
        {st.streak >= 2 && <div style={{ fontSize: 13, color: 'var(--pink2)', fontWeight: 700 }}>רצף {st.streak}{st.streak % 5 === 4 ? ' · עוד אחת לבונוס!' : ''}</div>}
      </div>
      <div className="opts three">
        {q.opts.map((g) => {
          const cls = answered ? (g.id === q.gid ? 'right' : g.id === picked ? 'wrong' : 'faded') : '';
          return <button key={g.id} className={`opt ${cls}`} style={{ justifyContent: 'center', fontWeight: 700 }} onClick={() => answer(g.id)}><span className="dot" style={{ background: g.dot }} />{g.name}</button>;
        })}
      </div>
      {answered && !res && <div style={{ textAlign: 'center', fontWeight: 700, color: st.ok ? 'var(--green)' : 'var(--pink2)' }}>
        {st.ok ? (st.gain > 5 ? `נכון! +${st.gain} (בונוס רצף של 5)` : 'נכון! +5') : `לא נכון — ${q.name} מ-${gName}`}
      </div>}
      {res && <Result title={res.correct >= 20 ? 'מומחה/ית K-pop!' : 'משחק יפה!'} pts={res.pts}
        lines={`${res.correct} תשובות נכונות ב-${round} סיבובים\nהרצף הכי ארוך: ${res.best}\nניקוד ${res.score} × ${Math.round(res.m * 100)}%`}
        againLabel={`שחק שוב (${Math.round(mult('who') * 100)}%)`} onAgain={onAgain} onExit={onExit} />}
    </div></div>
  );
}
