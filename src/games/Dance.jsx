import { useEffect, useRef, useState } from 'react';
import { ARTISTS } from '../videos.js';
import { Result, ExitButton } from './Common.jsx';

/* ===== The dancer: a simple figure moved by joint angles =====
   Angles in degrees: 0 = pointing down, + turns toward the right of the screen, 180 = up. */
const N = { t: 0, h: 0, lu: -14, ll: -8, ru: 14, rl: 8, lt: -7, ls: -3, rt: 7, rs: 3, x: 0, y: 0 };
const P = (o) => ({ ...N, ...o });
const POSES = {
  neutral: P({}),
  clapA: P({ lu: -35, ll: 70, ru: 35, rl: -70, y: 2 }),
  clapB: P({ lu: -25, ll: 95, ru: 25, rl: -95, y: -2 }),
  heart: P({ lu: -150, ll: 125, ru: 150, rl: -125, h: 0 }),
  heartTilt: P({ lu: -150, ll: 125, ru: 150, rl: -125, t: 6, h: 10, x: 4 }),
  finger: P({ ru: 35, rl: 155, lu: -40, ll: 45, h: -12, t: -4 }),
  pointUp: P({ ru: 145, rl: 150, lu: -45, ll: 50, t: -6, x: -3, rt: 14 }),
  pointDown: P({ ru: 40, rl: 30, lu: -45, ll: 50, t: 8, x: 3, y: 4 }),
  swayL: P({ x: -10, t: 8, lu: -30, ll: -20, ru: -5, rl: -15, lt: -14, rt: 2 }),
  swayR: P({ x: 10, t: -8, lu: 5, ll: 15, ru: 30, rl: 20, lt: -2, rt: 14 }),
  jumpUp: P({ y: -22, lu: -155, ll: -165, ru: 155, rl: 165, lt: -16, ls: 10, rt: 16, rs: -10 }),
  squat: P({ y: 14, lu: -50, ll: 20, ru: 50, rl: -20, lt: -30, ls: 15, rt: 30, rs: -15 }),
  stepL: P({ x: -14, lt: -26, ls: -20, rt: 4, lu: -55, ll: -80, ru: 20, rl: 30, t: 4 }),
  stepR: P({ x: 14, rt: 26, rs: 20, lt: -4, ru: 55, rl: 80, lu: -20, ll: -30, t: -4 }),
  waveA: P({ t: 10, h: -8, lu: -95, ll: -70, ru: 95, rl: 110, y: 3 }),
  waveB: P({ t: -10, h: 8, lu: -95, ll: -110, ru: 95, rl: 70, y: -3 }),
  rollA: P({ lu: -40, ll: 80, ru: 40, rl: -40, y: 1 }),
  rollB: P({ lu: -40, ll: 40, ru: 40, rl: -80, y: -1 }),
  vsign: P({ ru: 25, rl: 165, lu: -40, ll: 45, h: 14, t: 4, x: 3 }),
  hipL: P({ x: -8, t: 4, lu: -40, ll: 45, ru: 40, rl: -45, lt: -12 }),
  hipR: P({ x: 8, t: -4, lu: -40, ll: 45, ru: 40, rl: -45, rt: 12 }),
  armsOut: P({ lu: -95, ll: -95, ru: 95, rl: 95 }),
  shrug: P({ lu: -50, ll: -110, ru: 50, rl: 110, y: -3, h: 6 })
};
// Moves: [name, icon, frames (one pose per half beat, looped), the pose for the picture]
const MOVES = {
  clap: ['מחיאות כפיים', '👏', ['clapA', 'clapB'], 'clapB'],
  heart: ['לב גדול', '💗', ['heart', 'heartTilt'], 'heart'],
  finger: ['לב אצבעות', '🫰', ['neutral', 'finger'], 'finger'],
  point: ['הצבעה', '☝️', ['pointUp', 'pointDown'], 'pointUp'],
  sway: ['נענוע', '🎵', ['swayL', 'swayR'], 'swayL'],
  jump: ['קפיצה', '⭐', ['squat', 'jumpUp'], 'jumpUp'],
  step: ['צעד לצדדים', '👟', ['stepL', 'neutral', 'stepR', 'neutral'], 'stepL'],
  wave: ['בודי-וייב', '🌊', ['waveA', 'waveB'], 'waveA'],
  roll: ['גלגול ידיים', '🔄', ['rollA', 'rollB'], 'rollA'],
  hip: ['ירכיים', '💃', ['hipL', 'hipR'], 'hipR'],
  shrug: ['כתפיים', '🤷', ['neutral', 'shrug'], 'shrug'],
  vsign: ['פוזה V', '✌️', ['vsign', 'vsign'], 'vsign'],
  spread: ['ידיים לצדדים', '🙌', ['neutral', 'armsOut'], 'armsOut']
};
// Routines: [move, beats] — 8 counts = 8 beats
const ROUTINES = [
  { id: 'easy', name: 'Sweet Start', level: 'קל', bpm: 104, color: '#8EF0B0', base: 45,
    steps: [['clap', 8], ['sway', 8], ['finger', 4], ['heart', 4], ['step', 8], ['clap', 4], ['point', 4], ['sway', 8], ['heart', 4], ['vsign', 4]] },
  { id: 'medium', name: 'Neon Move', level: 'בינוני', bpm: 118, color: '#FF5C9E', base: 70,
    steps: [['clap', 4], ['wave', 4], ['point', 4], ['hip', 4], ['roll', 4], ['jump', 4], ['step', 4], ['shrug', 4], ['wave', 4], ['finger', 2], ['heart', 2], ['roll', 4], ['jump', 4], ['hip', 4], ['spread', 2], ['vsign', 2]] }
];
const INTRO_BEATS = 8;

