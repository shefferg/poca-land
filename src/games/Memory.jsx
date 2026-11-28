import { useEffect, useRef, useState } from 'react';
import { LIVE_CARDS } from '../live.js';
import { cardImage } from '../images.js';
import { shuffle } from '../store.js';
import { Result, ExitButton } from './Common.jsx';

const LEVELS = { easy: { n: 6, base: 40, label: 'קל', cols: [3, 4] }, med: { n: 8, base: 60, label: 'בינוני', cols: [4, 4] }, hard: { n: 12, base: 90, label: 'קשה', cols: [4, 6] } };
// Real photocards: only cards that have a photo, one card per person where possible
const PHOTO_CARDS = LIVE_CARDS.filter((c) => !c.kind && !c.clip && cardImage(c.id)?.url);

function makeDeck(n, owned) {
  const byPerson = {};
  shuffle(PHOTO_CARDS).forEach((c) => { if (!byPerson[c.mkey]) byPerson[c.mkey] = c; });
  let pool = shuffle(Object.values(byPerson));
  // your own cards first, then the rest
  pool = pool.filter((c) => owned[c.id]).concat(pool.filter((c) => !owned[c.id]));
  if (pool.length < n) pool = pool.concat(shuffle(PHOTO_CARDS.filter((c) => !pool.includes(c))));
  const pick = pool.slice(0, n);
  return shuffle(pick.concat(pick)).map((c, i) => ({ c, key: i }));
}

export function Memory({ level, game, mult, award, track, onExit, onAgain }) {
  const L = LEVELS[level];
  const [deck] = useState(() => makeDeck(L.n, game.owned));
  const [open, setOpen] = useState([]);
  const [hit, setHit] = useState({});
  const [bad, setBad] = useState([]);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState(null); // { text, key }
  const [lock, setLock] = useState(false);
  const [res, setRes] = useState(null);
  const [start] = useState(() => Date.now());
  const [, setNow] = useState(0);
  const timer = useRef();
  const wide = typeof window !== 'undefined' && window.innerWidth >= 700;
  useEffect(() => { const iv = setInterval(() => setNow((x) => x + 1), 1000); return () => { clearInterval(iv); clearTimeout(timer.current); }; }, []);

  const pairs = Object.keys(hit).length / 2;
  const tap = (i) => {
    if (res || lock || hit[i] || open.includes(i)) return;
    const o = open.concat(i);
    if (o.length < 2) { setOpen(o); return; }
    const mv = moves + 1; setMoves(mv); setOpen(o);
    if (deck[o[0]].c.id === deck[o[1]].c.id) {
      setLock(true);
      timer.current = setTimeout(() => {
        const h = { ...hit, [o[0]]: 1, [o[1]]: 1 }, st = streak + 1;
        setHit(h); setOpen([]); setLock(false); setStreak(st);
        setFlash({ text: st >= 3 ? `🔥 ${st} ברצף!` : st === 2 ? 'כפול! ✨' : 'MATCH! 💖', key: Date.now() });
        if (Object.keys(h).length === deck.length) {
          const bonus = mv <= L.n + 4;
          const r = award('memory', L.base * (bonus ? 1.25 : 1));
          track('memoryGames'); track('games');
          setTimeout(() => setRes({ ...r, bonus, mv, secs: Math.round((Date.now() - start) / 1000) }), 900);
        }
      }, 450);
    } else {
      setLock(true); setStreak(0);
      timer.current = setTimeout(() => setBad(o), 500);
      setTimeout(() => { setOpen([]); setBad([]); setLock(false); }, 1100);
    }
  };
  const secs = Math.round((Date.now() - start) / 1000);
  const done = pairs === L.n;

  return (
    <div className="wrap"><div className="play game-play mem-play">
      <div className="bar">
        <ExitButton onExit={onExit} />
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="stat">⏱ {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</span>
          <span className="stat">🔄 {moves}</span>
          <span className="stat" style={{ color: 'var(--green)', fontWeight: 800 }}>💖 {pairs}/{L.n}</span>
        </div>
      </div>
      <div className="mem-table">
        <div className="mem-progress"><i style={{ width: `${(pairs / L.n) * 100}%` }} /></div>
        <div className="memgrid" style={{ gridTemplateColumns: `repeat(${L.cols[wide ? 1 : 0]}, minmax(0, 1fr))` }}>
          {deck.map(({ c, key }, i) => {
            const up = !!hit[i] || open.includes(i), img = cardImage(c.id);
            return (
              <button key={key} className={`pc ${up ? 'up' : ''} ${hit[i] ? 'matched' : ''} ${bad.includes(i) ? 'nope' : ''}`} style={{ '--rc': c.rc, animationDelay: `${i * 45}ms` }}
                onClick={() => tap(i)} aria-label={up ? c.member : `קלף הפוך ${i + 1}`}>
                <span className="pc-inner">
                  <span className="pc-back">
                    <span className="pc-pattern" />
                    <span className="pc-logo"><b>POCA</b><i>♥</i><b>LAND</b></span>
                    <span className="pc-holo" />
                  </span>
                  <span className="pc-front">
                    {img?.url && <img src={img.url} alt="" loading="lazy" />}
                    <span className="pc-label"><b>{c.member}</b><small>{c.gid === 'solo' ? 'סולו' : c.group}</small></span>
                    <span className="pc-dot" />
                  </span>
                </span>
                {hit[i] && <span className="pc-sparks" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>}
              </button>
            );
          })}
        </div>
        {flash && !done && <div key={flash.key} className="mem-flash">{flash.text}</div>}
        {done && <div className="confetti" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: ['#FF3D8B', '#3DD9FF', '#FFC94D', '#B98CFF', '#8EF0B0'][i % 5], animationDelay: `${(i % 10) * 0.08}s` }} />)}</div>}
      </div>
      {res && <Result title="כל הכבוד! 🎉" pts={res.pts}
        lines={`מצאת את כל ${L.n} הזוגות ב-${res.mv} מהלכים (${res.secs} שניות)${res.bonus ? '\nבונוס דיוק: ‎+25%' : ''}\nשיעור נקודות במשחק הזה: ${Math.round(res.m * 100)}%`}
        againLabel={`שחק שוב (${Math.round(mult('memory') * 100)}%)`} onAgain={onAgain} onExit={onExit} />}
    </div></div>
  );
}
