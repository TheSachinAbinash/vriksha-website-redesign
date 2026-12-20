# Vriksha — Mobile-First Static Catalogue

A zero-framework, mobile-first static storefront for **330 handcrafted pieces** across eight collections and ten series—engineered for fast cold-cache mobile loads, progressive high-res image zoom, and frictionless WhatsApp enquiry drafts.

---

## Mobile Performance Benchmarks

Measured on local Chromium simulating a constrained mobile profile (**390 × 844** @ 2× DPR, cold cache, **1.6 Mbps** download, **150 ms** RTT, **4× CPU slowdown**, median of 3 runs):

| Entry Route | Before Optimization | Final Static Build | Impact |
| :--- | :---: | :---: | :--- |
| **Homepage** | `2,440 KiB` · `2.04 s` LCP | **`295 KiB` · `1.96 s` LCP** | **−88% payload** |
| **Browse Catalogue** | `2,731 KiB` · `9.38 s` LCP | **`268 KiB` · `2.22 s` LCP** | **−90% payload · 4.2× faster LCP** |
| **Direct Product** | `1,255 KiB` · `7.90 s` LCP | **`208 KiB` · `2.21 s` LCP** | **−83% payload · 3.6× faster LCP** |

All three entry routes achieved **0.00 median Cumulative Layout Shift (CLS)**. *(Methodology & reproducibility: [`research/MOBILE-OPTIMIZATION.md`](research/MOBILE-OPTIMIZATION.md).)*

---

## Engineering Highlights

- **Multi-Page Static Site Generator (`scripts/build.cjs`)**: Emits dedicated, crawlable HTML entry points in `dist/` for every collection, series, and piece with content-hashed CSS/JS URLs for clean cache busting.
- **Responsive WebP Pipeline (`Sharp`)**: Generates `240`, `360`, `560`, and `760 px` WebP variants from source photography, prioritizes above-the-fold hero/product assets in `<head>`, and progressively upgrades the 400% zoom viewer to the full-resolution original.
- **SHA-256 Asset & Font Integrity**: Verifies **401 source images** ([`image-manifest.json`](prototype/assets/image-manifest.json)) and **4 self-hosted Lora / Nunito Sans font subsets** ([`font-manifest.json`](prototype/assets/fonts/font-manifest.json)) against recorded byte sizes and SHA-256 checksums before every build.
- **Interactive Storefront UX**: Instant client-side search with live suggestions, multi-facet collection/series filtering with removable filter chips, scroll-restored history navigation, persistent favourites/cart, and one-tap **WhatsApp enquiry drafts**.
- **Automated Quality Gates**: [Playwright E2E suite](tests/catalogue.spec.cjs) covering routes, asset integrity, responsive layout, carousel controls, search/filters, zoom, and enquiry drafts—run on every push/PR via [GitHub Actions](.github/workflows/quality.yml).

---

## Quick Start

Requires **Node.js 22+** and **npm**.

```sh
npm ci
npm start
```

Open [`http://127.0.0.1:4173`](http://127.0.0.1:4173/) in your browser (`npm run dev` starts the same preview server). On Windows PowerShell, set `$env:HOST = '0.0.0.0'` before `npm start` to test from a phone on the same LAN.

---

## Build, Verify & Test

```sh
npm run verify            # Check image/font SHA-256 manifests, IDs & WebP variants
npm run build             # Verify assets and emit production static site in dist/
npm run browsers:install  # Install Playwright Chromium
npm test                  # Run Playwright E2E suite with external requests blocked
```

Additional test targets:

```sh
npm run test:all-browsers # Chromium, Firefox & WebKit
node scripts/measure-mobile.cjs
```

---

## Repository Layout

```text
vriksha-website-redesign/
├── prototype/            # Storefront source (HTML/CSS/JS), catalogue data & asset manifests
├── scripts/              # Static site builder, Sharp WebP generator, font sync & mobile benchmarks
├── tests/                # Playwright E2E suite
├── docs/                 # Dokploy & static hosting deployment guide
├── research/             # Mobile optimization benchmarks & design inventories
└── .github/workflows/    # CI verification, build & Playwright checks
```

---

## Documentation

| Guide | Topic |
| :--- | :--- |
| [Storefront Behaviour](prototype/README.md) | Homepage carousel, search/filtering, 400% image viewer & WhatsApp enquiry flow |
| [Mobile Optimization](research/MOBILE-OPTIMIZATION.md) | UX benchmarks, responsive WebP strategy & throttled LCP measurements |
| [Deployment Guide](docs/DEPLOYMENT.md) | Dokploy staging, Nginx static hosting & `SITE_ORIGIN` release builds |
| [Research Archive](research/README.md) | Preserved inventories and migration metadata |
