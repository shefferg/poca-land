import { useEffect, useRef, useState } from 'react';
import { loadYT, ytId } from '../yt.js';
import { VIDEOS, ARTISTS } from '../videos.js';
import { MicWave } from './MicWave.jsx';

// Sing a cover: pick a song from YouTube, sing along, and only your voice is recorded.
// Later the site plays your voice together with the YouTube clip, from the same moment.
export function CoverRecorder({ onBack, onUpload }) {
  const [link, setLink] = useState('');
  const [pick, setPick] = useState('');
  const [id, setId] = useState(null);
  const [info, setInfo] = useState({ title: '', artist: '' });
  const [state, setState] = useState('idle'); // idle | starting | rec | done
  const [msg, setMsg] = useState('');
  const [take, setTake] = useState(null); // { blob, url, ext, ytStart }
  const takeRef = useRef(null); takeRef.current = take;
  const box = useRef(null), player = useRef(null), rec = useRef(null), mic = useRef(null), ac = useRef(null), an = useRef(null), startAt = useRef(0), voice = useRef(null);

  const choices = ARTISTS.flatMap((a) => (VIDEOS[a.key] || []).map(([v, t]) => ({ v, t, a: a.name })));
  const choose = (v) => {
    const c = choices.find((x) => x.v === v);
    setId(v); setTake(null); setMsg('');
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
    rec.current = r; setState('starting'); stRef.current = 'starting';
    player.current.playVideo();
  };
  const stop = () => { if (rec.current && rec.current.state !== 'inactive') rec.current.stop(); try { player.current.pauseVideo(); } catch (e) { /* */ } };
  const listen = () => { stRef.current = 'listen'; player.current.seekTo(take.ytStart, true); player.current.playVideo(); };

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
        <>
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
