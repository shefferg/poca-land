import { useEffect, useRef, useState } from 'react';
import { Result, ExitButton } from './Common.jsx';

// "Catch the hearts": move the basket, catch hearts, stars and light sticks — not the broken hearts!
const ITEMS = [
  { e: '💗', pts: 1, w: 50 }, { e: '⭐', pts: 3, w: 20 }, { e: '🎤', pts: 5, w: 9 }, { e: '💿', pts: 8, w: 4 },
  { e: '💔', pts: 0, bad: true, w: 17 }
];
const pick = () => { let x = Math.random() * 100; return ITEMS.find((i) => (x -= i.w) < 0) || ITEMS[0]; };

export function Catch({ mult, award, track, onExit, onAgain }) {
  const [phase, setPhase] = useState('ready');
  const [, setTick] = useState(0);
  const [res, setRes] = useState(null);
  const box = useRef(null);
  const g = useRef({ x: 50, items: [], score: 0, lives: 3, t: 0, last: 0, spawn: 0, caught: 0, pops: [], shake: 0 });
  const keys = useRef({});
  const raf = useRef();

  const start = () => { Object.assign(g.current, { x: 50, items: [], score: 0, lives: 3, t: 0, last: performance.now(), spawn: 0, caught: 0, pops: [], shake: 0 }); setPhase('play'); };

  useEffect(() => {
    if (phase !== 'play') return undefined;
    const loop = (now) => {
      const s = g.current, dt = Math.min(50, now - s.last); s.last = now; s.t += dt;
      const speed = 1 + s.t / 30000; // falls faster over time
      if (keys.current.left) s.x = Math.max(6, s.x - dt * 0.07);
      if (keys.current.right) s.x = Math.min(94, s.x + dt * 0.07);
      s.spawn -= dt;
      if (s.spawn <= 0) { s.items.push({ id: now + Math.random(), x: 6 + Math.random() * 88, y: -6, v: (0.018 + Math.random() * 0.012) * speed, r: Math.random() * 40 - 20, ...pick() }); s.spawn = Math.max(260, 800 - s.t / 60); }
      s.items.forEach((it) => { it.y += it.v * dt; });
      s.items = s.items.filter((it) => {
        if (it.y > 84 && it.y < 94 && Math.abs(it.x - s.x) < 10) {
          if (it.bad) { s.lives--; s.shake = 300; s.pops.push({ id: it.id, x: it.x, text: '−♥', color: '#FF8FB5', at: s.t }); }
          else { s.score += it.pts; s.caught++; s.pops.push({ id: it.id, x: it.x, text: `+${it.pts}`, color: '#FFC94D', at: s.t }); }
          return false;
        }
        return it.y < 104;
      });
      s.pops = s.pops.filter((p) => s.t - p.at < 700);
      s.shake = Math.max(0, s.shake - dt);
      if (s.lives <= 0) { setPhase('done'); setRes({ ...award('catch', s.score), score: s.score, caught: s.caught, secs: Math.round(s.t / 1000) }); track('games'); return; }
      setTick((t) => t + 1);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [phase]); // eslint-disable-line

  useEffect(() => {
    const d = (e) => { if (e.key === 'ArrowLeft') keys.current.left = true; if (e.key === 'ArrowRight') keys.current.right = true; };
    const u = (e) => { if (e.key === 'ArrowLeft') keys.current.left = false; if (e.key === 'ArrowRight') keys.current.right = false; };
    window.addEventListener('keydown', d); window.addEventListener('keyup', u);
    return () => { window.removeEventListener('keydown', d); window.removeEventListener('keyup', u); };
  }, []);
  const follow = (e) => {
    const r = box.current.getBoundingClientRect();
    g.current.x = Math.max(6, Math.min(94, ((e.clientX - r.left) / r.width) * 100));
  };

  const s = g.current;
  return (
    <div className="wrap"><div className="play game-play catch-play">
      <div className="bar">
        <ExitButton onExit={onExit} />
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="stat" style={{ color: 'var(--pink2)', letterSpacing: 2 }}>{'♥'.repeat(Math.max(0, s.lives)) + '♡'.repeat(3 - Math.max(0, s.lives))}</span>
          <span className="stat" style={{ color: 'var(--gold)', fontWeight: 700 }}>{s.score} נק׳</span>
        </div>
      </div>
      <div ref={box} className={`catch-box ${s.shake ? 'shake' : ''}`} onPointerMove={follow} onPointerDown={follow}>
        <div className="catch-stars" aria-hidden="true" />
        {s.items.map((it) => <span key={it.id} className="fall" style={{ left: `${it.x}%`, top: `${it.y}%`, transform: `translate(-50%, -50%) rotate(${it.r}deg)` }}>{it.e}</span>)}
        {s.pops.map((p) => <span key={p.id} className="catch-pop" style={{ left: `${p.x}%`, color: p.color }}>{p.text}</span>)}
        <div className="basket" style={{ left: `${s.x}%` }}><span>🧺</span></div>
        {phase === 'ready' && (
          <div className="rh-start">
            <div style={{ fontSize: 46 }}>💗⭐🎤</div>
            <h2>תפסו את הלבבות!</h2>
            <p className="note">גוררים את הסל עם האצבע או העכבר (או החצים).<br />💗 1 · ⭐ 3 · 🎤 5 · 💿 8 — ולהיזהר מ-💔!</p>
            <button className="btn pink big-btn" onClick={start}>מתחילים!</button>
          </div>
        )}
      </div>
      {res && <Result title={res.score >= 80 ? 'אלופ/ת התפיסות! 🏆' : 'משחק יפה!'} pts={res.pts}
        lines={`תפסת ${res.caught} פריטים ב-${res.secs} שניות\nניקוד ${res.score} × ${Math.round(res.m * 100)}%`}
        againLabel={`שחק שוב (${Math.round(mult('catch') * 100)}%)`} onAgain={onAgain} onExit={onExit} />}
    </div></div>
  );
}
