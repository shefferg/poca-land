import { useEffect, useRef, useState } from 'react';
import { Result, ExitButton } from './Common.jsx';

// "Neon Stage": notes come toward you on a neon highway, to an original K-pop style beat
// made live in the browser (kick, clap, hats, bass and chords) — every note lands on the beat.
const BPM = 122, STEP = 60 / BPM / 4; // 16th note (seconds)
const BARS = 26, INTRO = 2; // 2 bars to get ready
const LENGTH = BARS * 16 * STEP;
const FALL = 1.6; // seconds a note takes to arrive
const PERFECT = 0.06, GOOD = 0.13;
const LANES = [
  { c: '#FF3D8B', k: ['d', 'ArrowLeft', 'ג'] },
  { c: '#3DD9FF', k: ['f', 'ArrowDown', 'כ'] },
  { c: '#B98CFF', k: ['j', 'ArrowUp', 'ח'] },
  { c: '#FFC94D', k: ['k', 'ArrowRight', 'ל'] }
];
// Am – F – C – G (bass roots, Hz) and chord tones
const PROG = [[110, [220, 261.6, 329.6]], [87.3, [174.6, 220, 261.6]], [130.8, [261.6, 329.6, 392]], [98, [196, 246.9, 293.7]]];

function makeChart() {
  const notes = [];
  let lane = 1;
  for (let bar = INTRO; bar < BARS; bar++) {
    const hype = bar >= 10 && bar < 18 ? 1 : bar >= 18 ? 2 : 0; // the chorus gets busier
    for (let s = 0; s < 16; s++) {
      const t = (bar * 16 + s) * STEP;
      let on = s % 4 === 0; // every beat
      if (hype >= 1 && (s === 6 || s === 14)) on = true; // syncopation
      if (hype >= 2 && (s === 10 || s === 3) && Math.random() < 0.7) on = true;
      if (!on || (s % 4 === 0 && Math.random() < (hype ? 0.08 : 0.25))) continue;
      lane = (lane + 1 + Math.floor(Math.random() * 3)) % 4;
      notes.push({ lane, t, hit: null });
      if (hype >= 2 && s % 8 === 0 && Math.random() < 0.45) notes.push({ lane: (lane + 2) % 4, t, hit: null }); // chords
    }
  }
  return notes;
}

