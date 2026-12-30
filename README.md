# sorenwestdonisvitch.com

Personal portfolio of Soren West Donisvitch, data scientist and engineer at the University of Vermont's Forest Ecosystem Monitoring Cooperative. It covers forest monitoring and remote-sensing work, research and presentations, personal software projects, a résumé, and a digital art gallery.

The site is static HTML, CSS, and JavaScript, with no build step, framework, backend, analytics, or third-party scripts. It is hosted on GitHub Pages at <https://sorenwestdonisvitch.com>.

## Local development

```sh
python -m http.server 8000
```

Open <http://localhost:8000>. Edit the HTML, CSS, and JS directly, then reload.

## Layout

```text
index.html  projects.html  research.html  art.html  resume.html  404.html
assets/
  css/       site.css (homepage); styles.css and soren.css (other pages); thesis-design.css (thesis figure)
  js/        forest.js and atlas.js (homepage), projects.js, archive.js (research), art.js, resume.js
  fonts/     self-hosted WOFF2 files and their licenses
  images/    art/, photography/, projects/, brand/ (ring mark, contour texture, touch icon, link-preview card)
CNAME  robots.txt  sitemap.xml  .nojekyll
```

## Deployment

Pushing to `main` publishes the site through GitHub Pages (source: `main`, `/`). The custom domain is set by `CNAME`.

## Rights

- **Code** (HTML markup, CSS, JavaScript): [MIT License](LICENSE).
- **Content** (writing, résumé, artwork, and the tree-ring mark): © Soren West Donisvitch, all rights reserved.
- **Third-party material** keeps its own terms: the fonts (SIL OFL), the FEMC/UVM application screenshots, and the public Atlas data. See [LICENSE](LICENSE) for details.