const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => 0.5 - Math.cos(Math.PI * k) / 2;
const mix = (a, b, k) => Object.fromEntries(Object.keys(N).map((key) => [key, lerp(a[key], b[key], k)]));
const at = (x, y, ang, len) => { const r = (ang * Math.PI) / 180; return [x + Math.sin(r) * len, y + Math.cos(r) * len]; };

export function Figure({ pose, color = '#FF5C9E', glow = true, size = 220 }) {
  const p = pose;
  const hip = [100 + p.x, 170 + p.y];
  const neck = at(hip[0], hip[1], 180 + p.t, 62);
  const head = at(neck[0], neck[1], 180 + p.t + p.h, 22);
  const shL = at(neck[0], neck[1], -90 + p.t, 14), shR = at(neck[0], neck[1], 90 + p.t, 14);
  const elL = at(shL[0], shL[1], p.lu, 32), haL = at(elL[0], elL[1], p.ll, 30);
  const elR = at(shR[0], shR[1], p.ru, 32), haR = at(elR[0], elR[1], p.rl, 30);
  const hpL = [hip[0] - 9, hip[1]], hpR = [hip[0] + 9, hip[1]];
  const knL = at(hpL[0], hpL[1], p.lt, 40), ftL = at(knL[0], knL[1], p.ls, 40);
  const knR = at(hpR[0], hpR[1], p.rt, 40), ftR = at(knR[0], knR[1], p.rs, 40);
  const line = (pts) => pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ');
  return (
    <svg viewBox="0 0 200 270" width={size} height={size * 1.35} className="dancer" style={glow ? { filter: `drop-shadow(0 0 10px ${color})` } : undefined} aria-hidden="true">
      <g stroke={color} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <polyline points={line([hpL, knL, ftL])} />
        <polyline points={line([hpR, knR, ftR])} />
        <line x1={hip[0]} y1={hip[1]} x2={neck[0]} y2={neck[1]} strokeWidth="15" />
        <polyline points={line([shL, elL, haL])} />
        <polyline points={line([shR, elR, haR])} />
      </g>
      <circle cx={head[0]} cy={head[1]} r="17" fill={color} />
      {size >= 100 && <g transform={`rotate(${p.t + p.h} ${head[0]} ${head[1]})`}>
        <circle cx={head[0] - 6} cy={head[1] - 2} r="2.6" fill="#1A1626" /><circle cx={head[0] + 6} cy={head[1] - 2} r="2.6" fill="#1A1626" />
        <path d={`M${head[0] - 5} ${head[1] + 5} q5 5 10 0`} stroke="#1A1626" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <circle cx={head[0] - 10} cy={head[1] + 4} r="2.6" fill="#fff" opacity=".45" /><circle cx={head[0] + 10} cy={head[1] + 4} r="2.6" fill="#fff" opacity=".45" />
      </g>}
      <circle cx={haL[0]} cy={haL[1]} r="5" fill="#fff" /><circle cx={haR[0]} cy={haR[1]} r="5" fill="#fff" />
    </svg>
  );
}

