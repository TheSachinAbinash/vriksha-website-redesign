# Vriksha — interactive design prototype

The approved Collection First layout, Heritage Editorial palette, with Lora display headings and Nunito Sans reading text, extended across the catalogue, product details, cart, favourites, story, custom gifting and contact pages.

This is a browser-local design prototype for review. It has no backend or database and has not been deployed. All 401 recovered images and four font subsets are now bundled locally, together with data for all 330 records. Runtime rendering makes no requests to the original site or Google Fonts. The original site is unchanged.

## Preview

With Node.js 22+ and npm installed, run `npm ci`, then `npm start`, and visit `http://127.0.0.1:4173`. The preview server accepts only GET and HEAD and exposes only this directory. See the root README for build, asset verification and browser-test commands.

## Completed review flows

- Home, all eight collections and ten series, all 330 product records, 24-at-a-time Load more, search by name/collection/series, curated and alphabetical sort, applied-filter chips, clear filters, and empty results.
- Mobile native-dialog filter sheet with draft choices, match count, explicit Apply, Escape, close, focus wrapping and focus restoration. Desktop collection sidebar and series selection.
- Stable product links, full-image enlargement, quantity selection, related pieces, favourites, Add to cart and direct product enquiry.
- Guest favourites and cart saved on the current device with validated local storage. Quantity changes, removal with Undo, optional notes, empty cart and empty saved states.
- Contact Sales opens a reviewable draft. Continue to WhatsApp is a user-activated link; no message is sent automatically. Very long selections use a complete copyable message and a plain WhatsApp link rather than truncation.
- Our Story preserves the founders' original narrative. Custom Gifting includes existing mementos and an occasion/quantity/idea brief. Contact includes calls, email, directions, studio address and original social links.

## Design and accessibility decisions

- Lora display headings and Nunito Sans reading text, warm ivory, forest green, readable line lengths and spacing; 16px editable fields prevent small mobile form text.
- Responsive two-column mobile cards, larger desktop grids, visible labels and touch controls generally at least 44px. Structural separators use light borders; interactive field outlines retain over 3:1 contrast on their light surface.
- Semantic headings, forms, breadcrumbs, landmarks and native controls; a functioning skip link; visible keyboard focus; explicit icon-button names; saved-state announcements and meaningful empty states.
- Modal focus containment, Escape and return focus; sticky areas with scroll padding; no forced autoplay or looping animation; hover effects remain optional and respect reduced motion.
- Text/background contrast: body 10.71:1; muted text 5.73:1 on ivory and 5.16:1 on the tinted surface; primary button text 9.60:1.
- Lazy-loaded product images with intrinsic dimensions and contain sizing; only a first batch of products enters the DOM. Browser Back restores the prior batch and list scroll position.

Primary references: [W3C target size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), and [focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Validation and limits

The maintained suite is `tests/catalogue.spec.cjs`, run with `npm test` using the pinned Chromium browser. It covers all 330 local product images and fonts, live search, favourites, cart/enquiry behaviour, filters, browser Back, image zoom and page layouts at 320/390/768/1440px. External asset requests are blocked during tests. Historical reports and captures remain in `research/concepts/`. This is not a formal accessibility certification; screen-reader and Safari/Firefox checks remain before production release.

Prices, dimensions, care instructions, lead times, availability, shipping and returns policies have not been invented. Price-on-request and confirm-with-studio wording remain until supplied. Existing photos often contain baked-in text; original clean photographs should replace them in the production catalogue.

The prototype’s WhatsApp drafts use real collection URLs and recovered product references, because local preview product links are not publicly reachable. A deployed frontend should use its own public product URLs. The live site's existing WhatsApp recipient (+91 99404 19286) is retained as the reference recipient and should be confirmed for release.

The current enquiry flow replaces the previous contact form submission with a WhatsApp brief and direct email, consistent with the user's manual-order requirement. No analytics, account creation, payments or backend integrations have been added.

## Homepage and visual refinement

The homepage is now a distinct editorial landing page: featured piece and studio introduction, eight collection shortcuts, four curated products, a personal-gifting interlude, two collection stories, and a studio feature. The full catalogue’s fast filtering, sorting and Load more remain on Browse. Search and Browse are available immediately on mobile.

The direction draws on [India Craft House’s homepage](https://theindiacrafthouse.com/) for its feature → collection → story sequence. All imagery, catalogue records and business details remain Vriksha’s. No claims about the reference business have been imported.

A lighter composition, open spacing, curved image treatments and pill actions replace the repeated rectangular panels. Saved buttons use `aria-pressed` as the single source of truth for a solid rose heart and blush background; unsaving restores the outline. This styling applies consistently to cards, product details and favourites restored from storage.

`research/check-home-revision.cjs` verifies the homepage structure, saved-state colours/fill, reload persistence, cross-page toggling and six views at four screen widths. Updated renders and 28 check results are in `research/concepts/home-revision/`.

## Live search and quieter favourites

Favourite selection now relies on its coloured, filled heart and `aria-pressed` state, without a bottom notification. Cart feedback and removal Undo remain available.

Both mobile and desktop search fields provide up to five unique catalogue-based autocomplete terms. Prefix matches rank first, then word-prefix and other relevant matches. These are matching suggestions, not popularity statistics or tracked search history. Suggestions update with the query and respect the active collection/series.

Results filter immediately on every input change, including backspace, paste and native clear. The search fields remain mounted while the results update, keeping focus, caret position and mobile typing intact. Collection, series and sort settings are preserved. Typing replaces the current search URL rather than adding a browser-history entry for every character.

Autocomplete supports Arrow Up/Down, Enter, Escape, Tab, touch/click selection and outside-click dismissal. Combobox/listbox semantics, active-descendant selection and a polite result announcement follow the [W3C combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).

`research/check-live-search.cjs` checks per-character updates, the five-result limit, focus/caret preservation, backspace/clear, collection/sort preservation, keyboard and pointer selection, saved-state feedback and 320/390/768/1440px layouts. Results: 14 checks passed, with no page errors. Reports and preview captures are in `research/concepts/live-search/`.

## Search focus and image viewer

Desktop search has one visible focus outline around the entire search control; the inner input no longer draws a second overlapping outline. Mobile input focus remains visible.

The expanded product viewer supports 100–400% zoom relative to its initial fit, explicit Zoom in/Zoom out/Fit image controls, mouse-wheel or trackpad zoom around the pointer, drag to pan, two-finger touch pinch, and double-click to toggle zoom/fit. Keyboard +/− and 0 control zoom/fit while Escape closes the viewer. Browser-level Ctrl/Cmd zoom shortcuts remain available. Pan is constrained to the image bounds; reopening resets the view.

`research/check-viewer.cjs` covers focus geometry, zoom controls, wheel and pan, actual touch pinch events, reset/reopen and viewer sizing at 320/390/768/1440px. Captures and results are stored in `research/concepts/image-viewer/`.

Latest viewer validation: 11 checks passed, including real browser touch-pinch input. The modal’s focus loop includes the image surface as well as zoom and close controls.

## Self-contained assets and portable setup

All 401 original image references were migrated successfully, preserving original bytes and recording SHA-256 checksums. Lora and Nunito Sans are self-hosted through pinned Fontsource packages with their font licences. `npm run verify` checks every asset and all catalogue image references; `npm run build` produces `dist/`.

The maintained Playwright suite starts its own test server. Historical research scripts use the project dependency rather than an absolute development-machine path. GitHub Actions verifies the assets, builds the frontend and runs Chromium tests on a clean Linux runner. See the root README for installation and commands.
