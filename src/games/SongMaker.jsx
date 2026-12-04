import { useEffect, useRef, useState } from 'react';
import { MicWave } from '../components/MicWave.jsx';
import { drawCover, bidi } from '../songs.js';

// K-pop Song Studio: pick a concept, tap beats and a melody on a grid (the melody uses a pentatonic scale, so every
// note sounds good), write lyrics (or let the studio write them), design a cover, play the whole song with karaoke,
// and record yourself singing over it. All sounds are made live in the browser (WebAudio) — no samples.

const STEPS = 16;
const CONCEPTS = {
  cute: { name: 'Cute Pop', emoji: '💖', bpm: 118, minor: false, key: 0, prog: [0, 7, 9, 5], c1: '#FF9ED2', c2: '#FFD36E', lead: 'pluck', drums: 'pop' },
  crush: { name: 'Girl Crush', emoji: '🖤', bpm: 100, minor: true, key: 9, prog: [0, 8, 3, 10], c1: '#2B1B3D', c2: '#FF2E63', lead: 'synth', drums: 'crush' },
  summer: { name: 'Summer', emoji: '🌊', bpm: 112, minor: false, key: 2, prog: [0, 5, 9, 7], c1: '#3DD9FF', c2: '#FFE66D', lead: 'bell', drums: 'summer' },
  dreamy: { name: 'Dreamy', emoji: '🌙', bpm: 88, minor: false, key: 5, prog: [0, 9, 5, 7], c1: '#6C5CE7', c2: '#A8E6FF', lead: 'flute', drums: 'dreamy' },
  hiphop: { name: 'Hip-Hop', emoji: '⚡', bpm: 140, minor: true, key: 4, prog: [0, 0, 8, 7], c1: '#111827', c2: '#FACC15', lead: 'synth', drums: 'trap' }
};
const LEADS = { pluck: 'פלאק 🎸', synth: 'סינת׳ ⚡', bell: 'פעמונים 🔔', flute: 'חליל 🌬️', piano: 'פסנתר 🎹' };
const DRUM_ROWS = [['kick', 'תוף בס', '🥁', '#FF5C9E'], ['snare', 'קלאפ', '👏', '#FFC94D'], ['hat', 'היי-האט', '✨', '#3DD9FF'], ['bass', 'בס', '🎸', '#8EF0B0']];
const MEL_ROWS = 7;

// ---- patterns ----
const DRUMS = {
  pop: { kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], ckick: [0, 4, 8, 12] },
  crush: { kick: [0, 3, 8, 11], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 13, 14, 15], ckick: [0, 3, 6, 8, 11, 14] },
  summer: { kick: [0, 4, 8, 12], snare: [3, 6, 11, 14], hat: [2, 6, 10, 14], ckick: [0, 4, 8, 12] },
  dreamy: { kick: [0, 7, 10], snare: [4, 12], hat: [2, 6, 10, 14], ckick: [0, 7, 8, 10] },
  trap: { kick: [0, 6, 10], snare: [8], hat: [0, 2, 4, 6, 7, 8, 10, 12, 13, 14, 15], ckick: [0, 3, 6, 10, 13] }
};
const empty = () => ({ kick: Array(STEPS).fill(0), snare: Array(STEPS).fill(0), hat: Array(STEPS).fill(0), bass: Array(STEPS).fill(0), mel: Array(STEPS).fill(-1) });
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
function makePattern(concept, chorus) {
  const d = DRUMS[CONCEPTS[concept].drums], p = empty();
  (chorus ? d.ckick : d.kick).forEach((i) => { p.kick[i] = 1; p.bass[i] = 1; });
  d.snare.forEach((i) => { p.snare[i] = 1; });
  d.hat.forEach((i) => { p.hat[i] = 1; });
  if (chorus) p.bass[14] = 1;
  // melody: a hooky rhythm, notes walk up and down the scale; the chorus sits higher
  const rhythms = [[0, 2, 3, 6, 8, 10, 11, 14], [0, 3, 6, 8, 11, 14], [0, 2, 4, 6, 8, 9, 10, 12], [0, 1, 2, 4, 8, 9, 10, 12, 14]];
  let n = chorus ? 4 : 2;
  rnd(rhythms).forEach((i) => { n = Math.max(0, Math.min(MEL_ROWS - 1, n + rnd([-2, -1, -1, 0, 1, 1, 2]))); p.mel[i] = n; });
  return p;
}
const newSong = (concept = 'cute') => ({
  id: Date.now(), title: randomTitle(), artist: randomGroup(), concept, bpm: CONCEPTS[concept].bpm, lead: CONCEPTS[concept].lead, chords: true,
  verse: makePattern(concept, false), chorus: makePattern(concept, true), lyrics: writeLyrics(concept), lang: 'mix', singer: 'me'
});

