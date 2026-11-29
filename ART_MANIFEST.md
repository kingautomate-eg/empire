# Art manifest — Empire (what is missing, in priority order)

Generated 29 Nov 2026, 5:02 PM EET, against repo HEAD 3fdbf19 (v44 live).
Rule: only the styles Shehab approved (34051019). Every asset gets an "AI concept" label in the UI.

## 1. Hero tiers — BLOCKING, nothing exists yet
The app already points at these paths (app.js `heroArt(lvl)`):
`img/hero/hero1.webp` … `img/hero/hero6.webp` (tier = 1 + floor((level-1)/10), capped at 6).
Missing: all 6. No `img/hero/` directory exists.
Verify after generating: levels 1, 10, 20, 30, 40, 50 must each show their own image.

## 2. Item art — 4 real gaps
`img/items/<id>.webp` exists for 106 of 134 catalog ids. Missing but actually needed
(the rest are task/achievement ids that render as emoji, not images):

- h11 (شاليه), h12 (فيلا جولف)
- p10 (هواوي ميت 70), p11 (ون بلس 13)

## 3. Landmarks — w1..w12 (shop section, currently CSS/crest fallback)
## 4. UFC posters — 4 fights (original art, no real faces, no baked-in names)
## 5. Bank crests: img/crests has 40 png — check b1..b8 are the current 8 banks and look consistent
## 6. Vehicles / phones / laptops / factories photos if quota allows

## Deploy recipe after art lands
1. Copy files into /tmp/empire-repo/img/... (rsync --exclude .git from /downloads/empire-game if edited there).
2. Bump ?v= for app.js AND style.css in index.html (art itself needs no bump, but CSS/JS will change).
3. `node tests/economy.test.mjs && node qa/playthrough.mjs && node qa/gauntlet.mjs`
4. rsync --exclude .git, commit, push, wait ~40s, verify live with a fresh ?cb=.
5. Visual check at 360px and 390px: home (hero tiers), shop sections, UFC list.
