# Vriksha website redesign

Vriksha’s mobile-first catalogue includes 330 pieces across eight collections and ten series. Shoppers can browse, save favourites, or prepare a cart enquiry. The studio handles orders manually through WhatsApp.

## Local preview

Use Node.js 22 or newer and npm. Run these commands from the repository root.

```sh
npm ci
npm start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173/). `npm run dev` starts the same preview. Installation synchronises the bundled fonts and generates the responsive product images.

For phone testing on the same network, bind the preview to the LAN with `HOST=0.0.0.0 npm start` in a POSIX shell. In PowerShell, set `$env:HOST = '0.0.0.0'` before running `npm start`. Open the computer’s LAN address on port 4173 from the phone. Set `PORT` to use another port.

## Build and test

```sh
npm run verify
npm run build
npm run browsers:install
npm test
```

- `verify` checks original image and font checksums, catalogue IDs, and responsive images.
- `build` verifies the assets and creates the static site in `dist/`. Each collection, series, product, and main page gets its own HTML entry point. Changed application scripts and styles receive new URLs so browsers fetch the current files after a deploy.
- `browsers:install` installs the pinned Chromium browser. On Linux, use `npx playwright install --with-deps chromium` if system dependencies are missing.
- `test` starts a preview server and runs the maintained Chromium suite with external asset requests blocked. Failed tests can leave traces and screenshots in `test-results/`.

Run `npx playwright install firefox webkit` and `npm run test:all-browsers` to use all three browser projects. Set `BASE_URL` to test an existing preview, `PORT` to change the test server’s port, or `PLAYWRIGHT_CHANNEL=msedge` to use an installed Edge browser. [GitHub Actions](.github/workflows/quality.yml) verifies, builds, and tests on pushes to `main` and on pull requests.

## Catalogue and assets

- [Catalogue data](prototype/data.js) supplies product titles, collection and series names, and source references. Keep product IDs and route slugs stable when editing display text. Product URLs, saved pieces, cart entries, and responsive image filenames depend on the IDs.
- [Image manifest](prototype/assets/image-manifest.json) tracks 401 recovered originals with source URLs, byte counts, and SHA-256 checksums. [Font manifest](prototype/assets/fonts/font-manifest.json) tracks four self-hosted Lora and Nunito Sans subsets. The font licences are bundled alongside them.
- `npm run assets:responsive` regenerates the 240, 360, 560, and 760 px WebP variants. After replacing an approved source photo, update its manifest entry and regenerate the variants before building. The viewer upgrades to the original or dedicated zoom image for a closer look.
- `npm run assets:migrate` is an optional recovery command that may download missing or changed originals from the legacy site. Review the manifest changes and [migration report](research/asset-migration.json) after running it. Routine builds use the committed originals and render with local images and fonts.

## Handoff

- [Storefront behaviour](prototype/README.md) covers homepage navigation, discovery, the image viewer, and the WhatsApp enquiry flow.
- [Deployment](docs/DEPLOYMENT.md) documents the Dokploy staging setup, static hosting, and public-domain configuration.
- [Recovery archive](research/README.md) explains the preserved snapshots and inventories. [Mobile benchmarks](research/MOBILE-OPTIMIZATION.md) record the before-and-after results and how to repeat them.
