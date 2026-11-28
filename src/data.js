// Content data: groups, card versions, rarities and trivia questions.
// Card images are added later per card id in IMAGES (see images.js).

export const GROUPS = [
      { id: 'bts', name: 'BTS', hue: 265, dot: '#B98CFF', m: ['RM', 'Jin', 'SUGA', 'j-hope', 'Jimin', 'V', 'Jung Kook'] },
      { id: 'bp', name: 'BLACKPINK', hue: 335, dot: '#FF5C9E', m: ['Jisoo', 'Jennie', 'Rosé', 'Lisa'] },
      { id: 'skz', name: 'Stray Kids', hue: 200, dot: '#3DD9FF', m: ['Bang Chan', 'Lee Know', 'Changbin', 'Hyunjin', 'HAN', 'Felix', 'Seungmin', 'I.N'] },
      { id: 'twice', name: 'TWICE', hue: 20, dot: '#FFB36B', m: ['Nayeon', 'Jeongyeon', 'Momo', 'Sana', 'Jihyo', 'Mina', 'Dahyun', 'Chaeyoung', 'Tzuyu'] },
      { id: 'aespa', name: 'aespa', hue: 160, dot: '#8EF0B0', m: ['Karina', 'Giselle', 'Winter', 'Ningning'] },
      { id: 'ive', name: 'IVE', hue: 300, dot: '#F2A7FF', m: ['Yujin', 'Gaeul', 'Rei', 'Wonyoung', 'Liz', 'Leeseo'] },
      { id: 'enh', name: 'ENHYPEN', hue: 0, dot: '#FF7A7A', m: ['Jungwon', 'Jay', 'Jake', 'Sunghoon', 'Sunoo', 'Ni-ki'] },
      { id: 'svt', name: 'SEVENTEEN', hue: 45, dot: '#FFD86B', m: ['S.Coups', 'Jeonghan', 'Joshua', 'Jun', 'Hoshi', 'Wonwoo', 'Woozi', 'DK', 'Mingyu', 'The8', 'Seungkwan', 'Vernon', 'Dino'] },
      { id: 'cortis', name: 'CORTIS', hue: 95, dot: '#C6F27A', m: ['Martin', 'James', 'Juhoon', 'Seonghyeon', 'Keonho'] },
      { id: 'illit', name: 'ILLIT', hue: 280, dot: '#FFC2E2', m: ['Yunah', 'Minju', 'Moka', 'Wonhee', 'Iroha'] },
      { id: 'lsf', name: 'LE SSERAFIM', hue: 215, dot: '#7FB2FF', m: ['Sakura', 'Chaewon', 'Yunjin', 'Kazuha', 'Eunchae'] },
      { id: 'txt', name: 'TXT', hue: 190, dot: '#7FE8FF', m: ['Soobin', 'Yeonjun', 'Beomgyu', 'Taehyun', 'Hueningkai'] },
      { id: 'ateez', name: 'ATEEZ', hue: 30, dot: '#FFA96B', m: ['Hongjoong', 'Seonghwa', 'Yunho', 'Yeosang', 'San', 'Mingi', 'Wooyoung', 'Jongho'] },
      { id: 'idle', name: 'i-dle', hue: 345, dot: '#FF9EC4', m: ['Miyeon', 'Minnie', 'Soyeon', 'Yuqi', 'Shuhua'] },
      { id: 'bm', name: 'BABYMONSTER', hue: 255, dot: '#C9A6FF', m: ['Ruka', 'Pharita', 'Asa', 'Ahyeon', 'Rami', 'Rora', 'Chiquita'] },
      { id: 'nct127', name: 'NCT 127', hue: 120, dot: '#9BE86B', m: ['Johnny', 'Taeyong', 'Yuta', 'Doyoung', 'Jaehyun', 'Jungwoo', 'Haechan'] },
      { id: 'nctdream', name: 'NCT DREAM', hue: 135, dot: '#B8F28A', m: ['Renjun', 'Jeno', 'Haechan', 'Jaemin', 'Chenle', 'Jisung'] },
      { id: 'exo', name: 'EXO', hue: 210, dot: '#B9C7D8', m: ['Xiumin', 'Suho', 'Lay', 'Baekhyun', 'Chen', 'Chanyeol', 'D.O.', 'Kai', 'Sehun'] },
      { id: 'rv', name: 'Red Velvet', hue: 355, dot: '#FF6B7A', m: ['Irene', 'Seulgi', 'Wendy', 'Joy', 'Yeri'] },
      { id: 'itzy', name: 'ITZY', hue: 320, dot: '#FF7AD9', m: ['Yeji', 'Lia', 'Ryujin', 'Chaeryeong', 'Yuna'] },
      { id: 'nmixx', name: 'NMIXX', hue: 175, dot: '#6BE8D2', m: ['Lily', 'Haewon', 'Sullyoon', 'Bae', 'Jiwoo', 'Kyujin'] },
      { id: 'zb1', name: 'ZEROBASEONE', hue: 230, dot: '#8FA8FF', m: ['Hanbin', 'Jiwoong', 'Matthew', 'Taerae', 'Gunwook'] },
      { id: 'treasure', name: 'TREASURE', hue: 200, dot: '#7FD0FF', m: ['Hyunsuk', 'Jihoon', 'Yoshi', 'Junkyu', 'Jaehyuk', 'Asahi', 'Doyoung', 'Haruto', 'Jeongwoo', 'Junghwan'] },
      { id: 'kiiikiii', name: 'KiiiKiii', hue: 330, dot: '#FFB3D9', m: ['Jiyu', 'Leesol', 'Sui', 'Haum', 'Kya'] },
      { id: 'meovv', name: 'MEOVV', hue: 0, dot: '#E8E6F0', m: ['Sooin', 'Gawon', 'Anna', 'Narin', 'Ella'] },
      { id: 'h2h', name: 'Hearts2Hearts', hue: 345, dot: '#FF8FB8', m: ['Jiwoo', 'Carmen', 'Yuha', 'Stella', 'Juun', 'A-na', 'Ian', 'Ye-on'] },
      { id: 'tuide', name: 'TUIDE', hue: 195, dot: '#5CD6E8', m: ['Seohee', 'Seoyeon', 'Elena', 'Jia', 'Saki', 'Seah', 'Yi Hani'] },
      // Soloists are off for now (bring back by removing the // at the start of the next line)
      // { id: 'solo', name: 'סולו', solo: true, hue: 40, dot: '#FFE08A', m: ['IU', 'PSY', 'Taeyeon', 'Taemin', 'Sunmi', 'Zico'] }
    ];

