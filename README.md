# DealHunt — Black Friday deals, checked

[![Competition](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/madinzgod/black-friday-deal-finder/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/madinzgod/black-friday-deal-finder/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

An entry in the [black-friday-deal-finder-01](https://make.fun/c/black-friday-deal-finder-01)
competition on make.fun: a static deal-finder site of real Black Friday and Cyber Monday
deals, each found and checked in-session on Sat 28 Nov 2026 (UTC) — its product, store,
link to the product at that store, sale price, usual price, discount, the time its price
was checked, where the price was read, and an honest verdict on whether it is really a
deal. Searchable and filterable by category, store and discount; the best deals carry a
cross-store price comparison.

## Layout

- `app/` — the site as static files, no build step: `index.html` opens in a browser and
  works with no network request. `data.js` holds the deals, `views.js` renders the pages,
  `format.js` the money/discount/check-time formatting, `main.js` the hash router and the
  board's filters, `style.css` the look.
- `main.ts` — the hand-in program (Node 22): copies `app/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit's library.
- `vendor/makefun-frontend.ts` — the kit's dossier library, copied unchanged.
- `screenshots/` — renders of the site itself: the board, one deal, the board with its
  filters working, and a deal at a phone's size.
- `serve.ts` — a small static server for viewing the site locally.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in output
```

Licensed under the MIT License (see `LICENSE`).
