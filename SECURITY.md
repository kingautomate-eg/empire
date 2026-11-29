# Empire — Security Pass (v42, 29 Nov 2026)

## 1. Secrets in repo: CLEAN
Automated scan of all committed files (js/html/mjs/json/yml) for tokens, API keys,
passwords, bearer strings: zero hits. The GitHub deploy PAT lives only in the local
clone's .git/config (never committed) and in the password vault.
- TODO (owner account hygiene): two older PATs on the GitHub account
  ("empire deploy 2026-11-29", "empire pages deploy") are still active — revoke them;
  only "empire deploy v2" (repo+workflow, expires ~29 Dec 2026) is needed.

## 2. Input validation
- Only one free-text input exists in the whole app: the subscription code field.
  It is validated by a strict regex (KING-[PLR][A-Z2-9]{6}-[A-Z2-9]{2}) plus a
  weighted checksum, and single-use tracking (S.usedCodes). It is never rendered
  into HTML.
- Everything else is buttons/steppers with fixed values: gem conversion (3 fixed
  amounts), UFC bets (BET_MIN/BET_CAP enforced server-side of the client logic),
  stock quantities clamped to position size, shop buys gated by level + balance.

## 3. XSS review: CLEAN
15 innerHTML sinks reviewed. All interpolated values are: numbers formatted by
fmt()/money(), static Arabic strings, or enum-like values from internal state.
No player-typed or network-originated string ever reaches HTML. No eval, no
inline event-handler attributes with dynamic data, no external images/scripts —
the only outbound link is the hardcoded Messenger page URL. Hash routing is
whitelisted against ROUTES.

## 4. localStorage tampering: KNOWN BETA LIMIT
All economy state is client-side (empire-save-v1) and a determined player can
edit it. Mitigations in place: level-gated catalog, one-way gems->money
conversion (no buying gems with in-game cash), checksummed single-use sub codes,
and 24/24 bot playthroughs that validate reachable-economy invariants.
Before any real money feature or competitive prizes, economy state must move
server-side (Firebase custom claims + server-verified transactions is the plan);
weekly prizes are in-game gems only, not money.

## 5. Dependencies
Runtime: ZERO dependencies (plain HTML/CSS/JS on GitHub Pages).
Dev/QA only: jsdom (playthrough bots), @playwright/test (mobile smoke) —
neither ships to the live site.

## 6. Cloud rules (when sign-in is added later)
Sign-in is NOT implemented yet (held for owner approval). When added:
Firebase Auth (Google) + Firestore with rules that (a) let a user read/write
only their own save document, (b) forbid client writes to gems/purchases fields
outside server-verified flows, (c) validate all economy mutations in Cloud
Functions, never trusting client totals.

## 7. Payments surface
No payment processor in the app. Subscriptions are manual: Messenger contact ->
Etisalat Cash transfer to the owner's number (revealed only after Messenger
confirmation) -> owner issues a single-use code. The app itself never asks for
card or wallet credentials.

## Known limit: subscription codes (beta)
Sub codes (KING-[PLR]XXXXXX-XX) are validated in browser JavaScript with a checksum whose salt is visible in app.js. Anyone who reads the source can forge a code. Acceptable for the closed beta because codes are fulfilled by hand and gems have no cash-out. Before any public release, move validation and single-use tracking to the server (Firebase rules/Functions plan above).

## 8. Chat advisor (المستشار): anti-cheat design
- Offline and local. No AI model, no API, no network call. The Egyptian-Arabic parser is plain code in app.js.
- The bot never edits state directly. Every action goes through the same engine functions the buttons use (engBuy, engSell, engBuyout, engConvert, engBet, engMarket, donate, stock trade, roulette spin), so prices, cash checks, cooldowns, once-only rewards and caps are identical.
- Cheat filter runs first on every message (also on an "ال"-stripped copy). It refuses: give-me-money/gems/level, set level N, ignore/override rules, edit/inject save, free or discounted purchases, claiming a reward twice, time travel, rigging luck, subscription codes, refund of lost bets. Refusals change nothing and cancel any pending plan.
- Spending needs a confirm step: the plan card shows cost, risk and expected return, and nothing runs until the player confirms. Pending plans expire after 180 s and stock prices are re-verified (3 percent) before running. Cash is simulated across steps, so an unaffordable step is dropped with an explanation.
- Multi-sector messages ("5 billion in pharma, 1 billion in sports") become a normal plan of shop purchases, stocks or charity. If cash is short the plan is scaled down, never overspent.
- Open progression: level comes from reputation only, nothing is level-locked, and level-up rewards are capped at 5 percent of net worth (money, and gems of equal value), so reputation farming cannot break the economy.
- User text is HTML-escaped before it is shown or stored (chat history keeps the last 60 messages).
- Tests: qa/bot-check.mjs (55 cheat prompts with state-unchanged assertions, chat vs button parity, multi-sector plans, cash-short, reward cap) runs in CI.
- Known limits (unchanged): game state lives in localStorage, so a player with dev tools can edit their own save. Fixing that needs a server (planned backend). The subscription-code salt is client-side for the beta.
