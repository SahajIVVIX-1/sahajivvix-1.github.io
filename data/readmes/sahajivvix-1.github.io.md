# info.sahaj.si

The source of **Sahaj Saliya's portfolio**: an AI engineer's site that explains his work by running real models in
your browser. **The original site is [info.sahaj.si](https://info.sahaj.si).** Any other address showing this design
or content is a copy.

> Everything here, the code included, is © 2026 Sahaj Saliya, **all rights reserved**. It is published so the site
> can be hosted and inspected, not reused. Third-party files keep their own licences.
> See [LICENSE](LICENSE) and [SECURITY.md](SECURITY.md).

## What the site does

- **A static site that behaves like a model.** Pages are rendered at build time from `content/` and `data/`; the
  browser then adds the interactive layers (no framework, plain ES modules in `assets/js/`).
- **Ask my portfolio.** A chatbot that answers only from the site's own content (bio, projects, READMEs, live GitHub
  data). Questions are embedded in the browser with MiniLM and matched against a pre-built knowledge base and a bank
  of 200+ grounded Q&A pairs. See `assets/js/ask/`.
- **The embedding map.** Every passage of the work is a point; a real t-SNE run, snapshotted into keyframes with its
  true loss, replays as you scroll. Drop an image on it and CLIP places it among the projects (`assets/js/map*.js`,
  `see.js`).
- **Attention and Lens.** Hover a word to see the words and sections it relates to most, computed from embeddings
  (`attention.js`, `lens.js`, `heat.js`).
- **Views tuned to the visitor.** Recruiter, developer, researcher and curious views, with "not you? switch"
  (`persona.js`), a guided tour, a plain view with no animation, and a light/dark "temperature" dial.
- **Case studies** for each project and product under `/work/<id>/`, written from `content/` plus each project's own
  README, refreshed hourly.
- **Resume, three ways.** `/resume/` (built from the same data, also printed to a PDF), and `/resume/latex/`, an
  in-site viewer for the two LaTeX-typeset PDFs (Icon and WIcon) with download and a shareable link.
- **Offline and private.** A service worker saves the site for repeat visits and offline use. The site loads only its
  own files: no cookies, no analytics, no third-party requests. The AI models and runtimes are served from
  `assets/models/` and `assets/vendor/`.
- **Accessible.** Keyboard and screen-reader paths, reduced-motion support, and a plain view.

## How it is built

```
content/   hand-written source: profile, projects, products, about-me.md, Guinness and Harvard entries
data/      generated: GitHub data, READMEs, knowledge base, vectors, map, heat maps, build manifest
scripts/   the build: pages, embeddings, t-SNE, CLIP, resume PDF, social image, smoke test, dev server
assets/    css, js, fonts, brand, models, vendored runtimes, certificates, resume PDFs
*.html     generated pages (index, 404, resume, work/*, blog redirects); do not edit by hand
```

`scripts/build.mjs` renders every page and `sw.js` from `content/` and `data/`. Edit `content/` or the build
scripts, never the generated pages.

## Run it

Needs Node 22 and, for the smoke test and PDF printing, Chrome.

```sh
npm ci
npm run build    # render the pages from content/ and data/
npm run data     # fetch GitHub data, rebuild embeddings, then build
npm run serve    # http://localhost:5173
node scripts/smoke.mjs   # headless Chrome on desktop and phone: script errors, overflow, broken files
```

## Deploy

Two GitHub Actions publish the `info.sahaj.si` branch to `gh-pages`, which serves the site:

- **`hourly.yml`** refreshes `data/` (GitHub data, knowledge base, embeddings, Q&A bank, `data/build.json`, the build
  manifest the footer checks), commits only when something changed, then runs the smoke test and publishes.
- **`deploy.yml`** runs by hand: smoke test, a check that no other repo's Pages publishes over a path of this site,
  then publish.

## Related

- **Blog:** [blog.sahaj.si](https://blog.sahaj.si), source in [SahajIVVIX-1/blogs](https://github.com/SahajIVVIX-1/blogs).
  `/blog/` and `/blogs/` here forward to it.
- **Security:** report problems as described in [SECURITY.md](SECURITY.md).
