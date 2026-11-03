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

- `verify` checks image/font SHA-256 hashes and all 330 catalogue image paths.
- `build` verifies the inputs and copies the static frontend into `dist/`. No backend or runtime dependencies are needed to host that directory.
- `browsers:install` installs the Chromium version pinned by Playwright.
- `test` starts a local server automatically and runs the Chromium suite with external asset requests blocked. Test traces and screenshots appear only on failure in `test-results/`.
- The GitHub Actions workflow runs the same verification, build and test steps on pushes and pull requests.

For the additional browser projects:

```sh
npx playwright install firefox webkit
npm run test:all-browsers
```

Linux machines may need browser system libraries: `npx playwright install --with-deps chromium`. `PLAYWRIGHT_CHANNEL=msedge` can optionally select an installed Edge browser; no machine-specific executable paths are required. `BASE_URL` can target an already-running preview, or `PORT` can select another local port.

## Assets and recovery

The repository contains **401 original images** (including all 330 product photographs, studio imagery, logos and recovered banners) and four WOFF2 font subsets for Lora and Nunito Sans. Images retain their source-relative paths and original bytes. Fonts include their SIL Open Font License files.

- `prototype/assets/image-manifest.json`: source URL, local path, bytes and checksum for each image.
- `prototype/assets/fonts/font-manifest.json`: pinned font package versions, local paths and checksums.
- `research/asset-migration.json`: migration totals and failures; all 401 references migrated successfully.

Normal setup uses the committed assets. `npm run assets:migrate` is an optional network-based recovery command; it checks existing hashes, downloads missing/changed originals with retries and records failures. `npm run fonts:sync` recreates the committed font files from the locked packages; `npm ci` also runs this step.

The full recovery inventory is stored for preservation. Visitors load only the images used on their current page, with catalogue images lazy-loaded in batches.

## Project layout

- `prototype/`: static frontend, catalogue data, local assets and preview server.
- `scripts/`: asset migration, font synchronisation, integrity verification and static build.
- `tests/`: portable Playwright tests; configuration is in `playwright.config.cjs`.
- `research/`: site audit, recovered catalogue, original public snapshots, design iterations and earlier validation reports. Historical browser scripts now resolve the local Playwright dependency; `npm test` is the maintained regression suite.
- `.github/workflows/quality.yml`: automated verification and browser tests.

## Experience and remaining release work

Editorial homepage; eight collections and ten series; live search with up to five matching suggestions; filters and sorting; product details with zoom/pan; guest favourites; an enquiry cart; Our Story; Custom Gifting; and Visit & Contact.

All ordering remains manual through WhatsApp. No payments, accounts, backend or database have been added. Business links (WhatsApp, email, maps and social media) remain external user-activated actions. Source collection URLs remain in the catalogue as provenance and in current enquiry drafts.

Prices, specifications and business policies still need confirmation. The current original photographs preserve their baked-in labels; clean source photography and responsive image optimisation remain future release work. Public product routes, redirects and release hosting are subsequent steps. See [prototype notes](prototype/README.md) for design decisions and interaction details.
