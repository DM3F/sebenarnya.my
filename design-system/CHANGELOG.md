# Changelog — @sebenarnya/design-system

Install a version: `npm install https://github.com/DM3F/sebenarnya.my/releases/download/ds-vX.Y.Z/sebenarnya-design-system-X.Y.Z.tgz`.
How versions are numbered and released: [`docs/contributing.md`](../docs/contributing.md).

## 0.2.0 — unreleased (pending stakeholder review)

**New direction: authoritative but human** (`docs/design.md` § 1, decisions 9–12). Firm corners,
Montserrat, semibold headings and one red accent. No API changes except where marked.

- **Font: Montserrat replaces Manrope.** `--font-sans` reads `--font-montserrat` and falls back to
  the family name `Montserrat`. **Action:** in Next.js load it with `next/font/google`
  (`variable: '--font-montserrat'`); in the extension install `@fontsource/montserrat` (400, 500,
  600) instead of `@fontsource/manrope`.
- **Weights:** every heading role (display → title), `--text-stat` and the verdict word are 600;
  labels, nav, chips and eyebrows 500; body and lead 400. `--font-weight-display` is now 600.
  `base.css` sets h1–h6 to 600.
- **Shape: firm corners instead of pills.** `--radius-control` and `--radius-field` 6px,
  `--radius-badge` and `--radius-menu-item` 4px, `--radius-menu` and `--radius-card` 8px,
  `--radius-card-lg` 12px, `--radius-media` 4px. New `--radius-floating` (pill) for the Tanya AIFA
  button only. Switch track is a true circle (`--radius-full`). **Breaking:** the primitives
  `--radius-input`, `--radius-md` and `--radius-lg` are gone (use the roles; new steps
  `--radius-6`, `--radius-8`, `--radius-12`).
- **Red accent** (new semantic tokens): `--color-indicator` (bright red, shapes only),
  `--color-eyebrow` and `--color-assistant` (dark red, 5.6:1), `--indicator-width` (2px).
  - `NavLink` / `DropdownMenu` current page: no fill; medium weight + a 2px red line under the
    label.
  - `Tabs mode="tabs"`: a line of tabs on a hairline, the selected tab gets the red line under
    it. `mode="toggle"` stays segmented.
  - Sidebar current item: the muted fill is replaced by a 2px red bar on the left.
- **Badge:** new `variant="eyebrow"` for the section label above a heading: 13px medium, dark red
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
