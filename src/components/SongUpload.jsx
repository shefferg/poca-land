import { useState } from 'react';
import { UPLOAD_URL } from '../config.js';
import { drawCover, blobToB64, audioExt, bidi } from '../songs.js';

// Send a song to the site (it appears after the site owner approves it). Comes prefilled from the
// Song Studio or the cover recorder, or the user picks an audio file of their own.
const ERR = { 'too-big': 'הקובץ גדול מדי (עד 10MB).', 'bad-audio': 'סוג קובץ שמע לא נתמך — MP3, M4A, WAV, OGG או WEBM.', 'bad-cover': 'התמונה לא נתמכת — JPG או PNG.', 'no-title': 'צריך שם לשיר.' };

const resizeCover = async (file) => {
  const img = await createImageBitmap(file), side = Math.min(img.width, img.height), k = Math.min(1, 800 / side);
  const c = document.createElement('canvas'); c.width = c.height = Math.round(side * k);
  c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.86));
};

export function SongUpload({ init = {}, onClose }) {
  const [file, setFile] = useState(init.blob ? null : null);
  const [title, setTitle] = useState(init.title || '');
  const [artist, setArtist] = useState(init.artist || '');
  const [by, setBy] = useState('');
  const [img, setImg] = useState(null);
  const [own, setOwn] = useState(false);
  const [hp, setHp] = useState('');
  const [state, setState] = useState('form');
  const [err, setErr] = useState('');
  const isCover = !!init.yt;
  const audio = init.blob || file;
  const ext = init.ext || (file ? audioExt(file.type, file.name) : null);
  const preview = img ? URL.createObjectURL(img) : null;

  const send = async () => {
    setErr('');
    if (audio.size > 10 * 1024 * 1024) { setErr(ERR['too-big']); return; }
    if (!ext) { setErr(ERR['bad-audio']); return; }
    setState('sending');
    try {
      const coverBlob = img ? await resizeCover(img) : init.coverBlob || await drawCover(title, artist, init.c1, init.c2);
      const body = {
        title, artist, by, website: hp, yt: init.yt || null, ytStart: init.ytStart || 0,
        audio: { ext, b64: await blobToB64(audio) },
        cover: { ext: coverBlob.type === 'image/png' ? 'png' : 'jpg', b64: await blobToB64(coverBlob) }
      };
      const r = await fetch(`${UPLOAD_URL}?action=song`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(ERR[j.error] || 'משהו השתבש בשליחה. נסו שוב בעוד רגע.');
      setState('done');
    } catch (e) { setErr(e.message || 'אין חיבור. נסו שוב.'); setState('form'); }
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="העלאת שיר לאתר">
      <div className="maker site-up">
        <h3>📤 {isCover ? 'העלאת הקאבר שלי' : 'העלאת שיר לאתר'}</h3>
        {state === 'done' ? (
          <>
            <p className="ok-msg">נשלח! 🎉 אחרי שהשיר יאושר הוא יופיע בלשונית "שירים", וכולם יוכלו לשמוע ולתת לו כוכבים.</p>
            <button className="btn pink" onClick={onClose}>סגור</button>
          </>
        ) : (
          <>
            {!init.blob && <label className="su-field">קובץ השיר (MP3, M4A, WAV…)<input type="file" accept="audio/*" onChange={(e) => setFile(e.target.files[0] || null)} /></label>}
            {init.blob && <audio controls src={URL.createObjectURL(init.blob)} className="su-audio" />}
            <div className="site-up-row">
              {preview ? <img className="su-cover" src={preview} alt="" /> : <div className="su-cover empty" style={{ background: `linear-gradient(135deg, ${init.c1 || '#FF5C9E'}, ${init.c2 || '#7B2FF7'})` }}>♪</div>}
              <div className="site-up-fields">
                <input dir={title ? bidi(title) : 'rtl'} className="bidi" placeholder="שם השיר" value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} />
                <input dir={artist ? bidi(artist) : 'rtl'} className="bidi" placeholder={isCover ? 'של מי השיר המקורי' : 'שם הלהקה / הזמר/ת'} value={artist} maxLength={30} onChange={(e) => setArtist(e.target.value)} />
                <input dir={by ? bidi(by) : 'rtl'} className="bidi" placeholder="השם שלך (לא חובה)" value={by} maxLength={30} onChange={(e) => setBy(e.target.value)} />
                <label className="su-field small">תמונה לשיר (לא חובה)<input type="file" accept="image/*" onChange={(e) => setImg(e.target.files[0] || null)} /></label>
                <input className="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} aria-hidden="true" />
              </div>
            </div>
            <label className="sm-check su-own"><input type="checkbox" checked={own} onChange={(e) => setOwn(e.target.checked)} />
              {isCover ? 'זה הקול שלי — אני שר/ה בעצמי (מעלים רק את השירה, השיר המקורי מתנגן מיוטיוב)' : 'יצרתי את השיר הזה בעצמי — זה לא שיר של להקה או זמר אמיתי'}</label>
            {err && <p className="warn">{err}</p>}
            <div className="actions">
              <button className="btn pink" disabled={!audio || !title.trim() || !own || state === 'sending'} onClick={send}>{state === 'sending' ? 'שולח…' : 'שליחה לאישור'}</button>
              <button className="btn ghost" onClick={onClose}>ביטול</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
