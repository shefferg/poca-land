// Card images are picked up automatically from src/cards/:
// a file named after the card id (e.g. "bts-4-0.jpg") shows on that card.
// Mythic cards can also have a looping video with the same name (".mp4").
// Credits and licenses live in src/cards/credits.json and show on the card back.
// The "?cards" page on the site lists every card id and which ones have images.
import credits from './cards/credits.json';

const files = import.meta.glob('./cards/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP,mp4,MP4}', { eager: true, query: '?url', import: 'default' });

const photos = {}, videos = {};
for (const [path, url] of Object.entries(files)) {
  const name = path.split('/').pop();
  const id = name.replace(/\.[^.]+$/, '');
  if (/\.mp4$/i.test(name)) videos[id] = url; else photos[id] = url;
}

export function cardImage(id) {
  if (!photos[id] && !videos[id]) return null;
  return { url: photos[id], videoUrl: videos[id], ...(credits[id] || {}) };
}

export function hasImage(id) { return !!(photos[id] || videos[id]); }
export const imageCount = () => Object.keys(photos).length;
export const mediaIds = () => [...new Set([...Object.keys(photos), ...Object.keys(videos)])];