// ---- words ----
const TITLES = ['LOVE BOMB', 'Sugar Rush', 'Neon Heart', 'Midnight Candy', 'Pop Pop!', 'Starlight', 'Bling Bling', 'Cherry Sky', 'Boom Boom', 'Mirror Mirror', 'Dream Drive', 'Ice Cream Love', 'Moonwalk', 'Butterfly', 'Hello Hello', 'Bubble Gum', 'Galaxy', 'Firework', 'Lollipop', 'My Way', 'Electric', 'Peach Fuzz'];
const GROUP_A = ['STAR', 'NOVA', 'LUNA', 'CANDY', 'PIXEL', 'MOON', 'SKY', 'NEON', 'CHERRY', 'GLOW', 'POP', 'VIVID'];
const GROUP_B = ['GIRLS', 'BOYS', 'X', '9', 'LIGHT', 'WAVE', 'KISS', 'ON', 'BEAT', 'DAY', 'ZONE', ''];
function randomTitle() { return rnd(TITLES); }
function randomGroup() { const a = rnd(GROUP_A), b = rnd(GROUP_B); return b ? `${a}${/\d|X/.test(b) ? '' : ' '}${b}` : a; }
const VERSE = {
  cute: ['הלב שלי עושה בום בום בום 💓', 'כל פעם שאתה מחייך אליי', 'כמו מרשמלו ורוד בשמיים', 'Saranghae, רק אותך אני רואה', 'מסתובבת בחדר, שרה לבד', 'כתבתי את השם שלך על החלון', 'נוצץ, נוצץ, כמו כוכב קטן', 'Ppali ppali, בוא אליי כבר'],
  crush: ['אני לא מחכה לאף אחד', 'נכנסת לחדר, כולם שותקים', 'Don\'t stop, אני כבר בדרך', 'השעון מתקתק, הלב חזק', 'ראיתי את הסוף ולא פחדתי', 'הכתר שלי עשוי מכוכבים', 'תסתכל טוב, זאת אני', 'Neomu, neomu — חזקה מדי'],
  summer: ['השמש מנשקת את הגלים', 'קרח בכוס וחול על הרגליים', 'נוסעים לים עם החלונות פתוחים', 'Hello summer, איפה היית?', 'ריח של אבטיח וקרם הגנה', 'רוקדים ברחוב עד השקיעה', 'הרוח מעיפה לי את השיער', 'יום כחול, לב כחול'],
  dreamy: ['בין העננים אני שומעת אותך', 'הירח מדליק לי את הדרך', 'עוצמת עיניים וחולמת', 'Byeol-i bitna, כוכבים נופלים', 'לילה רך כמו שמיכה', 'אני ואתה בגלקסיה אחרת', 'מסתובבים לאט בשקט', 'הזמן עוצר כשאתה פה'],
  hiphop: ['Yeah, מהשכונה עד הבמה', 'עובדת קשה כל לילה', 'Bling bling, הכל נוצץ פה', 'אף אחד לא יעצור את הקצב', 'Let\'s go, הקהל צועק', 'מרימים ידיים למעלה', 'הביט חזק, הלב חזק יותר', 'Hwaiting! אנחנו בדרך']
};
const HOOKS = {
  cute: ['Oh my, oh my, my heart goes boom!', 'Saranghae, saranghae, אתה שלי', 'Pop pop, הלב קופץ', 'Love bomb, love bomb, בום!'],
  crush: ['Bow down, it\'s my time', 'Hey! אני המלכה פה', 'Red light, green light — go!', 'Boom, boom, I\'m on fire'],
  summer: ['Summer, summer, la la la', 'רוקדים עד הבוקר, oh yeah!', 'Splash! קפיצה לים', 'Sunshine, sunshine, אתה השמש'],
  dreamy: ['Fly me to the moon tonight', 'Dream, dream, אל תעיר אותי', 'Starlight, starlight, שיר לי', 'Byeol-i, byeol-i, ooh'],
  hiphop: ['Hands up! Hands up!', 'We go, we go, we go!', 'Bling bling, זה הכל שלנו', 'Hey, ho, let\'s go!']
};
// Same feelings, all in Hebrew / all in English (the lists above mix Hebrew, English and Korean like real K-pop)
const VERSE_HE = {
  cute: ['הלב שלי עושה בום בום בום', 'כל פעם שאתה מחייך אליי', 'כמו מרשמלו ורוד בשמיים', 'רק אותך אני רואה', 'מסתובבת בחדר ושרה לבד', 'כתבתי את השם שלך על החלון', 'נוצץ, נוצץ, כמו כוכב קטן', 'מהר, מהר, בוא אליי כבר'],
  crush: ['אני לא מחכה לאף אחד', 'נכנסת לחדר, כולם שותקים', 'אל תעצור, אני כבר בדרך', 'השעון מתקתק, הלב חזק', 'ראיתי את הסוף ולא פחדתי', 'הכתר שלי עשוי מכוכבים', 'תסתכל טוב, זאת אני', 'חזקה מדי, חזקה מדי'],
  summer: ['השמש מנשקת את הגלים', 'קרח בכוס וחול על הרגליים', 'נוסעים לים עם החלונות פתוחים', 'שלום לך קיץ, איפה היית', 'ריח של אבטיח וקרם הגנה', 'רוקדים ברחוב עד השקיעה', 'הרוח מעיפה לי את השיער', 'יום כחול, לב כחול'],
  dreamy: ['בין העננים אני שומעת אותך', 'הירח מדליק לי את הדרך', 'עוצמת עיניים וחולמת', 'כוכבים נופלים בשקט', 'לילה רך כמו שמיכה', 'אני ואתה בגלקסיה אחרת', 'מסתובבים לאט בשקט', 'הזמן עוצר כשאתה פה'],
  hiphop: ['מהשכונה עד הבמה', 'עובדת קשה כל לילה', 'הכל נוצץ פה, הכל שלנו', 'אף אחד לא יעצור את הקצב', 'קדימה, הקהל צועק', 'מרימים ידיים למעלה', 'הביט חזק, הלב חזק יותר', 'יאללה, אנחנו בדרך']
};
const HOOKS_HE = {
  cute: ['הלב שלי עושה בום!', 'אתה שלי, רק שלי', 'קופץ, קופץ, הלב קופץ', 'בום, בום, אהבה!'],
  crush: ['תורידו את הראש, זה התור שלי', 'היי! אני המלכה פה', 'אדום, ירוק — קדימה!', 'בוערת, בוערת, אש!'],
  summer: ['קיץ, קיץ, לה לה לה', 'רוקדים עד הבוקר, או יה!', 'ספלאש! קפיצה לים', 'שמש, שמש, אתה השמש'],
  dreamy: ['תעיף אותי לירח הלילה', 'חלום, חלום, אל תעיר אותי', 'אור של כוכבים, שיר לי', 'אוו, אוו, כוכבים'],
  hiphop: ['ידיים למעלה! ידיים למעלה!', 'יוצאים, יוצאים, יוצאים!', 'הכל נוצץ, הכל שלנו', 'היי, הו, קדימה!']
};
const VERSE_EN = {
  cute: ['My heart goes boom boom boom', 'Every time you smile at me', 'Like a pink marshmallow sky', 'You\'re the only one I see', 'Spinning in my room alone', 'I wrote your name on the window', 'Twinkle, twinkle, little star', 'Hurry, hurry, come to me'],
  crush: ['I don\'t wait for anyone', 'I walk in, the room goes quiet', 'Don\'t stop, I\'m on my way', 'The clock is ticking, my heart is strong', 'I saw the end and wasn\'t scared', 'My crown is made of stars', 'Take a good look, it\'s me', 'Too strong, too strong for you'],
  summer: ['The sun is kissing every wave', 'Ice in my cup and sand on my feet', 'Driving to the beach, windows down', 'Hello summer, where have you been', 'Watermelon and sunscreen', 'Dancing in the street till sunset', 'The wind is in my hair', 'Blue day, blue heart'],
  dreamy: ['Up in the clouds I hear you', 'The moon lights up my way', 'I close my eyes and dream', 'Falling stars all around', 'A night as soft as a blanket', 'You and me in another galaxy', 'Slowly spinning in the quiet', 'Time stops when you\'re here'],
  hiphop: ['From the block up to the stage', 'Working hard every night', 'Bling bling, everything shines', 'Nobody stops this beat', 'Let\'s go, the crowd is loud', 'Hands up in the air', 'The beat is strong, my heart is stronger', 'Fighting! We\'re on our way']
};
const HOOKS_EN = {
  cute: ['Oh my, oh my, my heart goes boom!', 'You are mine, all mine', 'Pop pop, my heart goes pop', 'Love bomb, love bomb, boom!'],
  crush: ['Bow down, it\'s my time', 'Hey! I\'m the queen', 'Red light, green light — go!', 'Boom, boom, I\'m on fire'],
  summer: ['Summer, summer, la la la', 'Dance until the morning, oh yeah!', 'Splash! Jump into the sea', 'Sunshine, sunshine, you\'re my sun'],
  dreamy: ['Fly me to the moon tonight', 'Dream, dream, don\'t wake me up', 'Starlight, starlight, sing to me', 'Ooh, ooh, shooting stars'],
  hiphop: ['Hands up! Hands up!', 'We go, we go, we go!', 'Bling bling, it\'s all ours', 'Hey, ho, let\'s go!']
};
const BANK = { mix: [VERSE, HOOKS], he: [VERSE_HE, HOOKS_HE], en: [VERSE_EN, HOOKS_EN] };
// Lyrics about what the song is about (the "prompt"): K-pop style lines built around the topic
const TOPIC = {
  mix: [['בכל בוקר — {T} בראש שלי', '{T}, {T}, אין עוד כמו זה', 'כל הלילה שירים על {T}', 'עם {T} הכל נוצץ ✨', 'המחברת שלי מלאה ב{T}', 'הלב עושה בום בגלל {T}', 'גם בגשם, גם בשמש — {T}', '{T} זה הסיפור שלי', 'סוגרים עיניים ורואים {T}', 'Neomu joha — {T}!', 'כל העולם צריך לשמוע על {T}', 'מסתובבים ושרים על {T}'],
    ['Oh {T}, oh {T}!', '{T}, saranghae! 💖', 'כולם שרים: {T}!', '{T} — bling bling bling', 'Hey! {T}! Hey!', 'La la la, {T}!', '{T}, you\'re my star ⭐', 'Boom boom, {T}!']],
  he: [['בכל בוקר — {T} בראש שלי', '{T}, {T}, אין עוד כמו זה', 'כל הלילה שירים על {T}', 'עם {T} הכל נוצץ', 'המחברת שלי מלאה ב{T}', 'הלב עושה בום בגלל {T}', 'גם בגשם, גם בשמש — {T}', '{T} זה הסיפור שלי', 'סוגרים עיניים ורואים {T}', 'כל העולם צריך לשמוע על {T}', 'מסתובבים ושרים על {T}'],
    ['הו {T}, הו {T}!', '{T}, אני אוהבת אותך!', 'כולם שרים: {T}!', '{T} — נוצץ, נוצץ', 'היי! {T}! היי!', 'לה לה לה, {T}!', '{T}, אתה הכוכב שלי', 'בום בום, {T}!']],
  en: [['Every morning — {T} on my mind', '{T}, {T}, nothing else like it', 'All night long I sing about {T}', 'With {T} everything shines', 'My notebook is full of {T}', 'My heart goes boom because of {T}', 'In the rain, in the sun — {T}', '{T} is my story', 'I close my eyes and see {T}', 'The whole world should hear about {T}', 'Spinning around, singing about {T}'],
    ['Oh {T}, oh {T}!', '{T}, I love you!', 'Everybody sing: {T}!', '{T} — bling bling bling', 'Hey! {T}! Hey!', 'La la la, {T}!', '{T}, you\'re my star', 'Boom boom, {T}!']]
};
export function writeAbout(concept, topic, lang = 'mix') {
  const T = topic.trim().slice(0, 30), fill = (x) => x.replaceAll('{T}', T);
  const once = (x) => T.length <= 10 || x.split('{T}').length === 2; // long topics aren't repeated twice in one line
  const [TV, TH] = TOPIC[lang] || TOPIC.mix;
  const tv = [...TV].filter(once).sort(() => Math.random() - 0.5).map(fill), cv = [...(BANK[lang] || BANK.mix)[0][concept]].sort(() => Math.random() - 0.5);
  const hooks = [...TH].filter(once).sort(() => Math.random() - 0.5).map(fill);
  return { verse: [tv[0], cv[0], tv[1], tv[2]], chorus: [hooks[0], hooks[1], hooks[0], hooks[2]] };
}
const titleAbout = (topic) => { const T = topic.trim(); return T.length <= 14 ? rnd([T, `Oh ${T}`, `${T} ♡`, `${T}!`]) : T.slice(0, 24); };
function writeLyrics(concept, lang = 'mix') {
  const [V, H] = BANK[lang] || BANK.mix;
  const v = [...V[concept]].sort(() => Math.random() - 0.5), h = rnd(H[concept]), h2 = rnd(H[concept].filter((x) => x !== h));
  return { verse: v.slice(0, 4), chorus: [h, h2, h, `${h.split(/[,!—]/)[0].trim()}!${lang === 'mix' ? ' 🎤' : ''}`] };
}

