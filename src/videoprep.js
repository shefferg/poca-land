// Prepares an uploaded aegyo video for a card, in the browser: finds the real picture (cuts black bars from
// screen recordings), crops it to the card's 5:7 shape around the middle, makes it smaller, and re-records it.
const CARD_W = 600, CARD_H = 840;

function contentBox(video) {
  const W = 160, H = Math.max(1, Math.round((video.videoHeight / video.videoWidth) * 160));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(video, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H).data, lum = (i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
  const rowLit = (y) => { let s = 0; for (let i = 0; i < W; i++) s += lum((y * W + i) * 4); return s / W > 18; };
  const colLit = (xx, y0, y1) => { let s = 0; for (let y = y0; y <= y1; y++) s += lum((y * W + xx) * 4); return s / (y1 - y0 + 1) > 18; };
  let top = 0, bot = H - 1; while (top < bot && !rowLit(top)) top++; while (bot > top && !rowLit(bot)) bot--;
  let l = 0, r = W - 1; while (l < r && !colLit(l, top, bot)) l++; while (r > l && !colLit(r, top, bot)) r--;
  if (bot - top < H * 0.2 || r - l < W * 0.2) return { x: 0, y: 0, w: video.videoWidth, h: video.videoHeight }; // a dark video: keep it all
  const k = video.videoWidth / W;
  return { x: l * k, y: top * k, w: (r - l + 1) * k, h: (bot - top + 1) * k };
}

const seek = (v, t) => new Promise((res) => { v.onseeked = () => res(); v.currentTime = t; });

export async function prepareVideo(file, onProgress) {
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(file);
  await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('play')); });
  await seek(v, Math.min(v.duration / 2, 1));
  const box = contentBox(v);
  // largest 5:7 rectangle inside the picture, centred (a little above centre, where faces usually are)
  let cw = box.w, ch = cw * (CARD_H / CARD_W);
  if (ch > box.h) { ch = box.h; cw = ch * (CARD_W / CARD_H); }
  const cx = box.x + (box.w - cw) / 2, cy = box.y + Math.max(0, (box.h - ch) * 0.4);
  const scale = Math.min(1, CARD_W / cw), W = Math.round((cw * scale) / 2) * 2, H = Math.round((ch * scale) / 2) * 2;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  const mime = types.find((t) => window.MediaRecorder?.isTypeSupported?.(t));
  if (!mime) return { blob: file, ext: 'mp4' }; // can't re-record here: send as is
  const stream = c.captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2_500_000 });
  const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise((res) => { rec.onstop = res; });
  await seek(v, 0);
  const draw = () => { x.drawImage(v, cx, cy, cw, ch, 0, 0, W, H); onProgress?.(Math.min(1, v.currentTime / v.duration)); };
  draw(); rec.start(250);
  let raf;
  const loop = () => { draw(); if (!v.ended) raf = requestAnimationFrame(loop); };
  await v.play(); loop();
  await new Promise((res) => { v.onended = res; });
  cancelAnimationFrame(raf); draw(); rec.stop(); await done;
  URL.revokeObjectURL(v.src);
  return { blob: new Blob(chunks, { type: mime.split(';')[0] }), ext: mime.includes('webm') ? 'webm' : 'mp4' };
}
