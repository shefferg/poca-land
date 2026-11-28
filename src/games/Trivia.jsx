import { useEffect, useRef, useState } from 'react';
import { TRIVIA } from '../data.js';
import { shuffle } from '../store.js';
import { Result, ExitButton } from './Common.jsx';

const SEEN_KEY = 'pocaland-trivia-seen';
const TIME = 15;

// Picks 10 questions the player hasn't seen yet; starts over once the bank runs low.
function pickQuestions() {
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}'); } catch (e) { /* ignore */ }
  const key = (q) => q[1];
  let fresh = TRIVIA.filter((q) => !seen[key(q)]);
  if (fresh.length < 10) { seen = {}; fresh = TRIVIA; }
  const picks = shuffle(fresh).slice(0, 10);
  picks.forEach((q) => { seen[key(q)] = 1; });
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (e) { /* ignore */ }
  return picks.map((q) => ({ q, order: shuffle([0, 1, 2, 3]) }));
}

export function Trivia({ mult, award, track, onExit, onAgain }) {
  const [qs] = useState(pickQuestions);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [time, setTime] = useState(TIME);
  const [st, setSt] = useState({ score: 0, streak: 0, best: 0, correct: 0, gain: 0 });
  const [res, setRes] = useState(null);
  const next = useRef();

  useEffect(() => () => clearTimeout(next.current), []);
  useEffect(() => {
    if (picked !== null || res) return;
    if (time <= 0) { answer(-1); return; }
    const t = setTimeout(() => setTime((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [time, picked, res]);

  const cur = qs[i];
  function answer(slot) {
    if (picked !== null) return;
    const ok = slot >= 0 && cur.order[slot] === 0;
    const streak = ok ? st.streak + 1 : 0, gain = ok ? 10 + (streak >= 3 ? 5 : 0) : 0;
    const ns = { score: st.score + gain, streak, best: Math.max(st.best, streak), correct: st.correct + (ok ? 1 : 0), gain, ok };
    setSt(ns); setPicked(slot);
    next.current = setTimeout(() => {
      if (i >= qs.length - 1) { setRes({ ...award('trivia', ns.score), ...ns }); track('triviaCorrect', ns.correct); track('games'); }
      else { setI(i + 1); setPicked(null); setTime(TIME); }
    }, 1300);
  }

  const answered = picked !== null;
  return (
    <div className="wrap"><div className="play" style={{ maxWidth: 640 }}>
      <div className="bar">
        <ExitButton onExit={onExit} />
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="stat">שאלה {i + 1}/10</span>
          <span className="stat" style={{ color: 'var(--gold)', fontWeight: 700 }}>{st.score} נק׳</span>
          {st.streak >= 3 && <span className="stat" style={{ color: 'var(--pink2)', fontWeight: 700 }}>רצף ×{st.streak}</span>}
        </div>
      </div>
      <div className="progress"><div style={{ width: `${time / TIME * 100}%`, background: time <= 5 ? 'var(--pink2)' : 'var(--cyan)', transition: 'width 1s linear' }} /></div>
      <div className="qcard">
        <div className="note" style={{ marginBottom: 8 }}>{cur.q[0]}</div>
        <div style={{ fontSize: 'clamp(19px, 3vw, 24px)', fontWeight: 700, lineHeight: 1.4 }}>{cur.q[1]}</div>
      </div>
      <div className="opts">
        {cur.order.map((oi, slot) => {
          const cls = answered ? (oi === 0 ? 'right' : slot === picked ? 'wrong' : 'faded') : '';
          return <button key={slot} className={`opt ${cls}`} onClick={() => answer(slot)}>{cur.q[2][oi]}</button>;
        })}
      </div>
      {answered && !res && <div style={{ textAlign: 'center', fontWeight: 700, color: st.ok ? 'var(--green)' : 'var(--pink2)' }}>
        {st.ok ? (st.gain > 10 ? `נכון! +${st.gain} (בונוס רצף)` : 'נכון! +10') : picked === -1 ? 'נגמר הזמן' : 'לא נכון'}
      </div>}
      {res && <Result title={res.correct >= 7 ? 'מעריץ/ה אמיתי/ת!' : 'משחק יפה!'} pts={res.pts}
        lines={`${res.correct} תשובות נכונות מתוך 10\nהרצף הכי ארוך: ${res.best}\nניקוד ${res.score} × ${Math.round(res.m * 100)}%`}
        againLabel={`שחק שוב (${Math.round(mult('trivia') * 100)}%)`} onAgain={onAgain} onExit={onExit} />}
    </div></div>
  );
}
