import { useEffect } from 'react';
import { RARITIES } from '../data.js';
import { Icon } from './Icons.jsx';

export function Help({ onClose }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <>
      <button className="drawer-bg" aria-label="סגור הסבר" tabIndex={-1} onClick={onClose} />
      <aside className="drawer" aria-label="איך זה עובד">
        <div className="bar"><h2>איך זה עובד?</h2><button className="iconbtn" aria-label="סגור הסבר" onClick={onClose}><Icon.close /></button></div>
        <section>
          <h3>מוזיקה</h3>
          <p>הדף הראשי: בוחרים להקה או אמן, ורואים את הלהיטים ואת כל האלבומים לפי שנים. לוחצים על אלבום והקליפ שלו מתנגן ישר באתר, בנגן של יוטיוב.</p>
        </section>
        <section>
          <h3>קלפים וחבילות</h3>
          <p>בלשונית <b>חבילות</b> בוחרים להקה וקונים חבילה בנקודות. כל חבילה נותנת <b>קלף הפתעה</b> אחד שעוד אין לך. לחיצה על חבילה מראה מה אפשר לקבל בה.</p>
          <p>באלבום יש <b>האלבום שלי</b> — הקלפים שיש לך, ו<b>כל הקלפים</b> — כולם, כשאלה שכבר באוסף מסומנים ב-✓.</p>
          <p>צבע המסגרת מראה כמה הקלף נדיר:</p>
          {RARITIES.map((r, i) => <p key={i}><span className="sw" style={{ borderColor: r.color }} /><b>{r.label}</b> · {r.weight}% מהחבילות</p>)}
          <p><b>קליפ</b> — הקלף הכי נדיר: הקליף הרשמי של הלהקה מתנגן על הקלף עצמו.</p>
        </section>
        <section>
          <h3>הקלפים שלי</h3>
          <p>באלבום לוחצים <b>+ יצירת קלף</b>, בוחרים תמונה, כותבים שם ובוחרים מסגרת. הקלף נשמר רק במכשיר שלך.</p>
        </section>
        <section>
          <h3>אירועים</h3>
          <p>בתקופות מיוחדות (כריסמס, הלווין ועוד) נפתח <b>אירוע</b> לזמן מוגבל. משלימים <b>משימות</b> (חלקן יומיות) ומקבלים מטבעות אירוע, כמו כוכבי שלג, ואיתם קונים קלפי אירוע.</p>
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
