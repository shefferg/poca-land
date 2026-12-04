import { useEffect, useState } from 'react';
import { UPLOAD_URL } from '../config.js';
import { RARITIES, VERSIONS } from '../data.js';
import { hasImage, mediaIds, cardImage } from '../images.js';
import { LIVE_CARDS, LIVE_GROUPS } from '../live.js';
import { packImage } from '../packs.js';
import { SONGS } from '../songs.js';

// Admin mode: approve or reject cards people sent to the site. The password is checked by the upload worker.
const KEY = 'pocaland-admin';
const RSLOTS = [0, 1, 2, 3].map((r) => VERSIONS.map((v, j) => (v.r === r && j < 7 ? j : -1)).filter((j) => j >= 0));
const slotOf = (id) => { const m = /^([a-z0-9]+)-(\d+)-(\d)$/.exec(id || ''); return m ? { base: `${m[1]}-${m[2]}`, j: +m[3] } : null; };
const call = async (action, pw, body) => {
  const r = await fetch(`${UPLOAD_URL}?action=${action}`, { method: body ? 'POST' : 'GET', headers: { 'X-Admin-Password': pw, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) { const e = new Error(j.error || 'error'); e.code = j.error; e.status = j.status; throw e; }
  return j;
};

// GitHub serves files that aren't on the site yet as plain downloads, which browsers won't play — so load it and play it from memory
function PendingAudio({ src }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let u, alive = true;
    const type = /\.mp3$/.test(src) ? 'audio/mpeg' : /\.m4a$/.test(src) ? 'audio/mp4' : /\.ogg$/.test(src) ? 'audio/ogg' : /\.wav$/.test(src) ? 'audio/wav' : 'audio/webm';
    fetch(src).then((r) => r.blob()).then((b) => { if (!alive) return; u = URL.createObjectURL(new Blob([b], { type })); setUrl(u); }).catch(() => {});
    return () => { alive = false; if (u) URL.revokeObjectURL(u); };
  }, [src]);
  return url ? <audio controls src={url} className="admin-audio" /> : <small>טוען שיר…</small>;
}

function PendingVideo({ src }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let u, alive = true;
    fetch(src).then((r) => r.blob()).then((b) => { if (!alive) return; u = URL.createObjectURL(new Blob([b], { type: /\.webm$/.test(src) ? 'video/webm' : 'video/mp4' })); setUrl(u); }).catch(() => {});
    return () => { alive = false; if (u) URL.revokeObjectURL(u); };
  }, [src]);
  return url ? <video src={url} autoPlay loop muted playsInline /> : <div className="admin-vload">טוען סרטון…</div>;
}

// "Looks the same" check: a tiny fingerprint of each photo (difference hash), compared with every card on the site
const fingerprint = (url) => new Promise((res) => {
  const im = new Image(); im.crossOrigin = 'anonymous';
  im.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = 17; c.height = 16; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 17, 16);
      const d = x.getImageData(0, 0, 17, 16).data, g = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11, bits = [];
      for (let r = 0; r < 16; r++) for (let col = 0; col < 16; col++) bits.push(g(r * 17 + col) < g(r * 17 + col + 1));
      res(bits);
    } catch (e) { res(null); }
  };
  im.onerror = () => res(null); im.src = url;
});
let siteFps = null;
const siteFingerprints = () => siteFps || (siteFps = Promise.all(mediaIds().filter((id) => cardImage(id)?.url).map(async (id) => ({ id, fp: await fingerprint(cardImage(id).url) }))));
async function findSame(url) {
  const fp = await fingerprint(url); if (!fp) return null;
  for (const { id, fp: o } of await siteFingerprints()) { if (!o) continue; let d = 0; for (let i = 0; i < fp.length; i++) if (fp[i] !== o[i]) d++; if (d <= 30) return id; }
  return null;
}

// band photo → JPEG of at most 1200px, as base64
const packB64 = async (file) => {
  const img = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85).split(',')[1];
};