// ---- the computer singer ----
// The studio voice is made of sound waves in the page (so it gets reverb and echo, blends with the music and is
// recorded): it sings the melody on the vowels of the lyrics. Optional words come from the browser's speaking voice —
// only a few words per line, and browsers don't let a page record that voice or add effects to it.
const canSing = typeof window !== 'undefined' && 'speechSynthesis' in window;
export const AI_VOICES = { girl: '👩 זמרת', boy: '👨 זמר', choir: '🎶 מקהלה', robot: '🤖 רובוט' };
export function speechVoices(lang) {
  if (!canSing) return [];
  const vs = window.speechSynthesis.getVoices();
  const want = lang === 'he' ? ['he'] : lang === 'en' ? ['en'] : ['he', 'en'];
  return vs.filter((v) => want.some((w) => v.lang.toLowerCase().startsWith(w)));
}
function voiceFor(line, name) {
  const he = /[֐-׿]/.test(line), vs = canSing ? window.speechSynthesis.getVoices() : [];
  const fits = (v) => v.lang.toLowerCase().startsWith(he ? 'he' : 'en');
  const chosen = vs.find((v) => v.name === name && fits(v));
  return { voice: chosen || vs.find(fits) || null, lang: he ? 'he-IL' : 'en-US' };
}
const shortLine = (line, n) => line.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').split(/[,—!?.]/)[0].trim().split(/\s+/).slice(0, n).join(' ');
function singLine(line, seconds, chorus, name) {
  if (!canSing || !line) return;
  const text = shortLine(line, chorus ? 4 : 3); if (!text) return;
  const u = new SpeechSynthesisUtterance(text), { voice, lang } = voiceFor(text, name);
  u.lang = lang; if (voice) u.voice = voice;
  u.rate = Math.max(0.8, Math.min(1.25, (text.length / (seconds * 9))));
  u.pitch = chorus ? 1.3 : 1.1; u.volume = 0.85;
  window.speechSynthesis.speak(u);
}
// the vowel each sung note uses, taken from the words of the line
const VOWELS = { a: [800, 1200, 2800], e: [480, 1850, 2650], i: [320, 2250, 3000], o: [520, 880, 2550], u: [360, 800, 2450] };
function vowelsOf(line) {
  const v = (line || '').toLowerCase().match(/[aeiou]/g);
  return v && v.length ? v : ['a', 'o', 'e', 'a', 'i', 'o'];
}

