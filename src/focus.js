// Where the faces are in each photo (found once with a face detector, scripts in the repo history):
// "cards/<id>" or "packs/<band>" → [face centre x %, face centre y %, biggest face width / photo width, faces]
import raw from './focus.json';

const F = {};
for (const [k, v] of Object.entries(raw)) F[k.replace(/\.[^.]+$/, '')] = v;

// style for an <img> with object-fit: cover, so the faces stay in the picture; zoom=true also zooms into a small face
export function faceStyle(key, zoom = false) {
  const f = F[key];
  if (!f) return { objectPosition: '50% 22%' };
  const st = { objectPosition: `${f[0]}% ${Math.max(0, f[1] - 6)}%` };
  if (zoom && f[2] && f[2] < 0.45) st.transform = `scale(${Math.min(2.6, 0.5 / f[2]).toFixed(2)})`, st.transformOrigin = `${f[0]}% ${f[1]}%`;
  return st;
}
