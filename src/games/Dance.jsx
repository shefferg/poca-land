import { useEffect, useRef, useState } from 'react';
import { ARTISTS } from '../videos.js';
import { Result, ExitButton } from './Common.jsx';
import { loadPose, armsFromLandmarks, matchScore, BONES } from './pose.js';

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

// Where every move of a routine starts (in beats) and the dancer's pose at beat b
function timeline(r) { let acc = INTRO_BEATS; return r.steps.map(([, n]) => { const st = acc; acc += n; return st; }); }
function poseAt(r, starts, b) {
  if (b < INTRO_BEATS) return { pose: { ...POSES.neutral, y: -Math.abs(Math.sin(b * Math.PI)) * 4 }, cur: -1 };
  let cur = starts.findIndex((st, i) => b >= st && b < st + r.steps[i][1]);
  if (cur < 0) cur = r.steps.length - 1;
  const frames = MOVES[r.steps[cur][0]][2], hb = (b - starts[cur]) * 2, fi = Math.floor(hb);
  return { pose: mix(POSES[frames[fi % frames.length]], POSES[frames[(fi + 1) % frames.length]], ease(hb - fi)), cur };
}
const JUDGE = [[0.78, 'PERFECT', '#FFC94D', 100], [0.6, 'GREAT', '#8EF0B0', 70], [0.42, 'GOOD', '#3DD9FF', 40], [0, 'MISS', '#8A8AA3', 0]];

// Real songs: the official Dance Practice video from the band's own YouTube channel
export const REAL_DANCES = [
  { id: 'illit-itsme', artist: 'ILLIT', song: "It's Me", yt: 'LM875jeR-PM', color: '#FF9ED2', base: 120 },
  { id: 'h2h-rude', artist: 'Hearts2Hearts', song: 'RUDE!', yt: 'RXQCY_zxz-E', color: '#FF8FB8', base: 120 },
  { id: 'meovv-gohard', artist: 'MEOVV', song: 'GO HARD', yt: 'OgsumxDAwQQ', color: '#E8E6F0', base: 120 },
  { id: 'tuide-sunkiss', artist: 'TUIDE', song: 'SUN KISS', yt: 'lZRhPhbOIzw', color: '#5CD6E8', base: 120 },
];
let ytApi = null;
function loadYT() {
  if (!ytApi) ytApi = new Promise((res) => {
    if (window.YT?.Player) { res(window.YT); return; }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
  });
  return ytApi;
}

