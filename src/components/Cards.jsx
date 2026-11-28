import { VIDEOS } from '../videos.js';
import { useState } from 'react';
import { RARITIES, EVENTS } from '../data.js';
import { priceOf, eventState } from '../store.js';
import { cardImage, hasImage } from '../images.js';
import { Icon } from './Icons.jsx';

const SPARKS = [8, 26, 44, 62, 80, 92];

// Photo, video (mythic cards) or the member's initials when no image was added yet.
function Art({ card, img, big }) {
  const mythic = card.r === 4;
  // Clip card: the music video plays on the card (big view); the small card shows its picture
  // Clip card: moments from the music video fade one into another (no video player on the card,
  // so no ads); the full clip plays only from the "watch the clip" button.
  const clip = card.clip && (
    <div className={`clipframes${big ? ' big' : ''}`}>
      {['hq1', 'hq2', 'hq3', 'hqdefault'].map((f, i) => <img key={f} src={`https://i.ytimg.com/vi/${card.clip}/${f}.jpg`} alt="" loading="lazy" style={{ animationDelay: `${i * 2}s` }} />)}
    </div>
  );
  const media = clip || (img?.videoUrl && mythic)
    ? (clip || <video src={img.videoUrl} poster={img.url} autoPlay muted loop playsInline />)
    : img?.url ? <img src={img.url} alt={big ? card.member : ''} loading="lazy" /> : null;
  if (!mythic) return media || <span className="ini">{card.initial}</span>;
  return (
    <div className="inner" style={{ background: card.bg }}>
      {card.clip && !big && <span className="cliptag">▶ קליפ</span>}
      {media || <span className="ini" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{card.initial}</span>}
      <span className="shine" />
      {SPARKS.map((x, i) => <span key={i} className="spark" style={{ insetInlineStart: `${x}%`, animationDelay: `${i * 0.5}s` }} />)}
    </div>
  );
}

export function CardMini({ card, owned: inCollection, onOpen, showName, reveal, price, canAfford, rarityTag, odd, static: isStatic }) {
  const owned = inCollection || (reveal && (hasImage(card.id) || !!card.clip));
  const img = owned && cardImage(card.id);
  const Tag = isStatic ? 'div' : 'button';
  const mythic = card.r === 4;
  return (
    <Tag className={`cell${reveal && !inCollection ? ' notyet' : ''}`} onClick={isStatic ? undefined : () => onOpen(card)} aria-label={`${owned ? '' : 'נעול · '}${card.member} · ${card.vname} · ${card.rarityLabel}`}>
      {owned ? (
        <div className={`mini${mythic ? ' mythic' : ''}`} style={{ borderColor: card.rc, background: card.bg }}>
          <Art card={card} img={img} />
          {card.event && <span className="evtag" style={{ background: card.rc }}>{card.vname}</span>}
          <span className="rdot" style={{ background: card.rc, zIndex: 3 }} />
          {card.r === 3 && <Icon.star className="legend" width="12" height="12" />}
          {reveal && inCollection && <span className="got" title="באוסף שלך">✓</span>}
          <span className="ver" style={{ zIndex: 3 }}>{card.kind === 'group' ? card.members.length + ' חברים' : card.vname}</span>
        </div>
      ) : (
        <div className="mini locked" style={{ borderColor: card.rc + '55' }}>
          <div className="lk" style={{ color: card.rc + '99' }}><Icon.lock /><span>{card.rarityLabel}</span></div>
        </div>
      )}
      <span className="lbl" style={{ color: owned ? '#E8E5F2' : '#6E6886' }}>{showName ? card.member : card.vname}</span>
      {rarityTag && <span className="rlabel" style={{ color: card.rc }}>{card.rarityLabel}</span>}
      {odd && <span className="odd">{odd}</span>}
      {price != null && <span className="price" style={{ color: canAfford ? 'var(--gold)' : 'var(--dim)' }}>★ {price}</span>}
    </Tag>
  );
}

// The clip that goes with a card: the band's MVs (or the soloist's), a different one per card number.
function clipFor(card) {
  const list = VIDEOS[card.gid === 'solo' ? card.mkey.replace(/^ev-[^-]+-/, '') : card.gid] || [];
  return list.length ? list[(card.num || 1) % list.length] : null;
}

