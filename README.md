# Vriksha website redesign

A responsive Vriksha catalogue frontend with 330 product records, local imagery and fonts, and a manual WhatsApp sales handoff.

## Setup

Install Node.js 22 or newer and its included npm. From a fresh checkout:

```sh
npm ci
npm start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173/). `npm run dev` starts the same local preview. Set `PORT` or `HOST` in your shell to change the bind address. All page images, logos and fonts are served locally; no Vriksha or Google Fonts connection is needed to render the site.

## Verify, build and test

```sh
npm run verify
npm run build
npm run browsers:install
npm test
```

- `verify` checks original image and font SHA-256 hashes and confirms that every catalogue piece has responsive variants.
- `build` verifies the inputs and writes the static frontend into `dist/`, with an HTML entry point for each collection, series and product.
- `browsers:install` installs the Chromium version pinned by Playwright.
- `test` starts a local server automatically and runs the Chromium suite with external asset requests blocked. Test traces and screenshots appear only on failure in `test-results/`.
- The GitHub Actions workflow runs the same verification, build and test steps on pushes and pull requests.

For the additional browser projects:

```sh
npx playwright install firefox webkit
npm run test:all-browsers
```

Linux machines may need browser system libraries: `npx playwright install --with-deps chromium`. `PLAYWRIGHT_CHANNEL=msedge` can optionally select an installed Edge browser; no machine-specific executable paths are required. `BASE_URL` can target an already-running preview, or `PORT` can select another local port.

## URLs and release builds

- Existing links such as `/products/brass-idols-on-silk` and `/products/pooja-room-series/ashtalakshmi-series` open the matching collection or series. The preview redirects slashless paths to the directory URL. Older prototype hash bookmarks also resolve.
- Product paths use the stable recovered reference. For example, `/pieces/brass-idols-on-gold-metal-art/1/` opens Aiyappa on Gold (16x16). Product and cart enquiries include these links in the WhatsApp draft.
- Serve `dist/` from the root of a static host with directory indexes enabled, so each directory's `index.html` is served at its URL. Configure the host to serve the included `404.html` with HTTP status 404 for missing pages.

When the public domain is confirmed, set `SITE_ORIGIN` in the build environment to its HTTPS origin (for example, `https://vriksha.example`) and run `npm run build`. The build writes absolute canonical URLs, social preview metadata and a sitemap for public pages. It also uses that origin in WhatsApp drafts. A build without `SITE_ORIGIN` marks pages `noindex`, omits the sitemap and uses the current preview address in drafts. Local preview links only work where the preview server is reachable.

## Assets and recovery

The repository contains **401 original images** (including all 330 product photographs, studio imagery, logos and recovered banners) and four WOFF2 font subsets for Lora and Nunito Sans. Images retain their source-relative paths and original bytes. Fonts include their SIL Open Font License files.

- `prototype/assets/image-manifest.json`: source URL, local path, bytes and checksum for each image.
- `prototype/assets/fonts/font-manifest.json`: pinned font package versions, local paths and checksums.
- `research/asset-migration.json`: migration totals and failures; all 401 references migrated successfully.

Normal setup uses the committed assets. `npm run assets:migrate` is an optional network-based recovery command; it checks existing hashes, downloads missing/changed originals with retries and records failures. `npm run fonts:sync` recreates the committed font files from the locked packages; `npm ci` also runs this step.

The full recovery inventory is stored for preservation. `npm ci` also generates 240, 360, 560 and 760 px WebPs for each piece with the pinned Sharp package. Run `npm run assets:responsive` after replacing a source photo. The variants are generated locally and included in `dist/`. Browsers choose a size for the screen and load lower rows as visitors scroll. Opening the zoom viewer loads the original.

Run `node scripts/measure-mobile.cjs` with the project's Chromium installed to measure cold home, catalogue and product entries using a 390 × 844 viewport, 2× density, 1.6 Mbps download, 150 ms latency and 4× CPU slowdown. It prints medians over three runs per route by default.

## Project layout

- `prototype/`: static frontend, catalogue data, local assets and preview server.
- `scripts/`: asset migration, font synchronisation, integrity verification and static build.
- `tests/`: portable Playwright tests; configuration is in `playwright.config.cjs`.
- `research/`: site audit, recovered catalogue, original public snapshots, design iterations and earlier validation reports. Historical browser scripts now resolve the local Playwright dependency; `npm test` is the maintained regression suite.
- `.github/workflows/quality.yml`: automated verification and browser tests.

## Experience and remaining release work

Editorial homepage; eight collections and ten series; live search with up to five matching suggestions; filters and sorting; product details with zoom/pan; guest favourites; an enquiry cart; Our Story; Custom Gifting; and Visit & Contact.

All ordering remains manual through WhatsApp. Business links (WhatsApp, email, maps and social media) remain external user-activated actions. Source collection URLs are retained in the catalogue for provenance.

Prices, specifications and business policies still need confirmation. The current original photographs preserve their baked-in labels; clean source photography, responsive image optimisation and release hosting remain future work. See [prototype notes](prototype/README.md) for design decisions and interaction details.
