# BoosterChart

BoosterChart is a public site ranking every Pokémon booster pack by current market price,
estimated expected value (EV) inside, return on investment, and biggest hits.

- **Live:** https://booster-pack-value-rankings.puzzled-diver.workers.dev
- **Data:** TCGplayer market prices via the
  [Pokémon price tracker](https://pokemon-price-tracker.puzzled-diver.workers.dev)
  API (tcgcsv feed), refreshed daily after the tracker finalizes new prices.
- **Hosting:** Cloudflare Worker + KV cache on the free tier. A cron trigger
  (`*/2 * * * *`) rebuilds the computed payload in chunks into KV whenever the
  tracker finalizes a new price date; visitors always get the last complete
  payload while a rebuild runs.

## How EV works

EV per pack = sum over rarity tiers of (pull probability per pack × mean
market price of that tier's tracked cards in the set) + a small baseline for
the guaranteed bulk/reverse slots. ROI = EV ÷ pack market price; the fees
slider gives net ROI and a break-even pack price.

Pull rates are era-grouped estimates from published pack-opening data and
community counts (modern Scarlet & Violet / Mega rates are the best measured;
vintage and EX-era rates are rough and flagged low-confidence). The Pokémon
Company does not publish official rates. Thin/distorted prices are clamped in
the EV math at 1.6× the lowest listing and flagged. Subset slots (Trainer /
Galarian Gallery, Shiny Vault, Classic Collection, Radiant Collection) are
modeled as their own tiers. Most packs are negative EV at market prices —
that's the honest answer, and the site says so.

## Layout

- `src/index.js` — Worker: page, `/api/packs.json`, `/api/status`, cron refresh.
- `src/logic.js` — pack identification + EV model (shared by Worker and tests).
- `src/page.html` — the page; `src/page.js` is generated from it for the Worker.
- `assets/boosterchart-banner.webp` — header/share banner; `src/banner.js` is its
  base64 embed (the Worker serves it at `/assets/boosterchart-banner-v1.webp`,
  and the GitHub snapshot push is UTF-8-only so the binary itself isn't pushed).
- `wrangler.toml` — Worker config (KV binding `CACHE`, cron, workers.dev).

## Redeploying

The KV namespace id in `wrangler.toml` must match the account's
`booster-pack-value-rankings-cache` namespace. After editing `src/page.html`,
regenerate `src/page.js` (wrap the HTML as a JSON string export), then deploy
the four `src/*.js` modules as one Worker script named
`booster-pack-value-rankings` with the `CACHE` KV binding and the `*/2`
cron schedule.