function PackRow({ g, pw }) {
  const cur = packImage(g.id);
  const [file, setFile] = useState(null);
  const [credit, setCredit] = useState('');
  const [state, setState] = useState(''); // '', sending, done, error
  const prev = file ? URL.createObjectURL(file) : cur?.url;
  const send = async () => {
    setState('sending');
    try { await call('pack', pw, { gid: g.id, b64: await packB64(file), credit }); setState('done'); }
    catch (e) { setState('error'); }
  };
  return (
    <div className="admin-item admin-pack">
      {prev ? <img src={prev} alt="" /> : <div className="admin-vload">אין תמונה</div>}
      <div className="admin-info">
        <b>{g.name}</b>
        <small>{cur ? 'יש תמונה לחבילה' : '⚠️ אין עדיין תמונה לחבילה'}</small>
        <input type="file" accept="image/*" onChange={(e) => { setFile(e.target.files[0] || null); setState(''); }} />
        {file && <input placeholder="קרדיט / מאיפה התמונה (לא חובה)" value={credit} onChange={(e) => setCredit(e.target.value)} maxLength={200} />}
        {file && <div className="admin-btns"><button className="btn pink" disabled={state === 'sending' || state === 'done'} onClick={send}>{state === 'sending' ? 'מעלה…' : state === 'done' ? '✓ הועלה' : cur ? 'החלפת התמונה' : 'העלאה לחבילה'}</button></div>}
        {state === 'done' && <small className="ok-msg">יופיע על החבילה בעוד כ-2 דקות.</small>}
        {state === 'error' && <small className="admin-dup">ההעלאה נכשלה. נסו שוב.</small>}
      </div>
    </div>
  );
}

