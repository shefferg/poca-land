// The shop: a gacha capsule machine and a claw machine.
// Everything here is an original design made for the site (no real merchandise or logos).

export const CAPSULE_COST = 50;
export const CLAW_COST = 100;

// Capsule rarities: chance (%) and colors of the capsule
export const GACHA_TIERS = [
  { id: 'c', label: 'רגיל', chance: 58, color: '#8A8AA3', cap: ['#FFD1E6', '#FFFFFF'] },
  { id: 'r', label: 'נדיר', chance: 28, color: '#3DD9FF', cap: ['#9BE7FF', '#FFFFFF'] },
  { id: 'e', label: 'מיוחד', chance: 11.5, color: '#B98CFF', cap: ['#CDB2FF', '#FFF3B0'] },
  { id: 's', label: 'סודי', chance: 2.5, color: '#FFC94D', cap: ['#FFD86B', '#FF8FB5'] }
];

// [id, name, emoji, tier, a short line about it]
export const GACHA_ITEMS = [
  ['heart-sticker', 'סטיקר לב אצבעות', '🫰', 'c', 'הסימן הכי מפורסם של K-pop'],
  ['mic-pin', 'פין מיקרופון', '🎤', 'c', 'לנעוץ על התיק לפני הופעה'],
  ['star-sticker', 'מדבקת כוכב זוהר', '⭐', 'c', 'זוהרת בחושך כמו לייטסטיק'],
  ['butterfly-clip', 'קליפס פרפר', '🦋', 'c', 'האקססורי של שנות ה-2000'],
  ['heart-scrunchie', 'גומיית שיער לב', '💗', 'c', 'בדיוק כמו בצילומי מאחורי הקלעים'],
  ['strawberry-key', 'מחזיק מפתחות תות', '🍓', 'c', 'חמוד ברמות'],
  ['bias-sticker', 'סטיקר "BIAS"', '💌', 'c', 'שכולם יידעו מי האהוב/ה עליך'],
  ['mini-ticket', 'כרטיס הופעה מיני', '🎫', 'c', 'שורה ראשונה, כמובן'],
  ['bunny-pin', 'פין ארנבון', '🐰', 'c', 'ארנבונים זה הכי K-pop'],
  ['music-note', 'קליפס תו מוזיקלי', '🎵', 'c', 'לשמור את השיר קרוב'],
  ['mini-cassette', 'קלטת מיני', '📼', 'r', 'עם הלהיטים של כל הזמנים'],
  ['pink-headphones', 'אוזניות ורודות', '🎧', 'r', 'לשמוע את האלבום החדש ראשונים'],
  ['rainbow-ring', 'טבעת קשת', '💍', 'r', 'בכל צבעי הלהקות'],
  ['banana-milk', 'חלב בננה', '🍌', 'r', 'המשקה הכי קוריאני שיש'],
  ['name-bracelet', 'צמיד חרוזים עם שם', '📿', 'r', 'להחליף עם חברים בהופעה'],
  ['photo-sleeve', 'שרוול לפוטוקארד', '🖼️', 'r', 'שהקלפים יישארו מושלמים'],
  ['cherry-earrings', 'עגילי דובדבן', '🍒', 'r', 'סטייל של קליפ קיצי'],
  ['mini-lightstick', 'מחזיק מפתחות לייטסטיק', '🔦', 'e', 'מיני לייטסטיק שנדלק באמת'],
  ['polaroid', 'מצלמת פולארויד', '📸', 'e', 'לצלם סלפי עם הביאס'],
  ['gold-mic', 'מיקרופון זהב', '🏆', 'e', 'מקום ראשון בתוכנית המוזיקה!'],
  ['stage-crown', 'כתר של מלכת הבמה', '👑', 'e', 'רק לאגדות'],
  ['glitter-disc', 'דיסק כסף מנצנץ', '💿', 's', 'אלבום במהדורה מוגבלת — יש רק כמה בעולם'],
  ['secret-star', 'כוכב סודי מנצנץ', '🌟', 's', 'הפריט הכי נדיר בחנות']
];
export const ITEM_BY_ID = Object.fromEntries(GACHA_ITEMS.map(([id, name, emoji, tier, line]) => [id, { id, name, emoji, tier, line }]));

export function rollCapsule() {
  let x = Math.random() * 100;
  const tier = GACHA_TIERS.find((t) => (x -= t.chance) < 0) || GACHA_TIERS[0];
  const pool = GACHA_ITEMS.filter((i) => i[3] === tier.id);
  return ITEM_BY_ID[pool[Math.floor(Math.random() * pool.length)][0]];
}

// Light sticks for the claw machine: original designs (shape + color), not copies of real ones
export const LIGHTSTICKS = [
  { id: 'ls-heart', name: 'לייטסטיק לב ורוד', shape: 'heart', color: '#FF5C9E' },
  { id: 'ls-star', name: 'לייטסטיק כוכב זהב', shape: 'star', color: '#FFC94D' },
  { id: 'ls-ball', name: 'לייטסטיק כדור תכלת', shape: 'ball', color: '#3DD9FF' },
  { id: 'ls-crown', name: 'לייטסטיק כתר סגול', shape: 'crown', color: '#B98CFF' },
  { id: 'ls-moon', name: 'לייטסטיק ירח כסוף', shape: 'moon', color: '#DCE6FF' },
  { id: 'ls-diamond', name: 'לייטסטיק יהלום מנטה', shape: 'diamond', color: '#6BE8D2' },
  { id: 'ls-cloud', name: 'לייטסטיק ענן קשת', shape: 'cloud', color: '#FFB3D9' },
  { id: 'ls-bolt', name: 'לייטסטיק ברק כתום', shape: 'bolt', color: '#FFA96B' }
];
export const LS_BY_ID = Object.fromEntries(LIGHTSTICKS.map((l) => [l.id, l]));