/* ===== Beat (original, made live with Web Audio) ===== */
function makeSynth(ac, master) {
  const tone = (t, f, dur, type, vol) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(v).connect(master); o.start(t); o.stop(t + dur + 0.02); };
  const kick = (t) => { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12); v.gain.setValueAtTime(0.8, t); v.gain.exponentialRampToValueAtTime(0.001, t + 0.28); o.connect(v).connect(master); o.start(t); o.stop(t + 0.3); };
  const noise = (t, dur, hp, vol) => { const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = hp; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f).connect(v).connect(master); s.start(t); };
  const PROG = [[110, [440, 523, 659]], [87.3, [349, 440, 523]], [130.8, [523, 659, 784]], [98, [392, 494, 587]]];
  return (beat, t, half) => { // called every half beat
    const bar = Math.floor(beat / 4), [root, chord] = PROG[bar % 4], b = beat % 4;
    if (!half) { if (b % 1 === 0) kick(t); if (b === 1 || b === 3) noise(t, 0.16, 1500, 0.45); tone(t, root, 0.3, 'sawtooth', 0.1); if (beat < INTRO_BEATS) tone(t, b === 0 ? 1320 : 880, 0.05, 'sine', 0.12); }
    noise(t, 0.035, 7000, half ? 0.07 : 0.12);
    if (half && beat >= INTRO_BEATS && (b === 0 || b === 2)) chord.forEach((f) => tone(t, f, 0.16, 'square', 0.02));
  };
}

