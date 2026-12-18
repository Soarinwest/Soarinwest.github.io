# Architecture

A static site with no build step, framework, backend, analytics, or third-party scripts. GitHub Pages serves the repository root of `main` as-is (`.nojekyll` disables Jekyll processing).

## Pages

| File | Purpose | Script |
| --- | --- | --- |
| `index.html` | Homepage: hero artwork + selector, Forest Health Atlas overview, selected work, personal projects, experience, research highlights, education | `assets/atlas.js`, `assets/forest.js` |
| `projects.html` | Case studies (`article.case`, `data-categories`) with category filters | `assets/projects.js` |
| `research.html` | Archive of reports, datasets, talks, posters (`article[data-group][data-year]`) with filters and search | `assets/archive.js` |
| `art.html` | Four artwork series, 28 works, modal viewer | `assets/art.js` |
| `resume.html` | Public résumé with print / save-as-PDF styling | `assets/resume.js` |
| `404.html` | Served by GitHub Pages for any missing path; root-absolute paths only; redirects old variants of real pages (`/art/`, `/Art`) to the `.html` file | inline |

All internal links are relative (`projects.html#atlas`), except `404.html`. GitHub Pages resolves extensionless paths to `.html` files, so the Adobe-era `/art` path should serve `art.html`. This still needs confirming after deploy. If it doesn't work, `404.html` redirects `/art` as a fallback.

## Styles and fonts

- `assets/styles.css`: base layout, components, responsive breakpoints (950 / 680 / 360 px), reduced-motion, and print rules.
- `assets/soren.css`: the personal layer. It contains the dark forest hero, the tree-ring background, the Fraunces/Manrope typography, and the art and Atlas styles. Loaded after `styles.css`.
- Fonts are self-hosted WOFF2 in `assets/fonts/` (SIL OFL, licenses alongside) with `font-display: swap`.
- `assets/rings.svg`: the tree-ring mark, used as logo, favicon, and hero texture.

## Scripts (progressive enhancement)

Each script reveals its own controls (`hidden` → visible). Without JavaScript, every page still reads fully and every link works.

| Script | Enhances | Without JS |
| --- | --- | --- |
| `atlas.js` | Embedded Dec 2026 snapshot of FEMC Atlas data (state acres by severity tier, example patch per state/year) drawn on an inline SVG map; optional live Atlas iframe | Section text and "Open full Atlas" link remain |
| `forest.js` | Hero artwork selector (Carbon / Water / Roots) | First artwork shown; link to the gallery |
| `projects.js` | Category filter buttons; keeps a deep-linked case visible | All cases shown |
| `archive.js` | Type tabs, year filter, text search | All records shown |
| `art.js` | `<dialog>` viewer with previous/next and arrow keys | Thumbnails link straight to the full JPEGs |
| `resume.js` | Print button | Browser print still works |

## Dependencies

**Rendering dependencies: none external.** All HTML, CSS, JS, fonts, and images are served from this repository. Tests with every non-local request blocked show no errors, no broken images, and all interactions working (see `VALIDATION.md`).

**Optional live application (loaded only on request):**

- FEMC Forest Health Atlas (`https://www.uvm.edu/femc/forest-health-atlas/remote-sensing`) is loaded into an iframe when a visitor presses "Load live Atlas" or "View patch in live Atlas". It needs internet and WebGL. If it fails, the overview, the "Back to overview" button, and the "Open full Atlas" link remain.

**Outbound links (navigation only, never fetched by the page):** `www.uvm.edu/femc` (reports, datasets, dashboards, NEFIN, the Atlas, and the FEMC profile), `doi.org`, `github.com/Soarinwest`, `safconvention2025.eventscribe.net`, and `figshare` (via DOI).

The Atlas map links preserve the CARTO-based view hash (`#map=zoom/lat/lon`). The site calls neither CARTO nor ArcGIS Online directly.

## Updating content

- **Atlas snapshot:** refresh `fhaData` and `examples` in `assets/atlas.js` together from the public sources in `ASSETS.md`, then update the snapshot date in `index.html`.
- **Hero artwork:** `index.html` (`#forest`, swatch buttons) and `assets/forest.js` (labels, file pattern) must change together.
- **New research record:** add an `<article data-group data-year>` to `research.html`. Add a new year to the `#year` select.
- **New case study:** add an `<article class="case" id data-categories>` to `projects.html`, using existing category keys.
- **New page:** add it to `.gitignore` (an allowlist), every page's nav, `sitemap.xml`, and the canonical/OG tags. Add its name to the redirect list in `404.html`.
