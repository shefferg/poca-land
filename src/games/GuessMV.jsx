import { useEffect, useMemo, useRef, useState } from 'react';
import { ARTISTS, VIDEOS } from '../videos.js';
import { ALBUMS } from '../albums.js';
import { shuffle } from '../store.js';
import { Result, ExitButton } from './Common.jsx';

// "Which MV is it?": a frame of a music video starts zoomed-in and blurry and slowly comes into focus.
const ROUNDS = 10, SECONDS = 12;
const POOL = (() => {
  const seen = new Set(), out = [];
  ARTISTS.forEach((a) => {
    (VIDEOS[a.key] || []).forEach(([id, t]) => { if (!seen.has(id)) { seen.add(id); out.push({ id, title: t, artist: a.name, dot: a.dot }); } });
    (ALBUMS[a.key] || []).forEach(([, , id, song]) => { if (id && song && !seen.has(id)) { seen.add(id); out.push({ id, title: song, artist: a.name, dot: a.dot }); } });
  });
  return out;
})();

function makeRound(used) {
  const fresh = POOL.filter((v) => !used.has(v.id));
  const q = fresh[Math.floor(Math.random() * fresh.length)];
  used.add(q.id);
  const wrong = shuffle(POOL.filter((v) => v.title !== q.title)).slice(0, 3);
  return { ...q, opts: shuffle([q, ...wrong]), frame: ['hq1', 'hq2', 'hq3'][Math.floor(Math.random() * 3)], ox: 20 + Math.random() * 60, oy: 25 + Math.random() * 50 };
}

export function GuessMV({ mult, award, track, onExit, onAgain }) {
  const used = useRef(new Set());
  const [q, setQ] = useState(() => makeRound(used.current));
  const [round, setRound] = useState(1);
  const [picked, setPicked] = useState(null);
  const [left, setLeft] = useState(SECONDS);
  const [st, setSt] = useState({ score: 0, correct: 0, gain: 0 });
  const [res, setRes] = useState(null);
  const t0 = useRef(Date.now());
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    t0.current = Date.now(); setLeft(SECONDS);
    const iv = setInterval(() => {
      const l = Math.max(0, SECONDS - (Date.now() - t0.current) / 1000);
      setLeft(l);
      if (l <= 0) { clearInterval(iv); answer(null); }
    }, 100);
    return () => clearInterval(iv);
  }, [q]); // eslint-disable-line

  const answer = (opt) => {
    setPicked((p) => {
      if (p !== null) return p;
      const ok = opt && opt.id === q.id;
      const secs = (Date.now() - t0.current) / 1000;
      const gain = ok ? 10 + Math.round(Math.max(0, SECONDS - secs) / SECONDS * 10) : 0;
      setSt((s) => {
        const ns = { score: s.score + gain, correct: s.correct + (ok ? 1 : 0), gain };
        timers.current.push(setTimeout(() => {
          if (round >= ROUNDS) { setRes({ ...award('mv', ns.score), ...ns }); track('games'); }
          else { setQ(makeRound(used.current)); setRound((r) => r + 1); setPicked(null); }
        }, 1600));
        return ns;
      });
      return opt ? opt.id : 'none';
    });
  };

  const answered = picked !== null;
  const progress = 1 - left / SECONDS; // 0 → 1: blur and zoom go away
  const blur = answered ? 0 : 22 * (1 - progress);
  const zoom = answered ? 1 : 1 + 2.4 * (1 - progress);
  return (
    <div className="wrap"><div className="play game-play mv-play">
      <div className="bar">
        <ExitButton onExit={onExit} />
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="stat">{round}/{ROUNDS}</span>
          <span className="stat" style={{ color: 'var(--gold)', fontWeight: 700 }}>{st.score} נק׳</span>
        </div>
      </div>
      <div className={`mv-screen ${answered ? (picked === q.id ? 'ok' : 'bad') : ''}`}>
        <img src={`https://i.ytimg.com/vi/${q.id}/${answered ? 'hqdefault' : q.frame}.jpg`} alt="" style={{ filter: `blur(${blur}px) saturate(1.2)`, transform: `scale(${zoom})`, transformOrigin: `${q.ox}% ${q.oy}%` }} />
        <div className="mv-scan" />
        {!answered && <div className="mv-q">איזה קליפ זה? 🎬</div>}
        {answered && <div className="mv-answer"><b dir="auto">{q.title}</b><span>{q.artist}</span></div>}
        <div className="mv-timer"><div style={{ width: `${(left / SECONDS) * 100}%` }} /></div>
      </div>
      <div className="opts">
        {q.opts.map((o) => {
          const cls = answered ? (o.id === q.id ? 'right' : o.id === picked ? 'wrong' : 'faded') : '';
          return (
            <button key={o.id} className={`opt mv-opt ${cls}`} onClick={() => answer(o)}>
              <span className="dot" style={{ background: o.dot }} /><span><b dir="auto">{o.title}</b><small>{o.artist}</small></span>
            </button>
          );
        })}
      </div>
      {answered && !res && <div className="feedback" style={{ color: st.gain ? 'var(--green)' : 'var(--pink2)' }}>{st.gain ? `נכון! +${st.gain} ${st.gain > 15 ? '⚡ מהיר!' : ''}` : picked === 'none' ? 'נגמר הזמן ⏰' : 'לא הפעם 😅'}</div>}
      {res && <Result title={res.correct >= 8 ? 'מומחה/ית קליפים! 🎬' : 'משחק יפה!'} pts={res.pts}
        lines={`${res.correct} מתוך ${ROUNDS} נכונות\nניקוד ${res.score} × ${Math.round(res.m * 100)}%`}
        againLabel={`שחק שוב (${Math.round(mult('mv') * 100)}%)`} onAgain={onAgain} onExit={onExit} />}
    </div></div>
  );
}