export function Admin({ onClose }) {
  const [pw, setPw] = useState(() => { try { return sessionStorage.getItem(KEY) || ''; } catch (e) { return ''; } });
  const [ok, setOk] = useState(false);
  const [typed, setTyped] = useState('');
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState({});
  const [loading, setLoading] = useState(false);
  const [rar, setRar] = useState({}); // chosen rarity per upload
  const [tab, setTab] = useState('pending'); // pending | site
  const [q, setQ] = useState('');
  const [gone, setGone] = useState({}); // cards deleted in this session
  const [askDel, setAskDel] = useState(null);
  const [delErr, setDelErr] = useState({}); // id → why deleting failed
  const [same, setSame] = useState({}); // pr → id of a card on the site that looks the same
  useEffect(() => { (list || []).forEach((it) => { if (same[it.pr] === undefined && it.kind !== 'song' && !/\.(mp4|webm)$/.test(it.image)) { setSame((x) => ({ ...x, [it.pr]: null })); findSame(it.image).then((id) => setSame((x) => ({ ...x, [it.pr]: id || false }))); } }); }, [list]); // eslint-disable-line
  const [at, setAt] = useState('');

  const load = async (p = pw) => {
    setMsg(''); setLoading(true);
    try { const j = await call('pending', p); setList(j.list); setAt(new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', second: '2-digit' })); setOk(true); try { sessionStorage.setItem(KEY, p); } catch (e) { /* */ } }
    catch (e) { setOk(false); setMsg(e.code === 'bad-password' ? 'סיסמה שגויה' : e.code === 'no-admin-password' ? 'עוד לא הוגדרה סיסמת מנהל בשליח (ADMIN_PASSWORD ב-Cloudflare).' : 'אין חיבור לשליח. נסו שוב.'); }
    setLoading(false);
  };
  useEffect(() => { if (pw) load(pw); }, []); // eslint-disable-line
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);

  const act = async (item, action) => {
    setBusy((b) => ({ ...b, [item.pr]: action }));
    try {
      await call(action, pw, { pr: item.pr, ...(action === 'approve' && rar[item.pr] != null ? { rarity: rar[item.pr] } : {}) });
      setList((l) => l.filter((x) => x.pr !== item.pr));
      setMsg(action === 'approve' ? `✓ ${item.member || item.id} אושר/ה — יופיע באתר בעוד כ-2 דקות (אחרי רענון).` : `✕ ${item.member || item.id} נדחה/תה.`);
    } catch (e) { setMsg(e.code === 'rarity-full' ? 'אין מקום פנוי בנדירות הזאת לחבר/ה הזה/ו — בחרו נדירות אחרת.' : 'הפעולה נכשלה. נסו שוב.'); }
    setBusy((b) => { const n = { ...b }; delete n[item.pr]; return n; });
  };
  const del = async (c) => {
    setBusy((b) => ({ ...b, [c.id]: 'del' }));
    setDelErr((x) => ({ ...x, [c.id]: '' }));
    try { await call('delete', pw, { id: c.id }); setGone((g) => ({ ...g, [c.id]: true })); setMsg(`🗑 ${c.member} (${c.vname}) נמחק — ייעלם מהאתר בעוד כ-2 דקות.`); }
    catch (e) {
      const why = (e.code === 'bad-action' ? 'השליח ב-Cloudflare עוד לא מעודכן — צריך להדביק בו את הקוד החדש (Edit code ← Deploy).'
        : e.code === 'not-found' ? 'הקלף כבר לא נמצא באתר (אולי כבר נמחק — רעננו את הדף).'
        : `המחיקה נכשלה (${e.code || e.message || 'אין חיבור'}${e.status ? ' ' + e.status : ''}).`);
      setMsg(why); setDelErr((x) => ({ ...x, [c.id]: why }));
    }
    setBusy((b) => { const n = { ...b }; delete n[c.id]; return n; }); setAskDel(null);
  };
  const siteCards = LIVE_CARDS.filter((c) => !c.clip && cardImage(c.id) && !gone[c.id] && (!q || `${c.member} ${c.group} ${c.id}`.toLowerCase().includes(q.toLowerCase())));
  const logout = () => { try { sessionStorage.removeItem(KEY); } catch (e) { /* */ } setPw(''); setOk(false); setList(null); };

  return (
    <div className="overlay admin" role="dialog" aria-modal="true" aria-label="מצב מנהל">
      <div className="maker admin-box">
        <div className="bar"><h3>🔑 מצב מנהל</h3><button className="btn ghost" onClick={onClose}>סגור</button></div>
        {!ok ? (
          <form onSubmit={(e) => { e.preventDefault(); setPw(typed); load(typed); }} className="admin-login">
            <input type="password" placeholder="סיסמת מנהל" value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus />
            <button className="btn pink" disabled={!typed}>כניסה</button>
            {msg && <p className="warn">{msg}</p>}
          </form>
        ) : (
          <>
            <div className="seg site-up-kind admin-tabs">
              <button className={tab === 'pending' ? 'on' : ''} onClick={() => setTab('pending')}>מחכים לאישור{list?.length ? ` (${list.length})` : ''}</button>
              <button className={tab === 'site' ? 'on' : ''} onClick={() => setTab('site')}>קלפים באתר</button>
              <button className={tab === 'packs' ? 'on' : ''} onClick={() => setTab('packs')}>תמונות חבילות</button>
              <button className={tab === 'songs' ? 'on' : ''} onClick={() => setTab('songs')}>שירים</button>
            </div>
            {tab === 'songs' ? (
              <div className="admin-list">
                {msg && <p className="note admin-msg">{msg}</p>}
                {!SONGS.filter((x) => !gone[x.id]).length && <p className="note">עוד אין שירים באתר.</p>}
                {SONGS.filter((x) => !gone[x.id]).map((x) => (
                  <div key={x.id} className="admin-item">
                    {x.cover ? <img src={x.cover} alt="" /> : <div className="admin-vload">♪</div>}
                    <div className="admin-info">
                      <b dir="auto">{x.title}</b><span dir="auto">{x.yt ? `🎤 קאבר · ${x.artist}` : x.artist}</span><small>{x.by ? `מאת ${x.by} · ` : ''}{x.created}</small>
                      <audio controls preload="none" src={x.audio} className="admin-audio" />
                      {askDel === x.id
                        ? <span className="admin-del-ask"><button className="btn pink" disabled={!!busy[x.id]} onClick={() => del({ id: x.id, member: x.title, vname: 'שיר' })}>{busy[x.id] ? '…' : 'כן, למחוק'}</button><button className="btn ghost" onClick={() => setAskDel(null)}>לא</button></span>
                        : <button className="btn ghost admin-del" onClick={() => setAskDel(x.id)}>🗑 מחיקת השיר</button>}
                      {delErr[x.id] && <small className="admin-dup">{delErr[x.id]}</small>}
                    </div>
                  </div>
                ))}
              </div>
            ) : tab === 'packs' ? (
              <div className="admin-list">
                <p className="note">תמונה של כל הלהקה יחד — מופיעה על החבילה. התמונה עולה ישר לאתר (בלי אישור נוסף).</p>
                {[...LIVE_GROUPS].sort((a, b) => !!packImage(a.id) - !!packImage(b.id)).map((g) => <PackRow key={g.id} g={g} pw={pw} />)}
              </div>
            ) : tab === 'site' ? (
              <>
                <input className="admin-search" placeholder="חיפוש לפי שם או להקה…" value={q} onChange={(e) => setQ(e.target.value)} />
                {msg && <p className="note admin-msg">{msg}</p>}
                <div className="admin-grid">
                  {siteCards.map((c) => {
                    const im = cardImage(c.id);
                    return (
                      <div key={c.id} className="admin-card">
                        {im.videoUrl && !im.url ? <video src={im.videoUrl} muted loop autoPlay playsInline /> : <img src={im.url} alt="" loading="lazy" />}
                        <b dir="auto">{c.member}</b>
                        <small style={{ color: c.rc }}>{c.rarityLabel}</small>
                        {askDel === c.id
                          ? <span className="admin-del-ask"><button className="btn pink" disabled={!!busy[c.id]} onClick={() => del(c)}>{busy[c.id] ? '…' : 'כן, למחוק'}</button><button className="btn ghost" onClick={() => setAskDel(null)}>לא</button></span>
                          : <button className="btn ghost admin-del" onClick={() => setAskDel(c.id)}>🗑 מחיקה</button>}
                        {delErr[c.id] && <small className="admin-dup">{delErr[c.id]}</small>}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (<>
            <div className="admin-head">
              <span>{list?.length ? `${list.length} קלפים מחכים לאישור` : 'אין קלפים שמחכים לאישור 🎉'}</span>
              <span><button className="btn ghost" disabled={loading} onClick={() => load()}>{loading ? 'מרענן…' : '🔄 רענון'}</button> <button className="btn ghost" onClick={logout}>יציאה</button></span>
            </div>
            {at && <p className="note">עודכן ב-{at}</p>}
            {msg && <p className="note">{msg}</p>}
            <div className="admin-list">
              {list?.map((it) => (
                <div key={it.pr} className="admin-item">
                  {it.kind === 'song' ? (it.image ? <img src={it.image} alt="" /> : <div className="admin-vload">♪</div>) : it.video || /\.(mp4|webm)$/.test(it.image) ? <PendingVideo src={it.image} /> : <img src={it.image} alt="" />}
                  <div className="admin-info">
                    <b dir="auto">{it.member || it.title}</b>
                    <span dir="auto">{it.group}</span>
                    <small>{it.kind === 'song' ? (it.yt ? '🎤 קאבר' : '🎵 שיר') : `קלף ${it.id}`}{it.by ? ` · מאת ${it.by}` : ''}</small>
                    {it.kind === 'song' && <PendingAudio src={it.audio} />}
                    {it.kind === 'song' && it.yt && <a className="note" href={`https://www.youtube.com/watch?v=${it.yt}&t=${Math.floor(it.ytStart || 0)}`} target="_blank" rel="noopener noreferrer">השיר המקורי ביוטיוב ↗</a>}
                    {it.credit && <small dir="auto">קרדיט: {it.credit}</small>}
                    {same[it.pr] && <small className="admin-dup">⚠️ נראה כמו קלף שכבר קיים באתר ({same[it.pr]})</small>}
                    {it.kind !== 'song' && (() => {
                      const sl = slotOf(it.id);
                      if (!sl || sl.j === 7) return <small className="admin-r" style={{ color: RARITIES[4].color }}>נדירות: {RARITIES[4].label} (סרטון)</small>;
                      const cur = VERSIONS[sl.j].r, val = rar[it.pr] ?? cur;
                      return (
                        <label className="admin-r">נדירות:
                          <select value={val} onChange={(e) => setRar((x) => ({ ...x, [it.pr]: +e.target.value }))} style={{ color: RARITIES[val].color }}>
                            {[0, 1, 2, 3].map((r) => {
                              const free = r === cur || RSLOTS[r].some((j) => !hasImage(`${sl.base}-${j}`));
                              return <option key={r} value={r} disabled={!free}>{RARITIES[r].label}{free ? '' : ' (מלא)'}</option>;
                            })}
                          </select>
                        </label>
                      );
                    })()}
                    <div className="admin-btns">
                      <button className="btn pink" disabled={!!busy[it.pr]} onClick={() => act(it, 'approve')}>{busy[it.pr] === 'approve' ? '…' : '✓ אישור'}</button>
                      <button className="btn ghost" disabled={!!busy[it.pr]} onClick={() => act(it, 'reject')}>{busy[it.pr] === 'reject' ? '…' : '✕ דחייה'}</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            </>)}
          </>
        )}
      </div>
    </div>
  );
}
