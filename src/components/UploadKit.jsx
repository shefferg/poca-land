import { useState } from 'react';
import JSZip from 'jszip';
import { CARDS, EVENTS, EVENT_CARDS } from '../data.js';
import existingCredits from '../cards/credits.json';

const ALL = CARDS.concat(EVENTS.flatMap((e) => EVENT_CARDS[e.id]));
const label = (c) => `${c.member} · ${c.group} · ${c.vname}`;
const BY_LABEL = Object.fromEntries(ALL.map((c) => [label(c), c]));

// Pick images, choose a card for each, and download one zip with correctly
// named files and an updated credits.json — ready to drag into src/cards on GitHub.
export function UploadKit() {
  const [items, setItems] = useState([]); // { file, url, card, credit, license }
  const [busy, setBusy] = useState(false);

  const add = (e) => {
    const files = Array.from(e.target.files || []);
    setItems((cur) => cur.concat(files.map((file) => ({ file, url: URL.createObjectURL(file), card: null, text: '', credit: '', license: '' }))));
    e.target.value = '';
  };
  const update = (i, patch) => setItems((cur) => cur.map((it, k) => (k === i ? { ...it, ...patch } : it)));
  const remove = (i) => setItems((cur) => cur.filter((_, k) => k !== i));
  const ready = items.length > 0 && items.every((it) => it.card);
  const dupIds = (() => { const seen = {}; const d = new Set(); items.forEach((it) => { if (!it.card) return; const key = it.card.id + (it.file.type.startsWith('video') ? 'v' : ''); if (seen[key]) d.add(key); seen[key] = 1; }); return d; })();

  const download = async () => {
    setBusy(true);
    const zip = new JSZip();
    const credits = { ...existingCredits };
    items.forEach((it) => {
      const ext = (it.file.name.split('.').pop() || 'jpg').toLowerCase();
      zip.file(`${it.card.id}.${ext}`, it.file);
      if (it.credit || it.license) credits[it.card.id] = { credit: it.credit, license: it.license };
    });
    zip.file('credits.json', JSON.stringify(credits, null, 2) + '\n');
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'poca-land-images.zip'; a.click();
    setBusy(false);
  };

  const inp = { minHeight: 40, borderRadius: 10, background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--line2)', padding: '0 10px', font: 'inherit', fontSize: 14, width: '100%' };
  return (
    <section className="box" style={{ padding: 18, marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ fontSize: 20 }}>הכנת תמונות להעלאה</h2>
      <ol className="note" style={{ fontSize: 14, margin: 0, paddingInlineStart: 18, lineHeight: 1.8 }}>
        <li>לחצי "בחירת תמונות" ובחרי תמונות מהמחשב או מהטלפון.</li>
        <li>ליד כל תמונה כתבי את שם החבר ובחרי את הקלף מהרשימה.</li>
        <li>לחצי "הורדת קובץ מוכן" — תקבלי קובץ zip. פתחי אותו.</li>
        <li>ב-GitHub, בתיקייה src/cards: Add file ← Upload files, גררי את כל הקבצים מתוך ה-zip ולחצי Commit changes.</li>
      </ol>
      <label className="btn pink" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', cursor: 'pointer', position: 'relative' }}>
        בחירת תמונות
        <input type="file" accept="image/*,video/mp4" multiple onChange={add} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
      </label>
      <datalist id="card-list">{ALL.map((c) => <option key={c.id} value={label(c)} />)}</datalist>
      {items.map((it, i) => {
        const dup = it.card && dupIds.has(it.card.id + (it.file.type.startsWith('video') ? 'v' : ''));
        return (
          <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: 10, borderRadius: 12, background: '#15121F', border: `1px solid ${dup ? 'var(--pink2)' : 'var(--line)'}` }}>
            {it.file.type.startsWith('video')
              ? <video src={it.url} muted style={{ width: 64, height: 90, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
              : <img src={it.url} alt="" style={{ width: 64, height: 90, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
              <input list="card-list" placeholder="איזה קלף? התחילי להקליד שם, למשל Felix" value={it.text} aria-label="בחירת קלף" style={inp}
                onChange={(e) => update(i, { text: e.target.value, card: BY_LABEL[e.target.value] || null })} />
              {it.card ? <span className="note" style={{ color: 'var(--green)' }}>✓ יישמר בשם <code dir="ltr">{it.card.id}.{(it.file.name.split('.').pop() || 'jpg').toLowerCase()}</code></span>
                : <span className="note">בחרי קלף מהרשימה שנפתחת</span>}
              {dup && <span className="note" style={{ color: 'var(--pink2)' }}>כבר בחרת את הקלף הזה לתמונה אחרת</span>}
              <div style={{ display: 'flex', gap: 6 }}>
                <input placeholder="קרדיט (שם הצלם)" value={it.credit} onChange={(e) => update(i, { credit: e.target.value })} style={inp} aria-label="קרדיט" />
                <input placeholder="רישיון, למשל CC BY 4.0" value={it.license} onChange={(e) => update(i, { license: e.target.value })} style={inp} aria-label="רישיון" />
              </div>
            </div>
            <button className="iconbtn" aria-label="הסר תמונה" onClick={() => remove(i)} style={{ flexShrink: 0 }}>✕</button>
          </div>
        );
      })}
      {items.length > 0 && (
        <button className="btn cyan" disabled={!ready || busy || dupIds.size > 0} onClick={download} style={{ alignSelf: 'flex-start' }}>
          {busy ? 'מכינה…' : `הורדת קובץ מוכן (${items.length} קבצים)`}
        </button>
      )}
      <p className="note">השתמשי רק בתמונות שמותר לך להשתמש בהן. הקרדיט מופיע בגב הקלף.</p>
    </section>
  );
}
