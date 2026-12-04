// Loads the YouTube player API once (for playing a clip and knowing exactly where it is)
let ytApi = null;
export function loadYT() {
  if (!ytApi) ytApi = new Promise((res) => {
    if (window.YT?.Player) { res(window.YT); return; }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
  });
  return ytApi;
}

// The 11-character video id from any YouTube link (or the id itself)
export function ytId(text) {
  const t = String(text || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(t)) return t;
  const m = /(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/.exec(t);
  return m ? m[1] : null;
}
