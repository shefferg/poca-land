import { useEffect } from 'react';
import { CardMini } from './Cards.jsx';
import { Icon } from './Icons.jsx';

// Shows what a pack can give before buying it.
// sections: [{ label, color, odds, cards }]
export function PackPreview({ title, color, priceLabel, sections, owned, canBuy, missing, onBuy, onClose }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const all = sections.flatMap((s) => s.cards);
  const have = all.filter((c) => owned[c.id]).length;
  return (
    <div className="sheet-bg" role="dialog" aria-modal="true" aria-label={title}>
      <div className="sheet">
        <div className="sheet-head">
          <div className="bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="pack-art-sm" style={{ borderColor: color, background: color + '22' }}><Icon.packs width="18" height="18" style={{ color }} /></span>
              <div><h2 style={{ fontSize: 20 }}>{title}</h2><div className="note">{have}/{all.length} מהקלפים בחבילה כבר באוסף שלך</div></div>
            </div>
            <button className="iconbtn" aria-label="סגור" onClick={onClose}><Icon.close /></button>
          </div>
        </div>
        <div className="sheet-body">
          <p className="note" style={{ fontSize: 13 }}>כל חבילה נותנת קלף הפתעה אחד מהרשימה — תמיד קלף שעוד אין לך.</p>
          {sections.map((s) => (
            <section key={s.label}>
              <div className="section-head">
                <span className="name" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span className="dot" style={{ background: s.color }} />{s.label}</span>
                <span className="note"><b style={{ color: s.color }}>{s.odds}</b> · {s.cards.filter((c) => owned[c.id]).length}/{s.cards.length}</span>
              </div>
              <div className="grid grid-sm">
                {s.cards.map((c) => <CardMini key={c.id} card={c} owned={!!owned[c.id]} reveal showName onOpen={() => {}} static />)}
              </div>
            </section>
          ))}
        </div>
        <div className="sheet-foot">
          {!canBuy && missing && <div className="warn" style={{ margin: 0 }}>{missing}</div>}
          <button className="btn pink" style={{ width: '100%', minHeight: 54, fontSize: 17 }} disabled={!canBuy} onClick={onBuy}>קנה חבילה · {priceLabel}</button>
        </div>
      </div>
    </div>
  );
}
