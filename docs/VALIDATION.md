# Validation

Last run: 2026-12-18, before the first production release.

## Method

- **Server:** a local static server that behaves like GitHub Pages. Paths are case-sensitive, so a wrong-case reference fails just as it would on Pages and not as on Windows. `/x` resolves to `x.html`, and `404.html` is served with status 404 for missing paths.
- **Browser:** Microsoft Edge (Chromium) driven by Playwright, at three viewports: desktop 1440×900, tablet 834×1112, mobile 390×844.
- **Accessibility:** axe-core 4 (WCAG 2.0/2.1 A and AA plus best-practice rules) on every page.
- **Network blocking:** each page was loaded (1) normally, (2) with every Adobe, Behance, Typekit and myportfolio request aborted, and (3) with every non-local request aborted.

## Verified

| Check | Result |
| --- | --- |
| All pages × 3 viewports: HTTP status, console errors, failed requests | Pass. No JS errors and no failed subresources. Only the expected 404 status on missing-page URLs. |
| Every image decodes, including lazy ones | Pass |
| Horizontal overflow at 390 / 834 / 1440 px | None |
| Requests to external hosts during page load | None. The site is fully self-contained. |
| Adobe requests blocked | Identical results. Nothing depends on Adobe. |
| All external requests blocked | Identical results. Only the optional live Atlas iframe has no content. |
| axe-core (index, projects, research, art, résumé, 404) | 0 violations |
| Internal links and `#anchors`, exact case | All resolve |
| Canonical, OG image/URL, description on every page; `noindex` on 404 | Present |
| JSON-LD (WebSite + Person) on the homepage | Parses |
| `sitemap.xml` well-formed | Pass |
| 404 at depth (`/deep/missing/path`) | Styled correctly. Assets load via root-absolute paths. |
| Historical paths `/art`, `/art/`, `/Art`, `/projects/`, `/art#series-2` | All reach the right page (the hash is preserved) |

**Interactions** gave identical results at all three viewports and in both blocking modes:

- **Hero artwork selector:** swaps the image and updates `aria-pressed`.
- **Atlas:** the year buttons, the area select, and clicking a state all update the totals, tier bars, the example patch and the "Open full Atlas" link. States respond to keyboard focus and Enter. "Load live Atlas" inserts an iframe with the matching view, and "Back to overview" restores the map.
- **First Tab:** reaches "Skip to content".
- **Project filters:** Machine learning 2, Personal 2, All 13.
- **Research filters:** Posters 6 of 32. Reset, then year 2025, gives 6 of 32.
- **Art viewer:** opens, next and previous work by button and arrow key, loads the 1920 px original, and Escape closes it.
- **Résumé:** the print button appears.

**External links:** 46 unique URLs were checked with HTTP requests.

- 44 return 200: all DOIs, GitHub repositories, FEMC/UVM pages and PDFs. One PDF needed a retry.
- Two could not be checked by script. They should be checked by hand in a browser:
  - The figshare DOI redirects to a bot challenge (HTTP 202).
  - The SAF eventscribe program pages return 403 to non-browser clients.

**Privacy scan** of every file to be published:

- No credentials, tokens, emails, phone numbers, local file paths, or private thesis metrics.
- The JPEGs carry only JFIF/ICC/Adobe-APP14 segments: no EXIF, GPS, XMP, IPTC or comments.

## Not tested

- Firefox and Safari/WebKit, and real iOS/Android devices. Only Chromium (Edge) was tested.
- Content of the live FEMC Atlas inside the iframe (needs WebGL and the remote service). Only the iframe's URL was verified.
- GitHub Pages' own handling of `/art` and of the custom domain, HTTPS and redirects. Verify after deploy (`DEPLOYMENT.md` §7).
- Manual screen-reader pass; print layout of the résumé (only the print button was checked); Lighthouse/field performance metrics.
- Colour contrast of text over the hero artwork. axe cannot measure text on images; the visual check was satisfactory.

## Known limitations

- Opening an artwork in the viewer downloads the original (0.45–2.6 MB). That is acceptable for an on-demand action and keeps full quality. Medium-size viewer derivatives could be added if mobile data use matters.
- The self-hosted fonts total about 295 KB (full latin variable files, `font-display: swap`). Subsetting could reduce this.
- The Atlas overview is a fixed December 2026 snapshot and has to be refreshed by hand (`ARCHITECTURE.md`).
- The live Atlas needs internet and WebGL. If it fails, the overview and the "Open full Atlas" link remain.
- Adobe Portfolio URLs other than `/art` (for example per-project slugs) are unknown and will 404 to the custom page. Add them to the redirect list in `404.html` if any are found.
