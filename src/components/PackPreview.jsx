import { useEffect } from 'react';
import { RARITIES } from '../data.js';
import { packOdds, pct } from '../live.js';
import { Icon } from './Icons.jsx';
import { PackArt } from './Packs.jsx';
import { packImage } from '../packs.js';

// Buying a pack: only the chances are shown — which card you get is a surprise.
export function PackPreview({ gid, title, color, priceLabel, canBuy, missing, left, onBuy, onGallery, onClose }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const odds = packOdds(gid);
  return (
    <div className="sheet-bg" role="dialog" aria-modal="true" aria-label={title}>
      <div className="sheet" style={{ maxHeight: 'unset' }}>
        <div className="sheet-head">
          <div className="bar">
            <h2 style={{ fontSize: 20 }}>{title}</h2>
            <button className="iconbtn" aria-label="סגור" onClick={onClose}><Icon.close /></button>
          </div>
        </div>
        <div className="sheet-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <PackArt gid={gid} color={color} name={title} big />
          <p style={{ textAlign: 'center', fontSize: 15 }}>קלף הפתעה אחד מתוך {odds.count} הקלפים של {title}.<br /><span className="note">תמיד קלף שעוד אין לך · נשארו לך עוד {left} לאסוף</span></p>
          <div className="odds">
            {RARITIES.map((r, i) => odds.byRarity[i] > 0 && (
              <div key={i} className="odds-row">
                <span><span className="dot" style={{ background: r.color }} /> {r.label}</span>
                <div className="progress"><div style={{ width: `${Math.max(2, odds.byRarity[i])}%`, background: r.color }} /></div>
                <b style={{ color: r.color }}>{pct(odds.byRarity[i])}</b>
              </div>
            ))}
          </div>
          <button className="link" onClick={onGallery}>לראות את כל הקלפים שאפשר לקבל ←</button>
          {gid && packImage(gid)?.credit && <span className="note" style={{ fontSize: 11 }}>תמונה: {packImage(gid).credit} · {packImage(gid).license}</span>}
        </div>
        <div className="sheet-foot">
          {!canBuy && missing && <div className="warn" style={{ margin: 0 }}>{missing}</div>}
          <button className="btn pink" style={{ width: '100%', minHeight: 54, fontSize: 17 }} disabled={!canBuy} onClick={onBuy}>פתיחת חבילה · {priceLabel}</button>
        </div>
      </div>
    </div>
  );
}