// Big card view: flip, holo shine for rare+ cards, buy for cards you don't have.
export function CardModal({ card, game, badge, onClose, onBuy, onPack, surprise }) {
  const [flipped, setFlipped] = useState(false);
  const [clip, setClip] = useState(false);
  const video = card.clip ? [card.clip, card.vname] : clipFor(card);
  const [tilt, setTilt] = useState({ x: 50, y: 50 });
  const inCollection = !!game.owned[card.id];
  const owned = inCollection || hasImage(card.id) || !!card.clip;
  const img = owned && cardImage(card.id);
  const cost = priceOf(card);
  const ev = card.event && EVENTS.find((e) => e.id === card.event);
  const wallet = ev ? eventState(game, ev.id).tokens : game.points;
  const unit = ev ? ev.token : 'נק׳';
  const mythic = card.r === 4;
  const holo = owned && card.r >= 1 && !mythic;
  const rx = (50 - tilt.y) / 6, ry = (tilt.x - 50) / 5 + (flipped ? 180 : 0);
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)), y: Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)) });
  };
  const sub = `${card.group} · ${card.vname}${card.event || card.kind === 'group' ? '' : card.kind === 'clip' ? ' · קליף' : card.kind === 'aegyo' ? ' · כל הלהקה' : ` · ${card.num}/8`}`;
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={card.member}>
      {badge && <div className="badge" style={{ background: badge.color }}>{badge.text}</div>}
      {clip && video ? (
        <div className="modal-clip">
          <iframe src={`https://www.youtube-nocookie.com/embed/${video[0]}?autoplay=1&rel=0&playsinline=1`} title={`${card.group} – ${video[1]}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          <div className="note" style={{ padding: '8px 12px' }}><b dir="ltr" style={{ color: 'var(--text)' }}>{video[1]}</b> · {card.group === 'סולו' ? card.member : card.group}</div>
        </div>
      ) : (
      <div className={`flipwrap${surprise ? ' revealing' : ''}`} onPointerMove={move} onPointerLeave={() => setTilt({ x: 50, y: 50 })}>
        <div className="flipper" style={{ transform: `rotateY(${ry}deg) rotateX(${rx}deg)` }}>
          <div className={`face big${mythic && owned ? ' mythic' : ''}`} style={{ borderColor: card.rc, background: card.bg }}>
            {owned ? <Art card={card} img={img} big /> : <div className="ini">{card.initial}</div>}
            <div className="rar" style={{ color: card.rc, zIndex: 3 }}>{card.event ? card.vname : card.rarityLabel}</div>
            {holo && <div className="holo" style={{ background: `radial-gradient(circle at ${tilt.x}% ${tilt.y}%, rgba(255,255,255,.7), transparent 40%), linear-gradient(${100 + tilt.x - 50}deg, transparent 25%, rgba(61,217,255,.5) 45%, rgba(255,61,139,.5) 55%, transparent 75%)` }} />}
            <div className="foot" style={{ borderRadius: '0 0 14px 14px' }}><div className="n">{card.member}</div><div className="g">{sub}</div></div>
            {!owned && <div className="lockcover"><Icon.lock width="40" height="40" /><span>עדיין לא באוסף</span></div>}
          </div>
          <div className="face back" style={{ borderColor: card.rc }}>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{card.member}</div>
            <div style={{ color: 'var(--muted)' }}>{card.group} · {card.vname}{card.event ? ' · קלף אירוע' : card.kind === 'group' ? ' · קלף קבוצתי' : card.kind === 'clip' ? ' · קלף קליפ' : card.kind === 'aegyo' ? ' · קלף אגיו של כל הלהקה' : ` · ${card.num}/8`}</div>
            {card.members && <div className="members-list">{card.members.map((m) => <span key={m}>{m}</span>)}</div>}
            <div className="row" style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}><span>נדירות</span><b style={{ color: card.rc }}>{card.rarityLabel}</b></div>
            <div className="row"><span>עותקים</span><span>{game.owned[card.id] || 0}</span></div>
            {card.clip && <div className="note" style={{ marginTop: 'auto' }}>הקליף הרשמי ביוטיוב: <b dir="ltr">{card.vname}</b></div>}
            {img && (img.credit || img.license) && (
              <div className="note" style={{ marginTop: 'auto' }}>קרדיט: {img.credit || '—'}<br />רישיון: {img.license || '—'}</div>
            )}
          </div>
        </div>
      </div>
      )}
      <div className="actions">
        {video && <button className="btn pink" onClick={() => setClip(!clip)}>{clip ? 'חזרה לקלף' : '▶ לצפייה בקליפ'}</button>}
        {owned && !clip && <button className="btn light" onClick={() => setFlipped(!flipped)}>הפוך קלף</button>}
        {!inCollection && (ev
          ? <button className="btn violet" disabled={wallet < cost} onClick={() => onBuy(card)}>קנה · {cost} {unit}</button>
          : <button className="btn violet" onClick={() => onPack(card.gid)}>להשיג בחבילת {card.gid === 'solo' ? 'סולו' : card.group}</button>)}
        {inCollection && <span className="note" style={{ alignSelf: 'center', color: 'var(--green)' }}>✓ באלבום שלך</span>}
        {!inCollection && ev && wallet < cost && <span className="note" style={{ alignSelf: 'center', width: '100%', textAlign: 'center' }}>חסרים לך {cost - wallet} {unit} — {ev ? 'השלימו משימות באירוע' : 'שחקו במשחקים כדי לצבור'}.</span>}
        <button className="btn ghost" onClick={onClose}>סגור</button>
      </div>
    </div>
  );
}
