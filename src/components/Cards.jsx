import { useState } from 'react';
import { RARITIES } from '../data.js';
import { cardImage } from '../images.js';
import { Icon } from './Icons.jsx';

export function CardMini({ card, owned, onOpen, showName, static: isStatic }) {
  const img = owned && cardImage(card.id);
  const Tag = isStatic ? 'div' : 'button';
  return (
    <Tag className="cell" onClick={isStatic ? undefined : () => onOpen(card)} aria-label={`${owned ? '' : 'נעול · '}${card.member} · ${card.vname} · ${card.rarityLabel}`}>
      {owned ? (
        <div className="mini" style={{ borderColor: card.rc, background: card.bg }}>
          {card.event && <span className="evtag" style={{ background: card.rc }}>{card.vname}</span>}
          {img ? <img src={img.url} alt="" loading="lazy" /> : <span className="ini">{card.initial}</span>}
          <span className="rdot" style={{ background: card.rc }} />
          {card.r === 3 && <Icon.star className="legend" width="12" height="12" />}
          <span className="ver">{card.vname}</span>
        </div>
      ) : (
        <div className="mini locked" style={{ borderColor: card.rc + '55' }}>
          <div className="lk" style={{ color: card.rc + '99' }}><Icon.lock /><span>{card.rarityLabel}</span></div>
        </div>
      )}
      <span className="lbl" style={{ color: owned ? '#E8E5F2' : '#6E6886' }}>{showName ? card.member : card.vname}</span>
    </Tag>
  );
}

// Big card view: flip, holo shine for rare+ cards, craft for missing cards.
export function CardModal({ card, game, badge, onClose, onCraft }) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ x: 50, y: 50 });
  const owned = !!game.owned[card.id];
  const img = owned && cardImage(card.id);
  const cost = RARITIES[card.r].craft;
  const holo = owned && card.r >= 1;
  const rx = (50 - tilt.y) / 6, ry = (tilt.x - 50) / 5 + (flipped ? 180 : 0);
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)), y: Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)) });
  };
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={card.member}>
      {badge && <div className="badge" style={{ background: badge.color }}>{badge.text}</div>}
      <div className="flipwrap" onPointerMove={move} onPointerLeave={() => setTilt({ x: 50, y: 50 })}>
        <div className="flipper" style={{ transform: `rotateY(${ry}deg) rotateX(${rx}deg)` }}>
          <div className="face big" style={{ borderColor: card.rc, background: card.bg }}>
            <div className="ini">{card.initial}</div>
            {img && <img src={img.url} alt={card.member} />}
            <div className="rar" style={{ color: card.rc }}>{card.event ? card.vname : card.rarityLabel}</div>
            {holo && <div className="holo" style={{ background: `radial-gradient(circle at ${tilt.x}% ${tilt.y}%, rgba(255,255,255,.7), transparent 40%), linear-gradient(${100 + tilt.x - 50}deg, transparent 25%, rgba(61,217,255,.5) 45%, rgba(255,61,139,.5) 55%, transparent 75%)` }} />}
            <div className="foot"><div className="n">{card.member}</div><div className="g">{card.group} · {card.vname}{card.event ? '' : ` · ${card.num}/7`}</div></div>
            {!owned && <div className="lockcover"><Icon.lock width="40" height="40" /><span>עדיין לא באוסף</span></div>}
          </div>
          <div className="face back" style={{ borderColor: card.rc }}>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{card.member}</div>
            <div style={{ color: 'var(--muted)' }}>{card.group} · {card.vname}{card.event ? ' · קלף אירוע' : ` · ${card.num}/7`}</div>
            <div className="row" style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}><span>נדירות</span><b style={{ color: card.rc }}>{card.rarityLabel}</b></div>
            <div className="row"><span>עותקים</span><span>{game.owned[card.id] || 0}</span></div>
            {img && (img.credit || img.license) && (
              <div className="note" style={{ marginTop: 'auto' }}>קרדיט צילום: {img.credit || '—'}<br />רישיון: {img.license || '—'}</div>
            )}
          </div>
        </div>
      </div>
      <div className="actions">
        {owned
          ? <button className="btn light" onClick={() => setFlipped(!flipped)}>הפוך קלף</button>
          : card.event
            ? <span className="note" style={{ alignSelf: 'center', fontSize: 14 }}>זמין רק בחבילות האירוע</span>
            : <button className="btn violet" disabled={game.dust < cost} onClick={() => onCraft(card)}>צור קלף · {cost} אבקה</button>}
        <button className="btn ghost" onClick={onClose}>סגור</button>
      </div>
    </div>
  );
}
