# Vriksha: discovery and design brief

Audit date: 3 November 2026. This is a research and design document, not an implementation specification approved in full.

## Scope and decisions

**User request:** inspect the entire public website, preserve its content and catalogue for a future rebuild, and modernise desktop and especially mobile browsing. Brainstorm first, review several UI/UX renders, and only then build. Backend and database work are outside the current scope.

**Confirmed in conversation:** all orders will always be handled manually through WhatsApp. Browsing should feel like an ecommerce website. Add to cart is an option. The purchase action should be **Contact Sales**, not Buy Now.

**Attached reference notes, still proposals:** centre/refine the logo; move the full story to a separate page; use Puma's campaign/collection structure as inspiration; consider rotating hero imagery; consider accounts and favourites; improve photographs, product descriptions, prices, and specifications with the India Craft House product page as inspiration. These notes are source material, not instructions to implement features immediately.

**Current recommendation:** catalogue → product details → cart → Contact Sales → prefilled WhatsApp message. Use a guest cart and guest favourites in the first design, without requiring account creation. Nothing in the cart reserves inventory or confirms an order. Sales confirms price, availability, customisation, delivery, and payment manually. No online checkout.

## Coverage and recovered material

Discovered **21 successful public content routes**: homepage, products index, contact, eight top-level collection pages, and ten nested collection pages. The navigation's search destination is an additional route returning 404. Public HTML for all these routes was captured, along with relevant public JavaScript and CSS. Browser inspection covers these public routes; representative desktop and 390px mobile screenshots are stored in `screenshots/`.

The compiled site publishes enough catalogue information to recover **330 product records**, with unique IDs, names, collection/subcollection membership, source image paths, and ordering. This is useful recovery material, not the lost original source repository or backend.

Files:

- `catalogue.json` and `catalogue.csv`: 330 public records, with source URLs.
- `page-inventory.json`: routes, links, text, image references, scripts, and styles.
- `asset-manifest.json`: 401 distinct public image references, including products, banners, logos, and alternate/mobile imagery. This is a URL manifest, not a complete downloaded asset backup.
- `live-snapshot/`: captured public pages and relevant compiled scripts/styles.
- `browser-audit.json`: viewport checks, image-load observations, and route results.
- `screenshots/`: representative desktop/mobile pages and interaction states.

No form submissions, messages, account creation, or changes to the live site were made. Browser audit requests other than GET/HEAD were blocked, including analytics writes. Search infrastructure, source files, private/admin routes, DB, and contact delivery were not audited.

### Complete collection inventory

| Collection | Product records | Current route |
|---|---:|---|
| Brass Idols on Silk | 16 | `/products/brass-idols-on-silk` |
| Brass Idols on Gold Metal Art | 19 | `/products/brass-idols-on-gold-metal-art` |
| Brass on Solid Wood | 17 | `/products/brass-on-solid-wood` |
| Gold Metal Art | 27 | `/products/gold-metal-art` |
| Serving Trays | 14 | `/products/serving-trays` |
| Mementos | 23 | `/products/mementos` |
| Pooja Room Series | 107 | `/products/pooja-room-series` |
| Indian Art on Prabhavali | 107 | `/products/indian-art-on-prabhavali` |
| **Total** | **330** | |

Pooja Room Series subcollections:

| Subcollection | Records |
|---|---:|
| Arupadai Veedu | 6 |
| Ashtalakshmi Series | 8 |
| Dasavatar Series | 10 |
| Gods on Gold Metal | 37 |
| Gods on Solid Wood | 17 |
| Miniature Gods | 16 |
| Various Gods Series | 13 |

Indian Art on Prabhavali subcollections:

| Subcollection | Records |
|---|---:|
| Gods on Prabhavali | 52 |
| Indian Art on Prabhavali | 27 |
| Indian gods with gold on prabhavali | 28 |

These are catalogue records, not verified stock quantities. Repeated names occur across collections, so names alone are insufficient identifiers.

## Findings and design consequences