export function Dance({ mult, award, track, onExit, onAgain }) {
  const [routine, setRoutine] = useState(null);
  const [phase, setPhase] = useState('pick'); // pick → play → done
  const [, setTick] = useState(0);
  const [res, setRes] = useState(null);
  const [cam, setCam] = useState(false);
  const [camErr, setCamErr] = useState('');
  const video = useRef(null);
  const stream = useRef(null);
  const ac = useRef(null);
  const g = useRef(null);
  const raf = useRef();
  const [band, setBand] = useState(ARTISTS[0].key);

  const stopCam = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setCam(false); };
  useEffect(() => () => { stopCam(); cancelAnimationFrame(raf.current); g.current?.master?.disconnect(); }, []);
  const toggleCam = async () => {
    if (cam) return stopCam();
    setCamErr('');
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      setCam(true);
      setTimeout(() => { if (video.current) { video.current.srcObject = stream.current; video.current.play().catch(() => {}); } }, 50);
    } catch (e) { setCamErr('לא הצלחתי לפתוח את המצלמה — צריך לאשר גישה בדפדפן.'); }
    return undefined;
  };

  const start = (r) => {
    setRoutine(r);
    try { ac.current = ac.current || new (window.AudioContext || window.webkitAudioContext)(); ac.current.resume(); } catch (e) { ac.current = null; }
    const a = ac.current, master = a ? a.createGain() : null;
    if (master) { master.gain.value = 0.5; master.connect(a.destination); }
    const beats = INTRO_BEATS + r.steps.reduce((s, [, n]) => s + n, 0);
    g.current = { r, beats, master, synth: a ? makeSynth(a, master) : null, t0: (a ? a.currentTime : performance.now() / 1000) + 0.3, next: 0 };
    setPhase('play');
  };
  const nowBeat = () => { const s = g.current; const t = (ac.current ? ac.current.currentTime : performance.now() / 1000) - s.t0; return (t * s.r.bpm) / 60; };

  useEffect(() => {
    if (phase !== 'play') return undefined;
    const loop = () => {
      const s = g.current, b = nowBeat(), spb = 60 / s.r.bpm;
      if (s.synth) while (s.next < s.beats * 2 && (s.next / 2) * spb < b * spb + 0.15) { s.synth(Math.floor(s.next / 2), s.t0 + (s.next / 2) * spb, s.next % 2 === 1); s.next++; }
      if (b >= s.beats + 1) {
        setPhase('done');
        setRes({ ...award('dance', s.r.base), name: s.r.name, moves: s.r.steps.length });
        track('games');
        return;
      }
      setTick((x) => x + 1);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [phase]); // eslint-disable-line

  const bandName = ARTISTS.find((a) => a.key === band)?.name || '';
  const camBox = (
    <div className={`dance-cam ${cam ? 'on' : ''}`}>
      {cam ? <video ref={video} muted playsInline /> : null}
      <button className="cam-btn" onClick={toggleCam}>{cam ? '✕ סגירת מראה' : '📷 מראה'}</button>
    </div>
  );

  if (phase === 'pick') {
    return (
      <div className="wrap"><div className="play game-play dance-play">
        <div className="bar"><ExitButton onExit={onExit} /><span className="stat">Dance Studio 💃</span></div>
        <div className="dance-hero">
          <Figure pose={POSES.heartTilt} color="#FF5C9E" size={150} />
          <div><h2>Dance Studio</h2><p className="note">רוקדים יחד עם הדמות! בתחתית רואים את התנועות הבאות, ולפני כל ריקוד יש ספירה 5-6-7-8. אפשר לפתוח "מראה" ולראות את עצמך ליד הדמות.</p></div>
        </div>
        <div className="routines">
          {ROUTINES.map((r) => (
            <button key={r.id} className="routine" style={{ '--c': r.color }} onClick={() => start(r)}>
              <b>{r.name}</b><span>{r.level} · {r.bpm} BPM · {r.steps.length} תנועות</span>
              <span className="mini-moves">{[...new Set(r.steps.map(([m]) => MOVES[m][1]))].join(' ')}</span>
              <i>▶ רוקדים</i>
            </button>
          ))}
        </div>
        <div className="real-dance">
          <span>רוצים ללמוד את הריקוד האמיתי?</span>
          <select value={band} onChange={(e) => setBand(e.target.value)}>{ARTISTS.map((a) => <option key={a.key} value={a.key}>{a.name}</option>)}</select>
          <a className="btn ghost" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(bandName + ' dance practice mirrored')}`} target="_blank" rel="noopener noreferrer">Dance Practice ביוטיוב ↗</a>
        </div>
        {camErr && <div className="warn">{camErr}</div>}
      </div></div>
    );
  }

  // ---- playing ----
  const s = g.current, r = s.r, b = phase === 'play' ? nowBeat() : s.beats;
  let pose = POSES.neutral, cur = -1, curStart = 0, acc = INTRO_BEATS;
  const starts = r.steps.map(([, n]) => { const st = acc; acc += n; return st; });
  if (b >= INTRO_BEATS) {
    cur = starts.findIndex((st, i) => b >= st && b < st + r.steps[i][1]);
    if (cur < 0) cur = r.steps.length - 1;
    curStart = starts[cur];
    const frames = MOVES[r.steps[cur][0]][2];
    const hb = (b - curStart) * 2, fi = Math.floor(hb);
    pose = mix(POSES[frames[fi % frames.length]], POSES[frames[(fi + 1) % frames.length]], ease(hb - fi));
  } else {
    const bounce = Math.abs(Math.sin(b * Math.PI));
    pose = { ...POSES.neutral, y: -bounce * 4 };
  }
  const count = b < INTRO_BEATS ? Math.floor(b) + 1 : Math.floor((b - INTRO_BEATS) % 8) + 1;
  const pxPerBeat = 34;
  return (
    <div className="wrap"><div className="play game-play dance-play">
      <div className="bar">
        <ExitButton onExit={() => { stopCam(); onExit(); }} />
        <div style={{ display: 'flex', gap: 8 }}><span className="stat" style={{ color: r.color }}>{r.name}</span><span className="stat">{Math.min(100, Math.round(((b - INTRO_BEATS) / (s.beats - INTRO_BEATS)) * 100)) > 0 ? `${Math.min(100, Math.round(((b - INTRO_BEATS) / (s.beats - INTRO_BEATS)) * 100))}%` : 'מוכנים?'}</span></div>
      </div>
      <div className="dance-stage" style={{ '--c': r.color }}>
        <div className="dance-floor" style={{ backgroundPositionX: `${-b * 20}px` }} />
        <div className="dance-spot" style={{ opacity: 0.5 + Math.abs(Math.sin(b * Math.PI)) * 0.5 }} />
        <div className="dance-main"><Figure pose={pose} color={r.color} size={200} /></div>
        {camBox}
        <div className={`dance-count ${b < INTRO_BEATS && b >= 4 ? 'big' : ''}`} key={Math.floor(b)}>
          {b < INTRO_BEATS ? (b >= 4 ? count : '♪') : count}
        </div>
        {cur >= 0 && <div className="dance-now"><span>{MOVES[r.steps[cur][0]][1]}</span>{MOVES[r.steps[cur][0]][0]}</div>}
        {b < INTRO_BEATS && <div className="dance-ready">{b < 4 ? 'מתכוננים… 🎶' : '5 · 6 · 7 · 8!'}</div>}
      </div>
      {/* Pictograms of the next moves (like Just Dance): they slide toward the line */}
      <div className="picto-track">
        <div className="picto-line" />
        <div className="picto-rail" style={{ transform: `translateX(${-(b - INTRO_BEATS) * pxPerBeat}px)` }}>
          {r.steps.map(([m, n], i) => (
            <div key={i} className={`picto ${i === cur ? 'now' : i < cur ? 'past' : ''}`} style={{ left: (starts[i] - INTRO_BEATS) * pxPerBeat + 60, width: n * pxPerBeat - 6 }}>
              <Figure pose={POSES[MOVES[m][3]]} color={i === cur ? r.color : '#E8E5F2'} glow={false} size={46} />
              <span>{MOVES[m][1]} {MOVES[m][0]}</span>
            </div>
          ))}
        </div>
      </div>
      {res && <Result title="איזה ריקוד! 💃" pts={res.pts}
        lines={`רקדת את "${res.name}" — ${res.moves} תנועות!\nשיעור נקודות במשחק הזה: ${Math.round(res.m * 100)}%`}
        againLabel={`לרקוד שוב (${Math.round(mult('dance') * 100)}%)`} onAgain={() => { stopCam(); onAgain(); }} onExit={() => { stopCam(); onExit(); }} />}
    </div></div>
  );
}
