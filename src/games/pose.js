// Body tracking for Dance Studio: MediaPipe Pose Landmarker running in the browser.
// The engine and model are served from this site (public/mediapipe); the camera video never leaves the device.
let loading = null;
export function loadPose() {
  if (!loading) {
    loading = (async () => {
      const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
      const base = `${import.meta.env.BASE_URL}mediapipe`;
      const files = await FilesetResolver.forVisionTasks(base);
      const opts = (delegate) => ({ baseOptions: { modelAssetPath: `${base}/pose_landmarker_lite.task`, delegate }, runningMode: 'VIDEO', numPoses: 1 });
      try { return await PoseLandmarker.createFromOptions(files, opts('GPU')); } catch (e) { return PoseLandmarker.createFromOptions(files, opts('CPU')); }
    })();
    loading.catch(() => { loading = null; });
  }
  return loading;
}

// Angle of the segment a→b in the dancer's convention: 0 = down, + toward the right of the screen.
const ang = (a, b) => (Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI;
const diff = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

// Arms of the person as seen in the (mirrored) camera: returns { lu, ll, ru, rl } like the dancer's pose.
// lm = 33 landmarks (normalized). Mirroring: x → 1 - x, so the screen-left arm is whichever is on the left.
export function armsFromLandmarks(lm) {
  if (!lm) return null;
  const m = (p) => ({ x: 1 - p.x, y: p.y, v: p.visibility ?? 1 });
  const A = { s: m(lm[11]), e: m(lm[13]), w: m(lm[15]) }, B = { s: m(lm[12]), e: m(lm[14]), w: m(lm[16]) };
  const [L, R] = A.s.x < B.s.x ? [A, B] : [B, A];
  const seen = [L.s, L.e, L.w, R.s, R.e, R.w].every((p) => p.v > 0.4);
  return { lu: ang(L.s, L.e), ll: ang(L.e, L.w), ru: ang(R.s, R.e), rl: ang(R.e, R.w), seen };
}

// 0..1: how close the person's arms are to the dancer's pose
export function matchScore(arms, pose) {
  if (!arms || !arms.seen) return 0;
  const parts = ['lu', 'll', 'ru', 'rl'].map((k) => Math.max(0, 1 - diff(arms[k], pose[k]) / 75));
  return parts.reduce((a, b) => a + b, 0) / parts.length;
}

// Lines of the body for drawing on the camera picture
export const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
