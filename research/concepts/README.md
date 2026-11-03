# Vriksha visual directions — round one

Three homepage design samples using the same existing Vriksha logo and four real catalogue images. These are review mockups, preceding the frontend build.

- `heritage-board.png`: Heritage Editorial desktop and mobile comparison.
- `gallery-board.png`: Contemporary Gallery desktop and mobile comparison.
- `catalog-board.png`: Collection First desktop and mobile comparison.

Individual `*-desktop.png` and `*-mobile.png` renders are available at their original viewport sizes. The corresponding HTML documents can be opened for closer inspection. Product imagery and fonts in those documents require an internet connection; PNG renders are self-contained.

Local cart and favourite controls demonstrate appearance only. Search, filters, navigation, product details and WhatsApp handoff will be designed and implemented after the direction is selected. Contact Sales shows an explanatory preview message and does not send anything.

Product names and collection counts come from the recovered catalogue. Marketing copy is proposed copy. Price on request is a placeholder pending a pricing policy. The product imagery retains the original photography, with layout crops; no new photography or logo redesign has been generated.

Browser checks: 1440px desktop, 390px mobile, and 320px narrow layout; all product images loaded, no horizontal document overflow, and local Add to cart preview updates the count.

Reproduction: `research/render-concepts.py` generates the samples; `research/render-concepts.cjs` renders them with bundled Playwright and installed Edge. Render checks are stored in `render-checks.json`.
