import { useState } from 'react';
import { GROUPS } from '../data.js';
import { LIVE_CARDS } from '../live.js';

// Only people who already have a card with a photo can be picked (so the gift isn't an empty card)
const READY = new Set(LIVE_CARDS.filter((c) => !c.clip && !c.kind).map((c) => c.mkey));

export function Onboarding({ onChoose, onSkip }) {
  const [pick, setPick] = useState(null);
  const pickName = pick && GROUPS.find((g) => pick.startsWith(g.id + '-')).m[+pick.split('-').pop()];
  return (
    <div className="onb">
      <div className="in">
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1 }}>POCA<span style={{ color: 'var(--pink)' }}>·</span>LAND</div>
          <h1 style={{ fontSize: 'clamp(28px, 6vw, 40px)', fontWeight: 800 }}>מי הביאס האולטימטיבי שלך?</h1>
          <p style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.6 }}>מי האהוב/ה עליך ביותר? הקלף שלו/ה יהיה הקלף הראשון באלבום שלך, במתנה. עוד חברים יתווספו בקרוב.</p>
        </div>
        {GROUPS.filter((g) => g.m.some((_, i) => READY.has(`${g.id}-${i}`))).map((g) => (
          <div key={g.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <b style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#D6D2E4' }}><span className="dot" style={{ background: g.dot }} />{g.name}</b>
            <div className="members">
              {g.m.map((m, i) => {
                const key = `${g.id}-${i}`;
                if (!READY.has(key)) return null;
                return <button key={key} className="m" aria-pressed={pick === key} onClick={() => setPick(key)}>{m}</button>;
              })}
            </div>
          </div>
        ))}
        <button className="cta" disabled={!pick} onClick={() => onChoose(pick)}>{pick ? `קבל/י את הקלף של ${pickName}` : 'בחר/י ביאס כדי להמשיך'}</button>
        {onSkip && <button className="btn ghost" style={{ alignSelf: 'center' }} onClick={onSkip}>אחר כך</button>}
      </div>
    </div>
  );
}
