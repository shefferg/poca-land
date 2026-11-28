import { useState } from 'react';
import { ARTISTS, VIDEOS } from '../videos.js';
import { Icon } from './Icons.jsx';

// Official music videos, played with YouTube's own player (youtube-nocookie).
// Nothing is downloaded or stored on this site.
function Video({ id, title, artist }) {
  const [play, setPlay] = useState(false);
  return (
    <figure className="vid">
      <div className="vid-frame">
        {play ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={`${artist} – ${title}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        ) : (
          <button className="vid-thumb" onClick={() => setPlay(true)} aria-label={`הפעלת ${title} של ${artist}`}>
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="vid-play" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
          </button>
        )}
      </div>
      <figcaption><b dir="ltr">{title}</b><a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer" className="note">ביוטיוב <Icon.external /></a></figcaption>
    </figure>
  );
}

export function Listen({ game }) {
  const start = (() => {
    const k = game && game.biasKey;
    if (!k) return ARTISTS[0].key;
    const a = ARTISTS.find((x) => x.key === k) || ARTISTS.find((x) => x.key === k.split('-')[0]);
    return a ? a.key : ARTISTS[0].key;
  })();
  const [key, setKey] = useState(start);
  const a = ARTISTS.find((x) => x.key === key);
  const vids = VIDEOS[key] || [];
  const q = encodeURIComponent(a.name);
  return (
    <div className="wrap">
      <label className="group-select">
        <span className="note">להקה / אמן</span>
        <select value={key} onChange={(e) => setKey(e.target.value)}>
          {ARTISTS.map((x) => <option key={x.key} value={x.key}>{x.name}{x.solo ? ' (סולו)' : ''}</option>)}
        </select>
      </label>
      <div className="chips group-chips" role="group" aria-label="בחירת להקה">
        {ARTISTS.map((x) => (
          <button key={x.key} className="chip" aria-pressed={key === x.key} onClick={() => setKey(x.key)}>
            <span className="dot" style={{ background: x.dot }} />{x.name}
          </button>
        ))}
      </div>
      <h2 className="vid-title"><span className="dot" style={{ background: a.dot }} />{a.name} <span className="note">{vids.length} קליפים</span></h2>
      <div className="vids">{vids.map(([id, t]) => <Video key={id} id={id} title={t} artist={a.name} />)}</div>
      <div className="linkrow" style={{ marginTop: 18 }}>
        <span className="note">עוד של {a.name}:</span>
        <div className="ls">
          <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(a.name + ' official MV')}`} target="_blank" rel="noopener noreferrer" style={{ background: '#2A1618', color: '#FF9A9A' }}>YouTube <Icon.external /></a>
          <a href={`https://open.spotify.com/search/${q}`} target="_blank" rel="noopener noreferrer" style={{ background: '#16291F', color: '#6EE7A2' }}>Spotify <Icon.external /></a>
          <a href={`https://music.apple.com/search?term=${q}`} target="_blank" rel="noopener noreferrer" style={{ background: '#2E1A24', color: '#FF8FB5' }}>Apple Music <Icon.external /></a>
        </div>
      </div>
      <p className="note" style={{ marginTop: 12 }}>הקליפים מתנגנים בנגן של יוטיוב, מהערוצים הרשמיים.</p>
    </div>
  );
}
