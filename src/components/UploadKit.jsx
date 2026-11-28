import { useState } from 'react';
import JSZip from 'jszip';
import { CARDS, EVENTS, EVENT_CARDS } from '../data.js';
import existingCredits from '../cards/credits.json';
import { guessCard } from '../match.js';
import { hasImage } from '../images.js';

// Resize photos so the site stays fast (max 840px tall, JPEG).
async function shrink(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 840 / img.height, 600 / img.width * 1.4);
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85));
}

const ALL = CARDS.concat(EVENTS.flatMap((e) => EVENT_CARDS[e.id]));
const label = (c) => (c.kind === 'band' ? `${c.group} · קלף להקה · ${c.vname}` : `${c.member} · ${c.group} · ${c.vname}`);
const BY_LABEL = Object.fromEntries(ALL.map((c) => [label(c), c]));

// Pick images, choose a card for each, and download one zip with correctly
// named files and an updated credits.json — ready to drag into src/cards on GitHub.
export function UploadKit() {
  const [items, setItems] = useState([]); // { file, url, card, credit, license }
  const [busy, setBusy] = useState(false);
  const [bandOnly, setBandOnly] = useState(true);

  // Each file gets a card guessed from its name/folder; the user can change it.
  const add = (e) => {
    // Photos (not logos in SVG) and short videos only; long videos are too heavy for a card.
    const files = Array.from(e.target.files || []).filter((f) => (/^image\//.test(f.type) && !/svg/.test(f.type)) || (/^video\/(mp4|webm)/.test(f.type) && f.size < 15e6));
    setItems((cur) => {
      const taken = new Set(cur.filter((it) => it.card).map((it) => it.card.id));
      ALL.forEach((c) => { if (hasImage(c.id)) taken.add(c.id); });
      const added = files.map((file) => {
        const g = guessCard(file.webkitRelativePath || file.name, taken, { bandOnly });
        if (g.card) taken.add(g.card.id);
        return { file, url: URL.createObjectURL(file), card: g.card, text: g.card ? label(g.card) : '', why: g.card ? '' : g.why, full: !!g.full, credit: '', license: '' };
      });
      return cur.concat(added);
    });
    e.target.value = '';
  };
  const [allCredit, setAllCredit] = useState('');
  const [allLicense, setAllLicense] = useState('');
  const update = (i, patch) => setItems((cur) => cur.map((it, k) => (k === i ? { ...it, ...patch } : it)));
  // Re-pick cards for everything not chosen by hand, in order (so deleting a logo frees its card).
  const reguess = (list) => {
    const taken = new Set(list.filter((it) => it.manual && it.card).map((it) => it.card.id));
    ALL.forEach((c) => { if (hasImage(c.id)) taken.add(c.id); });
    return list.map((it) => {
      if (it.manual) return it;
      const g = guessCard(it.file.webkitRelativePath || it.file.name, taken, { bandOnly });
      if (g.card) taken.add(g.card.id);
      return { ...it, card: g.card, text: g.card ? label(g.card) : '', why: g.card ? '' : g.why, full: !!g.full };
    });
  };
  const remove = (i) => setItems((cur) => reguess(cur.filter((_, k) => k !== i)));
  const use = items.filter((it) => it.card); // images without a card are left out of the zip
  const ready = use.length > 0;
  const dupIds = (() => { const seen = {}; const d = new Set(); items.forEach((it) => { if (!it.card) return; const key = it.card.id + (it.file.type.startsWith('video') ? 'v' : ''); if (seen[key]) d.add(key); seen[key] = 1; }); return d; })();

  const download = async () => {
    setBusy(true);
    const zip = new JSZip();
    const credits = { ...existingCredits };
    for (const it of use) {
      const video = it.file.type.startsWith('video');
      if (video) zip.file(`${it.card.id}.mp4`, it.file);
      else zip.file(`${it.card.id}.jpg`, await shrink(it.file));
      const credit = it.credit || allCredit, license = it.license || allLicense;
      if (credit || license) credits[it.card.id] = { credit, license };
    }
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
        <li>הקלף לכל תמונה נבחר לבד לפי שם הקובץ. בדקי, ותקני אם צריך.</li>
        <li>לחצי "הורדת קובץ מוכן" — תקבלי קובץ zip. פתחי אותו.</li>
        <li>ב-GitHub, בתיקייה src/cards: Add file ← Upload files, גררי את כל הקבצים מתוך ה-zip ולחצי Commit changes.</li>
      </ol>
      <p className="note" style={{ fontSize: 14 }}>טיפ: תיקייה לכל להקה או אמן, בשם שלהם (למשל <b>TWICE</b>, <b>NCT DREAM</b>, <b>IU</b>) — כמו התיקיות של gallery-dl. אפשר לבחור את התיקייה הראשית עם כל התיקיות בבת אחת. כל להקה מקבלת עד 8 תמונות, לפי הסדר מהקלף הרגיל ועד המיתי. סרטון mp4 הולך לקלף המיתי.</p>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}>
        <input type="checkbox" checked={bandOnly} onChange={(e) => setBandOnly(e.target.checked)} style={{ width: 18, height: 18 }} />
        תמונות בתיקייה של להקה הולכות לקלפי הלהקה (גם אם מופיע בשם הקובץ שם של חבר)
      </label>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <label className="btn pink" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }}>
          בחירת תמונות
          <input type="file" accept="image/*,video/mp4" multiple onChange={add} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
        </label>
        <label className="btn ghost" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }}>
          בחירת תיקייה שלמה
          <input type="file" webkitdirectory="" directory="" multiple onChange={add} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
        </label>
      </div>
      {items.length > 1 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="note">קרדיט לכל התמונות:</span>
          <input placeholder="שם הצלם" value={allCredit} onChange={(e) => setAllCredit(e.target.value)} style={{ ...inp, width: 180 }} aria-label="קרדיט לכולן" />
          <input placeholder="רישיון" value={allLicense} onChange={(e) => setAllLicense(e.target.value)} style={{ ...inp, width: 180 }} aria-label="רישיון לכולן" />
        </div>
      )}
      {items.length > 0 && <p className="note">{items.filter((it) => it.card).length} מתוך {items.length} זוהו אוטומטית. בדקי שהכול נכון, ותקני מה שצריך.</p>}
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
                onChange={(e) => update(i, { text: e.target.value, card: BY_LABEL[e.target.value] || null, manual: true })} />
              {it.card ? <span className="note" style={{ color: 'var(--green)' }}>✓ יישמר בשם <code dir="ltr">{it.card.id}.{it.file.type.startsWith('video') ? 'mp4' : 'jpg'}</code> · {label(it.card)}</span>
                : <span className="note" style={{ color: 'var(--gold)' }}>{it.why ? `${it.why} — ` : ''}בחרי קלף מהרשימה שנפתחת</span>}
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
          <button className="btn cyan" disabled={!ready || busy || dupIds.size > 0} onClick={download}>
            {busy ? 'מכינה…' : `הורדת קובץ מוכן (${use.length} תמונות)`}
          </button>
          {dupIds.size > 0 && <span className="note" style={{ color: 'var(--pink2)' }}>יש {dupIds.size} קלפים שנבחרו לשתי תמונות (מסומנים במסגרת ורודה) — תקני או מחקי אחת מהן כדי להמשיך.</span>}
          {items.length > use.length && <span className="note" style={{ color: 'var(--gold)' }}>{items.length - use.length} תמונות בלי קלף לא ייכנסו לקובץ{items.some((it) => it.full) ? ' (חלקן כי כבר יש 8 תמונות ללהקה)' : ''}.</span>}
        </div>
      )}
      <p className="note">השתמשי רק בתמונות שמותר לך להשתמש בהן. הקרדיט מופיע בגב הקלף.</p>
    </section>
  );
}
