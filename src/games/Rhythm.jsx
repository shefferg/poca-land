import { useEffect, useRef, useState } from 'react';
import { Result, ExitButton } from './Common.jsx';

// "Light stick rhythm": hearts fall in 3 lanes — tap the lane when the heart reaches the line.
const LANES = [
  { color: '#FF5C9E', key: ['a', 'ArrowLeft', 'ש'], icon: '💗' },
  { color: '#3DD9FF', key: ['s', 'ArrowDown', 'ד'], icon: '💎' },
  { color: '#FFC94D', key: ['d', 'ArrowRight', 'ג'], icon: '⭐' }
];
const LENGTH = 40000, FALL = 1700, BEAT = 500;
const PERFECT = 70, GOOD = 150;

function makeChart() {
  const notes = [];
  for (let t = 1500; t < LENGTH - 800; t += BEAT) {
    const busy = t > LENGTH * 0.45;
    if (Math.random() < (busy ? 0.15 : 0.3)) continue; // rests
    notes.push({ lane: Math.floor(Math.random() * 3), t, hit: null });
    if (busy && Math.random() < 0.25) notes.push({ lane: (notes[notes.length - 1].lane + 1 + Math.floor(Math.random() * 2)) % 3, t, hit: null });
    if (t > LENGTH * 0.7 && Math.random() < 0.3) notes.push({ lane: Math.floor(Math.random() * 3), t: t + BEAT / 2, hit: null });
  }
  return notes;
}