| Finding | Evidence | Consequence for redesign |
|---|---|---|
| Search leads to a missing page | Header script submits `/search?q=…`; `/search?q=ganesha` returns 404 | Place working search prominently and design results, empty, and clear states |
| Navigation requires opening a menu on desktop as well as mobile | Rendered header and `layout.js` | Visible desktop links; compact labelled mobile navigation plus persistent access to search/cart |
| Header hides while scrolling down | Public header implementation translates it out of view | Keep useful controls reachable without repeatedly scrolling to the top |
| Browsing begins below a large category banner | Category CSS uses 95vh on mobile; first product top measured at about 843px in a 390×844 viewport | Use a compact title/description and put filters plus products in the first screen |
| Full story precedes the collection cards | Homepage HTML and browser screenshot | Move full text to Our Story; keep a short founder/story teaser further down Home |
| Product grids contain image-only cards | Public grid component renders image/alt text but no visible name element | Render selectable names, collection/material, and verified prices as real text |
| Names and some dimensions are embedded in photographs | Visible catalogue imagery and image viewer | Recreate metadata as accessible text; request source photography; transcribe image-only facts with verification |
| Product selection opens a zoom viewer | Browser dialog contains photo, title, zoom hint, and close button | Give every product a stable detail URL, specifications, gallery, Add to cart, and Contact Sales |
| Viewer has no visible next/previous buttons in tested state | Only Close is rendered, although keyboard arrow handling exists | Provide obvious touch controls and preserve browser-back/list position |
| No sort, filters, or pagination in current product-grid implementation | Complete public grid code and route data | Unified listing with result count, filters, active chips, sorting, and Load more |
| Generic floating WhatsApp action loses product context | Link text is a generic interest message | Product/cart enquiry should include stable item reference, URL, quantities, and notes |
| Two collections add an extra subcollection level before products | Pooja and Prabhavali route structures | Let users see all products in a collection immediately and narrow by subcollection |
| Contact details are primarily text; form is a separate modal | Contact page and public form code | Clear tap-to-call, email, directions, WhatsApp, and labelled contact fields |
| Large decorative imagery and animation add work without helping selection | Five homepage slides, viewport-height banners, scroll outline animation and continuous animation loops in source | One optimised first hero, lazy-load later media, remove decorative perpetual work, support reduced motion |

The homepage already has a five-slide rotating hero with separate mobile assets. The design issue is hierarchy, discoverability, readability, and motion control, not simply the absence of a carousel. A static feature with a clear collection link is the recommended starting point; if a carousel is retained, provide manual controls and pause behaviour.

The tested representative layouts did not show horizontal document overflow at 390px or 1440px. These are observations at specific sizes, not a complete accessibility or performance certification. No Lighthouse/Core Web Vitals score was measured.

## Proposed information architecture

Primary desktop navigation: **Collections · Custom Gifting · Our Story · Visit & Contact**, with centred brand mark, search, favourites, and cart. The exact balance of links around the logo needs a desktop render.

On mobile: compact centred brand; visible search; direct **Browse collections** access; cart always easy to reach. A labelled menu can still house secondary links. A hamburger is not inherently obsolete—the current problem is hiding all useful navigation inside it. Compare a compact header against a bottom navigation treatment before committing.

- **Home:** concise featured collection → related pieces → eight collections → custom gifting → short story teaser → visit/contact.
- **Browse all:** all 330 records, search, filter, sort, result count, and selected filters.
- **Collection:** same browsing pattern, scoped to the collection, with subcollection filters.
- **Product details:** large uncropped image, name, breadcrumb, gallery/zoom, specifications, price or price-on-request, quantity, Add to cart, Contact Sales, related pieces.
- **Cart:** selected items, thumbnails, quantities, remove action, optional customisation/occasion notes, and Contact Sales.
- **Favourites:** optional guest shortlist; no login required to browse or enquire.
- **Custom gifting:** occasions and existing memento examples, bulk/personalisation enquiry; no invented lead times.
- **Our Story:** preserve the founders' narrative and studio imagery.
- **Visit & Contact:** preserve address, two phone numbers, email and social links; directions and WhatsApp.

Preserve old collection URLs or map redirects in the eventual build. Every record should remain reachable, even if discovery categories are simplified.

## Mobile browsing behaviour

1. Two-column cards with readable text, generous touch targets, and a consistent image area that contains the full piece.
2. Filter and Sort controls immediately below the title/search, with a mobile filter sheet, result count on Apply, and visible active filter chips.
3. Filters initially supported by recovered data: collection and subcollection. Subject/deity, materials, dimensions, price, and occasion need verified enrichment before they can reliably filter products.
4. Sort initially supports curated catalogue order and name A–Z/Z–A. Price sorting only when prices are supplied; Newest only with a meaningful date; no invented Bestselling claims.
5. Prefer a clear Load more control with a shown/total count. Keep filter/sort state, loaded items, and scroll position when returning from a product. Avoid tiny page-number targets and involuntary endless scrolling.
6. Direct product links should let customers share a precise item and return to the same collection state.
7. Product details keep Add to cart and Contact Sales within thumb reach, without covering content or focus targets.
8. Empty cart/search/filter results, unavailable pieces, missing prices, and long product names need designed states.

## WhatsApp handoff

Suggested basket wording: **Contact Sales** with secondary text **Continue on WhatsApp**. Make clear that prices and availability are confirmed by the studio. Opening WhatsApp should prepare a draft, not silently send it.

Example draft, using a real catalogue title but illustrative quantity:

> Hello Vriksha, I would like to enquire about:
> Ganesha Face — Brass Idols on Silk — Qty 1
> [product URL and stable reference]
> Customisation/occasion: [optional customer note]
> Please confirm price, availability, and delivery options.

The existing site's WhatsApp link points to +91 99404 19286. Retain it as the initial reference; confirm the desired sales recipient before release. For a very large cart, design a copyable enquiry summary fallback rather than silently truncating a long URL. Do not fabricate an order number, inventory reservation, delivery promise, or paid total.

