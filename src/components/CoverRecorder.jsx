import { useEffect, useRef, useState } from 'react';
import { loadYT, ytId } from '../yt.js';
import { VIDEOS, ARTISTS } from '../videos.js';
import { MicWave } from './MicWave.jsx';
import { bidi } from '../songs.js';
import { INSTRUMENTALS, KARAOKE } from '../instrumentals.js';

// Sing a cover: pick a song from YouTube, sing along, and only your voice is recorded.
// Later the site plays your voice together with the YouTube clip, from the same moment.
export function CoverRecorder({ onBack, onUpload }) {
  const [link, setLink] = useState('');
  const [pick, setPick] = useState('');
  const [id, setId] = useState(null);
  const [orig, setOrig] = useState(null); // the song that was chosen (id can be its no-vocals version)
  const [info, setInfo] = useState({ title: '', artist: '' });
  const [state, setState] = useState('idle'); // idle | starting | rec | done
  const [msg, setMsg] = useState('');
  const [take, setTake] = useState(null); // { blob, url, ext, ytStart }
  const takeRef = useRef(null); takeRef.current = take;
  // karaoke: lyrics the singer pastes (kept only in this browser, per clip) shown line by line in time with the clip
  const [lyrics, setLyrics] = useState('');
  const [secs, setSecs] = useState(4);
  const [shift, setShift] = useState(0);
  const [, setTick] = useState(0);
  const lines = lyrics.split('\n').map((l) => l.trim()).filter(Boolean);
  useEffect(() => { if (!id) return; try { setLyrics(localStorage.getItem(`pocaland-lyrics-${id}`) || ''); } catch (e) { setLyrics(''); } setShift(0); }, [id]);
  const saveLyrics = (v) => { setLyrics(v); try { localStorage.setItem(`pocaland-lyrics-${id}`, v); } catch (e) { /* */ } };
  useEffect(() => {
    if (!(state === 'rec' || state === 'starting' || listening)) return undefined;
    let r; const loop = () => { setTick((x) => x + 1); r = requestAnimationFrame(loop); }; r = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(r);
  }); // eslint-disable-line
  const [listening, setListening] = useState(false);
  let lineNow = -1;
  try { if (lines.length && player.current?.getCurrentTime && (state === 'rec' || listening)) lineNow = Math.max(0, Math.min(lines.length - 1, Math.floor((player.current.getCurrentTime() - (take?.ytStart ?? startAt.current)) / secs) + shift)); } catch (e) { /* */ }
  const box = useRef(null), player = useRef(null), rec = useRef(null), mic = useRef(null), ac = useRef(null), an = useRef(null), startAt = useRef(0), voice = useRef(null);

  const choices = ARTISTS.flatMap((a) => (VIDEOS[a.key] || []).map(([v, t]) => ({ v, t, a: a.name })));
  const choose = (v) => {
    const c = choices.find((x) => x.v === v);
    setId(v); setOrig(v); setTake(null); setMsg('');
    setInfo(c ? { title: c.t, artist: c.a } : { title: '', artist: '' });
    if (!c) fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v}`)}&format=json`).then((r) => r.json()).then((j) => setInfo({ title: j.title || '', artist: j.author_name || '' })).catch(() => {});
  };

  useEffect(() => {
    if (!id) return undefined;
    let alive = true;
    loadYT().then((YT) => {
      if (!alive || !box.current) return;
      player.current?.destroy?.();
      const el = document.createElement('div'); box.current.innerHTML = ''; box.current.appendChild(el);
      player.current = new YT.Player(el, { videoId: id, playerVars: { playsinline: 1, rel: 0 }, events: { onStateChange: onState } });
    });
    return () => { alive = false; };
  }, [id]); // eslint-disable-line

  const cleanup = () => { mic.current?.getTracks().forEach((t) => t.stop()); mic.current = null; an.current = null; ac.current?.close().catch(() => {}); ac.current = null; };
  useEffect(() => () => { cleanup(); player.current?.destroy?.(); }, []); // eslint-disable-line

  function onState(e) {
    // recording starts the moment the clip really plays, so the voice lines up with it later
    if (e.data === 1 && rec.current && rec.current.state === 'inactive' && stRef.current === 'starting') {
      startAt.current = player.current.getCurrentTime();
      rec.current.start(500); setState('rec'); stRef.current = 'rec';
    }
    if (e.data === 0 && stRef.current === 'rec') stop();
    // listening to the take: keep the voice in step with the clip
    if (voice.current && stRef.current === 'listen') { if (e.data === 1) { voice.current.currentTime = Math.max(0, player.current.getCurrentTime() - (takeRef.current?.ytStart ?? startAt.current)); voice.current.play(); } else if (e.data === 2) voice.current.pause(); }
  }
  const stRef = useRef('idle');

  const record = async () => {
    setMsg(''); setTake(null);
    try {
      mic.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) { setMsg('צריך לאשר את המיקרופון בדפדפן (בסמל המנעול ליד הכתובת).'); return; }
    ac.current = new (window.AudioContext || window.webkitAudioContext)();
    const a = ac.current.createAnalyser(); a.fftSize = 1024; ac.current.createMediaStreamSource(mic.current).connect(a); an.current = a;
    const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'];
    const mime = types.find((t) => window.MediaRecorder?.isTypeSupported?.(t));
    if (!mime) { cleanup(); setMsg('הדפדפן הזה לא יכול להקליט.'); return; }
    const r = new MediaRecorder(mic.current, { mimeType: mime }), chunks = [];
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    r.onstop = () => {
      const blob = new Blob(chunks, { type: mime.split(';')[0] });
      setTake({ blob, url: URL.createObjectURL(blob), ext: mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm', ytStart: startAt.current });
      setState('done'); stRef.current = 'done'; cleanup();
    };
    rec.current = r; setState('starting'); stRef.current = 'starting'; setShift(0); setListening(false);
    player.current.playVideo();
  };
  const stop = () => { if (rec.current && rec.current.state !== 'inactive') rec.current.stop(); try { player.current.pauseVideo(); } catch (e) { /* */ } };
  const listen = () => { setListening(true); setShift(0); stRef.current = 'listen'; player.current.seekTo(take.ytStart, true); player.current.playVideo(); };

  return (
    <div className="wrap"><div className="play game-play cr">
      <div className="bar"><button className="stat" style={{ border: '1px solid var(--line2)', background: 'none', minHeight: 40 }} onClick={() => { stop(); onBack(); }}>→ חזרה לשירים</button><span className="stat">🎤 קאבר משלי</span></div>
      <p className="note">בוחרים שיר, לוחצים "מתחילים לשיר" ושרים יחד עם הקליפ. רק הקול שלך מוקלט — בהשמעה הוא מתנגן יחד עם הקליפ מיוטיוב. 🎧 עם אוזניות זה יוצא הכי טוב.</p>
      <div className="cr-pick">
        <select value={pick} onChange={(e) => { setPick(e.target.value); if (e.target.value) { setLink(''); choose(e.target.value); } }}>
          <option value="">בחרו שיר מהאתר…</option>
          {ARTISTS.filter((a) => VIDEOS[a.key]?.length).map((a) => (
            <optgroup key={a.key} label={a.name}>{VIDEOS[a.key].map(([v, t]) => <option key={v} value={v}>{t}</option>)}</optgroup>
          ))}
        </select>
        <span>או</span>
        <input dir="ltr" placeholder="הדביקו לינק מיוטיוב" value={link} onChange={(e) => { setLink(e.target.value); const v = ytId(e.target.value); if (v) { setPick(''); choose(v); } }} />
        {link && !ytId(link) && <small className="warn">זה לא נראה כמו לינק של יוטיוב</small>}
      </div>
      {id && (
        <div className="cr-inst">
          <span>🎵 על מה שרים?</span>
          <div className="cr-inst-opts">
            <button className={id === orig ? 'on' : ''} onClick={() => { setId(orig); setTake(null); }}>🎬 הקליפ המקורי</button>
            {(KARAOKE[orig] || []).map(([v, t], i) => (
              <button key={v} className={`kara ${id === v ? 'on' : ''}`} onClick={() => { setId(v); setTake(null); }} title={t}>🎤 קריוקי {i + 1} — המילים על המסך<small dir={bidi(t)}>{t}</small></button>
            ))}
            {(INSTRUMENTALS[orig] || []).map(([v, t], i) => (
              <button key={v} className={id === v ? 'on' : ''} onClick={() => { setId(v); setTake(null); }} title={t}>🎵 רק מוזיקה {i + 1}<small dir={bidi(t)}>{t}</small></button>
            ))}
          </div>
          {!(INSTRUMENTALS[orig] || []).length && !(KARAOKE[orig] || []).length && <small>לשיר הזה לא מצאנו גרסה בלי שירה. אפשר להדביק למעלה לינק לגרסה כזאת אם יש לכם.</small>}
        </div>
      )}
      {id && (
        <>
          {lines.length > 0 && (state === 'rec' || state === 'starting' || listening) && (
            <div className="cr-karaoke" onClick={() => setShift((x) => x + 1)} title="לחיצה = השורה הבאה">
              <div className="cr-k-now" dir={bidi(lines[Math.max(0, lineNow)])} key={lineNow}>{lines[Math.max(0, lineNow)]}</div>
              {lines[Math.max(0, lineNow) + 1] && <div className="cr-k-next" dir={bidi(lines[Math.max(0, lineNow) + 1])}>{lines[Math.max(0, lineNow) + 1]}</div>}
              <div className="cr-k-ctrl" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => setShift((x) => x - 1)}>⏮</button>
                <span>שורה {Math.max(0, lineNow) + 1}/{lines.length}</span>
                <button onClick={() => setShift((x) => x + 1)}>⏭</button>
              </div>
            </div>
          )}
          <div className={`cr-stage ${state === 'rec' ? 'rec' : ''}`}>
            <div className="cr-video" ref={box} />
            {state === 'rec' && <div className="cr-recbar"><span className="sm-recdot">● REC</span><MicWave analyser={an} /></div>}
          </div>
          {info.title && <div className="cr-info bidi" dir="rtl"><b>{info.title}</b>{info.artist && <small> · {info.artist}</small>}</div>}
          <div className="cr-actions">
            {state === 'rec' || state === 'starting'
              ? <button className="btn pink" onClick={stop}>⏹ סיימתי</button>
              : <button className="btn pink" onClick={record}>🔴 {take ? 'להקליט שוב' : 'מתחילים לשיר'}</button>}
            {state === 'starting' && <span className="note">מתחילים… (אם הקליפ לא מתחיל, לחצו עליו ▶)</span>}
          </div>
          {msg && <p className="warn">{msg}</p>}
          <details className="cr-lyrics">
            <summary>📝 מילים משלכם לקריוקי {lines.length ? `(${lines.length} שורות)` : '(לא חובה)'}</summary>
            <p className="note">הדביקו כאן את מילות השיר (שורה בכל שורה). בזמן השירה הן יופיעו אחת אחרי השנייה מעל הקליפ. המילים נשמרות רק אצלך בדפדפן.</p>
            <textarea dir="rtl" className="bidi" rows={6} value={lyrics} onChange={(e) => saveLyrics(e.target.value)} placeholder="מדביקים את המילים כאן…" />
            <label className="sm-bpm">⏱ כל שורה: {secs} שניות<input type="range" min="1.5" max="10" step="0.5" value={secs} onChange={(e) => setSecs(+e.target.value)} /></label>
            <small className="note">בזמן השירה: ⏭ / לחיצה על המילים = שורה הבאה, ⏮ = שורה אחורה.</small>
          </details>
          {take && state === 'done' && (
            <div className="cr-take">
              <h3>🎧 הביצוע שלך</h3>
              <audio ref={voice} src={take.url} preload="auto" />
              <div className="cr-actions">
                <button className="btn cyan" onClick={listen}>▶ להאזין עם הקליפ</button>
                <button className="btn violet" onClick={() => onUpload({ blob: take.blob, ext: take.ext, yt: id, ytStart: take.ytStart, title: info.title, artist: info.artist, c1: '#FF5C9E', c2: '#3DD9FF' })}>📤 העלאה לאתר</button>
              </div>
              <a className="note" href={take.url} download={`הקאבר שלי - ${info.title || 'שיר'}.${take.ext}`}>⬇ להוריד רק את השירה</a>
            </div>
          )}
        </>
      )}
    </div></div>
  );
}