export const RARITIES = [
  { label: 'רגיל', color: '#8A8AA3', weight: 50, dust: 5, craft: 30, price: 150 },
  { label: 'נדיר', color: '#3DD9FF', weight: 30, dust: 15, craft: 80, price: 300 },
  { label: 'נדיר מאוד', color: '#B98CFF', weight: 14, dust: 40, craft: 200, price: 600 },
  { label: 'אגדי', color: '#FFC94D', weight: 5.5, dust: 100, craft: 600, price: 1200 },
  { label: 'אגיו', color: '#FF6BE8', weight: 0.5, dust: 250, craft: 1500, price: 2500, animated: true }
];

export const VERSIONS = [
  { name: 'רשמי', r: 0 }, { name: 'מאחורי הקלעים', r: 0 }, { name: 'סלפי', r: 0 },
  { name: 'על הבמה', r: 1 }, { name: 'קונספט', r: 1 }, { name: 'הולו', r: 2 }, { name: 'אגדי', r: 3 }, { name: 'אגיו', r: 4 }
];

export const PACK_COST = 300;
export const PITY = { veryRare: 10, legendary: 40, mythic: 150 };
export const DECAY = [1, 0.8, 0.6, 0.4, 0.2];

export const CARDS = [];
GROUPS.forEach((g) => g.m.forEach((member, i) => VERSIONS.forEach((v, j) => {
  const r = RARITIES[v.r];
  CARDS.push({
    id: `${g.id}-${i}-${j}`, gid: g.id, mkey: `${g.id}-${i}`, group: g.name, member, vname: v.name,
    r: v.r, rarityLabel: r.label, rc: r.color, num: j + 1,
    initial: member.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase(),
    bg: `hsl(${g.hue + i * 9 + j * 4}, ${36 + v.r * 8}%, ${24 + j * 2}%)`
  });
})));

