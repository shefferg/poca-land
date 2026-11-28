import { useEffect, useRef, useState } from 'react';
import { GROUPS } from '../data.js';
import { shuffle } from '../store.js';
import { Result, ExitButton } from './Common.jsx';
import { LIVE_CARDS } from '../live.js';
import { cardImage } from '../images.js';

// A photo of the person (their least rare card with a photo), if there is one
const photoOf = (mkey) => {
  const c = LIVE_CARDS.filter((x) => x.mkey === mkey && !x.clip).sort((a, b) => a.r - b.r)[0];
  return c ? cardImage(c.id)?.url : null;
};

const BANDS = GROUPS.filter((g) => !g.solo);
// Names that appear in more than one group (e.g. Haechan, Doyoung) are skipped — the answer would be ambiguous.
const count = {}; BANDS.forEach((g) => g.m.forEach((n) => { count[n] = (count[n] || 0) + 1; }));
const NAMES = BANDS.flatMap((g) => g.m.map((name, i) => ({ name, gid: g.id, photo: photoOf(`${g.id}-${i}`) })).filter((x) => count[x.name] === 1));
const WITH_PHOTO = NAMES.filter((x) => x.photo);
const ROUNDS = 25;

// used: names already asked in this game — each person comes up only once per game
function makeRound(used) {
  const fresh = NAMES.filter((x) => !used.has(x.name));
  const freshPhoto = fresh.filter((x) => x.photo);
  // People with a photo come first, mixed in about every other round
  const from = freshPhoto.length && Math.random() < 0.5 ? freshPhoto : fresh;
  const q = from[Math.floor(Math.random() * from.length)];
  used.add(q.name);
  const others = shuffle(BANDS.filter((g) => g.id !== q.gid)).slice(0, 4);
  return { ...q, opts: shuffle(others.concat(BANDS.find((g) => g.id === q.gid))) };
}

export function Who({ mult, award, track, onExit, onAgain }) {
  const used = useRef(new Set());
  const [q, setQ] = useState(() => makeRound(used.current));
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
      else { setQ(makeRound(used.current)); setRound(round + 1); setPicked(null); }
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
        {q.photo && <img className="who-photo" src={q.photo} alt={q.name} />}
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
