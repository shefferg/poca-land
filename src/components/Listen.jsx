import { useState } from 'react';
import { ARTISTS, VIDEOS } from '../videos.js';
import { Icon } from './Icons.jsx';

// Official music videos, played with YouTube's own embedded player (youtube-nocookie).
// Nothing is downloaded or stored on this site.
export function Listen({ game }) {
  const start = (() => {
    const k = game && game.biasKey;
    if (!k) return ARTISTS[0].key;
    const a = ARTISTS.find((x) => x.key === k) || ARTISTS.find((x) => x.key === k.split('-')[0]);
    return a ? a.key : ARTISTS[0].key;
  })();
  const [key, setKey] = useState(start);
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(false);
  const a = ARTISTS.find((x) => x.key === key);
  const vids = VIDEOS[key] || [];
  const [id, title] = vids[Math.min(idx, vids.length - 1)] || [];
  const choose = (k) => { setKey(k); setIdx(0); setAuto(false); };
  const q = encodeURIComponent(a.name);
  return (
    <div className="wrap">
      <label className="group-select">
        <span className="note">להקה / אמן</span>
        <select value={key} onChange={(e) => choose(e.target.value)}>
          {ARTISTS.map((x) => <option key={x.key} value={x.key}>{x.name}{x.solo ? ' (סולו)' : ''}</option>)}
        </select>
      </label>
      <div className="chips group-chips" role="group" aria-label="בחירת להקה">
        {ARTISTS.map((x) => (
          <button key={x.key} className="chip" aria-pressed={key === x.key} onClick={() => choose(x.key)}>
            <span className="dot" style={{ background: x.dot }} />{x.name}
          </button>
        ))}
      </div>

      {id && (
        <section className="player" style={{ '--glow': a.dot }}>
          <div className="player-frame">
            <iframe key={id} src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${auto ? '&autoplay=1' : ''}`}
              title={`${a.name} – ${title}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          </div>
          <div className="player-info">
            <div>
              <div className="note"><span className="dot" style={{ background: a.dot }} /> {a.name}</div>
              <h2 dir="ltr">{title}</h2>
            </div>
            <a className="note" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">פתיחה ביוטיוב <Icon.external /></a>
          </div>
        </section>
      )}

      {vids.length > 1 && (
        <>
          <h3 className="vid-title">עוד קליפים של {a.name}</h3>
          <div className="vids">
            {vids.map(([vid, t], i) => (
              <button key={vid} className={`vid-thumb${vid === id ? ' on' : ''}`} onClick={() => { setIdx(i); setAuto(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                aria-label={`הפעלת ${t}`} aria-current={vid === id}>
                <span className="vid-img">
                  <img src={`https://i.ytimg.com/vi/${vid}/mqdefault.jpg`} alt="" loading="lazy" />
                  <span className="vid-play" aria-hidden="true">{vid === id ? 'מתנגן' : <svg width="20" height="20" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>}</span>
                </span>
                <b dir="ltr">{t}</b>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="linkrow" style={{ marginTop: 18 }}>
        <span className="note">להאזנה ל-{a.name}:</span>
        <div className="ls">
          <a href={`https://open.spotify.com/search/${q}`} target="_blank" rel="noopener noreferrer" style={{ background: '#16291F', color: '#6EE7A2' }}>Spotify <Icon.external /></a>
          <a href={`https://music.apple.com/search?term=${q}`} target="_blank" rel="noopener noreferrer" style={{ background: '#2E1A24', color: '#FF8FB5' }}>Apple Music <Icon.external /></a>
          <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(a.name + ' official MV')}`} target="_blank" rel="noopener noreferrer" style={{ background: '#2A1618', color: '#FF9A9A' }}>עוד ביוטיוב <Icon.external /></a>
        </div>
      </div>
    </div>
  );
}
