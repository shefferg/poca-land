import { useState } from 'react';
import { BANDS } from '../bands.js';
import { GROUPS } from '../data.js';
import { LIVE_CARDS } from '../live.js';
import { cardImage } from '../images.js';
import { packImage } from '../packs.js';
import { faceStyle } from '../focus.js';

// A band's page: who they are, how they started, the members — before the music
const memberPhoto = (gid, i) => {
  const c = LIVE_CARDS.filter((x) => x.mkey === `${gid}-${i}` && cardImage(x.id)?.url).sort((a, b) => a.r - b.r)[0];
  return c ? { url: cardImage(c.id).url, id: c.id } : null;
};

export function BandInfo({ gid, color }) {
  const b = BANDS[gid], g = GROUPS.find((x) => x.id === gid);
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState(null);
  if (!b || !g) return null;
  const pack = packImage(gid);
  return (
    <section className="band" style={{ '--bc': color }}>
      <div className="band-hero">
        {pack?.url ? <img className="band-hero-img" src={pack.url} alt="" style={faceStyle(`packs/${gid}`)} /> : (
          <div className="band-hero-collage">{g.m.map((_, i) => memberPhoto(gid, i)).filter(Boolean).slice(0, 4).map((x) => <img key={x.id} src={x.url} alt="" style={faceStyle(`cards/${x.id}`)} />)}</div>
        )}
        <div className="band-hero-text">
          <h2>{g.name}</h2>
          <p>{b.tag}</p>
        </div>
      </div>
      <div className="band-facts">
        <span><small>הופעת בכורה</small><b>{b.debut}</b></span>
        <span><small>שיר ראשון</small><b dir="ltr">{b.debutSong}</b></span>
        <span><small>חברה</small><b dir="ltr">{b.agency}</b></span>
        {b.fandom !== '—' && <span><small>המעריצים נקראים</small><b dir="ltr">{b.fandom}</b></span>}
        <span><small>חברים</small><b>{g.m.length}</b></span>
      </div>
      <div className={`band-story ${open ? 'open' : ''}`}>
        <h3>📖 הסיפור</h3>
        <p className="band-name">💡 <b>השם:</b> {b.name}</p>
        <p>{b.story}</p>
        {open && (
          <>
            <h4>🏆 רגעים גדולים</h4>
            <ul>{b.milestones.map((x) => <li key={x}>{x}</li>)}</ul>
            <h4>📍 מה קורה עכשיו</h4>
            <p>{b.now}</p>
          </>
        )}
        <button className="band-more" onClick={() => setOpen(!open)}>{open ? 'פחות ▲' : 'עוד על הלהקה ▼'}</button>
      </div>
      <h3 className="band-mtitle">👥 החברים</h3>
      <div className="band-members">
        {g.m.map((name, i) => {
          const photo = memberPhoto(gid, i), note = b.m?.[name];
          return (
            <button key={name} className={`band-member ${who === name ? 'on' : ''}`} onClick={() => setWho(who === name ? null : name)}>
              {photo ? <span className="band-face"><img src={photo.url} alt="" loading="lazy" style={faceStyle(`cards/${photo.id}`, true)} /></span> : <span className="band-initial">{name[0]}</span>}
              <b dir="ltr">{name}</b>
              {note && <small>{note}</small>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
