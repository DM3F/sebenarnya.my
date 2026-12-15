# Changelog — @sebenarnya/design-system

Install a version: `npm install https://github.com/DM3F/sebenarnya.my/releases/download/ds-vX.Y.Z/sebenarnya-design-system-X.Y.Z.tgz`.
How versions are numbered and released: [`docs/contributing.md`](../docs/contributing.md).

## 0.2.0 — unreleased (pending stakeholder review)

**New direction: authoritative but human** (`docs/design.md` § 1, decisions 9–12). Inter,
semibold headings, firm corners on the shadcn/ui scale and one maroon accent. No API changes
except where marked.

- **`StoryMorphCard`** (portal): a fact-check card that is dark at rest (photo full-bleed, verdict
  and agency mark on top, date and title in white) and becomes the default `StoryCard` (card) on mouse
  hover or keyboard focus. The agency mark shows on the open face only, fading in at the
  photo's bottom-left corner. Every layer glides between the two faces on one critically damped spring;
  each line of text is white over the photo and ink on the card, cut at the photo's edge. Touch keeps
  the dark face; reduced motion swaps faces at once. Used for the related fact-checks under an
  article: one endless, slowly gliding row (back from before 11 Dec) that stops under the mouse
  and while focus is inside, with `SlideProgress` segments and a pause button under it.
- **`SlideProgress` `manual`**: the page drives the current fill itself (`--slide-p`, 0–1, via
  `ref`), for a row that glides instead of stepping.
- **`PlayFilled`** joins `PauseFilled`: the carousel play icon is filled too.
- **`MasonryGrid`** (portal): photos of mixed heights in balanced columns (4 → 3 → 2 → 1, or
  `--masonry-columns`). Order runs across: each item goes to the shortest column, so adding items
  never moves the ones already shown (CSS columns without JS). Items lean up to 4° toward a fine pointer and scale on press; no shadow.
  Optional `reveal`: items fade and rise in once, 50ms apart, when the grid is first seen. Tentang Kami ›
  Berita dan Galeri uses it, with reveal, in place of the two-row marquee, showing 12 photos (8 on
  phones) and a "Tunjuk lagi" button for the next batch. The "nothing reveals on
  scroll" rule is dropped from `docs/design.md`.
- **Compact `Pagination`** (Figma 263:1093): muted square tiles, current page filled in ink (never
  red), icon-only prev/next that render only when a page exists that way, and a phone list of first ·
  current · last. Few pages show in full.
- **New components:** `Accordion` (Figma 189-4820: plus on the open item, minus on the others; single or
  multiple; `size="lg"`; `openOnHover` waits 120ms and ignores rows shifting under a still cursor),
  `ActionMenu` (a button that opens a list of actions, with arrow keys and a done state),
  `SlideProgress` (one segment per slide, filling over time; `variant="edge"` glues one growing line to a
  media edge; `paused`, `restartKey`), `StoryCard` (`card` · `lead` · `row`; `card` matches Figma 212-10922)
  and the `usePopover` hook they share. `DropdownMenu` and `LanguageMenu` now use `usePopover` (no
  behaviour change). Types in `index.d.ts`.
- **Site pages use them:** Artikel, Utama and "terkait" cards → `StoryCard`; the hero carousel and the WSIS
  band → `SlideProgress variant="edge"`; the band's process → `Accordion`. Same look (pixel-identical);
  the website CSS for them is gone.
- **`FileDrop`** (pick or drop one file, then a row with type, name, size and remove), **`Field group`**
  (label by id for a composite child) and **`Field errorLive`** (`role="alert"`), **`Button variant="outline-inverse"`**
  (outline on dark panels) and **`Chip wrap`** (long text wraps). Moved in from website CSS; same look.

- **Story titles clamp to two lines on phones** (≤600px: Utama lead and rows, article cards).
- **Utama: one lead story and a compact list** instead of twelve identical cards (`components/LatestGrid.js`,
  `.latest-lead`, `.latest-row`); the Viewership stat cards drop their `/01–/03` numbers. Utama is
  1,180px shorter on desktop and 4,300px shorter on phones.
- **Nav and tab indicator is ink.** `--color-indicator` reads `--color-foreground` (was the maroon
  accent), following `docs/brand.md` T2: red means Palsu and the brand only. The maroon accent stays
  on the Tanya AIFA orb. The website no longer uses `Badge variant="eyebrow"` (the variant stays).
- **Images ship as responsive WebP.** `scripts/images.mjs` (predev/prebuild) writes 480/800/1200/1600
  WebP sizes and `lib/imageManifest.json`; `lib/img.js` turns a path into `src` + `srcset` +
  `width`/`height`. Base: `:where(img[width][height]) { height: auto }` so the attributes reserve
  space without fixing the height. Originals over 2400px were shrunk, `license.png` became a JPEG,
  and both AIFA videos were re-encoded (9 MB → 1 and 4 MB; the hero loop is 640px, 25 fps, no audio). Utama 11.8 → 3.7 MB, Tentang Kami
  13.5 → 4.8 MB, Artikel 8.9 → 3.4 MB after a full scroll (uncompressed); Tentang Kami mobile CLS
  0.174 → 0 (the handoff spacer now holds its place from the first paint).
- **Every title and heading is medium (500), the page H1 included.** `--text-display--font-weight`
  reads `--font-weight-medium`; 600 is left to stat numbers and verdict words.
