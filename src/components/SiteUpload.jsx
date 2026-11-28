import { useState } from 'react';
import { GROUPS } from '../data.js';
import { UPLOAD_URL } from '../config.js';
import { cardImageFrom } from '../mycards.js';

// Send a photo to be added to the site as a real card for everyone (after the site owner approves it on GitHub)
const ERRORS = { full: 'לחבר/ה הזה כבר יש את כל הקלפים האפשריים.', 'too-big': 'התמונה גדולה מדי.', 'bad-type': 'צריך קובץ תמונה (JPG / PNG).', 'bad-member': 'בחרו להקה וחבר/ה.' };

export function SiteUpload({ initialImage, initialName, initialGroup, onClose }) {
  const g0 = GROUPS.find((g) => g.name.toLowerCase() === (initialGroup || '').toLowerCase());
  const m0 = g0 ? g0.m.findIndex((m) => m.toLowerCase() === (initialName || '').toLowerCase()) : -1;
  const [gid, setGid] = useState(g0?.id || '');
  const [mi, setMi] = useState(m0 >= 0 ? String(m0) : '');
  const [file, setFile] = useState(initialImage || null);
  const [credit, setCredit] = useState('');
  const [by, setBy] = useState('');
  const [hp, setHp] = useState('');
  const [state, setState] = useState('form'); // form | sending | done | error
  const [err, setErr] = useState('');
  const g = GROUPS.find((x) => x.id === gid);
  const preview = file ? URL.createObjectURL(file) : null;

  const send = async () => {
    setState('sending'); setErr('');
    try {
      const image = await cardImageFrom(file);
      const fd = new FormData();
      fd.append('gid', gid); fd.append('mi', mi); fd.append('member', g.m[+mi]); fd.append('group', g.solo ? g.m[+mi] : g.name);
      fd.append('credit', credit); fd.append('by', by); fd.append('website', hp);
      fd.append('image', image, 'card.jpg');
      const r = await fetch(UPLOAD_URL, { method: 'POST', body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(ERRORS[j.error] || 'משהו השתבש בשליחה. נסו שוב בעוד רגע.');
      setState('done');
    } catch (e) { setErr(e.message || 'אין חיבור. נסו שוב.'); setState('error'); }
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="הוספת קלף לאתר">
      <div className="maker site-up">
        <h3>📤 הוספת קלף לאתר — לכולם</h3>
        {!UPLOAD_URL ? (
          <p className="warn">ההעלאה לאתר עוד לא הופעלה.</p>
        ) : state === 'done' ? (
          <>
            <p className="ok-msg">נשלח! 🎉 אחרי שהקלף יאושר הוא יופיע באתר לכולם — בגלריה ובחבילת הלהקה.</p>
            <button className="btn pink" onClick={onClose}>סגור</button>
          </>
        ) : (
          <>
            <div className="site-up-row">
              {preview ? <img className="site-up-prev" src={preview} alt="" /> : <div className="site-up-prev empty">📷</div>}
              <div className="site-up-fields">
                <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} aria-label="תמונה" />
                <select value={gid} onChange={(e) => { setGid(e.target.value); setMi(''); }} aria-label="להקה">
                  <option value="">בחרו להקה…</option>
                  {GROUPS.map((x) => <option key={x.id} value={x.id}>{x.solo ? 'סולו' : x.name}</option>)}
                </select>
                <select value={mi} onChange={(e) => setMi(e.target.value)} disabled={!g} aria-label="חבר/ה">
                  <option value="">בחרו מי בתמונה…</option>
                  {g?.m.map((m, i) => <option key={m} value={i}>{m}</option>)}
                </select>
                <input placeholder="מאיפה התמונה / שם הצלם (לא חובה)" value={credit} onChange={(e) => setCredit(e.target.value)} maxLength={200} />
                <input placeholder="השם שלך (לא חובה)" value={by} onChange={(e) => setBy(e.target.value)} maxLength={40} />
                <input className="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} aria-hidden="true" />
              </div>
            </div>
            <p className="note">רק תמונה של אדם אחד, בלי רקדנים או אנשים אחרים. כל קלף נבדק לפני שהוא עולה לאתר.</p>
            {err && <p className="warn">{err}</p>}
            <div className="actions">
              <button className="btn pink" disabled={!file || !gid || mi === '' || state === 'sending'} onClick={send}>{state === 'sending' ? 'שולח…' : 'שליחה לאישור'}</button>
              <button className="btn ghost" onClick={onClose}>ביטול</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
