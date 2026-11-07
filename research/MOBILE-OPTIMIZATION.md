# Mobile catalogue optimisation

## Storefront references

| Reference | Observed pattern | Vriksha adaptation |
| --- | --- | --- |
| [Etsy wall décor](https://www.etsy.com/c/home-and-living/home-decor/wall-decor) and its [Baymard mobile case study](https://baymard.com/ux-benchmark/case-studies/etsy) | Search, category shortcuts and filters give shoppers several ways into a visually led catalogue. | Keep live search and add one-tap shortcuts for all eight collections on mobile Browse. |
| [IKEA India decorative accessories](https://www.ikea.com/in/en/cat/decorative-accessories-24924/) | The sort and filter controls and result count sit next to the product list. | Keep Sort, Filters and the piece count together below the header as shoppers scroll. |
| Williams Sonoma and Living Spaces examples in [Baymard's mobile UX research](https://baymard.com/research-articles/mobile-ux-ecommerce) | Shoppers can see the active filter count and review what is narrowing a list. | Count collection and series selections and show individually removable pills for the collection, series and search term. |

On a direct product entry, the title precedes the photo and the fixed Contact Sales button opens a draft for that piece. Related pieces from the same series appear first. Returning to Browse through browser history preserves the loaded batch and scroll position.

## Image delivery and cold-load results

The browser chooses among 240, 360, 560 and 760 px WebPs. The homepage feature and direct product image are prioritised from the page head. Lower rows load as the browser approaches them. The zoom viewer opens with the visible image and upgrades to the original as soon as it decodes, preserving the current zoom level. [Responsive images and fetch priority](https://web.dev/learn/design/responsive-images)

Measured against `0094b6f` in local Chromium with a 390 × 844 viewport, 2× pixel density, cold cache, 1.6 Mbps download, 150 ms latency and 4× CPU slowdown. The table uses the median of three runs per route. Image transfer includes the initial requests triggered before the page became network-idle. Largest Contentful Paint (LCP) records when the largest visible content paints.

| Entry route | Image transfer before → after | LCP before → after |
| --- | ---: | ---: |
| Homepage | 2,440 → 229 KiB | 2.04 → 1.80 s |
| Browse | 2,731 → 268 KiB | 9.38 → 2.29 s |
| Direct product | 1,255 → 208 KiB | 7.90 → 2.15 s |

The optimised median unexpected layout shift was zero on all three routes. Run `node scripts/measure-mobile.cjs` to repeat the benchmark. The results describe the local test setup. Real iPhone and Android Instagram webview behaviour and customer retention need field validation after staging.
