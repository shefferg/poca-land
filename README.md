# POCA·LAND

A fan-made K-pop photocard collecting web app (Hebrew, RTL). Play mini-games, earn points, open packs and complete your album. Works on phone, tablet and desktop, and can be installed to the home screen (PWA).

> Fan project — not affiliated with any artist or agency.

## Features
- **Album** — 23 groups plus soloists, 8 cards per member (common ×3, rare ×2, very rare, legendary, and an animated mythic card), plus group and unit cards (e.g. 3RACHA, MiSaMo, BSS). Filters by group and rarity, bias hearts.
- **Packs** — general pack or per-group packs, 300 points each. Pity counter (very rare+ every 10, legendary every 40). Duplicates turn into star dust, used to craft missing cards.
- **Games** — card memory (3 levels), trivia (135 questions, no repeats until the bank runs low), "who's in the band?". Each replay of the same game on the same day earns less (100% → 20%), resetting at midnight.
- **Events** — time-limited events (Christmas, Halloween…) with themed cards, missions (some daily) that earn event tokens, and event packs. Configure in `EVENTS` in `src/data.js`; preview a future event with `?event=<id>` in the URL.
- **Pack preview** — tapping a pack shows every card it can give, with odds, before buying.
- **Listen** — links to each group on YouTube, Spotify and Apple Music.
- **Onboarding** — pick your ultimate bias and get their official card.
- Progress is saved in the browser (localStorage), no sign-in.

## Develop
```bash
npm install
npm run dev
```

## Deploy
Pushing to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`
(repo Settings → Pages → Source: GitHub Actions).

## Content
- Groups, members, rarities and trivia: `src/data.js`
- Card images: drop files into `src/cards/` named after the card id (e.g. `bts-4-0.jpg`); credits go in `src/cards/credits.json`. Open the site with `?cards` for a searchable list of every card id and an upload kit: pick images, choose the card for each, and download a zip with correctly named files and an updated credits.json.
  Card id = `<group>-<member index>-<version index>`, e.g. `bts-4-0` = Jimin, official.
  Versions: 0 official, 1 behind the scenes, 2 selfie, 3 stage, 4 concept, 5 holo, 6 signed, 7 mythic (moving — can take a `video`).
  Band cards: `band-<group>-<0-7>` (8 cards of the whole band, same versions as member cards).
  Unit cards: `grp-<group>-<n>` (n from 1, the units listed in `UNITS`).
- **Videos** — official YouTube MVs per band/soloist in `src/videos.js` (YouTube video id + title).
  Event card id = `ev-<event id>-<group>-<member index>`, e.g. `ev-xmas2026-bts-4` = Jimin, Christmas.
  Only use images you have the right to use, and fill in `credit` and `license`.
