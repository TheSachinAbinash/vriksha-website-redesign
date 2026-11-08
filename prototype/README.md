# Storefront behaviour

The `prototype/` directory contains the maintained storefront. It includes the HTML shell, CSS, catalogue data, route and image helpers, and a local preview server. See the [project README](../README.md) for setup and tests and the [deployment guide](../docs/DEPLOYMENT.md) for release builds.

## Homepage

- The hero features eight pieces, one per collection. Its current dot fills over 6.5 seconds. Use the arrows, select a dot to jump to a piece, or swipe on a touch screen. The current dot toggles rotation.
- Rotation pauses on hover, when the hero is offscreen or the tab is hidden, and while a dialog is open. Keyboard focus and manual slide navigation pause rotation until it is resumed. Reduced-motion settings start it paused.
- On phones, the intro leads into the featured pieces. The bottom **Browse** link and **See All** beside the collection grid open the full catalogue. The desktop hero also has a **Browse collections** button.
- The homepage shows the first four entries from the Studio Picks selection in `app.js`. **See More** opens all eight at `/studio-picks/`.

## Discovery and product details

- Browse covers eight collections and ten series. It starts with 24 pieces and offers **Load more**, collection and series filters, removable filter chips, and curated or alphabetical sorting. Browser Back restores the loaded batch and list position.
- Search updates results as the input changes. Up to five matching suggestions use names and categories from the catalogue. Suggestions respect the active collection and series. Typing preserves the input focus and keeps search history to a single entry as the query changes.
- The mobile filter sheet shows a count before applying the selection. Desktop browsing offers the same collection and series choices in a sidebar.
- Products have stable URLs, photos, related pieces, favourites, quantity selection, and **Contact Sales**. The image viewer opens at fit and supports zoom up to 400%, pinch or wheel zoom, drag to pan, and keyboard controls. Escape closes the viewer.

## Enquiries

Favourites and carts are stored in the current browser. A filled heart marks a saved piece. The cart supports quantity changes, removal with Undo, and optional enquiry notes.

**Contact Sales** opens a draft for review. Product and cart drafts include item names, references, links, and quantities. Long drafts can be copied in full before opening WhatsApp. The shopper opens WhatsApp and sends the message. The studio confirms pricing, availability, customisation, delivery, and payment directly with the shopper.

Our Story contains the founders’ narrative. Custom Gifting builds a draft from the occasion, quantity, and brief. Visit & Contact provides the studio address, directions, phone, email, and social links.

## Content and validation

The storefront uses price-on-request and confirm-with-studio wording for details that need business confirmation. Some recovered photographs contain their original embedded labels. Refer to the [deployment checklist](../docs/DEPLOYMENT.md#public-release) before switching the public domain.

The maintained [Playwright suite](../tests/catalogue.spec.cjs) covers catalogue routes and assets, responsive layout, carousel controls, search, filters, zoom, favourites, cart, and enquiry drafts. The suite runs in Chromium in GitHub Actions. Firefox and WebKit projects are available for browser-specific checks.
