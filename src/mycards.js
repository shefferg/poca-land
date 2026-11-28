// Cards the user makes from their own photos. Kept only on this device (IndexedDB),
// nothing is uploaded anywhere.
const DB = 'pocaland-mycards', STORE = 'cards';

function open() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, mode);
    const out = fn(t.objectStore(STORE));
    t.oncomplete = () => res(out && out.result);
    t.onerror = () => rej(t.error);
  });
}
export const listMyCards = async () => ((await tx('readonly', (s) => s.getAll())) || []).sort((a, b) => b.created - a.created);
export const saveMyCard = (card) => tx('readwrite', (s) => s.put(card));
export const deleteMyCard = (id) => tx('readwrite', (s) => s.delete(id));

// Crop to a 5:7 card and shrink (600×840 JPEG), so many cards fit on the device.
export async function cardImageFrom(file) {
  const img = await createImageBitmap(file);
  const W = 600, H = 840, k = Math.max(W / img.width, H / img.height);
  const w = img.width * k, h = img.height * k;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  c.getContext('2d').drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85));
}