- **New type role `--text-lead` (20px, regular).** The one paragraph right under a page's H1:
  the Utama hero subtitle, the Artikel hero lead and every `.post-subtitle`. Body stays 16.
- **Section padding is one token, `--space-section-y` (32 → 56 fluid).** Every section has the
  same padding above and below, and `--space-section` is now `2 × --space-section-y` (64 → 112;
  was 48 → 72), for more white space between sections.
- **Ink is a warm near-black, not pure black.** The primitive `--color-black` (`#000000`) is
  replaced by `--color-ink` (`#1c1917`, 17.1:1 on eggshell). `--color-foreground`,
  `--color-primary` (and so the focus ring) and `--color-surface-media` read it.
  **Breaking:** `--color-black` is gone; use the roles.
- **Shadows and scrims are ink at an alpha** (`rgb(28 25 23 / …)`) instead of pure black.
  `--color-white` stays `#ffffff` (the warm `--color-paper` near-white was tried and reverted).
- **No raw colour values outside the palette.** Every shadow, scrim and hairline is
  `color-mix()` of `--color-ink` (the folder front of `--color-grey-25`), so changing a palette
  value reaches all of them. The unused `--color-grey-41` is removed.
- **Font: Inter replaces Manrope.** `--font-sans` reads `--font-inter` and falls back to the
  family name `Inter`. **Action:** in Next.js load it with `next/font/google`
  (`variable: '--font-inter'`); in the extension install `@fontsource/inter` (400, 500, 600)
  instead of `@fontsource/manrope`.
- **Weights:** every heading role (display → title), `--text-stat` and the verdict word are 600;
  labels, nav, chips and eyebrows 500; body and lead 400. `--font-weight-display` is now 600.
  `base.css` sets h1–h6 to 600.
- **Shape: firm corners instead of pills** (shadcn/ui scale). `--radius-control`,
  `--radius-field`, `--radius-badge`, `--radius-menu` and `--radius-media` 8px (shadcn
  `rounded-md`); `--radius-card` 12px; `--radius-card-lg` 16px; `--radius-menu-item` and
  `--radius-check` 4px. New `--radius-floating` (pill) for the Tanya AIFA button only. The switch
  track and knob stay true circles (`--radius-full`). **Breaking:** the primitives
  `--radius-input`, `--radius-md` and `--radius-lg` are gone (use the roles; new steps
  `--radius-8`, `--radius-12`, `--radius-16`).
- **Red accent** (new tokens): one maroon `--color-red-deep` `#8A1813`, darker than the Palsu
  verdict red, read through `--color-accent-red` by `--color-indicator`, `--color-eyebrow` and
  `--color-assistant` (9.2:1 on eggshell); `--indicator-width` (2px).
  - `DropdownMenu`: new optional `href` makes the trigger a link to the section's own page; the
    menu then opens on mouse hover or keyboard focus. `current` also takes `'page'`.
  - `NavLink` / `DropdownMenu`: no fill in any state; a 2px maroon line under the label on hover
    and on the current page (medium weight).
  - `Tabs mode="tabs"`: a line of tabs on a hairline; the line shows on hover and stays under the
    selected tab. `mode="toggle"` stays segmented.
  - Sidebar: unchanged (muted fill for the current item, no red).
- **SearchField lg:** soft edge (`--color-border`) and a light lift (new `--shadow-search`). md and sm keep the field edge and no shadow.
- **Badge:** new `variant="eyebrow"` for the section label above a heading: 13px medium, maroon
  text (`--color-eyebrow`), no fill, soft 1px edge (35% of the text colour). On dark surfaces set
  `--badge-fg` to an inverse tier and the edge follows. Never above or beside a verdict.
- **Verdict:** four verdicts: `palsu`, `penjelasan` (green, replaces `benar`), `waspada` (new,
  amber) and `makluman`. Tokens `--color-verdict-penjelasan(-dot)` and
  `--color-verdict-waspada(-dot)`; `--color-verdict-benar(-dot)` removed. Chip `dot` takes the
  same four keys. **Breaking:** `type="benar"` now falls back to `makluman`; use `penjelasan`.

## 0.1.0 — 26 Nov 2026

First release.

- **Tokens** (`tokens.css`): palette, semantic colours, type roles (fluid 375 → 1280),
  control scale sm · md · lg · xl, spacing roles, shape roles (`--radius-control`,
  `--radius-badge`, `--radius-card`…), motion, z layers, chart tokens, and
  `data-density="compact"` for tools.
- **Base** (`base.css`) and **component styles** (`ui.css`).
- **React components** with TypeScript types: Button (+ quiet), IconButton, Chip, Badge,
  Verdict, Tabs, SearchField, Field / Input / Textarea / Select, Checkbox, Switch, RadioGroup,
  NavLink, DropdownMenu, LanguageMenu, Breadcrumb, Pagination, Card, Table, Alert, toast /
  Toaster, Tooltip, Dialog, ConfirmDialog / confirmDialog, Skeleton, Avatar, EmptyState,
  Separator, AppShell (Sidebar, Topbar, PageHeader, PageContent), Stat, Meter, BarList,
  BarChart, Sparkline, Icon.
- **Tailwind CSS 3.4 preset** (`tailwind-preset`): every class reads a token.
- **Lint** (`sebenarnya-lint-ds`).
