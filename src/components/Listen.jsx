import { GROUPS } from '../data.js';
import { Icon } from './Icons.jsx';

// Links out to the official services — no music is played or stored on this site.
export function Listen() {
  const q = encodeURIComponent;
  return (
    <div className="wrap">
      <p className="note" style={{ fontSize: 13, marginBottom: 14 }}>השירים והקליפים נמצאים בשירותים הרשמיים. בחר/י להקה ופתח/י אותה ביוטיוב, בספוטיפיי או ב-Apple Music.</p>
      <div className="links">
        {GROUPS.map((g) => (
          <div className="linkrow" key={g.id}>
            <b style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span className="dot" style={{ background: g.dot }} />{g.name}</b>
            <div className="ls">
              <a href={`https://www.youtube.com/results?search_query=${q(g.name + ' official MV')}`} target="_blank" rel="noopener noreferrer" style={{ background: '#2A1618', color: '#FF9A9A' }}>YouTube <Icon.external /></a>
              <a href={`https://open.spotify.com/search/${q(g.name)}`} target="_blank" rel="noopener noreferrer" style={{ background: '#16291F', color: '#6EE7A2' }}>Spotify <Icon.external /></a>
              <a href={`https://music.apple.com/search?term=${q(g.name)}`} target="_blank" rel="noopener noreferrer" style={{ background: '#2E1A24', color: '#FF8FB5' }}>Apple Music <Icon.external /></a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