// Cards with several members together: the whole group, plus known units.
// [name, member names, rarity]
export const UNITS = {
  bts: [['Rap Line', ['RM', 'SUGA', 'j-hope'], 2], ['Vocal Line', ['Jin', 'Jimin', 'V', 'Jung Kook'], 2]],
  skz: [['3RACHA', ['Bang Chan', 'Changbin', 'HAN'], 2], ['Danceracha', ['Lee Know', 'Hyunjin', 'Felix'], 2], ['Vocalracha', ['Seungmin', 'I.N'], 2]],
  twice: [['MiSaMo', ['Momo', 'Sana', 'Mina'], 2]],
  exo: [['EXO-CBX', ['Chen', 'Baekhyun', 'Xiumin'], 2]],
  rv: [['Irene & Seulgi', ['Irene', 'Seulgi'], 2]],
  nctdream: [['NCT JNJM', ['Jeno', 'Jaemin'], 2]],
  treasure: [['T5', ['Jihoon', 'Junkyu', 'Jaehyuk', 'Doyoung', 'Junghwan'], 2]],
  svt: [['BSS', ['Hoshi', 'DK', 'Seungkwan'], 2], ['Hip-Hop Team', ['S.Coups', 'Wonwoo', 'Mingyu', 'Vernon'], 2], ['Vocal Team', ['Woozi', 'Jeonghan', 'Joshua', 'DK', 'Seungkwan'], 2], ['Performance Team', ['Hoshi', 'Jun', 'The8', 'Dino'], 2]]
};
// Cards are of individual people only (no band, unit or logo cards).
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// [tag, question, [correct, wrong, wrong, wrong]]
export const TRIVIA = [
      ['MEOVV', 'לאיזו חברה שייכת MEOVV?', ['THE BLACK LABEL', 'YG Entertainment', 'SM Entertainment', 'HYBE']],
      ['MEOVV', 'כמה חברות יש ב-MEOVV?', ['5', '4', '6', '7']],
      ['MEOVV', 'מה שם הסינגל הראשון של MEOVV?', ['MEOW', 'HANDS UP', 'GO HARD', 'TOXIC CANDY']],
      ['MEOVV', 'באיזו שנה ערכה MEOVV את הופעת הבכורה?', ['2024', '2023', '2025', '2022']],
      ['Hearts2Hearts', 'לאיזו חברה שייכת Hearts2Hearts?', ['SM Entertainment', 'JYP Entertainment', 'HYBE', 'Starship Entertainment']],
      ['Hearts2Hearts', 'כמה חברות יש ב-Hearts2Hearts?', ['8', '6', '7', '9']],
      ['Hearts2Hearts', 'עם איזה שיר הופיעה Hearts2Hearts לראשונה?', ['The Chase', 'RUDE!', 'STYLE', 'FOCUS']],
      ['Hearts2Hearts', 'מי המנהיגה של Hearts2Hearts?', ['Jiwoo', 'Carmen', 'Stella', 'Yuha']],
      ['TUIDE', 'לאיזה לייבל שייכת TUIDE?', ['ABD (של HYBE)', 'Starship Entertainment', 'JYP Entertainment', 'YG Entertainment']],
      ['TUIDE', 'כמה חברות יש ב-TUIDE?', ['7', '5', '6', '4']],
      ['TUIDE', 'מה שם המיני-אלבום הראשון של TUIDE?', ['TUNE & PLAY', 'SUN KISS', 'Uncut Gem', 'Super Real Me']],
      ['TUIDE', 'מאיזה ביטוי מגיע השם TUIDE?', ['Tune the tide', 'Turn the side', 'Tune it, ride', 'True idea']],
      ['TUIDE', 'Seoyeon מ-TUIDE היא אחותה הצעירה של…', ['Jihyo מ-TWICE', 'Jennie מ-BLACKPINK', 'Karina מ-aespa', 'Yeji מ-ITZY']],
      ['KiiiKiii', 'לאיזו חברה שייכת KiiiKiii?', ['Starship Entertainment', 'HYBE', 'JYP Entertainment', 'SM Entertainment']],
      ['KiiiKiii', 'באיזו שנה ערכה KiiiKiii את הופעת הבכורה?', ['2025', '2024', '2023', '2026']],
      ['KiiiKiii', 'כמה חברות יש ב-KiiiKiii?', ['5', '4', '6', '7']],
      ['KiiiKiii', 'מה שם אלבום הבכורה (EP) של KiiiKiii?', ['Uncut Gem', 'Delulu Pack', 'Super Real Me', 'I\'ve Ive']],
      ['KiiiKiii', 'איזה שיר יצא לפני הבכורה של KiiiKiii, כהפתעה?', ['I DO ME', 'BTG', 'DANCING ALONE', 'Pop Off Pop Off']],
      ['KiiiKiii', 'איך נקרא הפאנדום של KiiiKiii?', ['TiiiKiii', 'DIVE', 'GLLIT', 'NSWER']],
      ['KiiiKiii', 'מה המשמעות של השם KiiiKiii?', ['צליל של צחקוק', 'מפתח', 'כוכב', 'חלום']],
      ['KiiiKiii', 'איזו להקה מאותה חברה הייתה קבוצת הבנות הקודמת לפני KiiiKiii?', ['IVE', 'ITZY', 'aespa', 'ILLIT']],
      ['BTS', 'באיזו שנה ערכו BTS את הופעת הבכורה שלהם?', ['2013', '2012', '2014', '2015']],
      ['BTS', 'מהו שיר הבכורה של BTS?', ['No More Dream', 'Fire', 'Dope', 'Boy In Luv']],
      ['BTS', 'כמה חברים יש ב-BTS?', ['7', '5', '6', '9']],
      ['BTS', 'מי המנהיג של BTS?', ['RM', 'Jin', 'SUGA', 'Jimin']],
      ['BTS', 'איך נקרא הפאנדום של BTS?', ['ARMY', 'BLINK', 'STAY', 'ONCE']],
      ['BTS', 'מי ה"מקנה" (החבר הצעיר ביותר) של BTS?', ['Jung Kook', 'V', 'Jimin', 'j-hope']],
      ['BTS', 'מי החבר המבוגר ביותר ב-BTS?', ['Jin', 'SUGA', 'RM', 'j-hope']],
      ['BTS', 'איזה שיר היה הראשון של BTS שהגיע למקום 1 ב-Billboard Hot 100?', ['Dynamite', 'Butter', 'IDOL', 'Fake Love']],
      ['BTS', 'לאיזו חברה שייכת BTS?', ['BIGHIT MUSIC', 'SM Entertainment', 'JYP Entertainment', 'YG Entertainment']],
      ['BTS', 'מה פירוש השם BTS בקוריאנית?', ['Bangtan Sonyeondan', 'Big Time Stars', 'Boys To Seoul', 'Best Team Sonyeon']],
      ['BTS', 'מה שם הבמה של SUGA כאמן סולו?', ['Agust D', 'Min Yoongi', 'Gloss', 'D-Town']],
      ['BTS', 'איך נקרא RM בתחילת דרכו?', ['Rap Monster', 'Real Man', 'Rap Master', 'Rhythm Maker']],
      ['BTS', 'מה הצבע שמזוהה עם BTS ו-ARMY?', ['סגול', 'ורוד', 'כחול', 'צהוב']],
      ['BTS', 'איזה חבר המציא את הביטוי "I Purple You" (Borahae)?', ['V', 'Jimin', 'Jin', 'RM']],
      ['BTS', 'באיזו שנה יצא השיר "Dynamite"?', ['2020', '2019', '2021', '2018']],
      ['BTS', 'באיזו שנה יצא השיר "Butter"?', ['2021', '2020', '2022', '2019']],
      ['BTS', 'עם איזו זמרת שיתפו BTS פעולה בשיר "Boy With Luv"?', ['Halsey', 'Selena Gomez', 'Lady Gaga', 'Dua Lipa']],
      ['BTS', 'עם איזו להקה הוציאו BTS את "My Universe"?', ['Coldplay', 'Maroon 5', 'Imagine Dragons', 'OneRepublic']],
      ['BTS', 'מהו שם סדרת האלבומים של BTS מ-2017–2018?', ['Love Yourself', 'Map of the Soul', 'Wings', 'The Most Beautiful Moment in Life']],
      ['BTS', 'מהו אלבום הבכורה (הסינגל-אלבום הראשון) של BTS?', ['2 Cool 4 Skool', 'O!RUL8,2?', 'Skool Luv Affair', 'Dark & Wild']],
      ['BTS', 'איזה שיר סולו הוציא Jin ב-2022?', ['The Astronaut', 'Seven', 'Like Crazy', 'Slow Dancing']],
      ['BTS', 'עם איזה שיר הגיע Jimin למקום 1 ב-Billboard Hot 100?', ['Like Crazy', 'Set Me Free Pt.2', 'Filter', 'Who']],
      ['BTS', 'עם מי שיתף Jung Kook פעולה בשיר "Seven"?', ['Latto', 'Doja Cat', 'Megan Thee Stallion', 'Cardi B']],
      ['BTS', 'מה שם אלבום הסולו של j-hope מ-2022?', ['Jack In The Box', 'Hope World', 'Indigo', 'Layover']],
      ['BTS', 'מה שם אלבום הסולו של RM מ-2022?', ['Indigo', 'mono.', 'Right Place, Wrong Person', 'D-Day']],
      ['BTS', 'מה שם אלבום הסולו של V מ-2023?', ['Layover', 'FACE', 'GOLDEN', 'Indigo']],
      ['BTS', 'מה שם אלבום הסולו של Jung Kook מ-2023?', ['GOLDEN', 'Seven', 'FACE', 'Layover']],
      ['BTS', 'איזה חבר הופיע בטקס הפתיחה של המונדיאל ב-2022?', ['Jung Kook', 'Jimin', 'V', 'j-hope']],
      ['BTS', 'מאיזו עיר מגיעים Jimin ו-Jung Kook?', ['בוסאן', 'סיאול', 'דגו', 'קוואנגג׳ו']],
      ['BTS', 'מאיזו עיר מגיע j-hope?', ['קוואנגג׳ו', 'בוסאן', 'דגו', 'סיאול']],
      ['BTS', 'מי ייסד את החברה שמנהלת את BTS?', ['Bang Si-hyuk', 'Park Jin-young', 'Lee Soo-man', 'Yang Hyun-suk']],
      ['BTS', 'באיזה ארגון נשאו BTS נאום ב-2018?', ['האו"ם', 'אונסק"ו', 'הפרלמנט האירופי', 'הבית הלבן']],
      ['BLACKPINK', 'באיזו שנה ערכו BLACKPINK את הופעת הבכורה שלהן?', ['2016', '2015', '2017', '2018']],
      ['BLACKPINK', 'לאיזו חברה שייכת BLACKPINK?', ['YG Entertainment', 'SM Entertainment', 'JYP Entertainment', 'BIGHIT MUSIC']],
      ['BLACKPINK', 'כמה חברות יש ב-BLACKPINK?', ['4', '3', '5', '6']],
      ['BLACKPINK', 'איך נקרא הפאנדום של BLACKPINK?', ['BLINK', 'ARMY', 'ONCE', 'STAY']],
      ['BLACKPINK', 'מאיזו מדינה מגיעה Lisa?', ['תאילנד', 'יפן', 'וייטנאם', 'סין']],
      ['BLACKPINK', 'עם אילו שירים ערכו BLACKPINK את הופעת הבכורה?', ['BOOMBAYAH ו-WHISTLE', 'DDU-DU DDU-DU', 'Kill This Love', 'Pink Venom']],
      ['BLACKPINK', 'איך נקרא אלבום האולפן הראשון של BLACKPINK?', ['THE ALBUM', 'BORN PINK', 'SQUARE UP', 'KILL THIS LOVE']],
      ['BLACKPINK', 'באיזו מדינה גדלה Rosé?', ['אוסטרליה', 'קנדה', 'ארצות הברית', 'אנגליה']],
      ['BLACKPINK', 'מי מהבאות חברה ב-BLACKPINK?', ['Jennie', 'Nayeon', 'Karina', 'Minji']],
      ['BLACKPINK', 'מי החברה הראשונה ב-BLACKPINK שהוציאה סינגל סולו?', ['Jennie', 'Rosé', 'Lisa', 'Jisoo']],
      ['BLACKPINK', 'עם מי הוציאה Rosé את "APT."?', ['Bruno Mars', 'Ed Sheeran', 'The Weeknd', 'Charlie Puth']],
      ['BLACKPINK', 'מה שם אלבום הסולו של Lisa מ-2021?', ['LALISA', 'MONEY', 'Alter Ego', 'ROCKSTAR']],
      ['BLACKPINK', 'מה שם השיר הראשי מאלבום הסולו של Jisoo, "ME"?', ['FLOWER', 'All Eyes On Me', 'SOLO', 'On The Ground']],
      ['BLACKPINK', 'עם איזו זמרת הוציאו BLACKPINK את "Sour Candy"?', ['Lady Gaga', 'Selena Gomez', 'Dua Lipa', 'Cardi B']],
      ['BLACKPINK', 'עם איזו זמרת הוציאו BLACKPINK את "Ice Cream"?', ['Selena Gomez', 'Lady Gaga', 'Ariana Grande', 'Doja Cat']],
      ['BLACKPINK', 'באיזו שנה היו BLACKPINK לאקט האסייתי הראשון שעמד בראש פסטיבל Coachella?', ['2023', '2019', '2022', '2024']],
      ['BLACKPINK', 'באיזו שנה יצא "DDU-DU DDU-DU"?', ['2018', '2017', '2019', '2016']],
      ['BLACKPINK', 'באיזו שנה יצא "How You Like That"?', ['2020', '2019', '2021', '2018']],
      ['BLACKPINK', 'אילו שני שירים היו סינגלים מהאלבום BORN PINK?', ['Pink Venom ו-Shut Down', 'Lovesick Girls ו-Ice Cream', 'Kill This Love ו-Don\'t Know What To Do', 'As If It\'s Your Last ו-Stay']],
      ['BLACKPINK', 'מי החברה המבוגרת ביותר ב-BLACKPINK?', ['Jisoo', 'Jennie', 'Rosé', 'Lisa']],
      ['BLACKPINK', 'מי החברה הצעירה ביותר ב-BLACKPINK?', ['Lisa', 'Rosé', 'Jennie', 'Jisoo']],
      ['BLACKPINK', 'מה שם אלבום הסולו של Rosé מ-2024?', ['rosie', 'R', 'APT.', 'number one girl']],
      ['BLACKPINK', 'מה שם אלבום הסולו של Jennie מ-2025?', ['Ruby', 'SOLO', 'You & Me', 'Mantra']],
      ['BLACKPINK', 'באיזו סדרה של HBO שיחקה Lisa ב-2025?', ['The White Lotus', 'Euphoria', 'The Idol', 'Succession']],
      ['BLACKPINK', 'מה שם הסרט התיעודי של BLACKPINK בנטפליקס (2020)?', ['Light Up the Sky', 'BLACKPINK: The Movie', 'Born Pink', 'In Your Area']],
      ['BLACKPINK', 'מה התפקיד המרכזי של Lisa בלהקה?', ['רקדנית ראשית', 'זמרת ראשית', 'מנהיגה', 'כותבת השירים']],
      ['Stray Kids', 'באיזו שנה ערכו Stray Kids את הופעת הבכורה שלהם?', ['2018', '2017', '2019', '2016']],
      ['Stray Kids', 'לאיזו חברה שייכים Stray Kids?', ['JYP Entertainment', 'SM Entertainment', 'YG Entertainment', 'BIGHIT MUSIC']],
      ['Stray Kids', 'כמה חברים יש היום ב-Stray Kids?', ['8', '7', '9', '6']],
      ['Stray Kids', 'מי המנהיג של Stray Kids?', ['Bang Chan', 'Changbin', 'Hyunjin', 'Felix']],
      ['Stray Kids', 'איך נקרא הפאנדום של Stray Kids?', ['STAY', 'ARMY', 'BLINK', 'MOA']],
      ['Stray Kids', 'איך נקרא צוות ההפקה של Bang Chan, Changbin ו-HAN?', ['3RACHA', 'Danceracha', 'Vocalracha', 'SKZ-Player']],
      ['Stray Kids', 'מהו שיר הבכורה של Stray Kids?', ['District 9', "God's Menu", 'MANIAC', 'Back Door']],
      ['Stray Kids', 'אילו שני חברים ב-Stray Kids גדלו באוסטרליה?', ['Bang Chan ו-Felix', 'HAN ו-I.N', 'Lee Know ו-Seungmin', 'Hyunjin ו-Changbin']],
      ['Stray Kids', 'מי מהבאים לא חבר ב-Stray Kids?', ['Jimin', 'Seungmin', 'Lee Know', 'I.N']],
      ['Stray Kids', 'דרך איזו תוכנית הוקמה הלהקה Stray Kids?', ['תוכנית הריאליטי Stray Kids', 'Produce 101', 'SIXTEEN', 'I-LAND']],
      ['Stray Kids', 'מי חברי יחידת הריקוד Danceracha?', ['Lee Know, Hyunjin ו-Felix', 'Bang Chan, Changbin ו-HAN', 'Seungmin ו-I.N', 'HAN, Felix ו-I.N']],
      ['Stray Kids', 'מי ה"מקנה" (החבר הצעיר ביותר) של Stray Kids?', ['I.N', 'Seungmin', 'Felix', 'HAN']],
      ['Stray Kids', 'מה שם הדמויות המצוירות (מסקוטים) של Stray Kids?', ['SKZOO', 'BT21', 'TRUZ', 'SKZ Friends']],
      ['Stray Kids', 'מה היה האלבום הראשון של Stray Kids שהגיע למקום 1 ב-Billboard 200?', ['ODDINARY', 'MAXIDENT', '5-STAR', 'NOEASY']],
      ['Stray Kids', 'באיזו שנה יצא "God\'s Menu"?', ['2020', '2019', '2021', '2018']],
      ['Stray Kids', 'באיזו שנה יצא "MANIAC"?', ['2022', '2021', '2023', '2020']],
      ['Stray Kids', 'אילו שחקנים הופיעו בקליפ של "Chk Chk Boom"?', ['Ryan Reynolds ו-Hugh Jackman', 'Tom Holland ו-Zendaya', 'Chris Evans ו-Chris Hemsworth', 'Keanu Reeves ו-Jack Black']],
      ['Stray Kids', 'איזה חבר עבד כרקדן מלווה של BTS לפני Stray Kids?', ['Lee Know', 'Hyunjin', 'Felix', 'Changbin']],
      ['Stray Kids', 'איזה חבר ידוע בקול העמוק במיוחד שלו?', ['Felix', 'Seungmin', 'I.N', 'Bang Chan']],
      ['Stray Kids', 'איזה חבר ידוע בציורים שלו?', ['Hyunjin', 'Changbin', 'HAN', 'Seungmin']],
      ['Stray Kids', 'באיזו מדינה גר HAN בחלק מילדותו?', ['מלזיה', 'אוסטרליה', 'יפן', 'תאילנד']],
      ['Stray Kids', 'מה שם השידור החי הקבוע של Bang Chan?', ["Chan's Room", "Bang's Live", 'SKZ Talker', "Chan's Studio"]],
      ['Stray Kids', 'מי חברי יחידת השירה Vocalracha?', ['Seungmin ו-I.N', 'Felix ו-HAN', 'Bang Chan ו-Hyunjin', 'Lee Know ו-Changbin']],
      ['Stray Kids', 'באיזה אירוע אופנה מפורסם השתתפו Stray Kids ב-2024?', ['Met Gala', 'Paris Fashion Week', 'Oscars', 'Grammy Awards']],
      ['CORTIS', 'באיזו שנה ערכו CORTIS את הופעת הבכורה שלהם?', ['2025', '2024', '2023', '2026']],
      ['CORTIS', 'לאיזו חברה שייכים CORTIS?', ['BIGHIT MUSIC', 'JYP Entertainment', 'SM Entertainment', 'BELIFT LAB']],
      ['CORTIS', 'כמה חברים יש ב-CORTIS?', ['5', '4', '6', '7']],
      ['CORTIS', 'מי מהבאים חבר ב-CORTIS?', ['Martin', 'Jungwon', 'Vernon', 'Felix']],
      ['CORTIS', 'מה שם אלבום הבכורה (EP) של CORTIS?', ['COLOR OUTSIDE THE LINES', 'Border: Day One', 'SUPER REAL ME', '17 Carat']],
      ['ILLIT', 'דרך איזו תוכנית הוקמה הלהקה ILLIT?', ['R U Next?', 'I-LAND', 'SIXTEEN', 'Produce 48']],
      ['ILLIT', 'לאיזו חברה שייכת ILLIT?', ['BELIFT LAB', 'BIGHIT MUSIC', 'Starship Entertainment', 'YG Entertainment']],
      ['ILLIT', 'באיזו שנה ערכו ILLIT את הופעת הבכורה שלהן?', ['2024', '2023', '2025', '2022']],
      ['ILLIT', 'מה שם הלהיט הראשון של ILLIT?', ['Magnetic', 'Eleven', 'Black Mamba', 'Supernova']],
      ['ILLIT', 'איך נקרא הפאנדום של ILLIT?', ['GLLIT', 'DIVE', 'MY', 'ENGENE']],
      ['ENHYPEN', 'איך נקרא הפאנדום של ENHYPEN?', ['ENGENE', 'MOA', 'CARAT', 'STAY']],
      ['ENHYPEN', 'באיזו שנה ערכו ENHYPEN את הופעת הבכורה שלהם?', ['2020', '2019', '2021', '2022']],
      ['ENHYPEN', 'מה שם אלבום הבכורה של ENHYPEN?', ['Border: Day One', 'Dimension: Dilemma', 'Manifesto: Day 1', 'Dark Blood']],
      ['ENHYPEN', 'מי המנהיג של ENHYPEN?', ['Jungwon', 'Jay', 'Jake', 'Sunghoon']],
      ['ENHYPEN', 'כמה חברים יש היום ב-ENHYPEN?', ['6', '7', '5', '8']],
      ['SEVENTEEN', 'מה הסוד מאחורי השם SEVENTEEN?', ['13 חברים + 3 יחידות + 1 קבוצה', 'הם התחילו עם 17 חברים', 'הגיל שלהם בבכורה', 'המספר המזל של החברה']],
      ['SEVENTEEN', 'לאיזו חברה שייכים SEVENTEEN?', ['Pledis Entertainment', 'JYP Entertainment', 'SM Entertainment', 'Starship Entertainment']],
      ['SEVENTEEN', 'מי המנהיג של SEVENTEEN?', ['S.Coups', 'Hoshi', 'Woozi', 'Mingyu']],
      ['SEVENTEEN', 'איך נקרא הפאנדום של SEVENTEEN?', ['CARAT', 'ENGENE', 'MOA', 'ONCE']],
      ['SEVENTEEN', 'מה שם אלבום הבכורה של SEVENTEEN (2015)?', ['17 Carat', 'Boys Be', 'Love & Letter', 'Al1']],
      ['IVE', 'מה שם שיר הבכורה של IVE?', ['Eleven', 'LOVE DIVE', 'After LIKE', 'I AM']],
      ['IVE', 'לאיזו חברה שייכת IVE?', ['Starship Entertainment', 'SM Entertainment', 'BELIFT LAB', 'YG Entertainment']],
      ['IVE', 'איך נקרא הפאנדום של IVE?', ['DIVE', 'MY', 'GLLIT', 'BLINK']],
      ['IVE', 'אילו שתי חברות ב-IVE היו קודם ב-IZ*ONE?', ['Yujin ו-Wonyoung', 'Liz ו-Rei', 'Gaeul ו-Leeseo', 'Rei ו-Wonyoung']],
      ['IVE', 'מי ה"מקנה" (הצעירה ביותר) של IVE?', ['Leeseo', 'Wonyoung', 'Liz', 'Rei']],
      ['aespa', 'מה שם שיר הבכורה של aespa?', ['Black Mamba', 'Next Level', 'Savage', 'Supernova']],
      ['aespa', 'איך נקרא הפאנדום של aespa?', ['MY', 'DIVE', 'ONCE', 'BLINK']],
      ['aespa', 'באיזו שנה ערכו aespa את הופעת הבכורה שלהן?', ['2020', '2019', '2021', '2022']],
      ['TWICE', 'כמה חברות יפניות יש ב-TWICE?', ['3', '2', '1', '4']],
      ['TWICE', 'איך נקראת יחידת המשנה של החברות היפניות ב-TWICE?', ['MiSaMo', 'TWICE J', 'MoSaMi', 'Japan Line']],
      ['TWICE', 'באיזו שנה ערכו TWICE את הופעת הבכורה שלהן?', ['2015', '2014', '2016', '2017']],
      ['TWICE', 'באיזו חברה הוקמה TWICE?', ['JYP Entertainment', 'SM Entertainment', 'YG Entertainment', 'Starship Entertainment']],
      ['TWICE', 'מאיזו מדינה מגיעה Tzuyu?', ['טייוואן', 'יפן', 'סין', 'תאילנד']],
      ['LE SSERAFIM', 'באיזו שנה ערכו LE SSERAFIM את הופעת הבכורה שלהן?', ['2022', '2021', '2023', '2020']],
      ['LE SSERAFIM', 'מה שם אלבום הבכורה של LE SSERAFIM?', ['FEARLESS', 'ANTIFRAGILE', 'EASY', 'CRAZY']],
      ['LE SSERAFIM', 'איך נקרא הפאנדום של LE SSERAFIM?', ['FEARNOT', 'GLLIT', 'DIVE', 'MY']],
      ['LE SSERAFIM', 'לאיזו חברה שייכת LE SSERAFIM?', ['Source Music', 'BELIFT LAB', 'Starship Entertainment', 'Cube Entertainment']],
      ['TXT', 'מי המנהיג של TXT?', ['Soobin', 'Yeonjun', 'Taehyun', 'Beomgyu']],
      ['TXT', 'מה השם המלא של TXT?', ['TOMORROW X TOGETHER', 'TODAY X TOMORROW', 'TEAM X TEN', 'TOGETHER X TONIGHT']],
      ['TXT', 'כמה חברים יש ב-TXT?', ['5', '4', '6', '7']],
      ['ATEEZ', 'איך נקרא הפאנדום של ATEEZ?', ['ATINY', 'CARAT', 'MOA', 'STAY']],
      ['ATEEZ', 'לאיזו חברה שייכים ATEEZ?', ['KQ Entertainment', 'Pledis Entertainment', 'Cube Entertainment', 'SM Entertainment']],
      ['ATEEZ', 'מי המנהיג (ה"קפטן") של ATEEZ?', ['Hongjoong', 'Seonghwa', 'San', 'Yunho']],
      ['ATEEZ', 'באיזו שנה ערכו ATEEZ את הופעת הבכורה שלהם?', ['2018', '2017', '2019', '2020']],
      ['i-dle', 'איך נקראה i-dle לפני שינוי השם ב-2025?', ['(G)I-DLE', 'IDOL-G', 'G-IDLE Girls', 'I.D.L.E']],
      ['i-dle', 'לאיזו חברה שייכת i-dle?', ['Cube Entertainment', 'YG Entertainment', 'Source Music', 'KQ Entertainment']],
      ['i-dle', 'איך נקרא הפאנדום של i-dle?', ['Neverland', 'FEARNOT', 'MONSTIEZ', 'BLINK']],
      ['i-dle', 'מי המנהיגה של i-dle?', ['Soyeon', 'Miyeon', 'Minnie', 'Yuqi']],
      ['BABYMONSTER', 'לאיזו חברה שייכת BABYMONSTER?', ['YG Entertainment', 'JYP Entertainment', 'SM Entertainment', 'Source Music']],
      ['BABYMONSTER', 'איך נקרא הפאנדום של BABYMONSTER?', ['MONSTIEZ', 'Neverland', 'ATINY', 'BLINK']],
      ['BABYMONSTER', 'כמה חברות יש ב-BABYMONSTER?', ['7', '5', '6', '8']],
      ['NCT 127', 'על שם מה נקראת NCT 127?', ['קו האורך של סיאול', 'מספר החברים בלהקה', 'תאריך הבכורה', 'מספר הבית של החברה']],
      ['NCT DREAM', 'מהו שיר הבכורה של NCT DREAM?', ['Chewing Gum', 'Hot Sauce', 'Candy', 'Glitch Mode']],
      ['EXO', 'באיזו שנה ערכו EXO את הופעת הבכורה שלהם?', ['2012', '2010', '2014', '2015']],
      ['EXO', 'איך נקרא הפאנדום של EXO?', ['EXO-L', 'ReVeluv', 'NCTzen', 'ARMY']],
      ['Red Velvet', 'איך נקרא הפאנדום של Red Velvet?', ['ReVeluv', 'MIDZY', 'NSWER', 'BLINK']],
      ['Red Velvet', 'באיזו שנה ערכו Red Velvet את הופעת הבכורה שלהן?', ['2014', '2012', '2016', '2018']],
      ['ITZY', 'מהו שיר הבכורה של ITZY?', ['DALLA DALLA', 'WANNABE', 'ICY', 'Not Shy']],
      ['ITZY', 'איך נקרא הפאנדום של ITZY?', ['MIDZY', 'NSWER', 'ONCE', 'DIVE']],
      ['NMIXX', 'איך נקרא הפאנדום של NMIXX?', ['NSWER', 'MIDZY', 'MY', 'GLLIT']],
      ['NMIXX', 'מה שם אלבום הבכורה של NMIXX?', ['AD MARE', 'ENTWURF', 'Fe3O4', 'Heavy Serenade']],
      ['ZEROBASEONE', 'דרך איזו תוכנית הוקמה ZEROBASEONE?', ['Boys Planet', 'I-LAND', 'Produce 101', 'R U Next?']],
      ['TREASURE', 'איך נקרא הפאנדום של TREASURE?', ['Treasure Makers (Teume)', 'MONSTIEZ', 'ATINY', 'CARAT']],
      ['כללי', 'מה פירוש המילה "מקנה" (maknae) ב-K-pop?', ['החבר הצעיר ביותר', 'המנהיג', 'הזמר הראשי', 'הרקדן הראשי']],
      ['כללי', 'מה זה "קאמבק" ב-K-pop?', ['יציאה עם שיר או אלבום חדש', 'חזרה מהצבא', 'הופעה חוזרת באותה עיר', 'פירוק ואיחוד של להקה']],
      ['כללי', 'לאיזו להקה שייך הפאנדום ONCE?', ['TWICE', 'BLACKPINK', 'Red Velvet', 'aespa']],
      ['כללי', 'מה זה "ביאס" (bias)?', ['החבר האהוב עליך בלהקה', 'שיר שלא אוהבים', 'מעריץ חדש', 'הופעה ראשונה']],
      ['כללי', 'מה זה "אגיו" (aegyo)?', ['התנהגות חמודה ומתוקה', 'ריקוד קבוצתי', 'סוג של קליפ', 'פרס במוזיקה']],
      ['כללי', 'מה זה "פאנקאם" (fancam)?', ['סרטון שמתמקד בחבר אחד בהופעה', 'מצלמת אבטחה בקונצרט', 'קליפ רשמי', 'תמונת סלפי של מעריץ']],
      ['כללי', 'מה פירוש "סונבה" (sunbae)?', ['אמן ותיק ממך', 'אמן צעיר ממך', 'מנהל להקה', 'מעריץ מושבע']],
      ['כללי', 'מה פירוש המילה "הליו" (Hallyu)?', ['הגל הקוריאני', 'שיר אהבה', 'להקת בנות', 'מופע חי']],
      ['כללי', 'מי ייסד את JYP Entertainment?', ['Park Jin-young', 'Lee Soo-man', 'Yang Hyun-suk', 'Bang Si-hyuk']],
      ['כללי', 'מי ייסד את SM Entertainment?', ['Lee Soo-man', 'Park Jin-young', 'Yang Hyun-suk', 'Bang Si-hyuk']],
      ['כללי', 'מי ייסד את YG Entertainment?', ['Yang Hyun-suk', 'Lee Soo-man', 'Park Jin-young', 'Bang Si-hyuk']],
      ['כללי', 'איזה שיר היה הסרטון הראשון ביוטיוב שעבר מיליארד צפיות?', ['Gangnam Style', 'Gentleman', 'Despacito', 'Baby']],
      ['כללי', 'דרך איזו תוכנית הוקמה הלהקה TWICE?', ['SIXTEEN', 'Produce 101', 'I-LAND', 'Mix Nine']],
      ['כללי', 'כמה חברים יש ב-SEVENTEEN?', ['13', '17', '11', '9']],
      ['כללי', 'לאיזו חברה שייכת aespa?', ['SM Entertainment', 'JYP Entertainment', 'YG Entertainment', 'HYBE']],
      ['כללי', 'לאיזו להקה שייך הפאנדום MOA?', ['TXT', 'ENHYPEN', 'ATEEZ', 'NCT']],
      ['כללי', 'לאיזו להקה שייך הפאנדום EXO-L?', ['EXO', 'SHINee', 'Super Junior', 'BIGBANG']],
      ['כללי', 'דרך איזו תוכנית הוקמה הלהקה ENHYPEN?', ['I-LAND', 'SIXTEEN', 'Produce X 101', 'Boys Planet']],
      ['כללי', 'מה זה "אול-קיל" (all-kill)?', ['מקום 1 בכל מצעדי המוזיקה בבת אחת', 'ביטול הופעה', 'פירוק להקה', 'סוף סיבוב הופעות']],
      ['כללי', 'מה זה "לייטסטיק" ב-K-pop?', ['מקל תאורה רשמי של פאנדום', 'במת הופעה', 'כרטיס VIP', 'מיקרופון אלחוטי']]
];

