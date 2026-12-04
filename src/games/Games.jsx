import { useState } from 'react';
import { Memory } from './Memory.jsx';
import { Trivia } from './Trivia.jsx';
import { Who } from './Who.jsx';
import { GuessMV } from './GuessMV.jsx';
import { PhotoWho, PHOTO_GAME_READY } from './PhotoWho.jsx';
import { Rhythm } from './Rhythm.jsx';
import { Catch } from './Catch.jsx';
import { Highway } from './Highway.jsx';
import { Dance } from './Dance.jsx';
import { SongMaker } from './SongMaker.jsx';

// The games arcade: one big colorful machine-card per game.
const GAMES = [
  { id: 'song', name: 'Song Studio', tag: 'יוצרים שיר K-pop משלך — ביט, מנגינה, מילים ועטיפה, ושרים עליו!', art: ['🎤', '🎹', '💿'], c1: '#FFC94D', c2: '#FF3D8B', info: '5 סגנונות · קריוקי · הקלטה והורדה', comp: SongMaker, isNew: true },
  { id: 'dance', name: 'Dance Studio', tag: 'רוקדים עם הדמות — רואים מראש את התנועות הבאות, כמו ב-Just Dance', art: ['💃', '🕺', '✨'], c1: '#FF5C9E', c2: '#FFC94D', info: '2 ריקודים · ביט מקורי · מראה במצלמה', comp: Dance, isNew: true },
  { id: 'stage', name: 'Neon Stage', tag: 'התווים מגיעים אלייך על כביש ניאון — לחצו בקצב של ביט K-pop', art: ['🎤', '🎶', '💜'], c1: '#7B2FF7', c2: '#FF3D8B', info: 'כ-50 שניות · ביט מקורי עם סאונד', comp: Highway, isNew: true },
  { id: 'mv', name: 'איזה קליפ זה?', tag: 'תמונה מתוך קליפ — נחשו איזה שיר!', art: ['🎬', '📺', '✨'], c1: '#FF3D8B', c2: '#7B2FF7', info: '10 סיבובים · בונוס מהירות', comp: GuessMV, isNew: true },
  { id: 'rhythm', name: 'קצב לייטסטיק', tag: 'לבבות נופלים לקצב — לחצו בדיוק בזמן', art: ['💗', '💎', '⭐'], c1: '#3DD9FF', c2: '#3B5BFF', info: '40 שניות · קומבו ×2', comp: Rhythm, isNew: true },
  { id: 'catch', name: 'תפסו את הלבבות', tag: 'הזיזו את הסל ותפסו כמה שיותר', art: ['🧺', '💗', '💔'], c1: '#FFC94D', c2: '#FF6B3D', info: '3 חיים · נהיה מהיר', comp: Catch, isNew: true },
  { id: 'photo', name: 'מי בתמונה?', tag: 'קלף מסתובב — מי האיידול?', art: ['📸', '🃏', '💫'], c1: '#B98CFF', c2: '#FF5C9E', info: 'עד 10 סיבובים · רצף +5', comp: PhotoWho, isNew: true, hide: !PHOTO_GAME_READY },
  { id: 'trivia', name: 'טריוויה מהירה', tag: '15 שניות לשאלה. כמה את/ה יודע/ת?', art: ['❓', '🧠', '⏱️'], c1: '#6BE8D2', c2: '#1E8FB8', info: '10 שאלות · רצף +5', comp: Trivia },
  { id: 'who', name: 'מי חבר הלהקה?', tag: 'שם מופיע — לאיזו להקה הוא שייך?', art: ['🎤', '👯', '💜'], c1: '#FF8FB5', c2: '#B01560', info: '3 חיים · 25 סיבובים', comp: Who },
  { id: 'memory', name: 'זיכרון קלפים', tag: 'הפכו קלפים ומצאו זוגות', art: ['🃏', '🧩', '💖'], c1: '#8EF0B0', c2: '#2F9E6B', info: 'מעט מהלכים = +25%', comp: Memory, levels: [['קל', 'easy'], ['בינוני', 'med'], ['קשה', 'hard']] }
];

export function Games({ game, mult, award, track }) {
  const [active, setActive] = useState(null); // { id, level?, n }
  const pct = (k) => Math.round(mult(k) * 100);
  const props = { game, mult, award, track, onExit: () => setActive(null) };

  if (active) {
    const G = GAMES.find((x) => x.id === active.id).comp;
    return <G key={active.n} level={active.level} {...props} onAgain={() => setActive({ ...active, n: (active.n || 0) + 1 })} />;
  }
  return (
    <div className="wrap arcade">
      <div className="arcade-sign">🕹️ <span>POCA ARCADE</span> 🕹️<small>משחקים, צוברים נקודות, פותחים חבילות</small></div>
      <div className="arcade-grid">
        {GAMES.filter((x) => !x.hide).map((x, i) => {
          const p = pct(x.id);
          return (
            <div key={x.id} className="arcade-card" style={{ '--c1': x.c1, '--c2': x.c2, animationDelay: `${i * 60}ms` }}>
              {x.isNew && <span className="new-badge">חדש!</span>}
              <div className="arcade-art" aria-hidden="true">
                {x.art.map((e, k) => <span key={k} className={`a${k}`}>{e}</span>)}
                <i className="sparkle s1">✦</i><i className="sparkle s2">✦</i>
              </div>
              <div className="arcade-body">
                <h3>{x.name}</h3>
                <p>{x.tag}</p>
                <div className="arcade-meta">
                  <span>{x.info}</span>
                  <span className="meter" title="כמה נקודות יתן המשחק הבא"><i style={{ width: `${p}%`, background: p >= 80 ? 'var(--green)' : p >= 50 ? 'var(--gold)' : 'var(--pink2)' }} />{p}%</span>
                </div>
                {x.levels ? (
                  <div className="arcade-levels">
                    {x.levels.map(([label, level]) => <button key={level} className="play-btn small" onClick={() => setActive({ id: x.id, level, n: 0 })}>{label}</button>)}
                  </div>
                ) : <button className="play-btn" onClick={() => setActive({ id: x.id, n: 0 })}>▶ שחקו</button>}
              </div>
            </div>
          );
        })}
      </div>
      <p className="note" style={{ textAlign: 'center', marginTop: 16 }}>האחוז בכל משחק = כמה מהנקודות תקבלו במשחק הבא. כל משחק חוזר באותו יום נותן קצת פחות (100% ← 80% ← … ← 20%), ומתאפס בחצות.</p>
    </div>
  );
}