export function Dance({ mult, award, track, onExit, onAgain }) {
  const [phase, setPhase] = useState('pick'); // pick → play → done
  const [, setTick] = useState(0);
  const [res, setRes] = useState(null);
  const [cam, setCam] = useState(false);
  const [camMsg, setCamMsg] = useState('');
  const [tracker, setTracker] = useState(null); // the pose model, once loaded
  const tRef = useRef(null), camRef = useRef(false); tRef.current = tracker; camRef.current = cam;
  const video = useRef(null), canvas = useRef(null), stream = useRef(null);
  const ac = useRef(null), g = useRef(null), raf = useRef(), live = useRef({ arms: null, match: 0, lm: null, lastT: 0 });
  const [band, setBand] = useState(ARTISTS[0].key);

  const attach = (el) => { video.current = el; if (el && stream.current && el.srcObject !== stream.current) { el.srcObject = stream.current; el.play().catch(() => {}); } };
  const stopCam = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; live.current = { ...live.current, frames: 0, lm: null, arms: null }; setCam(false); };
  useEffect(() => () => { stopCam(); cancelAnimationFrame(raf.current); g.current?.master?.disconnect(); }, []);
  const [cams, setCams] = useState([]); // all cameras on the device, for the picker
  const [camId, setCamId] = useState(() => { try { return localStorage.getItem('pocaland-cam') || ''; } catch (e) { return ''; } });
  const openStream = async (id) => navigator.mediaDevices.getUserMedia({ audio: false, video: id ? { deviceId: { exact: id } } : { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
  const listCams = async () => { try { const d = (await navigator.mediaDevices.enumerateDevices()).filter((x) => x.kind === 'videoinput'); setCams(d); return d; } catch (e) { return []; } };
  const toggleCam = async (forceId) => {
    if (cam && forceId === undefined) { stopCam(); return; }
    if (cam) stopCam();
    setCamMsg('פותח מצלמה…');
    if (!navigator.mediaDevices?.getUserMedia) { setCamMsg('הדפדפן הזה לא תומך במצלמה.'); return; }
    if (!window.isSecureContext) { setCamMsg('המצלמה עובדת רק בכתובת מאובטחת (https).'); return; }
    const want = typeof forceId === 'string' ? forceId : camId;
    let st = null, err = null;
    // try the chosen camera, then the default one, then every camera on the device (laptops often list an IR / virtual camera first)
    const attempt = async (id) => { try { st = await openStream(id); return true; } catch (e) { err = e; return false; } };
    const blocked = () => err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
    if (want) await attempt(want);
    if (!st && !blocked()) await attempt('');
    if (!st && !blocked()) { for (const d of await listCams()) { if (d.deviceId && d.deviceId !== want && await attempt(d.deviceId)) break; } }
    if (!st && err?.name === 'NotReadableError') { await new Promise((r) => setTimeout(r, 800)); await attempt(''); }
    if (!st) {
      await listCams();
      const why = { NotAllowedError: 'הדפדפן חסם את המצלמה. לחצו על סמל המנעול ליד הכתובת ← מצלמה ← "אפשר", ואז רעננו את הדף.',
        NotFoundError: 'לא נמצאה מצלמה במכשיר הזה.',
        NotReadableError: 'המצלמה תפוסה. סגרו תוכנות שמשתמשות בה (זום, Teams, וואטסאפ, אפליקציית המצלמה) ולשוניות אחרות של האתר, ולחצו "לנסות שוב". אם יש כמה מצלמות — נסו לבחור אחרת.',
        SecurityError: 'הדף הזה לא מורשה להשתמש במצלמה. פתחו את האתר ישירות בדפדפן (כרום / אדג׳).' }[err?.name];
      setCamMsg(why || `לא הצלחתי לפתוח את המצלמה (${err?.name || 'שגיאה'}).`);
      return;
    }
    stream.current = st;
    const tid = st.getVideoTracks()[0]?.getSettings?.().deviceId;
    if (tid) { setCamId(tid); try { localStorage.setItem('pocaland-cam', tid); } catch (e) { /* */ } }
    listCams();
    setCamMsg(''); setCam(true);
    if (!tRef.current) {
      setCamMsg('טוען זיהוי תנועה…');
      loadPose().then((t) => { setTracker(t); setCamMsg(''); }).catch(() => setCamMsg('המצלמה עובדת, אבל זיהוי התנועה לא נטען.'));
    }
  };
  const camPicker = cams.length > 1 && (
    <select className="cam-pick" value={camId} onClick={(e) => e.stopPropagation()} onChange={(e) => { setCamId(e.target.value); toggleCam(e.target.value); }}>
      {cams.map((d, i) => <option key={d.deviceId || i} value={d.deviceId}>{d.label || `מצלמה ${i + 1}`}</option>)}
    </select>
  );

  // Body tracking + drawing the skeleton on the camera picture (runs whenever the camera is on)
  const trackFrame = () => {
    const v = video.current, c = canvas.current, L = live.current;
    if (!v || !c) return;
    if (v.paused && v.srcObject) v.play().catch(() => {});
    if (v.readyState < 2 || !v.videoWidth) return;
    const now = performance.now();
    if (now - L.lastT < 33) return;
    L.lastT = now;
    if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
    const x = c.getContext('2d');
    x.shadowBlur = 0; x.drawImage(v, 0, 0, c.width, c.height);
    L.frames = (L.frames || 0) + 1;
    const tracker = tRef.current; if (!tracker) return;
    let lm = null;
    try { lm = tracker.detectForVideo(v, now).landmarks?.[0] || null; } catch (e) { return; }
    const prev = L.arms; L.lm = lm; L.arms = armsFromLandmarks(lm);
    if (prev?.seen && L.arms?.seen) L.motion = (L.motion || 0) + ['lu', 'll', 'ru', 'rl'].reduce((t, k) => { let d = Math.abs(L.arms[k] - prev[k]) % 360; return t + (d > 180 ? 360 - d : d); }, 0);
    if (!lm) return;
    const col = L.match >= 0.6 ? '#8EF0B0' : L.match >= 0.42 ? '#FFC94D' : '#FF5C9E';
    x.lineWidth = Math.max(4, c.width / 90); x.lineCap = 'round'; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 12;
    BONES.forEach(([i, j]) => { if ((lm[i].visibility ?? 1) > 0.4 && (lm[j].visibility ?? 1) > 0.4) { x.beginPath(); x.moveTo(lm[i].x * c.width, lm[i].y * c.height); x.lineTo(lm[j].x * c.width, lm[j].y * c.height); x.stroke(); } });
    [11, 12, 13, 14, 15, 16].forEach((i) => { x.beginPath(); x.fillStyle = '#fff'; x.arc(lm[i].x * c.width, lm[i].y * c.height, x.lineWidth * 0.9, 0, 7); x.fill(); });
  };
  // Keep tracking on the choose screen too, so you can check that the camera sees you
  useEffect(() => {
    if (phase !== 'pick' || !cam) return undefined;
    let id; const loop = () => { trackFrame(); setTick((t) => t + 1); id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [phase, cam, tracker]); // eslint-disable-line

  const start = (r) => {
    try { ac.current = ac.current || new (window.AudioContext || window.webkitAudioContext)(); ac.current.resume(); } catch (e) { ac.current = null; }
    const a = ac.current, master = a ? a.createGain() : null;
    if (master) { master.gain.value = 0.5; master.connect(a.destination); }
    const beats = INTRO_BEATS + r.steps.reduce((s2, [, n]) => s2 + n, 0);
    g.current = { r, starts: timeline(r), beats, master, synth: a ? makeSynth(a, master) : null, t0: (a ? a.currentTime : performance.now() / 1000) + 0.3, next: 0,
      beatBest: 0, lastBeat: -1, judged: [], seenBeats: 0, seenNow: false, judge: null, scored: !!(cam && tracker) };
    setPhase('play');
  };
  const nowBeat = () => { const s2 = g.current; const t = (ac.current ? ac.current.currentTime : performance.now() / 1000) - s2.t0; return (t * s2.r.bpm) / 60; };

  useEffect(() => {
    if (phase !== 'play') return undefined;
    const loop = () => {
      const s2 = g.current, b = nowBeat(), spb = 60 / s2.r.bpm, L = live.current;
      if (s2.synth) while (s2.next < s2.beats * 2 && (s2.next / 2) * spb < b * spb + 0.15) { s2.synth(Math.floor(s2.next / 2), s2.t0 + (s2.next / 2) * spb, s2.next % 2 === 1); s2.next++; }
      trackFrame();
      if (!s2.scored && camRef.current && tRef.current) s2.scored = true;
      if (s2.scored && b >= INTRO_BEATS) {
        // compare with the dancer now and a moment ago (people follow a little behind)
        const m = Math.max(matchScore(L.arms, poseAt(s2.r, s2.starts, b).pose), matchScore(L.arms, poseAt(s2.r, s2.starts, b - 0.35).pose));
        L.match = L.match * 0.6 + m * 0.4;
        const beat = Math.floor(b);
        if (beat !== s2.lastBeat) {
          if (s2.lastBeat >= INTRO_BEATS) {
            const still = (L.motion || 0) < 60; // standing still doesn't count
            if (still) s2.beatBest = 0;
            const j = JUDGE.find(([min]) => s2.beatBest >= min);
            s2.judged.push(s2.beatBest); if (s2.seenNow && !still) s2.seenBeats++;
            s2.judge = { text: !L.lm || L.arms?.seen === false ? 'לא רואים אותך 👀' : still ? 'תזוזו! 🕺' : j[1], c: j[2], key: s2.lastBeat };
          }
          s2.lastBeat = beat; s2.beatBest = 0; s2.seenNow = false; L.motion = 0;
        }
        s2.beatBest = Math.max(s2.beatBest, m); if (L.lm && L.arms?.seen) s2.seenNow = true;
      }
      if (b >= s2.beats + 1) {
        setPhase('done');
        const avg = s2.judged.length ? s2.judged.reduce((x2, y2) => x2 + y2, 0) / s2.judged.length : 0;
        const counts = JUDGE.map(([min], i) => s2.judged.filter((v2) => v2 >= min && (i === 0 || v2 < JUDGE[i - 1][0])).length);
        const seenPct = s2.judged.length ? s2.seenBeats / s2.judged.length : 0;
        const earned = s2.scored && seenPct >= 0.6 && avg >= 0.2;
        const out = earned ? award('dance', Math.round(s2.r.base * avg * 1.3)) : { pts: 0, m: mult('dance'), noPts: true };
        setRes({ ...out, seenPct: Math.round(seenPct * 100), name: s2.r.name, moves: s2.r.steps.length, scored: s2.scored, pct: Math.round(avg * 100), counts });
        track('games');
        return;
      }
      setTick((x2) => x2 + 1);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [phase]); // eslint-disable-line

  // ---- real song mode ----
  const [real, setReal] = useState(null);
  const [mirror, setMirror] = useState(false);
  const ytBox = useRef(null), player = useRef(null), rs = useRef(null);
  const startReal = (song) => { setRes(null); setReal(song); setPhase('real'); };
  const finishReal = () => {
    const R = rs.current; if (!R || R.done) return; R.done = true;
    try { player.current?.pauseVideo(); } catch (e) { /* */ }
    const seenPct = R.win ? R.seen / R.win : 0, actPct = R.win ? R.active / R.win : 0;
    const enough = R.dur ? R.played >= Math.min(60, R.dur * 0.5) : R.played >= 60;
    const earned = R.scored && enough && seenPct >= 0.6 && actPct >= 0.3;
    const out = earned ? award('dance', Math.round(real.base * actPct * Math.min(1, R.played / (R.dur || R.played)))) : { pts: 0, m: mult('dance'), noPts: true };
    setRes({ ...out, real: true, scored: R.scored, enough, seenPct: Math.round(seenPct * 100), pct: Math.round(actPct * 100), played: Math.round(R.played) });
    if (earned) track('games');
  };
  useEffect(() => {
    if (phase !== 'real' || !real) return undefined;
    let alive = true, id;
    rs.current = { win: 0, seen: 0, active: 0, played: 0, dur: 0, lastT: null, winStart: performance.now(), winMotion: 0, winSeen: false, judge: null, scored: false, done: false };
    loadYT().then((YT) => {
      if (!alive || !ytBox.current) return;
      player.current = new YT.Player(ytBox.current, { videoId: real.yt, playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
        events: { onStateChange: (e) => { if (e.data === 0) finishReal(); } } });
    });
    const loop = () => {
      const R = rs.current, L = live.current, pl = player.current;
      trackFrame();
      let playing = false;
      try { playing = pl?.getPlayerState?.() === 1; if (!R.dur) R.dur = pl?.getDuration?.() || 0; } catch (e) { /* */ }
      if (playing) {
        const t = pl.getCurrentTime();
        if (R.lastT != null && t > R.lastT && t - R.lastT < 1.5) R.played += t - R.lastT; // seeking ahead doesn't count
        R.lastT = t;
        if (camRef.current && tRef.current) R.scored = true;
        if (L.lm && L.arms?.seen) R.winSeen = true;
        R.winMotion += L.motion || 0; L.motion = 0;
        const now = performance.now();
        if (now - R.winStart >= 600) {
          R.win++; if (R.winSeen) R.seen++;
          const lvl = !R.winSeen ? 0 : R.winMotion >= 160 ? 3 : R.winMotion >= 60 ? 2 : 1;
          if (lvl >= 2) R.active++;
          L.match = L.match * 0.5 + (lvl / 3) * 0.5;
          if (R.scored) R.judge = { text: ['לא רואים אותך 👀', 'תזוזו! 🕺', 'GOOD 👍', 'GREAT 🔥'][lvl], c: ['#8A8AA3', '#FF5C9E', '#3DD9FF', '#FFC94D'][lvl], key: R.win };
          R.winStart = now; R.winMotion = 0; R.winSeen = false;
        }
      } else { R.lastT = null; L.motion = 0; R.winStart = performance.now(); }
      setTick((x) => x + 1);
      if (alive) id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(id); try { player.current?.destroy(); } catch (e) { /* */ } player.current = null; };
  }, [phase, real]); // eslint-disable-line

  const bandName = ARTISTS.find((a) => a.key === band)?.name || '';
  const L = live.current;
  const camPanel = (big) => (
    <div className={`cam-panel ${big ? 'big' : ''}`}>
      {cam ? (
        <div className="cam-view">
          <video ref={attach} autoPlay muted playsInline />
          <canvas ref={canvas} />
          {!tracker && <span className="cam-note">{camMsg || 'טוען…'}</span>}
          {tracker && !L.lm && <span className="cam-note">עמדו רחוק יותר כך שרואים אתכם מהמותניים ומעלה 🙋</span>}
          {tracker && L.lm && phase === 'pick' && <span className="cam-note ok">רואים אותך! ✓</span>}
          {!L.frames && <span className="cam-note top">מחכה לתמונה מהמצלמה…</span>}
        </div>
      ) : (
        <div className="cam-view cam-empty" role="button" tabIndex={0} onClick={() => toggleCam()}>
          <b>📷</b><span>כאן תופיע המצלמה שלך</span><em>{camMsg && camMsg !== 'פותח מצלמה…' ? '🔄 לנסות שוב' : 'לחצו כאן להדלקה'}</em>
          {camMsg && <small className="cam-err">{camMsg}</small>}
          {camPicker}
        </div>
      )}
      {cam && <div className="cam-row"><button className="cam-btn" onClick={() => toggleCam()}>✕ כיבוי מצלמה</button>{camPicker}</div>}
    </div>
  );

  if (phase === 'real' && real) {
    const R = rs.current || {}, Lr = live.current;
    const dancedPct = R.win ? Math.round((R.active / R.win) * 100) : 0;
    return (
      <div className="wrap"><div className="play game-play dance-play">
        <div className="bar">
          <ExitButton onExit={() => { setPhase('pick'); setReal(null); }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <span className="stat" style={{ color: real.color }}>{real.artist} · {real.song}</span>
            {R.scored && <span className="stat" style={{ color: 'var(--gold)', fontWeight: 800 }}>🔥 {dancedPct}%</span>}
          </div>
        </div>
        <div className="real-stage" style={{ '--c': real.color }}>
          <div className={`real-video ${mirror ? 'mirror' : ''}`}><div ref={ytBox} /></div>
          {camPanel(false)}
          {R.judge && <div key={R.judge.key} className="dance-judge real-judge" style={{ color: R.judge.c }}>{R.judge.text}</div>}
          {R.scored && <div className="match-meter real-meter"><span>אנרגיה</span><div><i style={{ height: `${Math.round((Lr.match || 0) * 100)}%`, background: (Lr.match || 0) >= 0.6 ? '#FFC94D' : (Lr.match || 0) >= 0.4 ? '#3DD9FF' : '#FF5C9E' }} /></div></div>}
        </div>
        <div className="real-controls">
          <button className="btn ghost" onClick={() => setMirror((m) => !m)}>🪞 {mirror ? 'מצב מראה פועל' : 'מצב מראה כבוי'}</button>
          <button className="btn" onClick={finishReal}>✓ סיימתי</button>
        </div>
        <p className="note">מפעילים את הסרטון ורוקדים יחד עם {real.artist}. המצלמה בודקת שרואים אותך ושאת/ה באמת רוקד/ת — נקודות רק עם מצלמה, ורק על זמן ריקוד אמיתי (דילוג קדימה לא נחשב).</p>
        {res && <Result title={res.noPts ? 'לא קיבלת נקודות 🙈' : res.pct >= 70 ? 'רקדת כמו איידול! 🌟' : 'איזה ריקוד! 💃'} pts={res.pts}
          lines={res.noPts
            ? (res.played < 3 ? 'הסרטון לא הופעל.\nלחצו ▶ על הסרטון ורקדו יחד איתו 💃' : !res.scored ? 'בלי מצלמה לא מקבלים נקודות.\nהדליקו מצלמה ורקדו שוב 📷' : !res.enough ? `רקדת רק ${res.played} שניות.\nצריך לרקוד לפחות חצי מהשיר.` : `המצלמה ראתה אותך ${res.seenPct}% מהזמן, וריקוד פעיל ${res.pct}%.\nצריך שיראו אותך לפחות 60% מהזמן ולזוז כמו בריקוד.`)
            : `ריקוד פעיל: ${res.pct}% · ${res.played} שניות\nשיעור נקודות: ${Math.round(res.m * 100)}%`}
          againLabel="לרקוד שוב" onAgain={() => { setRes(null); setPhase('pick'); setTimeout(() => startReal(real), 0); }} onExit={() => { setRes(null); setPhase('pick'); setReal(null); }} />}
      </div></div>
    );
  }

  if (phase === 'pick') {
    return (
      <div className="wrap"><div className="play game-play dance-play">
        <div className="bar"><ExitButton onExit={() => { stopCam(); onExit(); }} /><span className="stat">Dance Studio 💃</span></div>
        <div className="dance-hero">
          <Figure pose={POSES.heartTilt} color="#FF5C9E" size={130} />
          <div><h2>Dance Studio</h2><p className="note">רוקדים יחד עם הדמות! בתחתית רואים את התנועות הבאות. עם המצלמה — מקבלים ציון על כל פעמה בזמן אמת (PERFECT / GREAT / GOOD). הווידאו נשאר רק במכשיר שלך.</p></div>
        </div>
        <div className="cam-setup">
          {camPanel(true)}
          {camMsg && cam && tracker === null && <div className="note">{camMsg}</div>}
          {camMsg && !cam && <div className="warn">{camMsg}</div>}
          {!(cam && tracker) && <p className="warn">⚠️ נקודות מקבלים רק כשהמצלמה דולקת ורואה אתכם רוקדים. בלי מצלמה — זה אימון בלבד.</p>}
          {!cam && <p className="note">טיפ: הניחו את הטלפון או המחשב כך שרואים אתכם מהמותניים ומעלה, עם אור טוב.</p>}
        </div>
        <h3 className="real-title">🎤 שירים אמיתיים — ריקוד אמיתי</h3>
        <div className="routines">
          {REAL_DANCES.map((d) => (
            <button key={d.id} className="routine real-song" style={{ '--c': d.color }} onClick={() => startReal(d)}>
              <img src={`https://i.ytimg.com/vi/${d.yt}/mqdefault.jpg`} alt="" />
              <b dir="auto">{d.song}</b><span>{d.artist} · Dance Practice רשמי</span>
              <i>{cam && tracker ? '▶ רוקדים על נקודות' : '▶ אימון (בלי נקודות)'}</i>
            </button>
          ))}
        </div>
        <h3 className="real-title">🕺 ריקודי אימון עם הדמות</h3>
        <div className="routines">
          {ROUTINES.map((r) => (
            <button key={r.id} className="routine" style={{ '--c': r.color }} onClick={() => start(r)}>
              <b>{r.name}</b><span>{r.level} · {r.bpm} BPM · {r.steps.length} תנועות</span>
              <span className="mini-moves">{[...new Set(r.steps.map(([m]) => MOVES[m][1]))].join(' ')}</span>
              <i>{cam && tracker ? '▶ רוקדים על נקודות' : '▶ אימון (בלי נקודות)'}</i>
            </button>
          ))}
        </div>
        <div className="real-dance">
          <span>רוצים ללמוד את הריקוד האמיתי?</span>
          <select value={band} onChange={(e) => setBand(e.target.value)}>{ARTISTS.map((a) => <option key={a.key} value={a.key}>{a.name}</option>)}</select>
          <a className="btn ghost" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(bandName + ' dance practice mirrored')}`} target="_blank" rel="noopener noreferrer">Dance Practice ביוטיוב ↗</a>
        </div>
      </div></div>
    );
  }

  // ---- playing ----
  const s = g.current, r = s.r, b = phase === 'play' ? nowBeat() : s.beats, starts = s.starts;
  const { pose, cur } = poseAt(r, starts, b);
  const count = b < INTRO_BEATS ? Math.floor(b) + 1 : Math.floor((b - INTRO_BEATS) % 8) + 1;
  const pxPerBeat = 34;
  const done = s.judged.length, avg = done ? s.judged.reduce((x2, y2) => x2 + y2, 0) / done : 0;
  const prog = Math.min(100, Math.round(((b - INTRO_BEATS) / (s.beats - INTRO_BEATS)) * 100));
  return (
    <div className="wrap"><div className="play game-play dance-play">
      <div className="bar">
        <ExitButton onExit={() => { stopCam(); onExit(); }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="stat" style={{ color: r.color }}>{r.name}</span>
          {s.scored && <span className="stat" style={{ color: 'var(--gold)', fontWeight: 800 }}>⭐ {Math.round(avg * 100)}%</span>}
          <span className="stat">{prog > 0 ? `${prog}%` : 'מוכנים?'}</span>
        </div>
      </div>
      <div className="dance-stage split" style={{ '--c': r.color }}>
        <div className="dance-floor" style={{ backgroundPositionX: `${-b * 20}px` }} />
        <div className="dance-spot" style={{ opacity: 0.5 + Math.abs(Math.sin(b * Math.PI)) * 0.5 }} />
        <div className="dance-main"><Figure pose={pose} color={r.color} size={160} /></div>
        {camPanel(false)}
        {s.scored && b >= INTRO_BEATS && (
          <div className="match-meter"><span>התאמה</span><div><i style={{ height: `${Math.round(L.match * 100)}%`, background: L.match >= 0.6 ? '#8EF0B0' : L.match >= 0.42 ? '#FFC94D' : '#FF5C9E' }} /></div></div>
        )}
        {s.judge && <div key={s.judge.key} className="dance-judge" style={{ color: s.judge.c }}>{s.judge.text}</div>}
        <div className={`dance-count ${b < INTRO_BEATS && b >= 4 ? 'big' : ''}`} key={Math.floor(b)}>{b < INTRO_BEATS ? (b >= 4 ? count : '♪') : count}</div>
        {cur >= 0 && <div className="dance-now"><span>{MOVES[r.steps[cur][0]][1]}</span>{MOVES[r.steps[cur][0]][0]}</div>}
        {b < INTRO_BEATS && <div className="dance-ready">{b < 4 ? 'מתכוננים… 🎶' : '5 · 6 · 7 · 8!'}</div>}
      </div>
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
      {res && <Result title={res.noPts ? (res.scored ? 'לא קיבלת נקודות 🙈' : 'אימון הסתיים 💃') : res.scored ? (res.pct >= 75 ? 'כוכב/ת ריקוד! 🌟' : res.pct >= 50 ? 'איזה ריקוד! 💃' : 'יפה! עוד קצת אימון 💪') : 'איזה ריקוד! 💃'} pts={res.pts}
        lines={res.noPts
          ? (res.scored ? `המצלמה ראתה אותך רוקד/ת רק ב-${res.seenPct}% מהזמן (ציון ${res.pct}%).\nכדי לקבל נקודות צריך שיראו אותך לפחות 60% מהזמן ולהזיז את הידיים כמו הדמות (עמידה במקום לא נחשבת).` : 'באימון בלי מצלמה לא מקבלים נקודות.\nהדליקו מצלמה כדי לרקוד על נקודות 📷')
          : res.scored
          ? `ציון התאמה: ${res.pct}%\nPERFECT ${res.counts[0]} · GREAT ${res.counts[1]} · GOOD ${res.counts[2]} · MISS ${res.counts[3]}\nשיעור נקודות: ${Math.round(res.m * 100)}%`
          : `רקדת את "${res.name}" — ${res.moves} תנועות!\nעם המצלמה מקבלים גם ציון 📷\nשיעור נקודות: ${Math.round(res.m * 100)}%`}
        againLabel={`לרקוד שוב (${Math.round(mult('dance') * 100)}%)`} onAgain={() => { stopCam(); onAgain(); }} onExit={() => { stopCam(); onExit(); }} />}
    </div></div>
  );
}