// ---- sound ----
const midi = (n) => 440 * 2 ** ((n - 69) / 12);
function scaleNotes(song) {
  const c = CONCEPTS[song.concept], ints = c.minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9], root = 60 + c.key, out = [];
  for (let i = 0; out.length < MEL_ROWS; i++) out.push(root + ints[i % 5] + 12 * Math.floor(i / 5));
  return out.reverse(); // row 0 = highest
}
function chordAt(song, bar) {
  const c = CONCEPTS[song.concept], deg = c.prog[bar % 4], root = 48 + c.key + deg;
  const minor = c.minor ? ![3, 8, 10].includes(deg) : [9, 2, 4].includes(deg);
  return { root, notes: [root, root + (minor ? 3 : 4), root + 7] };
}

function makeEngine() {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  const master = ac.createGain(); master.gain.value = 0.8; master.connect(comp); comp.connect(ac.destination);
  const recDest = ac.createMediaStreamDestination(); comp.connect(recDest);
  const out = master;
  // effects for the studio voice: reverb (a made-up room) + echo
  const fx = ac.createGain(); fx.gain.value = 1;
  const verb = ac.createConvolver(), ir = ac.createBuffer(2, ac.sampleRate * 2.4, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2.6; }
  verb.buffer = ir; const verbGain = ac.createGain(); verbGain.gain.value = 0.42;
  const echo = ac.createDelay(1), fb = ac.createGain(), echoGain = ac.createGain(); fb.gain.value = 0.32; echoGain.gain.value = 0.22;
  const voiceBus = ac.createGain(); voiceBus.gain.value = 0.7;
  voiceBus.connect(out); voiceBus.connect(verb).connect(verbGain).connect(out); voiceBus.connect(echo); echo.connect(fb).connect(echo); echo.connect(echoGain).connect(out);
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const noiseBuf = (() => { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
  const noise = (t, dur, type, freq, vol, q = 0.7) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q; env(g, t, 0.002, vol, dur); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur + 0.05); };
  const osc = (t, f, type, a, d, vol, filt) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; env(g, t, a, vol, d); if (filt) { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = filt; o.connect(lp).connect(g); } else o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + 0.05); return o; };
  const S = {
    ac, recDest,
    setEcho(sec) { echo.delayTime.value = Math.min(1, sec); },
    sing(t, f, dur, kind, vowel, prevF) {
      const fm = kind === 'boy' ? 0.88 : kind === 'robot' ? 1 : 1.12, F = VOWELS[vowel] || VOWELS.a;
      const voices = kind === 'choir' ? [[f, 0], [f, 9], [f, -9], [f / 2, 0]] : [[kind === 'boy' ? f / 2 : f, 0]];
      voices.forEach(([fq, cents], k) => {
        const o = ac.createOscillator(), g = ac.createGain(); o.type = kind === 'robot' ? 'square' : 'sawtooth'; o.detune.value = cents;
        // a short slide from the previous note, like a real singer
        const from = prevF ? (kind === 'boy' ? prevF / 2 : prevF) * (fq / (kind === 'boy' ? f / 2 : f)) : fq;
        o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(fq, t + (kind === 'robot' ? 0.01 : 0.07));
        if (kind !== 'robot') { const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(fq * 0.012, t + 0.25); lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(t + dur + 0.4); }
        const vol = (kind === 'choir' ? 0.32 : 0.55) * (k === 3 ? 0.6 : 1);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.06); g.gain.setValueAtTime(vol, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
        F.forEach((fq2, j) => { const bp = ac.createBiquadFilter(), bg = ac.createGain(); bp.type = 'bandpass'; bp.frequency.value = fq2 * fm; bp.Q.value = 10; bg.gain.value = [1, 0.5, 0.2][j]; o.connect(bp).connect(bg).connect(g); });
        if (kind === 'robot') { const rm = ac.createGain(), car = ac.createOscillator(); car.frequency.value = 45; rm.gain.value = 0; car.connect(rm.gain); g.connect(rm).connect(voiceBus); car.start(t); car.stop(t + dur + 0.3); g.connect(voiceBus); }
        else g.connect(voiceBus);
        o.start(t); o.stop(t + dur + 0.35);
      });
      noise(t, 0.03, 'bandpass', 3000, 0.04, 1.5); // a soft consonant at the start of the syllable
    },
    kick(t, trap) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(trap ? 120 : 150, t); o.frequency.exponentialRampToValueAtTime(trap ? 38 : 45, t + (trap ? 0.25 : 0.12)); env(g, t, 0.003, 0.95, trap ? 0.6 : 0.3); o.connect(g).connect(out); o.start(t); o.stop(t + 0.8); },
    snare(t) { noise(t, 0.16, 'bandpass', 1800, 0.5, 0.6); noise(t + 0.012, 0.12, 'highpass', 3000, 0.25); osc(t, 190, 'triangle', 0.002, 0.08, 0.25); },
    hat(t, open) { noise(t, open ? 0.18 : 0.04, 'highpass', 8000, open ? 0.14 : 0.12); },
    bass(t, f, dur) { osc(t, f, 'sawtooth', 0.005, dur, 0.22, 500); osc(t, f / 2, 'sine', 0.005, dur, 0.3); },
    pad(t, notes, dur, soft) { notes.forEach((n) => { osc(t, midi(n + 12), 'sawtooth', 0.05, dur, soft ? 0.025 : 0.035, 1400); osc(t, midi(n + 12) * 1.004, 'triangle', 0.05, dur, 0.03); }); },
    lead(t, f, kind, dur) {
      if (kind === 'pluck') { osc(t, f, 'triangle', 0.003, 0.35, 0.28); osc(t, f * 2, 'sine', 0.003, 0.15, 0.08); }
      else if (kind === 'synth') { osc(t, f, 'square', 0.005, dur, 0.09, 2600); osc(t, f * 1.006, 'sawtooth', 0.005, dur, 0.07, 2600); }
      else if (kind === 'bell') { osc(t, f, 'sine', 0.002, 0.7, 0.25); osc(t, f * 2.76, 'sine', 0.002, 0.35, 0.08); osc(t, f * 5.4, 'sine', 0.002, 0.15, 0.03); }
      else if (kind === 'flute') { const o = osc(t, f, 'sine', 0.06, dur + 0.1, 0.22); const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5.5; lg.gain.value = f * 0.012; lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(t + dur + 0.3); noise(t, 0.08, 'bandpass', f * 2, 0.03, 2); }
      else if (kind === 'voice') {
        const o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f;
        lfo.frequency.value = 5.2; lg.gain.value = f * 0.015; lfo.connect(lg).connect(o.frequency);
        env(g, t, 0.05, 0.5, dur + 0.15);
        [[700, 0.9], [1150, 0.5], [2600, 0.18]].forEach(([fq, gn]) => { const bp = ac.createBiquadFilter(), bg = ac.createGain(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = 9; bg.gain.value = gn; o.connect(bp).connect(bg).connect(g); });
        g.connect(out); o.start(t); lfo.start(t); o.stop(t + dur + 0.3); lfo.stop(t + dur + 0.3);
      }
      else { osc(t, f, 'triangle', 0.002, 0.6, 0.22); osc(t, f * 2, 'sine', 0.002, 0.3, 0.07); osc(t, f * 3, 'sine', 0.002, 0.12, 0.03); }
    },
    riser(t, dur) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(9000, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.02); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur + 0.05); },
    boom(t) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(30, t + 1); env(g, t, 0.005, 0.9, 1.2); o.connect(g).connect(out); o.start(t); o.stop(t + 1.4); noise(t, 0.6, 'lowpass', 1200, 0.3); }
  };
  return S;
}

