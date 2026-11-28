import { useState } from 'react';
import { GROUPS } from '../data.js';
import { UPLOAD_URL } from '../config.js';
import { cardImageFrom } from '../mycards.js';
import { prepareVideo } from '../videoprep.js';

// Send a photo to be added to the site as a real card for everyone (after the site owner approves it on GitHub)
const ERRORS = { full: 'לחבר/ה הזה כבר יש את כל הקלפים האפשריים (או שכבר יש לו/ה קלף אגיו).', 'too-big': 'הקובץ גדול מדי.', 'bad-type': 'סוג קובץ לא נתמך — תמונה JPG / PNG, או סרטון MP4.', 'bad-member': 'בחרו להקה וחבר/ה.' };

export function SiteUpload({ initialImage, initialName, initialGroup, onClose }) {
  const g0 = GROUPS.find((g) => g.name.toLowerCase() === (initialGroup || '').toLowerCase());
  const m0 = g0 ? g0.m.findIndex((m) => m.toLowerCase() === (initialName || '').toLowerCase()) : -1;
  const [gid, setGid] = useState(g0?.id || '');
  const [mi, setMi] = useState(m0 >= 0 ? String(m0) : '');
  const [file, setFile] = useState(initialImage || null);
  const [credit, setCredit] = useState('');
  const [by, setBy] = useState('');
  const [hp, setHp] = useState('');
  const [kind, setKind] = useState('photo'); // photo | video
  const [vinfo, setVinfo] = useState(null); // { dur, err }
  const [state, setState] = useState('form');
  const [prog, setProg] = useState(0); // form | sending | done | error
  const [err, setErr] = useState('');
  const g = GROUPS.find((x) => x.id === gid);
  const preview = file ? URL.createObjectURL(file) : null;
  const MAX_VIDEO = 15 * 1024 * 1024, MAX_SECS = 20;
  const pickVideo = (f) => {
    setFile(f); setVinfo(null);
    if (!f) return;
    if (f.size > MAX_VIDEO) { setVinfo({ err: `הסרטון גדול מדי (${(f.size / 1048576).toFixed(1)}MB). עד 15MB — קצרו אותו לכמה שניות.` }); return; }
    const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true;
    v.onloadedmetadata = () => setVinfo(v.duration > MAX_SECS ? { err: `הסרטון ארוך מדי (${Math.round(v.duration)} שניות). עד ${MAX_SECS} שניות.` } : { dur: v.duration });
    v.onerror = () => setVinfo({ err: 'הדפדפן לא מצליח לנגן את הסרטון הזה. נסו קובץ MP4.' });
    v.src = URL.createObjectURL(f);
  };
  const toB64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });

  const send = async () => {
    setState('sending'); setErr('');
    try {
      const fd = new FormData();
      const who = mi === 'band' ? (g.solo ? '' : `${g.name} (קבוצתי)`) : g.m[+mi];
      fd.append('gid', gid); fd.append('mi', mi); fd.append('member', who); fd.append('group', g.solo ? who : g.name);
      fd.append('credit', credit); fd.append('by', by); fd.append('website', hp);
      if (kind === 'video') {
        setState('preparing');
        const { blob, ext } = await prepareVideo(file, setProg);
        setState('sending');
        fd.append('kind', 'video'); fd.append('ext', ext); fd.append('b64', await toB64(blob));
      }
      else fd.append('image', await cardImageFrom(file), 'card.jpg');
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
            <div className="seg site-up-kind">
              <button className={kind === 'photo' ? 'on' : ''} onClick={() => { setKind('photo'); setFile(null); setVinfo(null); if (mi === 'band') setMi(''); }}>📷 תמונה</button>
              <button className={kind === 'video' ? 'on' : ''} onClick={() => { setKind('video'); setFile(null); setVinfo(null); }}>🎬 סרטון אגיו</button>
            </div>
            <div className="site-up-row">
              {preview ? (kind === 'video' ? <video className="site-up-prev" src={preview} autoPlay loop muted playsInline /> : <img className="site-up-prev" src={preview} alt="" />) : <div className="site-up-prev empty">{kind === 'video' ? '🎬' : '📷'}</div>}
              <div className="site-up-fields">
                {kind === 'video'
                  ? <input key="v" type="file" accept="video/mp4,video/quicktime,video/*" onChange={(e) => pickVideo(e.target.files[0] || null)} aria-label="סרטון" />
                  : <input key="p" type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} aria-label="תמונה" />}
                <select value={gid} onChange={(e) => { setGid(e.target.value); setMi(''); }} aria-label="להקה">
                  <option value="">בחרו להקה…</option>
                  {GROUPS.map((x) => <option key={x.id} value={x.id}>{x.solo ? 'סולו' : x.name}</option>)}
                </select>
                <select value={mi} onChange={(e) => setMi(e.target.value)} disabled={!g} aria-label="חבר/ה">
                  <option value="">{kind === 'video' ? 'מי בסרטון?' : 'בחרו מי בתמונה…'}</option>
                  {g?.m.map((m, i) => <option key={m} value={i}>{m}</option>)}
                  {kind === 'video' && g && !g.solo && <option value="band">כמה חברים / כל הלהקה</option>}
                </select>
                <input placeholder="מאיפה התמונה / שם הצלם (לא חובה)" value={credit} onChange={(e) => setCredit(e.target.value)} maxLength={200} />
                <input placeholder="השם שלך (לא חובה)" value={by} onChange={(e) => setBy(e.target.value)} maxLength={40} />
                <input className="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} aria-hidden="true" />
              </div>
            </div>
            {kind === 'video'
              ? <p className="note">סרטון אמיתי ומתוק (אגיו) — לא תמונה מונפשת. עד {MAX_SECS} שניות ו-15MB, קובץ MP4. אדם אחד, או כמה חברים מאותה להקה. הסרטון מתנגן על הקלף בלי קול. כל קלף נבדק לפני שהוא עולה לאתר.</p>
              : <p className="note">רק תמונה של אדם אחד, בלי רקדנים או אנשים אחרים. כל קלף נבדק לפני שהוא עולה לאתר.</p>}
            {vinfo?.err && <p className="warn">{vinfo.err}</p>}
            {err && <p className="warn">{err}</p>}
            <div className="actions">
              <button className="btn pink" disabled={!file || !gid || mi === '' || state === 'sending' || state === 'preparing' || (kind === 'video' && !vinfo?.dur)} onClick={send}>{state === 'preparing' ? `מכין את הסרטון… ${Math.round(prog * 100)}%` : state === 'sending' ? 'שולח…' : 'שליחה לאישור'}</button>
              <button className="btn ghost" onClick={onClose}>ביטול</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
