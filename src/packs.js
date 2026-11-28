// A photo of the whole band for each band's pack: src/packs/<band id>.jpg
// (credits in src/packs/credits.json, shown when the pack is opened).
import baseCredits from './packs/credits.json';
// photos uploaded from admin mode bring their credit next to them: src/packs/<band id>.credit.json
const extra = import.meta.glob('./packs/*.credit.json', { eager: true, import: 'default' });
const credits = { ...baseCredits };
for (const [path, c] of Object.entries(extra)) credits[path.split('/').pop().replace('.credit.json', '')] = c;

const files = import.meta.glob('./packs/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' });
const urls = {};
for (const [path, url] of Object.entries(files)) urls[path.split('/').pop().replace(/\.[^.]+$/, '')] = url;

export function packImage(gid) {
  return urls[gid] ? { url: urls[gid], ...(credits[gid] || {}) } : null;
}