// The whole song: [section, bars, label]
const ARRANGE = [['intro', 2, 'Intro'], ['verse', 4, 'בית'], ['pre', 2, 'Pre-Chorus'], ['chorus', 4, 'פזמון 🔥'], ['verse', 4, 'בית'], ['chorus', 4, 'פזמון 🔥'], ['outro', 2, 'Outro']];
const SONG_BARS = ARRANGE.reduce((s, a) => s + a[1], 0);
function barInfo(bar) { let acc = 0; for (const [sec, n, label] of ARRANGE) { if (bar < acc + n) return { sec, label, i: bar - acc, n }; acc += n; } return null; }

function playStep(E, song, mode, bar, step, t, spb16) {
  const c = CONCEPTS[song.concept], sec = mode === 'song' ? barInfo(bar)?.sec : mode;
  if (!sec) return;
  const pat = sec === 'chorus' ? song.chorus : sec === 'intro' || sec === 'outro' ? null : song.verse;
  const ch = chordAt(song, bar), trap = c.drums === 'trap';
  if (step === 0 && (song.chords || !pat)) E.pad(t, ch.notes, spb16 * 15, sec !== 'chorus');
  if (sec === 'intro' || sec === 'outro') { if (step % 2 === 0) E.hat(t); if (step === 0 && sec === 'intro' && bar === 0) E.kick(t); return; }
  if (sec === 'pre') {
    if (pat.hat[step]) E.hat(t); if (step % 4 === 0) E.kick(t, trap);
    const info = barInfo(bar); if (step === 0 && info.i === info.n - 1) E.riser(t, spb16 * 16);
    if (info.i === info.n - 1 && step >= 8 && step % 2 === 0) E.snare(t);
    if (pat.mel[step] >= 0) E.lead(t, midi(scaleNotes(song)[pat.mel[step]]), song.lead, spb16 * 1.8);
    return;
  }
  if (sec === 'chorus' && mode === 'song' && step === 0 && barInfo(bar).i === 0) E.boom(t);
  if (pat.kick[step]) E.kick(t, trap);
  if (pat.snare[step]) E.snare(t);
  if (pat.hat[step]) E.hat(t, sec === 'chorus' && step % 4 === 2);
  if (pat.bass[step]) E.bass(t, midi(ch.root - 12), spb16 * 1.8);
  if (pat.mel[step] >= 0) {
    const f = midi(scaleNotes(song)[pat.mel[step]]);
    if (song.singer === 'ai') {
      const i = mode === 'song' ? barInfo(bar).i : bar, vs = vowelsOf(song.lyrics[sec][i % 4]);
      const nth = pat.mel.slice(0, step).filter((x) => x >= 0).length;
      let len = 1; while (step + len < STEPS && pat.mel[step + len] < 0 && len < 4) len++;
      const prev = [...pat.mel.slice(0, step)].reverse().find((x) => x >= 0);
      E.sing(t, f, spb16 * len * 0.95, song.aiVoice || 'girl', vs[nth % vs.length], prev >= 0 ? midi(scaleNotes(song)[prev]) : null);
    } else E.lead(t, f, song.lead, spb16 * 1.8);
  }
}

// ---- storage ----
const KEY = 'pocaland-songs';
const loadSongs = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
const saveSongs = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* */ } };

