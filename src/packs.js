// A photo of the whole band for each band's pack: src/packs/<band id>.jpg
// (credits in src/packs/credits.json, shown when the pack is opened).
import credits from './packs/credits.json';

const files = import.meta.glob('./packs/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' });
const urls = {};
for (const [path, url] of Object.entries(files)) urls[path.split('/').pop().replace(/\.[^.]+$/, '')] = url;

export function packImage(gid) {
  return urls[gid] ? { url: urls[gid], ...(credits[gid] || {}) } : null;
}
