import { useState } from 'react';
import { EVENTS, MISSIONS, GROUPS, eventStatus, liveEventCards } from '../data.js';
import { eventState, missionProgress } from '../store.js';
import { CardMini } from './Cards.jsx';
import { Icon } from './Icons.jsx';

const fmt = (iso) => { const [y, m, d] = iso.split('-'); return `${+d}.${+m}.${y}`; };

export function Events({ game, onClaim, onPreviewEventPack, onOpenCard }) {
  const active = EVENTS.filter((ev) => eventStatus(ev).state === 'active');
  const upcoming = EVENTS.filter((ev) => eventStatus(ev).state === 'upcoming');
  const past = EVENTS.filter((ev) => eventStatus(ev).state === 'past');
  return (
    <div className="wrap">
      {active.length === 0 && <div className="box" style={{ marginBottom: 16 }}>אין כרגע אירוע פעיל. האירוע הבא יתחיל בקרוב — שווה לחזור!</div>}
      {active.map((ev) => <ActiveEvent key={ev.id} ev={ev} game={game} onClaim={onClaim} onPreviewEventPack={onPreviewEventPack} onOpenCard={onOpenCard} />)}
      {upcoming.length > 0 && <>
        <div className="h2">אירועים הבאים</div>
        <div className="missions">
          {upcoming.map((ev) => (
            <div className="mission" key={ev.id} style={{ borderColor: ev.color + '66' }}>
              <div className="top"><b style={{ color: ev.color }}>{ev.name}</b><span className="note">בעוד {eventStatus(ev).daysUntil} ימים</span></div>
              <div className="note">{fmt(ev.start)} – {fmt(ev.end)} · {ev.blurb}</div>
            </div>
          ))}
        </div>
      </>}
      {past.length > 0 && <>
        <div className="h2">אירועים שהסתיימו</div>
        {past.map((ev) => <EventAlbum key={ev.id} ev={ev} game={game} onOpenCard={onOpenCard} />)}
      </>}
    </div>
  );
}

function ActiveEvent({ ev, game, onClaim, onPreviewEventPack, onOpenCard }) {
  const st = eventStatus(ev), e = eventState(game, ev.id);
  const cards = liveEventCards(ev.id);
  const have = cards.filter((c) => game.owned[c.id]).length;
  return (
    <>
      <div className="ev-banner" style={{ borderColor: ev.color, background: `linear-gradient(135deg, ${ev.color}33, #1A1626 55%, ${ev.accent}22)` }}>
        <div className="ev-row"><span className="tag" style={{ background: ev.color, color: '#fff' }}>אירוע פעיל</span><span className="note">{fmt(ev.start)} – {fmt(ev.end)} · נשארו {st.daysLeft} ימים</span></div>
        <h2>{ev.name}</h2>
        <p style={{ color: '#D6D2E4', fontSize: 15, lineHeight: 1.6 }}>{ev.blurb}</p>
        <div className="ev-row" style={{ marginTop: 6 }}>
          <span className="pill" style={{ borderColor: ev.color }}><Icon.dust style={{ fill: ev.accent }} /> {e.tokens} {ev.token}</span>
          {cards.length > 0 && <span className="pill">{have}/{cards.length} קלפי {ev.short}</span>}
        </div>
      </div>

      <div className="h2">משימות</div>
      <p className="note" style={{ marginBottom: 10 }}>משימות מסומנות "יומית" מתאפסות בכל יום. כל משימה שהושלמה נותנת {ev.token} — איתם פותחים חבילות {ev.short}.</p>
      <div className="missions">
        {MISSIONS.map((m) => {
          const pr = missionProgress(game, ev.id, m);
          return (
            <div className="mission" key={m.id}>
              <div className="top">
                <span>{m.daily && <span className="tag" style={{ marginInlineEnd: 6, background: '#1F2A3A', color: 'var(--cyan)' }}>יומית</span>}{m.text}</span>
                <span className="rw" style={{ color: ev.accent }}>+{m.reward} {ev.token}</span>
              </div>
              <div className="progress"><div style={{ width: `${pr.value / m.goal * 100}%`, background: pr.done ? ev.accent : ev.color }} /></div>
              <div className="bar">
                <span className="note">{pr.value}/{m.goal}</span>
                {pr.claimed
                  ? <span className="note" style={{ color: 'var(--green)' }}>✓ נאסף</span>
                  : <button className="btn" style={{ minHeight: 38, padding: '0 14px', fontSize: 13, background: pr.done ? ev.accent : '#262236', color: pr.done ? '#0E0C16' : 'var(--dim)' }} disabled={!pr.done} onClick={() => onClaim(ev.id, m.id)}>אסוף פרס</button>}
              </div>
            </div>
          );
        })}
      </div>

      {cards.length === 0 ? (
        <div className="box" style={{ marginTop: 18 }}>קלפי {ev.short} בדרך! בינתיים אספו {ev.token} במשימות — הם יחכו לכם כשהקלפים יגיעו.</div>
      ) : (<>
      <div className="h2">חבילות {ev.short}</div>
      <p className="note" style={{ marginBottom: 10 }}>כל חבילה: קלף {ev.short} אחד · {ev.packCost} {ev.token}. לחצ/י על חבילה כדי לראות אילו קלפים אפשר לקבל.</p>
      <div className="packs" style={{ marginTop: 0 }}>
        {[{ id: null, name: `כל הלהקות`, dot: ev.color }].concat(GROUPS.filter((g) => cards.some((c) => c.gid === g.id)).map((g) => ({ id: g.id, name: g.name, dot: g.dot }))).map((p) => {
          const list = cards.filter((c) => !p.id || c.gid === p.id);
          return (
            <button key={p.name} className="pack" style={{ borderColor: ev.color + '55' }} onClick={() => onPreviewEventPack(ev, p.id, p.name)}>
              <div className="art" style={{ borderColor: ev.color, background: `linear-gradient(160deg, ${ev.color}44, ${ev.accent}33)` }}><Icon.packs width="30" height="30" style={{ color: '#fff' }} /></div>
              <b style={{ fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}><span className="dot" style={{ background: p.dot }} />{p.name}</b>
              <span className="note">{list.filter((c) => game.owned[c.id]).length}/{list.length} באוסף</span>
            </button>
          );
        })}
      </div>

      <EventAlbum ev={ev} game={game} onOpenCard={onOpenCard} />
      </>)}
    </>
  );
}

function EventAlbum({ ev, game, onOpenCard }) {
  const [open, setOpen] = useState(true);
  const cards = liveEventCards(ev.id);
  return (
    <>
      <div className="h2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>אלבום {ev.name}</span>
        <button className="chip soft" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'הסתר' : 'הצג'}</button>
      </div>
      {open && GROUPS.filter((g) => cards.some((c) => c.gid === g.id)).map((g) => (
        <section key={g.id}>
          <div className="section-head"><span className="name" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span className="dot" style={{ background: g.dot }} />{g.name}</span></div>
          <div className="grid grid-sm">
            {cards.filter((c) => c.gid === g.id).map((c) => <CardMini key={c.id} card={c} owned={!!game.owned[c.id]} reveal showName onOpen={onOpenCard} />)}
          </div>
        </section>
      ))}
    </>
  );
}
