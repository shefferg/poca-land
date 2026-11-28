import { useEffect, useRef, useState } from 'react';
import { CARDS, CARD_BY_ID } from '../data.js';
import { cardImage } from '../images.js';
import { shuffle } from '../store.js';
import { Result, ExitButton } from './Common.jsx';

const LEVELS = { easy: { n: 6, base: 40, label: 'קל', cols: [3, 4] }, med: { n: 8, base: 60, label: 'בינוני', cols: [4, 4] }, hard: { n: 12, base: 90, label: 'קשה', cols: [4, 6] } };

export function Memory({ level, game, mult, award, track, onExit, onAgain }) {
  const L = LEVELS[level];
  const [deck] = useState(() => {
    const pool = shuffle(CARDS.filter((c) => game.owned[c.id])).concat(shuffle(CARDS.filter((c) => !game.owned[c.id])));
    const pick = pool.slice(0, L.n);
    return shuffle(pick.concat(pick)).map((c) => c.id);
  });
  const [open, setOpen] = useState([]);
  const [hit, setHit] = useState({});
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);
  const [res, setRes] = useState(null);
  const timer = useRef();
  const wide = typeof window !== 'undefined' && window.innerWidth >= 700;
  useEffect(() => () => clearTimeout(timer.current), []);

  const tap = (i) => {
    if (res || lock || hit[i] || open.includes(i)) return;
    const o = open.concat(i);
    if (o.length < 2) { setOpen(o); return; }
    const mv = moves + 1; setMoves(mv);
    if (deck[o[0]] === deck[o[1]]) {
      const h = { ...hit, [o[0]]: 1, [o[1]]: 1 };
      setHit(h); setOpen([]);
      if (Object.keys(h).length === deck.length) {
        const bonus = mv <= L.n + 4;
        const r = award('memory', L.base * (bonus ? 1.25 : 1));
        track('memoryGames'); track('games');
        setRes({ ...r, bonus, mv });
      }
    } else {
      setOpen(o); setLock(true);
      timer.current = setTimeout(() => { setOpen([]); setLock(false); }, 800);
    }
  };

  return (
    <div className="wrap"><div className="play">
      <div className="bar">
        <ExitButton onExit={onExit} />
        <div style={{ display: 'flex', gap: 8 }}><span className="stat">{L.label}</span><span className="stat">מהלכים: {moves}</span></div>
      </div>
      <div className="memgrid" style={{ gridTemplateColumns: `repeat(${L.cols[wide ? 1 : 0]}, minmax(0, 1fr))` }}>
        {deck.map((id, i) => {
          const c = CARD_BY_ID[id], up = !!hit[i] || open.includes(i), img = up && game.owned[id] && cardImage(id);
          return (
            <button key={i} className="memcard" onClick={() => tap(i)} aria-label={up ? `${c.member} · ${c.vname}` : `קלף הפוך ${i + 1}`}
              style={{ background: up ? c.bg : undefined, borderColor: hit[i] ? 'var(--green)' : up ? c.rc : undefined, opacity: hit[i] ? 0.55 : 1 }}>
              {up ? (img ? <img src={img.url} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                : <span className="front"><b>{c.initial}</b><span>{c.member}</span><span>{c.vname}</span></span>)
                : <span className="backside">P·L</span>}
            </button>
          );
        })}
      </div>
      {res && <Result title="כל הכבוד!" pts={res.pts}
        lines={`מצאת את כל ${L.n} הזוגות ב-${res.mv} מהלכים${res.bonus ? '\nבונוס דיוק: ‎+25%' : ''}\nשיעור נקודות במשחק הזה: ${Math.round(res.m * 100)}%`}
        againLabel={`שחק שוב (${Math.round(mult('memory') * 100)}%)`} onAgain={onAgain} onExit={onExit} />}
    </div></div>
  );
}
