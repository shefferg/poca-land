// Fans' songs that were approved (src/songs/<id>.json + audio + optional cover), and song ratings
import { UPLOAD_URL } from './config.js';

const metas = import.meta.glob('./songs/*.json', { eager: true, import: 'default' });
const audios = import.meta.glob('./songs/*.{mp3,m4a,webm,ogg,wav}', { eager: true, query: '?url', import: 'default' });
const covers = import.meta.glob('./songs/*.cover.{jpg,png}', { eager: true, query: '?url', import: 'default' });
const idOf = (path) => path.split('/').pop().split('.')[0];
const byId = (files) => Object.fromEntries(Object.entries(files).map(([p, u]) => [idOf(p), u]));
const A = byId(audios), C = byId(covers);

export const SONGS = Object.entries(metas)
  .map(([p, m]) => ({ id: idOf(p), ...m, audio: A[idOf(p)], cover: C[idOf(p)] || null }))
  .filter((s) => s.audio);

// a random id for this browser, so every person has one vote per song (they can change it)
export function voterId() {
  try {
    let v = localStorage.getItem('pocaland-voter');
    if (!v) { v = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 20); localStorage.setItem('pocaland-voter', v); }
    return v;
  } catch (e) { return 'anon00000000'; }
}
export const myVotes = () => { try { return JSON.parse(localStorage.getItem('pocaland-votes') || '{}'); } catch (e) { return {}; } };
export async function fetchRatings() {
  const r = await fetch(`${UPLOAD_URL}?action=ratings`);
  const j = await r.json(); return j.ratings || {};
}
export async function rateSong(song, stars) {
  const r = await fetch(`${UPLOAD_URL}?action=rate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ song, voter: voterId(), stars }) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || 'error');
  try { localStorage.setItem('pocaland-votes', JSON.stringify({ ...myVotes(), [song]: stars })); } catch (e) { /* */ }
  return j.ratings;
}

// A cover picture drawn on a canvas (when the singer didn't choose a photo)
export function drawCover(title, artist, c1 = '#FF5C9E', c2 = '#7B2FF7') {
  return new Promise((res) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 600;
    const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 600, 600);
    g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, 600, 600);
    x.fillStyle = 'rgba(255,255,255,.13)';
    for (let i = 0; i < 9; i++) { x.beginPath(); x.arc((i * 181) % 600, (i * 263 + 90) % 600, 30 + (i % 3) * 28, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.arc(300, 250, 90, 0, 7); x.fill();
    x.fillStyle = c2; x.font = '900 110px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('♪', 300, 258);
    x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 12;
    x.font = '900 52px system-ui, sans-serif'; x.fillText((title || '').slice(0, 18), 300, 430, 540);
    x.font = '700 32px system-ui, sans-serif'; x.fillText((artist || '').slice(0, 24), 300, 490, 540);
    cv.toBlob((b) => res(b), 'image/png');
  });
}
export const blobToB64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });
export const audioExt = (type, name = '') => {
  const t = `${type} ${name}`.toLowerCase();
  return /mpeg|mp3/.test(t) ? 'mp3' : /mp4|m4a|aac/.test(t) ? 'm4a' : /ogg|opus/.test(t) ? 'ogg' : /wav/.test(t) ? 'wav' : /webm/.test(t) ? 'webm' : null;
};

// Text direction for a line: any Hebrew → right-to-left; only Latin → left-to-right (still aligned right, like the site)
export const bidi = (t) => (/[\u0590-\u05FF]/.test(t || '') ? 'rtl' : /[A-Za-z]/.test(t || '') ? 'ltr' : 'rtl');
