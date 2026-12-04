import { useEffect, useRef, useState } from 'react';
import { SONGS, fetchRatings, rateSong, myVotes, bidi } from '../songs.js';
import { loadYT } from '../yt.js';
import { SongMaker } from '../games/SongMaker.jsx';
import { CoverRecorder } from './CoverRecorder.jsx';
import { SongUpload } from './SongUpload.jsx';

// Fans' songs: make a song in the studio, sing a cover over a YouTube clip, or upload a file — and rate everyone's songs
function Stars({ value, mine, onRate, busy }) {
  const [hover, setHover] = useState(0);
  const show = hover || mine || 0;
  return (
    <span className="stars" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} className={n <= show ? 'on' : ''} disabled={busy} onMouseEnter={() => setHover(n)} onClick={() => onRate(n)} aria-label={`${n} כוכבים`}>★</button>
      ))}
      <small>{value?.n ? `${value.avg.toFixed(1)} (${value.n})` : 'עוד אין דירוג'}</small>
    </span>
  );
}

// a cover plays the singer's voice together with the YouTube clip
function CoverPlayer({ song }) {
  const [on, setOn] = useState(false);
  const box = useRef(null), voice = useRef(null), pl = useRef(null);
  useEffect(() => {
    if (!on) return undefined;
    let alive = true;
    loadYT().then((YT) => {
      if (!alive || !box.current) return;
      const el = document.createElement('div'); box.current.appendChild(el);
      pl.current = new YT.Player(el, { videoId: song.yt, playerVars: { playsinline: 1, rel: 0, start: Math.floor(song.ytStart || 0), autoplay: 1 },
        events: {
          onReady: (e) => { e.target.setVolume(70); e.target.seekTo(song.ytStart || 0, true); e.target.playVideo(); },
          onStateChange: (e) => { const v = voice.current; if (!v) return; if (e.data === 1) { v.currentTime = Math.max(0, e.target.getCurrentTime() - (song.ytStart || 0)); v.play(); } else if (e.data === 2 || e.data === 0) v.pause(); }
        } });
    });
    return () => { alive = false; pl.current?.destroy?.(); voice.current?.pause(); };
  }, [on]); // eslint-disable-line
  return (
    <div className="cover-play">
      <audio ref={voice} src={song.audio} preload="auto" />
      {on ? <div className="cover-yt" ref={box} /> : <button className="btn cyan" onClick={() => setOn(true)}>▶ להאזין לקאבר (עם הקליפ)</button>}
    </div>
  );
}

export function Songs({ mult, award, track }) {
  const [mode, setMode] = useState('list'); // list | studio | cover
  const [up, setUp] = useState(null);
  const [ratings, setRatings] = useState({});
  const [mine, setMine] = useState(myVotes);
  const [sort, setSort] = useState('top');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { fetchRatings().then(setRatings).catch(() => {}); }, []);

  const rate = async (id, n) => {
    setBusy(id); setErr('');
    try { setRatings(await rateSong(id, n)); setMine(myVotes()); } catch (e) { setErr('הדירוג לא נשמר. נסו שוב.'); }
    setBusy('');
  };
  const score = (s) => { const r = ratings[s.id]; return r ? (r.avg * r.n + 3 * 2) / (r.n + 2) : 2.9; };
  const list = [...SONGS].sort(sort === 'top' ? (a, b) => score(b) - score(a) || b.id.localeCompare(a.id) : (a, b) => b.id.localeCompare(a.id));
  const upload = up && <SongUpload init={up} onClose={() => setUp(null)} />;

  if (mode === 'studio') return <><SongMaker mult={mult} award={award} track={track} onExit={() => setMode('list')} onUpload={setUp} />{upload}</>;
  if (mode === 'cover') return <><CoverRecorder onBack={() => setMode('list')} onUpload={setUp} />{upload}</>;
  return (
    <div className="wrap songs">
      <div className="songs-hero">
        <h2>🎤 השירים של המעריצים</h2>
        <p>יוצרים שיר, שרים קאבר או מעלים שיר משלכם — וכולם נותנים כוכבים ⭐</p>
        <div className="songs-actions">
          <button className="songs-act a1" onClick={() => setMode('studio')}><b>🎹</b><span>יצירת שיר</span><small>ביט, מנגינה ומילים</small></button>
          <button className="songs-act a2" onClick={() => setMode('cover')}><b>🎙️</b><span>קאבר לשיר קיים</span><small>שרים על קליפ מיוטיוב</small></button>
          <button className="songs-act a3" onClick={() => setUp({})}><b>📤</b><span>העלאת קובץ</span><small>שיר שיצרתם</small></button>
        </div>
      </div>
      <div className="seg site-up-kind songs-sort">
        <button className={sort === 'top' ? 'on' : ''} onClick={() => setSort('top')}>🔥 הכי אהובים</button>
        <button className={sort === 'new' ? 'on' : ''} onClick={() => setSort('new')}>🆕 חדשים</button>
      </div>
      {err && <p className="warn">{err}</p>}
      {!list.length && <p className="note songs-empty">עוד אין שירים — היו הראשונים! 🎶</p>}
      <div className="songs-list">
        {list.map((s, i) => (
          <div key={s.id} className="song-card">
            {sort === 'top' && ratings[s.id]?.n > 0 && i < 3 && <span className="song-medal">{['🥇', '🥈', '🥉'][i]}</span>}
            {s.cover ? <img className="song-cover" src={s.cover} alt="" loading="lazy" /> : <div className="song-cover empty">♪</div>}
            <div className="song-body">
              <b dir={bidi(s.title)} className="bidi">{s.title}</b>
              <small dir="rtl" className="bidi">{s.yt ? `🎤 קאבר${s.artist ? ` · ${s.artist}` : ''}` : s.artist}{s.by ? ` · מאת ${s.by}` : ''}</small>
              {s.yt ? <CoverPlayer song={s} /> : <audio controls preload="none" src={s.audio} />}
              <Stars value={ratings[s.id]} mine={mine[s.id]} busy={busy === s.id} onRate={(n) => rate(s.id, n)} />
            </div>
          </div>
        ))}
      </div>
      {upload}
    </div>
  );
}
