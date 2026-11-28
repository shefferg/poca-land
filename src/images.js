// Card images are picked up automatically from src/cards/:
// a file named after the card id (e.g. "bts-4-0.jpg") shows on that card.
// Mythic cards can also have a looping video with the same name (".mp4").
// Credits and licenses live in src/cards/credits.json and show on the card back.
// The "?cards" page on the site lists every card id and which ones have images.
import baseCredits from './cards/credits.json';
// Uploaded cards bring their credit in a file next to the photo: src/cards/<card id>.credit.json
const extra = import.meta.glob('./cards/*.credit.json', { eager: true, import: 'default' });
const credits = { ...baseCredits };
for (const [path, c] of Object.entries(extra)) credits[path.split('/').pop().replace('.credit.json', '')] = c;

const files = import.meta.glob('./cards/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP,mp4,MP4,webm}', { eager: true, query: '?url', import: 'default' });

const photos = {}, videos = {};
for (const [path, url] of Object.entries(files)) {
  const name = path.split('/').pop();
  const id = name.replace(/\.[^.]+$/, '');
  if (/\.(mp4|webm)$/i.test(name)) videos[id] = url; else photos[id] = url;
}

export function cardImage(id) {
  if (!photos[id] && !videos[id]) return null;
  return { url: photos[id], videoUrl: videos[id], ...(credits[id] || {}) };
}

export function hasImage(id) { return !!(photos[id] || videos[id]); }
export const imageCount = () => Object.keys(photos).length;
export const mediaIds = () => [...new Set([...Object.keys(photos), ...Object.keys(videos)])];
