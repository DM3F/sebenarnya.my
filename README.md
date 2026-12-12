# Sebenarnya.my

The website of Sebenarnya.my, Malaysia's official fact-check portal (MCMC), and the design system it shares with the CMS dashboard and the browser extension.

Live: <https://dm3f.github.io/sebenarnya.my/>

## Run it

Node 22.

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build      # static export to out/ (GitHub Pages serves it under /sebenarnya.my)
```

Both commands first run `scripts/images.mjs`, which writes responsive WebP sizes of every photo to `public/_img/` (not committed) and `lib/imageManifest.json`. The first run takes about 20 seconds; later runs skip what is already there.

| Command | What it does |
|---|---|
| `npm run lint:ds` | Design-system check (tokens, type roles, icons, motion, breakpoints…). Run before every commit. |
| `npm run images -- --source` | Also shrinks original photos over 2400px in `public/images/`. |
| `npm run build:ds` | Builds the `@sebenarnya/design-system` package. |

Every push to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Read before you build

| Document | For |
|---|---|
| [`docs/brand.md`](docs/brand.md) | **Why:** audience, brand values, design principles (Tenang, Mesra) and the 12 binding rules. Read first. |
| [`docs/design.md`](docs/design.md) | **Look and feel:** minimalist direction, palette meaning, type, components, density, motion, decisions. |
| [`docs/design-system-rules.md`](docs/design-system-rules.md) | **How to build:** tokens, type roles, spacing, components, images, accessibility, lint rules. |
| [`docs/README.md`](docs/README.md) | Doc map and how the CMS and the extension use the design system. |
| [`docs/plan.md`](docs/plan.md) | Open design work and the roadmap. |
| `/design-system` (on the running site) | Every token and component rendered from the real code. |

When two documents disagree: `brand.md` > `design.md` > the rest; the code in `design-system/` is the source of truth for values.

## Where things are

| Path | What |
|---|---|
| `app/` | Next.js 16 App Router pages and `global.css` (website styles). This Next.js has breaking changes: read `node_modules/next/dist/docs/` first (see `AGENTS.md`). |
| `components/` | Website components (Header, Carousel, LatestGrid, Articles, AboutUs…). |
| `design-system/` | Tokens, base and component CSS, React components: the shared package. |
| `data/content.js` | All copy, articles and figures (until the CMS replaces it). |
| `lib/` | Helpers: `basePath.js` (`withBase()` for asset paths), `img.js` (responsive images), `articles.js`. |
| `public/images/` | Original photos and logos. |
| `scripts/` | `images.mjs` (image pipeline), `lint-ds.mjs` (design-system lint). |
