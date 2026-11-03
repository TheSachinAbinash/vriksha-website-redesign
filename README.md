# Vriksha website redesign

A responsive, browser-local prototype for Vriksha’s Indian home décor catalogue. The project preserves 330 public product records and explores a faster mobile browsing experience with a manual WhatsApp sales handoff.

## Run locally

Requires Node.js. No dependency installation or build step is needed.

```sh
node prototype/serve.cjs
```

Open [localhost:4173](http://localhost:4173/).

## Project layout

- `prototype/`: static frontend, catalogue data, local preview server and implementation notes.
- `research/REDESIGN-BRIEF.md`: audit, inventory, design decisions and scope.
- `research/catalogue.json` and `.csv`: recovered public catalogue.
- `research/concepts/`: design iterations, browser captures and verification reports.
- `research/check-*.cjs`: browser checks using Playwright and the installed Edge browser. These scripts currently reference the development machine’s bundled Playwright path.

## Experience

- Editorial homepage, eight collections and ten series, all 330 pieces.
- Search that filters on every input change and offers up to five matching autocomplete suggestions.
- Collection/series filters, curated and alphabetical sort, Load more and browser-back restoration.
- Product details, image zoom, guest favourites and an enquiry cart saved on the current device.
- A reviewable WhatsApp message containing selected pieces, quantities and notes.
- Our Story, Custom Gifting and Visit & Contact pages.

All ordering remains manual through WhatsApp. There is no payment flow, backend or database. Prices, specifications and business policies await confirmation. Product photography and fonts currently load from the original Vriksha website and Google Fonts; the catalogue data is bundled locally.

See [prototype notes](prototype/README.md) for accessibility decisions, known limits and validation details. The live Vriksha site is unchanged; this repository contains the local redesign work.