// ---------- Events ----------
// Each event runs between start and end (inclusive, local dates). While it runs,
// missions earn event tokens; tokens open event packs with themed cards
// (one card per member). Add next year's events by copying an entry.
export const EVENTS = [
  {
    id: 'xmas2026', name: 'כריסמס 2026', short: 'כריסמס', start: '2026-11-25', end: '2027-01-05',
    color: '#FF4D5E', accent: '#5BD68A', token: 'כוכבי שלג', version: 'כריסמס', packCost: 2,
    blurb: 'החברים לבושים בבגדי חג — אספו את קלפי הכריסמס לפני שהאירוע נגמר!'
  },
  {
    id: 'halloween2027', name: 'הלווין 2027', short: 'הלווין', start: '2027-10-20', end: '2027-11-03',
    color: '#FF8A3D', accent: '#9B6BFF', token: 'דלעות', version: 'הלווין', packCost: 2,
    blurb: 'תחפושות, דלעות ואווירה מפחידה — קלפי הלווין זמינים רק בתקופת האירוע.'
  }
];

// Missions are the same shape for every event. daily: resets every day.
// key = what is counted; goal = how many; reward = event tokens.
export const MISSIONS = [
  { id: 'visit', daily: true, key: 'visit', goal: 1, reward: 1, text: 'היכנס/י לאתר היום' },
  { id: 'games2', daily: true, key: 'games', goal: 2, reward: 1, text: 'שחק/י 2 משחקים היום' },
  { id: 'memory5', key: 'memoryGames', goal: 5, reward: 3, text: 'סיים/י 5 משחקי זיכרון' },
  { id: 'trivia30', key: 'triviaCorrect', goal: 30, reward: 3, text: 'ענה/י נכון על 30 שאלות טריוויה' },
  { id: 'who10', key: 'whoStreak', goal: 10, reward: 3, max: true, text: 'הגע/י לרצף של 10 ב"מי חבר הלהקה?"' },
  { id: 'packs5', key: 'packs', goal: 3, reward: 2, text: 'פתח/י 3 חבילות' },
  { id: 'eventPacks3', key: 'eventPacks', goal: 2, reward: 2, text: 'קנה/י 2 קלפי אירוע' }
];

