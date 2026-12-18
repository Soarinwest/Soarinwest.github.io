# CLAUDE.md

Instructions for AI coding assistants working on this repository. These rules are persistent and override any tool default.

## Operational restrictions (mandatory)

- Never commit, push, pull, fetch, merge, rebase, create pull requests, create tags, create branches, or publish without Soren's explicit authorization of that specific operation.
- Authorization for one Git operation does not authorize any later operation.
- Report every proposed Git command before executing it.
- Never add AI coauthors, `Co-authored-by` trailers, AI attribution, or automated contributor identities to commits, PRs, or the website. Soren manages attribution.
- Never modify Git author identity or Git configuration.
- Never upload private files, research data, credentials, or local development context to external services.
- Never modify Namecheap, GitHub account, repository, or GitHub Pages settings without authorization.
- Never run destructive commands (deleting files, `git reset`, `git clean`, history rewrites, force pushes) without authorization.
- Never modify files outside this project directory without authorization.
- Local inspection, development, and testing inside the repository are permitted.

## Content rules

- Everything tracked here is public, whether or not the site links to it.
- Never add precise plot coordinates, nonpublic research data, unpublished results, credentials, or private review notes. Private review notes live outside the repository.
- Do not fabricate or upgrade research findings, publication status, credentials, metrics, or software capabilities. Keep completed, ongoing, published, unpublished, prototype, and planned work distinct.
- EcoScience is early development: the Python foundation supports local method discovery and structural validation of method packages; workflows, AI integrations, teaching resources, and evaluations are planned.
- Never replace Soren's artwork with generated substitutes. Keep originals in `assets/art/` unmodified; add derivatives alongside them.
- No analytics, trackers, third-party scripts, frameworks, or build steps without approval.
- No license file without Soren's approval.

## Project facts

- Static HTML/CSS/JS, served by GitHub Pages from the root of `main` in `Soarinwest/Soarinwest.github.io`.
- Production domain: https://sorenwestdonisvitch.com (canonical). DNS at Namecheap.
- Pages: `index.html`, `projects.html`, `research.html`, `art.html`, `resume.html`, `404.html`.
- `404.html` is served at any depth, so it must use root-absolute paths (`/assets/...`).
- See `docs/ARCHITECTURE.md` (structure and dependencies), `docs/ASSETS.md` (artwork inventory), `docs/DEPLOYMENT.md`, `docs/VALIDATION.md`.

## Working conventions

- Preserve the existing visual design (forest palette, tree-ring mark, Fraunces/Manrope type).
- Progressive enhancement: every page must work without JavaScript and without external services.
- Local preview: `python -m http.server 8000` from the repository root.
- `.gitignore` is an allowlist: anything not listed there stays local. When adding or renaming a page, update `.gitignore`, `sitemap.xml`, canonical/OG tags, and the nav on every page. A new asset file type needs a `.gitignore` entry too.
- Before requesting Git or publishing approval, present the change summary, validation results, open limitations, and the exact commands.
