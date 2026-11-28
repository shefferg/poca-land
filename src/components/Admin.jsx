import { useEffect, useState } from 'react';
import { UPLOAD_URL } from '../config.js';

// Admin mode: approve or reject cards people sent to the site. The password is checked by the upload worker.
const KEY = 'pocaland-admin';
const call = async (action, pw, body) => {
  const r = await fetch(`${UPLOAD_URL}?action=${action}`, { method: body ? 'POST' : 'GET', headers: { 'X-Admin-Password': pw, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) { const e = new Error(j.error || 'error'); e.code = j.error; throw e; }
  return j;
};

export function Admin({ onClose }) {
  const [pw, setPw] = useState(() => { try { return sessionStorage.getItem(KEY) || ''; } catch (e) { return ''; } });
  const [ok, setOk] = useState(false);
  const [typed, setTyped] = useState('');
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState({});
  const [loading, setLoading] = useState(false);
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
      await call(action, pw, { pr: item.pr });
      setList((l) => l.filter((x) => x.pr !== item.pr));
      setMsg(action === 'approve' ? `✓ ${item.member || item.id} אושר/ה — יופיע באתר בעוד כ-2 דקות (אחרי רענון).` : `✕ ${item.member || item.id} נדחה/תה.`);
    } catch (e) { setMsg('הפעולה נכשלה. נסו שוב.'); }
    setBusy((b) => { const n = { ...b }; delete n[item.pr]; return n; });
  };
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
            <div className="admin-head">
              <span>{list?.length ? `${list.length} קלפים מחכים לאישור` : 'אין קלפים שמחכים לאישור 🎉'}</span>
              <span><button className="btn ghost" disabled={loading} onClick={() => load()}>{loading ? 'מרענן…' : '🔄 רענון'}</button> <button className="btn ghost" onClick={logout}>יציאה</button></span>
            </div>
            {at && <p className="note">עודכן ב-{at}</p>}
            {msg && <p className="note">{msg}</p>}
            <div className="admin-list">
              {list?.map((it) => (
                <div key={it.pr} className="admin-item">
                  <img src={it.image} alt="" />
                  <div className="admin-info">
                    <b dir="auto">{it.member || it.title}</b>
                    <span dir="auto">{it.group}</span>
                    <small>קלף {it.id}{it.by ? ` · מאת ${it.by}` : ''}</small>
                    {it.credit && <small dir="auto">קרדיט: {it.credit}</small>}
                    <div className="admin-btns">
                      <button className="btn pink" disabled={!!busy[it.pr]} onClick={() => act(it, 'approve')}>{busy[it.pr] === 'approve' ? '…' : '✓ אישור'}</button>
                      <button className="btn ghost" disabled={!!busy[it.pr]} onClick={() => act(it, 'reject')}>{busy[it.pr] === 'reject' ? '…' : '✕ דחייה'}</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