export const EVENT_CARDS = {};
EVENTS.forEach((ev) => {
  EVENT_CARDS[ev.id] = [];
  GROUPS.forEach((g) => g.m.forEach((member, i) => {
    const c = {
      id: `ev-${ev.id}-${g.id}-${i}`, gid: g.id, mkey: `${g.id}-${i}`, group: g.name, member, vname: ev.version,
      r: 2, rarityLabel: 'אירוע', rc: ev.color, num: 1, event: ev.id,
      initial: member.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase(),
      bg: `linear-gradient(160deg, ${ev.color}55, hsl(${g.hue + i * 9}, 40%, 22%) 60%, ${ev.accent}44)`
    };
    EVENT_CARDS[ev.id].push(c);
    CARD_BY_ID[c.id] = c;
  }));
});

const dayNum = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
export function todayNum(now = new Date()) { return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5; }

// "?event=<id>" in the URL previews an event as if it were running (for testing).
export function eventStatus(ev, now = new Date()) {
  const t = todayNum(now);
  const forced = typeof location !== 'undefined' && new URLSearchParams(location.search).get('event') === ev.id;
  if (forced || (t >= dayNum(ev.start) && t <= dayNum(ev.end))) return { state: 'active', daysLeft: Math.max(0, dayNum(ev.end) - t) };
  if (t < dayNum(ev.start)) return { state: 'upcoming', daysUntil: dayNum(ev.start) - t };
  return { state: 'past' };
}

