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
assets/      styles.css, soren.css, *.js, rings.svg, fonts/, art/, projects/
docs/        ARCHITECTURE.md  ASSETS.md  DEPLOYMENT.md  VALIDATION.md
CNAME  robots.txt  sitemap.xml  .nojekyll
```

## Deployment

Pushing to `main` publishes the site through GitHub Pages (source: `main`, `/`). For first-time setup, DNS, HTTPS, and rollback, see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): pages, scripts, dependencies, and how to update content
- [docs/ASSETS.md](docs/ASSETS.md): artwork inventory, image provenance, derivative procedure
- [docs/VALIDATION.md](docs/VALIDATION.md): test results and known limitations
- [CLAUDE.md](CLAUDE.md): rules for AI coding assistants working on this repository

## Rights

No license has been selected for the site's code, writing, or artwork. The fonts in `assets/fonts/` are under the SIL Open Font License.
