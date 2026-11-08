# Mobile catalogue optimisation

## Storefront references from the design review

| Reference | Observed pattern | Vriksha adaptation |
| --- | --- | --- |
| Etsy and Baymard | Search, category shortcuts, and filters give shoppers several ways into a visually led catalogue. | Live search and one-tap shortcuts cover all eight collections on mobile Browse. [Etsy wall décor](https://www.etsy.com/c/home-and-living/home-decor/wall-decor) · [Baymard mobile case study](https://baymard.com/ux-benchmark/case-studies/etsy) |
| IKEA India | Sort and filter controls and the result count sit next to the product list. | Sort, Filters, and the piece count stay together below the header as shoppers scroll. [IKEA decorative accessories](https://www.ikea.com/in/en/cat/decorative-accessories-24924/) |
| Baymard examples from Williams Sonoma and Living Spaces | Shoppers can see the active filter count and what is narrowing a list. | The filter button counts collection and series selections. Shoppers can remove collection, series, and search chips individually. [Baymard mobile UX research](https://baymard.com/research-articles/mobile-ux-ecommerce) |

On a direct product entry, the title precedes the photo and the fixed Contact Sales button opens a draft for that piece. Related pieces from the same series appear first. Returning to Browse through browser history preserves the loaded batch and scroll position.

## Image delivery and cold-load results

The browser chooses among 240, 360, 560 and 760 px WebPs. The homepage feature and direct product image are prioritised from the page head. Lower rows load as the browser approaches them. The zoom viewer opens with the visible image and upgrades to the original as soon as it decodes, preserving the current zoom level. [Responsive images and fetch priority](https://web.dev/learn/design/responsive-images)

Measurements use local Chromium with a 390 × 844 viewport, 2× pixel density, a cold cache, 1.6 Mbps download, 150 ms latency, and a 4× CPU slowdown. Each result is the median of three runs. Image transfer includes requests recorded before the page became network-idle. Largest Contentful Paint (LCP) measures when the largest visible content paints.

| Entry route | Before optimisation (`0094b6f`) | First optimised build (`20e192b`) | Final storefront (`775760a`) |
| --- | ---: | ---: | ---: |
| Homepage | 2,440 KiB · 2.04 s | 229 KiB · 1.80 s | 295 KiB · 1.96 s |
| Browse | 2,731 KiB · 9.38 s | 268 KiB · 2.29 s | 268 KiB · 2.22 s |
| Direct product | 1,255 KiB · 7.90 s | 208 KiB · 2.15 s | 208 KiB · 2.21 s |

The final storefront had zero median cumulative layout shift on all three routes. Install Chromium with `npm run browsers:install`, then run `node scripts/measure-mobile.cjs` from the repository root to repeat the benchmark. These measurements come from the local test setup. Instagram webview performance and customer retention are separate field measurements.
