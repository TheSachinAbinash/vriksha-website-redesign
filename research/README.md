# Recovery archive

The public-site audit captured the homepage, catalogue, contact page, eight collection pages, ten series pages, and a search probe that returned 404. The recovered records retain their original IDs, titles, image paths, and source references. The maintained storefront uses the approved display names in its [catalogue data](../prototype/data.js).

| File or directory | Purpose |
| --- | --- |
| [live-snapshot/](live-snapshot/) | Captured public HTML and compiled CSS and JavaScript from the previous site. |
| [catalogue.json](catalogue.json) and [catalogue.csv](catalogue.csv) | Recovered source inventory of 330 product records, available as JSON and a spreadsheet-friendly export. |
| [page-inventory.json](page-inventory.json) | Audited routes and references. The maintained browser suite uses it to check legacy catalogue links. |
| [asset-manifest.json](asset-manifest.json) | Source URLs for the 401 original images. The optional asset recovery command reads it. |
| [asset-migration.json](asset-migration.json) | Counts and failures from the last recovery run. |
| [extract-inventory.py](extract-inventory.py) | Regenerates the source inventories from the saved snapshot. |
| [MOBILE-OPTIMIZATION.md](MOBILE-OPTIMIZATION.md) | Mobile design references, performance measurements, and the benchmark procedure. |

Run `python3 -X utf8 research/extract-inventory.py` from the repository root to regenerate the archived inventories. On Windows, `python` can replace `python3`. The command reads the saved HTML and overwrites the research JSON and CSV exports.

Earlier design briefs, mockups, renders, and one-off checks are available in Git history at `775760a`. See the [project README](../README.md) for the current build and validation workflow.