export function Rhythm({ mult, award, track, onExit, onAgain }) {
  const [phase, setPhase] = useState('ready'); // ready → play → done
  const [, setTick] = useState(0);
  const [res, setRes] = useState(null);
  const g = useRef({ notes: [], start: 0, score: 0, combo: 0, best: 0, perfect: 0, good: 0, miss: 0, pops: [], pressed: [0, 0, 0] });
  const audio = useRef(null);
  const raf = useRef();

  const beep = (freq, dur = 0.08, vol = 0.12) => {
    const a = audio.current; if (!a) return;
    const o = a.createOscillator(), v = a.createGain();
    o.type = 'triangle'; o.frequency.value = freq; v.gain.value = vol;
    v.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(v).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  };

  const start = () => {
    try { audio.current = audio.current || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no sound */ }
    Object.assign(g.current, { notes: makeChart(), start: performance.now(), score: 0, combo: 0, best: 0, perfect: 0, good: 0, miss: 0, pops: [], lastBeat: -1 });
    setPhase('play');
  };

  useEffect(() => {
    if (phase !== 'play') return undefined;
    const loop = () => {
      const s = g.current, now = performance.now() - s.start;
      // soft metronome on every beat
      const beat = Math.floor(now / BEAT);
      if (beat !== s.lastBeat && now > 0) { s.lastBeat = beat; beep(beat % 4 === 0 ? 660 : 440, 0.05, 0.04); }
      s.notes.forEach((n) => { if (n.hit === null && now - n.t > GOOD) { n.hit = 'miss'; s.miss++; s.combo = 0; s.pops.push({ text: 'MISS', color: '#8A8AA3', lane: n.lane, at: now }); } });
      s.pops = s.pops.filter((p) => now - p.at < 600);
      if (now >= LENGTH) {
        setPhase('done');
        const raw = Math.round(s.score / 25);
        setRes({ ...award('rhythm', raw), raw, ...s });
        track('games');
        return;
      }
      setTick((t) => t + 1);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [phase]); // eslint-disable-line

  const hit = (lane) => {
    const s = g.current; if (phase !== 'play') return;
    const now = performance.now() - s.start;
    s.pressed[lane] = now;
    let best = null;
    s.notes.forEach((n) => { if (n.lane === lane && n.hit === null && Math.abs(n.t - now) <= GOOD && (!best || Math.abs(n.t - now) < Math.abs(best.t - now))) best = n; });
    if (!best) return;
    const dt = Math.abs(best.t - now), perfect = dt <= PERFECT;
    best.hit = perfect ? 'perfect' : 'good';
    s.combo++; s.best = Math.max(s.best, s.combo);
    if (perfect) s.perfect++; else s.good++;
    s.score += (perfect ? 100 : 50) * (1 + Math.min(4, Math.floor(s.combo / 10)) * 0.25);
    s.pops.push({ text: perfect ? 'PERFECT!' : 'GOOD', color: perfect ? LANES[lane].color : '#E8E5F2', lane, at: now });
    beep(perfect ? 880 + lane * 110 : 660 + lane * 80, 0.12, 0.1);
  };

  useEffect(() => {
    const k = (e) => { const i = LANES.findIndex((l) => l.key.includes(e.key)); if (i >= 0) { e.preventDefault(); hit(i); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  const s = g.current, now = phase === 'play' ? performance.now() - s.start : 0;
  const mul = 1 + Math.min(4, Math.floor(s.combo / 10)) * 0.25;
  return (
    <div className="wrap"><div className="play game-play rhythm-play">
      <div className="bar">
        <ExitButton onExit={onExit} />
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="stat">⏱ {Math.max(0, Math.ceil((LENGTH - now) / 1000))}</span>
          <span className="stat" style={{ color: 'var(--gold)', fontWeight: 700 }}>{Math.round(s.score)}</span>
        </div>
      </div>
      <div className="stage-rhythm">
        <div className="rh-lights" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 6) * 0.25}s`, left: `${(i * 8.5) % 100}%` }} />)}</div>
        {LANES.map((l, i) => (
          <div key={i} className="lane" style={{ '--c': l.color }}>
            {s.notes.filter((n) => n.lane === i && n.hit === null && n.t - now < FALL && n.t - now > -GOOD).map((n) => {
              const y = (1 - (n.t - now) / FALL) * 82; // % from top; the line is at 82%
              return <span key={n.t + '-' + i} className="note" style={{ top: `${y}%` }}>{l.icon}</span>;
            })}
            {s.pops.filter((p) => p.lane === i).map((p) => <span key={p.at} className="pop" style={{ color: p.color }}>{p.text}</span>)}
            <div className={`hitline ${now - s.pressed[i] < 120 ? 'flash' : ''}`} />
          </div>
        ))}
        {s.combo >= 5 && <div className="combo">{s.combo} COMBO{mul > 1 ? ` · ×${mul}` : ''}</div>}
        {phase === 'ready' && (
          <div className="rh-start">
            <div style={{ fontSize: 46 }}>🎤</div>
            <h2>קצב לייטסטיק</h2>
            <p className="note">כשהלב מגיע לקו — לחצו על הכפתור באותו צבע.<br />במחשב: מקשי A S D או החצים.</p>
            <button className="btn pink big-btn" onClick={start}>מתחילים! 🎶</button>
          </div>
        )}
      </div>
      <div className="rh-pads">
        {LANES.map((l, i) => (
          <button key={i} className={`pad ${now - s.pressed[i] < 120 ? 'down' : ''}`} style={{ '--c': l.color }} onPointerDown={(e) => { e.preventDefault(); hit(i); }} aria-label={`מסלול ${i + 1}`}>{l.icon}</button>
        ))}
      </div>
      {res && <Result title={res.miss === 0 ? 'FULL COMBO! 🌟' : res.perfect > res.good ? 'איזה קצב! 🔥' : 'משחק יפה!'} pts={res.pts}
        lines={`PERFECT ${res.perfect} · GOOD ${res.good} · MISS ${res.miss}\nקומבו הכי ארוך: ${res.best}\nניקוד ${res.raw} × ${Math.round(res.m * 100)}%`}
        againLabel={`שחק שוב (${Math.round(mult('rhythm') * 100)}%)`} onAgain={onAgain} onExit={onExit} />}
    </div></div>
  );
}