function Cover({ song, size = 120 }) {
  const c = CONCEPTS[song.concept];
  return (
    <svg className="sm-cover" viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`עטיפה: ${song.title}`}>
      <defs><linearGradient id={`cg-${song.id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c.c1} /><stop offset="1" stopColor={c.c2} /></linearGradient></defs>
      <rect width="120" height="120" rx="10" fill={`url(#cg-${song.id})`} />
      {[...Array(7)].map((_, i) => <circle key={i} cx={(i * 37) % 120} cy={(i * 53 + 20) % 120} r={6 + (i % 3) * 5} fill="#fff" opacity="0.13" />)}
      <text x="60" y="62" textAnchor="middle" fontSize="40">{c.emoji}</text>
      <text x="60" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff" direction={bidi(song.title)} unicodeBidi="embed" style={{ letterSpacing: 0.5 }}>{(song.title || '').slice(0, 16)}</text>
      <text x="60" y="106" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff" opacity="0.85">{(song.artist || '').slice(0, 20)}</text>
      <rect x="6" y="6" width="34" height="11" rx="5.5" fill="#fff" opacity="0.9" /><text x="23" y="14" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#14111d">NEW</text>
    </svg>
  );
}

export function SongMaker({ mult, award, track, onExit, onUpload }) {
  const [song, setSong] = useState(() => newSong(rnd(Object.keys(CONCEPTS))));
  const [sec, setSec] = useState('verse'); // which part the grid edits
  const [play, setPlay] = useState(null); // null | 'loop' | 'song' | 'rec'
  const [pos, setPos] = useState({ bar: 0, step: -1 });
  const [mine, setMine] = useState(loadSongs);
  const [msg, setMsg] = useState('');
  const [take, setTake] = useState(null); // { url, ext }
  const [withMic, setWithMic] = useState(false);
  const [topic, setTopic] = useState('');
  const [voices, setVoices] = useState([]);
  const [topicMsg, setTopicMsg] = useState('');
  const analyser = useRef(null);
  const E = useRef(null), sched = useRef(null), songRef = useRef(song), recRef = useRef(null), micRef = useRef(null);
  songRef.current = song;
  const pat = song[sec];
  const set = (patch) => setSong((s) => ({ ...s, ...patch }));
  const setPat = (fn) => setSong((s) => ({ ...s, [sec]: fn(s[sec]) }));

  const stop = () => {
    clearInterval(sched.current); sched.current = null; setPlay(null); setPos({ bar: 0, step: -1 });
    if (canSing) window.speechSynthesis.cancel();
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop();
    micRef.current?.getTracks().forEach((t) => t.stop()); micRef.current = null; analyser.current = null;
  };
  useEffect(() => () => { stop(); E.current?.ac.close(); }, []); // eslint-disable-line
  useEffect(() => { if (!canSing) return; const upd = () => setVoices(speechVoices(songRef.current.lang || 'mix')); upd(); window.speechSynthesis.onvoiceschanged = upd; }, [song.lang]); // voices load a moment later

  const start = async (mode) => {
    stop();
    if (!E.current) E.current = makeEngine();
    const { ac } = E.current; await ac.resume();
    let bar = 0, step = 0, next = ac.currentTime + 0.12;
    const total = mode === 'loop' ? Infinity : SONG_BARS;
    const sm = mode === 'loop' ? sec : 'song';
    setPlay(mode);
    sched.current = setInterval(() => {
      const s = songRef.current, spb16 = 60 / s.bpm / 4; E.current.setEcho(spb16 * 3);
      while (next < ac.currentTime + 0.12) {
        if (bar >= total) { const end = next; setTimeout(() => stop(), Math.max(0, (end - ac.currentTime) * 1000 + 1800)); clearInterval(sched.current); return; }
        playStep(E.current, s, mode === 'loop' ? sec : sm, mode === 'loop' ? bar % 4 : bar, step, next, spb16);
        if (s.singer === 'ai' && step === 0) {
          const part = mode === 'loop' ? sec : barInfo(bar)?.sec, k = mode === 'loop' ? bar % 4 : barInfo(bar)?.i;
          if ((part === 'verse' || part === 'chorus') && s.aiWords && k % 2 === 0) { const line = s.lyrics[part][k % 4], when = next; setTimeout(() => singLine(line, spb16 * 8, part === 'chorus', s.ttsVoice), Math.max(0, (when - ac.currentTime) * 1000)); }
        }
        const b = bar, st = step, when = next;
        setTimeout(() => setPos({ bar: b, step: st }), Math.max(0, (when - ac.currentTime) * 1000));
        next += spb16; step++; if (step === STEPS) { step = 0; bar++; }
      }
    }, 25);
  };

  // record the whole song (and the singer, if the microphone is on) into an audio file
  const record = async () => {
    setTake(null); setMsg('');
    if (!E.current) E.current = makeEngine();
    const { ac, recDest } = E.current; await ac.resume();
    let stream = recDest.stream, mic = null;
    if (withMic) {
      try {
        mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        const mix = ac.createMediaStreamDestination(), mg = ac.createGain();
        mg.gain.value = 1.4; const micSrc = ac.createMediaStreamSource(mic); micSrc.connect(mg).connect(mix);
        const an = ac.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0.6; micSrc.connect(an); analyser.current = an;
        ac.createMediaStreamSource(recDest.stream).connect(mix);
        stream = mix.stream;
      } catch (e) { setMsg('לא הצלחתי לפתוח את המיקרופון — מקליטים בלי שירה. (צריך לאשר מיקרופון בדפדפן)'); }
    }
    const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'];
    const mime = types.find((t) => window.MediaRecorder?.isTypeSupported?.(t));
    if (!mime) { mic?.getTracks().forEach((t) => t.stop()); setMsg('הדפדפן הזה לא יכול להקליט.'); return; }
    const an = analyser.current;
    await start('rec'); // (stops anything that was playing first)
    analyser.current = an;
    micRef.current = mic;
    const rec = new MediaRecorder(stream, { mimeType: mime }), chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => { const blob = new Blob(chunks, { type: mime.split(';')[0] }); setTake({ url: URL.createObjectURL(blob), ext: mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm' }); };
    recRef.current = rec; rec.start(500);
  };

  const toggle = (row, i) => setPat((p) => ({ ...p, [row]: p[row].map((v, k) => (k === i ? (v ? 0 : 1) : v)) }));
  const toggleMel = (r, i) => setPat((p) => ({ ...p, mel: p.mel.map((v, k) => (k === i ? (v === r ? -1 : r) : v)) }));
  const writeTopic = (t, lang = song.lang || 'mix') => {
    if (lang === 'en' && /[\u0590-\u05FF]/.test(t)) { setTopicMsg('בשיר באנגלית כותבים את הנושא באנגלית (למשל: my cat, summer at the beach)'); return null; }
    setTopicMsg(''); return writeAbout(song.concept, t, lang);
  };
  const changeConcept = (k) => { const c = CONCEPTS[k]; setSong((s) => ({ ...s, concept: k, bpm: c.bpm, lead: c.lead })); };
  // the dice: a new melody, or a new beat, for the part being edited (the other half stays as it is)
  const newMelody = () => setPat((p) => ({ ...p, mel: makePattern(song.concept, sec === 'chorus').mel }));
  const newBeat = () => setPat((p) => { const n = makePattern(song.concept, sec === 'chorus'); return { ...n, mel: p.mel }; });
  const clearMelody = () => setPat((p) => ({ ...p, mel: Array(STEPS).fill(-1) }));
  const clearBeat = () => setPat((p) => ({ ...empty(), mel: p.mel }));
  const partName = sec === 'chorus' ? 'הפזמון' : 'הבית';
  const allNew = () => { stop(); setTake(null); setSong(newSong(song.concept)); };

  const notes = song.verse.mel.filter((x) => x >= 0).length + song.chorus.mel.filter((x) => x >= 0).length;
  const save = () => {
    const list = loadSongs(), idx = list.findIndex((x) => x.id === song.id), first = idx < 0;
    const next = first ? [song, ...list] : list.map((x) => (x.id === song.id ? song : x));
    saveSongs(next.slice(0, 30)); setMine(next.slice(0, 30));
    if (first && notes >= 8) { const r = award('song', 60); track('games'); setMsg(`נשמר ב"השירים שלי"! +${r.pts} נקודות 🎉`); }
    else setMsg(first ? 'נשמר! (שירים עם לפחות 8 תווים במנגינה מקבלים נקודות)' : 'השינויים נשמרו ✓');
  };
  const remove = (id) => { const next = loadSongs().filter((x) => x.id !== id); saveSongs(next); setMine(next); };

  const info = play === 'song' || play === 'rec' ? barInfo(pos.bar) : null;
  const lyricNow = info && (info.sec === 'verse' || info.sec === 'chorus') ? song.lyrics[info.sec][info.i % 4] : null;
  const showStep = play === 'loop' || (info && info.sec === sec) ? pos.step : -1;
  const c = CONCEPTS[song.concept];

  return (
    <div className="wrap"><div className="play game-play sm" style={{ '--c1': c.c1, '--c2': c.c2 }}>
      <div className="bar"><button className="stat" style={{ border: '1px solid var(--line2)', background: 'none', minHeight: 40 }} onClick={() => { stop(); onExit(); }}>→ חזרה לשירים</button><span className="stat">🎹 Song Studio</span></div>

      <div className="sm-top">
        <Cover song={song} />
        <div className="sm-meta">
          <label>שם השיר<span className="sm-row"><input dir={bidi(song.title)} value={song.title} maxLength={24} onChange={(e) => set({ title: e.target.value })} /><button className="sm-dice" onClick={() => set({ title: randomTitle() })} aria-label="שם אחר">🎲</button></span></label>
          <label>שם הלהקה שלך<span className="sm-row"><input dir={bidi(song.artist)} value={song.artist} maxLength={20} onChange={(e) => set({ artist: e.target.value })} /><button className="sm-dice" onClick={() => set({ artist: randomGroup() })} aria-label="שם אחר">🎲</button></span></label>
        </div>
      </div>

      <div className="sm-step"><b>🎨 סגנון השיר</b><small>קובע את האווירה: קצב, אקורדים, ביט וצליל</small></div>
      <div className="sm-concepts">
        {Object.entries(CONCEPTS).map(([k, x]) => (
          <button key={k} className={song.concept === k ? 'on' : ''} style={{ '--a': x.c1, '--b': x.c2 }} onClick={() => changeConcept(k)}>{x.emoji} {x.name}</button>
        ))}
      </div>

      <div className="sm-step"><b>🎤 מי שר?</b></div>
      <div className="sm-singer">
        <button className={(song.singer || 'me') === 'me' ? 'on' : ''} onClick={() => set({ singer: 'me' })}><b>🙋</b>אני שר/ה<small>המילים מופיעות כמו קריוקי</small></button>
        <button className={song.singer === 'ai' ? 'on' : ''} onClick={() => set({ singer: 'ai' })}><b>🎙️</b>התוכנה שרה<small>קול אולפן שר את המנגינה</small></button>
      </div>
      {song.singer === 'ai' && (
        <div className="sm-aipanel">
          <div className="sm-langs"><span>קול השירה:</span>
            {Object.entries(AI_VOICES).map(([k, l]) => <button key={k} className={(song.aiVoice || 'girl') === k ? 'on' : ''} onClick={() => set({ aiVoice: k })}>{l}</button>)}
          </div>
          <label className="sm-check"><input type="checkbox" checked={!!song.aiWords} disabled={!canSing} onChange={(e) => set({ aiWords: e.target.checked })} /> להוסיף גם כמה מילים בקול מדבר</label>
          {song.aiWords && (
            <label className="sm-lead">קול המילים:
              <select value={song.ttsVoice || ''} onChange={(e) => set({ ttsVoice: e.target.value })}>
                <option value="">אוטומטי</option>
                {voices.map((v) => <option key={v.name} value={v.name}>{v.name.replace(/Microsoft |Google | Online \(Natural\)/g, '')} ({v.lang})</option>)}
              </select>
            </label>
          )}
          <small className="note">הקול שר את המנגינה על התנועות של המילים, עם הד וריוורב — והוא נכנס גם להקלטה. המילים המדוברות (אם מסמנים) לא נכנסות להקלטה.</small>
        </div>
      )}
      <div className="sm-transport">
        {play ? <button className="btn pink" onClick={stop}>⏹ עצירה</button> : (
          <>
            <button className="btn cyan" onClick={() => start('song')}>🎶 לנגן את כל השיר</button>
          </>
        )}
        <label className="sm-bpm">⏱ {song.bpm} BPM<input type="range" min="70" max="160" value={song.bpm} onChange={(e) => set({ bpm: +e.target.value })} /></label>
      </div>

      {info && (
        <div className={`sm-karaoke ${play === 'rec' ? 'rec' : ''}`}>
          <small>{info.label}{play === 'rec' ? <span className="sm-recdot"> ● REC</span> : ''}</small>
          <div dir={bidi(lyricNow)}>{lyricNow || '♪ ♪ ♪'}</div>
          {play === 'rec' && (analyser.current
            ? <MicWave analyser={analyser} />
            : <div className="sm-wave none">מקליטים את הביט (בלי מיקרופון)</div>)}
          <i style={{ width: `${((pos.bar + (pos.step + 1) / STEPS) / SONG_BARS) * 100}%` }} />
        </div>
      )}

      <div className="sm-editing">
        <span className="sm-editing-label">✏️ עורכים עכשיו את:</span>
        <div className="sm-sectabs" role="tablist">
          {[['verse', '🎵', 'הבית'], ['chorus', '🔥', 'הפזמון']].map(([k, e, l]) => (
            <button key={k} role="tab" aria-selected={sec === k} className={`sm-sectab ${k} ${sec === k ? 'on' : ''}`} onClick={() => setSec(k)}>
              <b>{e}</b><span>{l}</span>{sec === k && <i>✓</i>}
            </button>
          ))}
        </div>
      </div>

      <div className={`sm-board ${sec}`}>
        <div className="sm-board-title">{sec === 'chorus' ? '🔥' : '🎵'} {partName}</div>
        <div className="sm-grid" dir="ltr">
          <div className="sm-gridhead" dir="rtl">
            <span>🎹 מנגינה <small>כל תו נשמע טוב — נסו!</small></span>
            <label className="sm-lead">הצליל: <select value={song.lead} onChange={(e) => set({ lead: e.target.value })}>{Object.entries(LEADS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <span className="sm-head-btns"><button onClick={newMelody}>🎲 מנגינה חדשה</button><button onClick={clearMelody} aria-label="ניקוי המנגינה">🧽</button></span>
          </div>
          {[...Array(MEL_ROWS)].map((_, r) => (
            <div key={`m${r}`} className="sm-line">
              <div className="sm-label">{r === 0 ? '⬆ גבוה' : r === MEL_ROWS - 1 ? '⬇ נמוך' : ''}</div>
              <div className="sm-cells">
                {pat.mel.map((v, i) => <button key={i} className={`sm-cell mel ${v === r ? 'on' : ''} ${i % 4 === 0 ? 'beat' : ''} ${i === showStep ? 'now' : ''}`} style={{ '--h': `${300 - r * 28}` }} onClick={() => toggleMel(r, i)} aria-label={`מנגינה ${r + 1}, צעד ${i + 1}`} />)}
              </div>
            </div>
          ))}
          <div className="sm-gridhead" dir="rtl">
            <span>🥁 ביט</span>
            <span className="sm-head-btns"><button onClick={newBeat}>🎲 ביט חדש</button><button onClick={clearBeat} aria-label="ניקוי הביט">🧽</button></span>
          </div>
          {DRUM_ROWS.map(([row, label, emo, col]) => (
            <div key={row} className="sm-line drum">
              <div className="sm-label">{emo} {label}</div>
              <div className="sm-cells">
                {pat[row].map((v, i) => <button key={i} className={`sm-cell ${v ? 'on' : ''} ${i % 4 === 0 ? 'beat' : ''} ${i === showStep ? 'now' : ''}`} style={{ '--col': col }} onClick={() => toggle(row, i)} aria-label={`${label}, צעד ${i + 1}`} />)}
              </div>
            </div>
          ))}
        </div>
        <div className="sm-board-play">
          {play === 'loop' ? <button className="btn ghost" onClick={stop}>⏹ עצירה</button> : <button className="btn ghost" disabled={!!play} onClick={() => start('loop')}>▶ להשמיע את {partName}</button>}
        </div>
      </div>

      <div className="sm-tools">
        <label className="sm-check"><input type="checkbox" checked={song.chords} onChange={(e) => set({ chords: e.target.checked })} /> אקורדים ברקע</label>
      </div>

      <div className="sm-lyrics">
        <div className="sm-lyr-head"><h3>✍️ מילים</h3><button className="btn ghost" onClick={() => set({ lyrics: writeLyrics(song.concept, song.lang) })}>✨ כתיבה אוטומטית</button></div>
        <div className="sm-langs">
          <span>שפת השיר:</span>
          {[['he', 'עברית'], ['en', 'English'], ['mix', 'מיקס K-pop']].map(([k, l]) => (
            <button key={k} className={(song.lang || 'mix') === k ? 'on' : ''} onClick={() => { const l = topic.trim() ? writeTopic(topic, k) : null; set({ lang: k, lyrics: l || writeLyrics(song.concept, k), ...(k === 'en' && /[\u0590-\u05FF]/.test(song.title) ? { title: randomTitle() } : {}) }); }}>{l}</button>
          ))}
        </div>
        <div className="sm-prompt">
          <input dir="rtl" className="bidi" value={topic} maxLength={30} placeholder="על מה השיר? למשל: החתול שלי, קיץ בים, החברה הכי טובה" onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && topic.trim()) { const l = writeTopic(topic); if (l) set({ lyrics: l, title: titleAbout(topic) }); } }} />
          {topicMsg && <small className="warn" style={{ flexBasis: '100%' }}>{topicMsg}</small>}
          <button className="btn pink" disabled={!topic.trim()} onClick={() => { const l = writeTopic(topic); if (l) set({ lyrics: l, title: titleAbout(topic) }); }}>🪄 כתבו לי שיר על זה</button>
        </div>
        {['verse', 'chorus'].map((part) => (
          <div key={part} className="sm-lyr-part">
            <b>{part === 'verse' ? '🎵 בית' : '🔥 פזמון (Killing Part)'}</b>
            {song.lyrics[part].map((line, i) => (
              <input key={i} dir={bidi(line)} className="bidi" value={line} maxLength={60} onChange={(e) => set({ lyrics: { ...song.lyrics, [part]: song.lyrics[part].map((l, k) => (k === i ? e.target.value : l)) } })} />
            ))}
          </div>
        ))}
        <p className="note">בזמן "כל השיר" המילים מופיעות כמו קריוקי — שרים יחד! 🎤</p>
      </div>

      <div className="sm-rec">
        <h3>🎙️ הקלטה</h3>
        <label className="sm-check"><input type="checkbox" checked={withMic} onChange={(e) => setWithMic(e.target.checked)} /> להקליט גם את השירה שלי (מיקרופון — מומלץ עם אוזניות)</label>
        <button className="btn violet" disabled={!!play} onClick={record}>🔴 הקלטת כל השיר</button>
        {take && (
          <div className="sm-take">
            <audio controls src={take.url} />
            <a className="btn cyan" href={take.url} download={`${song.title || 'song'} - ${song.artist || 'POCA LAND'}.${take.ext}`}>⬇ הורדה</a>
            {onUpload && <button className="btn violet" onClick={async () => onUpload({ blob: await fetch(take.url).then((r) => r.blob()), ext: take.ext, title: song.title, artist: song.artist, c1: c.c1, c2: c.c2, coverBlob: await drawCover(song.title, song.artist, c.c1, c.c2) })}>📤 העלאה לאתר</button>}
          </div>
        )}
      </div>

      <div className="sm-save">
        <button className="btn pink" onClick={save}>💾 שמירה ב"השירים שלי"</button>
        <button className="btn ghost" onClick={allNew}>✨ שיר חדש</button>
        {msg && <p className="note">{msg}</p>}
      </div>

      {mine.length > 0 && (
        <div className="sm-mine">
          <h3>🎧 השירים שלי</h3>
          <div className="sm-mine-list">
            {mine.map((s) => (
              <div key={s.id} className={`sm-mine-item ${s.id === song.id ? 'cur' : ''}`}>
                <button className="sm-open" onClick={() => { stop(); setTake(null); setSong(s); setMsg(''); }}><Cover song={s} size={64} /><span><b dir={bidi(s.title)} className="bidi">{s.title}</b><small dir={bidi(s.artist)} className="bidi">{s.artist}</small></span></button>
                <button className="sm-del" onClick={() => remove(s.id)} aria-label="מחיקת השיר">✕</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div></div>
  );
}
