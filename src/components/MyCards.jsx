import { SiteUpload } from './SiteUpload.jsx';
import { UPLOAD_URL } from '../config.js';
import { useEffect, useState } from 'react';
import { GROUPS, RARITIES } from '../data.js';
import { listMyCards, saveMyCard, deleteMyCard, cardImageFrom } from '../mycards.js';

const FRAMES = RARITIES.map((r, i) => ({ i, label: r.label, color: r.color }));

function useUrl(blob) {
  const [url, setUrl] = useState(null);
  useEffect(() => { if (!blob) return undefined; const u = URL.createObjectURL(blob); setUrl(u); return () => URL.revokeObjectURL(u); }, [blob]);
  return url;
}

function MyCardFace({ card, big }) {
  const url = useUrl(card.image);
  const color = FRAMES[card.frame || 0].color;
  return (
    <div className={`mini mycard${card.frame === 4 ? ' glow' : ''}${big ? ' big' : ''}`} style={{ borderColor: color }}>
      {url && <img src={url} alt="" />}
      <div className="mc-foot"><b dir="auto">{card.name}</b>{card.group && <span dir="auto">{card.group}</span>}</div>
    </div>
  );
}

function Maker({ onDone, onClose }) {
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [group, setGroup] = useState('');
  const [frame, setFrame] = useState(0);
  const [busy, setBusy] = useState(false);
  const preview = useUrl(file);
  const create = async () => {
    setBusy(true);
    try {
      const image = await cardImageFrom(file);
      await saveMyCard({ id: `my-${Date.now()}`, name: name.trim(), group: group.trim(), frame, image, created: Date.now() });
      onDone();
    } catch (e) { alert('לא הצלחתי לשמור את הקלף. נסו תמונה אחרת.'); setBusy(false); }
  };
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="יצירת קלף">
      <div className="box maker">
        <h2>יצירת קלף משלך</h2>
        <div className="maker-row">
          <label className="maker-pic" style={{ borderColor: FRAMES[frame].color }}>
            {preview ? <img src={preview} alt="" /> : <span>בחירת תמונה</span>}
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
          </label>
          <div className="maker-fields">
            <input placeholder="שם על הקלף (למשל Felix)" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} aria-label="שם" />
            <input list="maker-groups" placeholder="להקה (לא חובה)" value={group} onChange={(e) => setGroup(e.target.value)} maxLength={30} aria-label="להקה" />
            <datalist id="maker-groups">{GROUPS.filter((g) => !g.solo).map((g) => <option key={g.id} value={g.name} />)}</datalist>
            <span className="note">מסגרת</span>
            <div className="chips">
              {FRAMES.map((f) => <button key={f.i} className="chip soft" aria-pressed={frame === f.i} onClick={() => setFrame(f.i)}><span className="dot" style={{ background: f.color }} />{f.label}</button>)}
            </div>
          </div>
        </div>
        <p className="note">הקלף נשמר רק במכשיר הזה. השתמשו בתמונות שצילמתם בעצמכם או שמותר לכם להשתמש בהן.</p>
        <div className="actions">
          <button className="btn pink" disabled={!file || !name.trim() || busy} onClick={create}>{busy ? 'שומר…' : 'יצירת הקלף'}</button>
          <button className="btn ghost" onClick={onClose}>ביטול</button>
        </div>
      </div>
    </div>
  );
}

// Sends the card's original photo out of the phone (share sheet, or a download) so it can be added to the site for everyone
async function exportCard(c) {
  const ext = (c.image?.type || 'image/jpeg').split('/')[1].replace('jpeg', 'jpg');
  const fname = `${[c.group, c.name].filter(Boolean).join(' - ').replace(/[\\/:*?"<>|]/g, '') || 'card'}.${ext}`;
  const file = new File([c.image], fname, { type: c.image?.type || 'image/jpeg' });
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: `POCA·LAND – ${c.name}` }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const u = URL.createObjectURL(file), a = document.createElement('a');
  a.href = u; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
}

export function MyCards() {
  const [up, setUp] = useState(null);
  const [cards, setCards] = useState([]);
  const [making, setMaking] = useState(false);
  const [open, setOpen] = useState(null);
  const reload = () => listMyCards().then(setCards).catch(() => setCards([]));
  useEffect(() => { reload(); }, []);
  return (
    <section>
      <div className="section-head">
        <span className="name">הקלפים שלי <span className="grp">קלפים שיצרת מתמונות שלך</span></span>
        <button className="btn pink small" onClick={() => setMaking(true)}>+ יצירת קלף</button>
      </div>
      <div className="grid">
        {cards.map((c) => (
          <button key={c.id} className="cell" onClick={() => setOpen(c)} aria-label={c.name}><MyCardFace card={c} /><span className="lbl">{c.name}</span></button>
        ))}
        {!cards.length && (
          <button className="cell" onClick={() => setMaking(true)} aria-label="יצירת קלף ראשון">
            <div className="mini locked mc-empty"><span>+</span><small>הקלף הראשון שלך</small></div>
          </button>
        )}
      </div>
      {UPLOAD_URL && <button className="btn ghost site-up-btn" onClick={() => setUp({})}>📤 הוספת קלף לאתר — לכולם</button>}
      {up && <SiteUpload initialImage={up.image} initialName={up.name} initialGroup={up.group} onClose={() => { setUp(null); setOpen(null); }} />}
      {making && <Maker onClose={() => setMaking(false)} onDone={() => { setMaking(false); reload(); }} />}
      {open && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label={open.name}>
          <div className="flipwrap"><MyCardFace card={open} big /></div>
          <div className="actions">
            <button className="btn pink" onClick={() => (UPLOAD_URL ? setUp({ image: open.image, name: open.name, group: open.group }) : exportCard(open))}>📤 שליחה להוספה לאתר</button>
            <button className="btn ghost" onClick={async () => { if (confirm('למחוק את הקלף?')) { await deleteMyCard(open.id); setOpen(null); reload(); } }}>מחיקה</button>
            <button className="btn light" onClick={() => setOpen(null)}>סגור</button>
          </div>
        </div>
      )}
    </section>
  );
}
