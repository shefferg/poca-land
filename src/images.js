// Card images. Add an entry per card id to show a photo on that card.
// Card ids look like "<group>-<member index>-<version index>", e.g. "bts-4-0"
// is Jimin's official card. See README.md for the full list of ids.
//
// Put image files in public/cards/ and reference them by file name:
//
//   'bts-4-0': { src: 'cards/bts-4-0.jpg', credit: 'Photographer name', license: 'CC BY-SA 4.0' },
//
// Mythic cards (version 7, "בתנועה") can also have a short looping video, which
// plays on the card instead of the photo:
//
//   'bts-4-7': { src: 'cards/bts-4-7.jpg', video: 'cards/bts-4-7.mp4', credit: '…', license: '…' },
//
// Only use images you have the right to use (e.g. CC-licensed from Wikimedia
// Commons, with the credit and license filled in — they show on the card back).

export const IMAGES = {
};

export function cardImage(id) {
  const img = IMAGES[id];
  if (!img) return null;
  return { ...img, url: img.src && import.meta.env.BASE_URL + img.src, videoUrl: img.video && import.meta.env.BASE_URL + img.video };
}
