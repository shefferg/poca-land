import { useState } from 'react';
import { CARDS, EVENTS, EVENT_CARDS } from '../data.js';
import { cardImage, hasImage } from '../images.js';
import { UploadKit } from './UploadKit.jsx';

// Helper page (open the site with "?cards"): find the file name for every card.
export function CardIndex() {
  const [q, setQ] = useState('');
  const [onlyMissing, setOnlyMissing] = useState(false);
  const all = CARDS.concat(EVENTS.flatMap((e) => EVENT_CARDS[e.id]));
  const t = q.trim().toLowerCase();
  const list = all.filter((c) => (!t || `${c.member} ${c.group} ${c.vname} ${c.id}`.toLowerCase().includes(t)) && (!onlyMissing || !hasImage(c.id)));
  const done = all.filter((c) => hasImage(c.id)).length;
  return (
    <div className="wrap" style={{ paddingTop: 24, paddingBottom: 40 }}>
      <h1 style={{ fontSize: 26, fontWeight: 800 }}>תמונות לקלפים</h1>
      <p className="note" style={{ fontSize: 14, margin: '8px 0 16px' }}>
        מעלים ב-GitHub קובץ לתיקייה <b>src/cards</b> עם השם שבעמודה "שם קובץ" (למשל <code>bts-4-0.jpg</code>), והתמונה תופיע על הקלף אחרי דקה-שתיים.
        יש תמונה ל-{done} מתוך {all.length} קלפים.
      </p>
      <UploadKit />
      <h2 style={{ fontSize: 20, marginBottom: 10 }}>כל הקלפים</h2>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש: שם, להקה או גרסה" aria-label="חיפוש"
          style={{ flex: 1, minWidth: 220, minHeight: 44, borderRadius: 12, background: 'var(--panel)', color: 'var(--text)', border: '1px solid var(--line2)', padding: '0 12px', font: 'inherit' }} />
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
          <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} /> רק בלי תמונה
        </label>
        <a href={import.meta.env.BASE_URL} className="btn ghost" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none', color: 'var(--text)' }}>חזרה לאתר</a>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead><tr style={{ textAlign: 'start', color: 'var(--muted)' }}><th style={th}>תמונה</th><th style={th}>שם</th><th style={th}>להקה</th><th style={th}>גרסה</th><th style={th}>שם קובץ</th></tr></thead>
          <tbody>
            {list.slice(0, 400).map((c) => {
              const img = cardImage(c.id);
              return (
                <tr key={c.id} style={{ borderTop: '1px solid var(--line)' }}>
                  <td style={td}>{img?.url ? <img src={img.url} alt="" style={{ width: 36, height: 50, objectFit: 'cover', borderRadius: 6 }} /> : <span className="note">—</span>}</td>
                  <td style={td}>{c.member}</td>
                  <td style={td}>{c.group}</td>
                  <td style={td}><span style={{ color: c.rc }}>{c.vname}</span> <span className="note">· {c.rarityLabel}</span></td>
                  <td style={td}><code dir="ltr" style={{ userSelect: 'all' }}>{c.id}.jpg</code>{c.r === 4 && <span className="note"> (אפשר גם {c.id}.mp4)</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {list.length > 400 && <p className="note" style={{ marginTop: 10 }}>מוצגים 400 ראשונים — חפשי כדי לצמצם.</p>}
      </div>
    </div>
  );
}
const th = { padding: '8px 10px', fontWeight: 500, textAlign: 'start' };
const td = { padding: '8px 10px', verticalAlign: 'middle' };
