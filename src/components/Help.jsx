import { useEffect } from 'react';
import { RARITIES, VERSIONS, PACK_COST, PITY } from '../data.js';
import { Icon } from './Icons.jsx';

export function Help({ onClose }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const versionsOf = (r) => VERSIONS.filter((v) => v.r === r).map((v) => v.name).join(', ');
  return (
    <>
      <button className="drawer-bg" aria-label="סגור הסבר" tabIndex={-1} onClick={onClose} />
      <aside className="drawer" aria-label="איך זה עובד">
        <div className="bar"><h2>איך זה עובד?</h2><button className="iconbtn" aria-label="סגור הסבר" onClick={onClose}><Icon.close /></button></div>
        <section>
          <h3>ביאסים</h3>
          <p><b>הלב ליד שם החבר</b> מסמן אותו כביאס. אפשר לסמן כמה שרוצים — אחד, שניים באותה להקה, או אף אחד. הביאסים מופיעים ראשונים בכל להקה.</p>
          <p><b>אולטימטיבי</b> — הביאס שבחרת בכניסה הראשונה. הקלף הרשמי שלו/ה היה הקלף הראשון באוסף.</p>
        </section>
        <section>
          <h3>רמות נדירות</h3>
          <p>לכל חבר יש 8 קלפים. צבע המסגרת מראה כמה הקלף נדיר:</p>
          {RARITIES.map((r, i) => <p key={i}><span className="sw" style={{ borderColor: r.color }} /><b>{r.label}</b> · {versionsOf(i)}</p>)}
          <p><b>מיתי</b> — הקלף הכי נדיר: המסגרת מחליפה צבעים, יש עליו ברק וניצוצות, והאנשים בו זזים.</p>
          <p><b>קלפי להקה</b> — 8 קלפים של כל הלהקה ביחד, מרגיל ועד מיתי. הם מופיעים ראשונים באלבום של כל להקה.</p>
          <p><b>קלפי יחידות</b> — כמה חברים ביחד, כמו 3RACHA או MiSaMo (נדיר מאוד).</p>
          <p><b>קליפים</b> — הקליפים הרשמיים של כל להקה ואמן, מתנגנים ישר באתר בנגן של יוטיוב.</p>
          <p>קלף עם מסגרת מקווקוות ומנעול — עוד לא באוסף.</p>
        </section>
        <section>
          <h3>חבילות</h3>
          <p>לוחצים על חבילה כדי לראות אילו קלפים אפשר לקבל ממנה, ומשם קונים. כל חבילה נותנת קלף אחד ועולה {PACK_COST} נקודות. <b>חבילה כללית</b> — מכל הלהקות; <b>חבילת להקה</b> — רק מהלהקה הזאת.</p>
          <p>סיכויים: {RARITIES.map((r) => `${r.label} ${r.weight}%`).join(' · ')}.</p>
          <p><b>מונה הבטחה:</b> נדיר מאוד ומעלה מובטח לפחות פעם ב-{PITY.veryRare} חבילות, אגדי לפחות פעם ב-{PITY.legendary}, ומיתי לפחות פעם ב-{PITY.mythic}.</p>
        </section>
        <section>
          <h3>אירועים</h3>
          <p>בתקופות מיוחדות (כריסמס, הלווין ועוד) נפתח <b>אירוע</b> עם קלפים מיוחדים — החברים בתלבושות של החג. האירועים זמינים רק לזמן מוגבל.</p>
          <p>במהלך האירוע משלימים <b>משימות</b> (חלקן יומיות) ומקבלים מטבעות אירוע, כמו כוכבי שלג. במטבעות פותחים חבילות אירוע.</p>
        </section>
        <section>
          <h3>אבקת כוכבים</h3>
          <p>קלף כפול הופך לאבקה: {RARITIES.map((r) => `${r.label} ${r.dust}`).join(' · ')}.</p>
          <p>באבקה יוצרים קלף שחסר: לוחצים על קלף נעול באלבום ← "צור קלף". מחיר: {RARITIES.map((r) => `${r.label} ${r.craft}`).join(' · ')}.</p>
        </section>
        <section>
          <h3>משחקים ונקודות</h3>
          <p><b>זיכרון קלפים</b> — מוצאים זוגות. סיום במעט מהלכים = בונוס 25%.</p>
          <p><b>טריוויה</b> — 10 שאלות, 15 שניות לכל אחת. רצף של 3+ תשובות נכונות נותן בונוס.</p>
          <p><b>מי חבר הלהקה?</b> — בלי שעון, 3 חיים. כל רצף של 5 נותן בונוס.</p>
          <p>כל משחק נותן פחות נקודות בכל פעם שמשחקים בו שוב באותו יום: 100% ← 80% ← 60% ← 40% ← 20%. מתאפס בחצות — אז כדאי לגוון.</p>
        </section>
        <section>
          <h3>שמירה</h3>
          <p>כל ההתקדמות נשמרת בדפדפן, בלי הרשמה. כדאי להוסיף את האתר למסך הבית כדי שהשמירה תהיה בטוחה יותר.</p>
        </section>
      </aside>
    </>
  );
}