## Visual directions for discussion

### Direction selected after round one

**Latest refinement:** the user found the typography and repeated rectangular sections too blocky, requested a homepage informed by India Craft House, and requested an obvious selected-heart state. The current prototype uses Lora display headings with Nunito Sans reading text, a separate editorial homepage with collection shortcuts and curated pieces, open spacing, curved image treatments and softer actions. Browse retains the full catalogue controls. Saved hearts fill rose on a blush background and toggle back to outlines when deselected, including across reloads and product details. Reference inspection, renders and tests are recorded in `reference-home/` and `concepts/home-revision/`.

The user prefers Collection First's mobile browsing layout, Heritage Editorial's visual styling, and Contemporary Gallery's softer reading typography. Round two combines the compact collection-led structure, warm ivory and forest-green palette, and DM Sans throughout. The Gallery's main typography difference was using DM Sans for headings as well as body text, while Heritage used Libre Caslon Display for headings. Increase small text sizes from the exploratory round-one samples and use regular/medium weight with comfortable line spacing.

The user accepted round two and requested the rest of the design work with modern conventions. The connected browser-local prototype now lives in `/prototype`: all 330 records, collection and series filtering, search and sort, product details, cart, guest favourites, full story, custom gifting and contact. It implements the reviewable WhatsApp handoff, with no backend or database. Remaining-page renders and verification results are in `concepts/complete/`; limitations, source references and run instructions are in `prototype/README.md`. Production release still requires confirmed product/business information, asset migration and final browser/accessibility checks.

Review samples for browse, product details, and cart → Contact Sales are in `concepts/round-two/`. The next design review should cover this full flow, filter/sort interactions and empty states, before moving into the frontend build. All production implementation and backend work remain subsequent phases.

### Heritage Editorial — recommended

Warm ivory, deep forest green, restrained brass accents; expressive serif headings with readable sans-serif product information. A single featured piece paired with concise copy, then useful products and collections. Preserve the current identity and craft character while removing the poster-like text baked into image cards. Make shopping controls clear and compact.

### Contemporary Gallery

Pale stone, charcoal, generous spacing, large precise photography, minimal typography. Products get the attention of artworks in a gallery. Requires particularly consistent source photography; keep the mobile header/hero compact so the visual treatment does not recreate the current scroll burden.

### Collection First

Clean warm white with a restrained brand-green accent, search and collections near the top, a shallow feature banner, and denser product discovery. Strongest for repeat visitors or customers who already know what they want. Use editorial imagery selectively so it still feels like a craft studio rather than a generic marketplace.

Recommended combination: Heritage Editorial's identity with Collection First's browsing efficiency. Keep the distinctive existing emblem during initial exploration; a logo redesign is a separate decision from centring and clarifying it.

## Reference interpretation

- [Vriksha](https://www.vriksha.co.in/): source for identity, all collections, products, story and contact information.
- [Puma India](https://in.puma.com/in/en): borrow the campaign → relevant products → further collections sequence and clear commerce navigation. Its sports branding, promotional density, and checkout are not the brief.
- [India Craft House product reference](https://theindiacrafthouse.com/products/jaipur-blue-pottery-rest-room-vanity-organisers-persian-garden-set-of-3-tbp02i): borrow the separation of gallery, product identity, price, specifications, craft context, and buying action. Replace buying action with Vriksha's manual sales flow; do not copy its product facts or shipping/returns policies.

## Design sequence before implementation

1. Discuss visual direction and agree the core discovery/WhatsApp flow.
2. Render alternative mobile homepages and corresponding desktop compositions using Vriksha imagery; evaluate hierarchy and identity.
3. Render collection/search, product details, and cart → Contact Sales, including a filter sheet and representative edge states.
4. Refine the preferred direction and demonstrate the browsing flow in a design prototype.
5. Begin the frontend build only after the user accepts the direction. Keep all 330 records and existing content accounted for.

Outstanding content inputs are not blockers for early visual exploration: verified prices or price-on-request policy, product dimensions/materials/care, availability wording, customisation options, source photos, logo files, studio hours, and any delivery/returns wording. Use explicit placeholders where needed; do not invent business facts.

## Asset migration and portable project setup

The 401-image public inventory has been recovered into `prototype/assets/images` with source URLs, byte lengths and SHA-256 checksums. All 330 product photographs, the logo and studio photos are available locally. Four Latin/Latin Extended WOFF2 subsets for Lora and Nunito Sans and their OFL licences are self-hosted. The browser no longer depends on the original website or Google Fonts for rendering.

The project now has pinned npm dependencies and a lockfile, standard start/verify/build/test commands, a portable Playwright suite with an automatically launched server, and a GitHub Actions quality workflow. The maintained tests block external asset requests to verify the migration. Static build output is `dist/`; hosting, public route migration, responsive image variants and business metadata remain subsequent release work.