export function Highway({ mult, award, track, onExit, onAgain }) {
  const [phase, setPhase] = useState('ready');
  const [, setTick] = useState(0);
  const [res, setRes] = useState(null);
  const ac = useRef(null);
  const g = useRef(null);
  const raf = useRef();

  // --- synth ---
  const out = () => g.current.master;
  const kick = (t) => { const a = ac.current, o = a.createOscillator(), v = a.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); v.gain.setValueAtTime(0.9, t); v.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(v).connect(out()); o.start(t); o.stop(t + 0.32); };
  const noise = (t, dur, hp, vol) => { const a = ac.current, b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = hp; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f).connect(v).connect(out()); s.start(t); };
  const tone = (t, f, dur, type, vol) => { const a = ac.current, o = a.createOscillator(), v = a.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(v).connect(out()); o.start(t); o.stop(t + dur + 0.02); };
  const playStep = (i, t) => {
    const bar = Math.floor(i / 16), s = i % 16, [root, chord] = PROG[bar % 4], hype = bar >= 10;
    if (s % 4 === 0) kick(t);
    if (s === 4 || s === 12) noise(t, 0.18, 1200, 0.5); // clap
    if (s % 2 === 0 || hype) noise(t, 0.04, 7000, s % 4 === 2 ? 0.16 : 0.08); // hats
    if ([0, 3, 6, 8, 11, 14].includes(s)) tone(t, root, STEP * 1.8, 'sawtooth', 0.12); // bass
    if (bar >= INTRO && (s === 2 || s === 10 || (hype && s === 7))) chord.forEach((f) => tone(t, f * 2, 0.18, 'square', 0.025)); // stabs
    if (bar >= 18 && s % 4 === 0) tone(t, chord[(s / 4) % 3] * 4, 0.12, 'triangle', 0.05); // sparkly lead in the last part
  };

  const start = () => {
    try { ac.current = ac.current || new (window.AudioContext || window.webkitAudioContext)(); ac.current.resume(); } catch (e) { ac.current = null; }
    const a = ac.current;
    const master = a ? a.createGain() : null;
    if (master) { master.gain.value = 0.55; master.connect(a.destination); }
    g.current = { notes: makeChart(), t0: a ? a.currentTime + 0.4 : performance.now() / 1000 + 0.4, next: 0, master, score: 0, combo: 0, best: 0, perfect: 0, good: 0, miss: 0, judge: null, bursts: [], pressed: [-9, -9, -9, -9], pulse: 0 };
    setPhase('play');
  };
  const now = () => (ac.current ? ac.current.currentTime : performance.now() / 1000) - g.current.t0;

  useEffect(() => {
    if (phase !== 'play') return undefined;
    const loop = () => {
      const s = g.current, t = now();
      // schedule the music a little ahead
      if (ac.current) while (s.next < BARS * 16 && s.next * STEP < t + 0.15) { playStep(s.next, s.t0 + s.next * STEP); s.next++; }
      s.pulse = 1 - ((t / (STEP * 4)) % 1); // 1 on each beat → 0
      s.notes.forEach((n) => { if (n.hit === null && t - n.t > GOOD) { n.hit = 'miss'; s.miss++; s.combo = 0; s.judge = { text: 'MISS', c: '#8A8AA3', at: t }; } });
      s.bursts = s.bursts.filter((b) => t - b.at < 0.4);
      if (t > LENGTH + 0.3) {
        setPhase('done');
        const raw = Math.round(s.score / 30);
        setRes({ ...award('stage', raw), raw, perfect: s.perfect, good: s.good, miss: s.miss, best: s.best });
        track('games');
        return;
      }
      setTick((x) => x + 1);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf.current); if (g.current?.master) g.current.master.disconnect(); };
  }, [phase]); // eslint-disable-line

  const hit = (lane) => {
    if (phase !== 'play') return;
    const s = g.current, t = now();
    s.pressed[lane] = t;
    let best = null;
    s.notes.forEach((n) => { if (n.lane === lane && n.hit === null && Math.abs(n.t - t) <= GOOD && (!best || Math.abs(n.t - t) < Math.abs(best.t - t))) best = n; });
    if (!best) return;
    const perfect = Math.abs(best.t - t) <= PERFECT;
    best.hit = perfect ? 'p' : 'g';
    s.combo++; s.best = Math.max(s.best, s.combo);
    perfect ? s.perfect++ : s.good++;
    s.score += (perfect ? 100 : 50) * (1 + Math.min(4, Math.floor(s.combo / 10)) * 0.25);
    s.judge = { text: perfect ? 'PERFECT' : 'GOOD', c: perfect ? LANES[lane].c : '#E8E5F2', at: t };
    s.bursts.push({ lane, at: t, c: LANES[lane].c });
  };
  useEffect(() => {
    const k = (e) => { const i = LANES.findIndex((l) => l.k.includes(e.key)); if (i >= 0) { e.preventDefault(); if (!e.repeat) hit(i); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  const s = g.current || { notes: [], score: 0, combo: 0, pressed: [-9, -9, -9, -9], bursts: [], pulse: 0 };
  const t = phase === 'play' ? now() : -9;
  const mul = 1 + Math.min(4, Math.floor(s.combo / 10)) * 0.25;
  const part = t < INTRO * 16 * STEP ? 'מתכוננים…' : t < 10 * 16 * STEP ? 'בית' : t < 18 * 16 * STEP ? 'פזמון 🔥' : 'סיום ✨';
  return (
    <div className="wrap"><div className="play game-play stage-play">
      <div className="bar">
        <ExitButton onExit={onExit} />
        <div style={{ display: 'flex', gap: 8 }}>
          {phase === 'play' && <span className="stat">{part}</span>}
          <span className="stat" style={{ color: 'var(--gold)', fontWeight: 700 }}>{Math.round(s.score)}</span>
        </div>
      </div>
      <div className="stage" style={{ '--pulse': s.pulse }}>
        <div className="stage-sky"><i /><i /><i /><i /></div>
        <div className="eq left">{Array.from({ length: 7 }, (_, i) => <b key={i} style={{ height: `${20 + s.pulse * (30 + ((i * 37) % 50))}%` }} />)}</div>
        <div className="eq right">{Array.from({ length: 7 }, (_, i) => <b key={i} style={{ height: `${20 + s.pulse * (30 + ((i * 53) % 50))}%` }} />)}</div>
        <div className="hw-wrap">
          <div className="hw">
            <div className="hw-grid" style={{ backgroundPositionY: `${(t * 220) % 80}px` }} />
            {LANES.map((l, i) => (
              <div key={i} className={`hw-lane ${t - s.pressed[i] < 0.12 ? 'lit' : ''}`} style={{ '--c': l.c }}>
                {s.notes.filter((n) => n.lane === i && n.hit === null && n.t - t < FALL && n.t - t > -GOOD).map((n) => (
                  <span key={n.t} className="gem" style={{ top: `${(1 - (n.t - t) / FALL) * 90}%` }} />
                ))}
                <div className="hw-target" />
                {s.bursts.filter((b) => b.lane === i).map((b) => <span key={b.at} className="burst" />)}
              </div>
            ))}
          </div>
        </div>
        {s.judge && t - s.judge.at < 0.5 && <div key={s.judge.at} className="judge" style={{ color: s.judge.c }}>{s.judge.text}</div>}
        {s.combo >= 5 && <div className="stage-combo"><b>{s.combo}</b><span>COMBO{mul > 1 ? ` ×${mul}` : ''}</span></div>}
        {phase === 'ready' && (
          <div className="rh-start">
            <div className="stage-logo">NEON STAGE</div>
            <p style={{ fontWeight: 700 }}>🎵 "Neon Heart" · ביט מקורי של POCA·LAND</p>
            <p className="note">התווים מגיעים אלייך — לחצו כשהם נוגעים בעיגול בתחתית.<br />במחשב: D F J K או החצים. כדאי להגביר את הסאונד 🔊</p>
            <button className="btn pink big-btn" onClick={start}>עולים לבמה! 🎤</button>
          </div>
        )}
      </div>
      <div className="hw-pads">
        {LANES.map((l, i) => <button key={i} className={`hw-pad ${t - s.pressed[i] < 0.12 ? 'down' : ''}`} style={{ '--c': l.c }} onPointerDown={(e) => { e.preventDefault(); hit(i); }} aria-label={`מסלול ${i + 1}`} />)}
      </div>
      {res && <Result title={res.miss === 0 ? 'FULL COMBO! 👑' : res.perfect > res.good + res.miss ? 'כוכב/ת הבמה! 🌟' : 'הופעה יפה!'} pts={res.pts}
        lines={`PERFECT ${res.perfect} · GOOD ${res.good} · MISS ${res.miss}\nקומבו הכי ארוך: ${res.best}\nניקוד ${res.raw} × ${Math.round(res.m * 100)}%`}
        againLabel={`שחק שוב (${Math.round(mult('stage') * 100)}%)`} onAgain={onAgain} onExit={onExit} />}
    </div></div>
  );
}
