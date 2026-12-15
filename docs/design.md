# DESIGN.md — Sebenarnya.my

Taste and visual language. This document answers **"what should it feel like"**; the technical numbers (tokens, component sizes) are in [`design-system-rules.md`](design-system-rules.md) and `design-system/tokens.css`. When this document disagrees with the code, **the code is right**. Doc map: [`README.md`](README.md). The brand values and design principles this look serves are in [`brand.md`](brand.md); when the two disagree, `brand.md` wins.

Taste references (the *look* only; no layouts, content or code are copied):
- **Apple.com and Airbnb** for minimalism: a lot of white space, one message per screen, as few elements as possible, navigation that needs no explaining.
- **shadcn/ui** for component shape: small, firm corners, hairline borders, quiet controls.

Direction (Dec 2026): **minimalist, calm and friendly.** The style serves the two design principles in [`brand.md`](brand.md): **Tenang** (the answer is sure and easy to find) and **Mesra** (it speaks like a neighbour who knows, never like a circular).

---

## 1. Identity

**The product:** Malaysia's official fact-check portal. People arrive unsure, usually on a phone, often worried: they have just received a viral message. They leave with a clear answer (*Palsu, Penjelasan, Waspada or Makluman*), the official source, and words they can forward to their family.

**The style: minimalist.** Simplicity and efficiency: a clean page with as few elements as possible, an experience that is intuitive and easy to navigate, and no visual excess. On every screen the interface steps back so that **the claim, the verdict and the official source** do the talking. If an element does not help someone get the answer or pass it on, it goes.

**What minimal means here**, principle by principle:

| Tenang (calm, sure) | Mesra (friendly, guiding) |
|---|---|
| **The answer first.** The verdict and its source are on the first screen; explanation and lessons come after. | **Everyday Malay.** Short sentences, no ministry jargon, no capitals or exclamation marks to raise the alarm. |
| **White space is the main material.** Space, not lines, boxes or labels, builds the structure. One idea per section. | **Never judge.** Copy, empty states and errors guide to the next step; nobody is made to feel foolish for having believed a hoax. |
| **One meaning per colour.** Near-white canvas, ink text, grey for structure. Colour appears only when it means something: a verdict or the brand. | **Easy to pass on.** Every answer is short enough to forward and has a share action and a proper preview image. |
| **Quiet, confident type.** One family (Inter), every heading medium 500; size and space carry the hierarchy, never bold. | **Real people.** Photos of ordinary Malaysians and real situations, not generic stock or illustrations. |
| **Still by default.** One motion moment per page at most; everything else stays put. | **Clear steps.** One primary action per screen, labelled with a verb that says what happens. |
| **Fast is calm.** Under 2 MB for the first view: waiting adds to the worry. | **Human corners.** Firm 8–16px corners on the shadcn/ui scale; only true circles and the Tanya AIFA button are round. |

**We are not** (from `brand.md`): tabloid or alarmist, bureaucratic, or judgemental. And, for a minimalist site, not **template chrome** either: no eyebrow label above every heading, no `/01 /02` numbering on things that are not a sequence, no middle-dot meta strings, no arrow glyphs on every link, no identical card grids where one lead item would say more.

Keywords: *white space · the answer first · one meaning per colour · a neighbour who knows*.

**Where the site does not match this yet** (Dec 2026 review; design work, not decided here):
- ~~Utama shows 12 identical cards with no lead story.~~ Done: one lead story and five compact rows (decision 15).
- The Peranan list on Tentang Kami carries `/01 /02 /03` although it is not a sequence. (Eyebrow badges and the statistics' numbers: removed, decisions 14 and 15.)
- The Tanya AIFA button covers card titles at 1440px and the footer under the claim modal.
- No skip link, no share preview image (`og:image`), and one generic page description.

---

## 2. Palette

Almost everything is warm achromatic (±97%). Chromatic colours are locked to specific roles.

### Neutrals (the canvas)

| Role | Colour | When |
|---|---|---|
| Canvas | `#FDFCFC` eggshell | Page background, control backgrounds (search, chip, outline button). Not pure white — slightly warm. |
| Raised surface | `#FFFFFF` | Only for something that must "lift" off the canvas: the selected panel in a segmented control, a dropdown. |
| Stage | `#F5F3F1` warm taupe | Bands, article card backgrounds, areas that frame content. Elevation comes from **tone**, not shadow. |
| Inset / divider | `#EBE8E4` stone | Hairlines, disabled fills, empty thumbnails, progress tracks. |
| Edge | `#D7D2CC` | Control and card borders (0.5–1px). |
| Strong edge | `#878179` | Input field borders and the Tanya AIFA button edge (3:1 contrast). |
| Muted text | `#6F6A63` smoke | Meta, dates, placeholders, icons. |
| Strong body text | `#44403B` graphite | Long paragraphs, ledes. |
| Ink | `#1C1917` | Headings, labels, primary buttons. A warm near-black; never pure `#000`. |
| Decoration only | `#A59F97` ash | Lines and ornaments. **Never for text.** |

### Chromatic (locked)

| Role | Colour | When |
|---|---|---|
| Primary action | Ink `#1C1917` | One filled button per screen (e.g. "Salur Kepada Kami", "Semak"). Actions are **never red** (one exception: the Tanya AIFA orb, below). |
| Focus / link | Ink `#1C1917` (on dark or photos: white) | 2px focus ring (offset 2) and the field border while focused; text links = ink + underline. **No blue or violet** on focus or links. |
| Brand | Kebenaran red `#E8302A` | The logo and identity elements (the sphere, the atmosphere). Not for buttons or ordinary errors. |
| Accent | maroon `#8A1813` (`--color-accent-red`) | The Tanya AIFA orb only (see *Red accent* below). |
| Verdict — Palsu | dot `#E8302A`, text `#C8211C` | Verdict labels only. |
| Verdict — Makluman | dot `#3A46F5`, text `#2F5FD0` | Verdict labels only. |
| Verdict — Penjelasan | dot `#1FA463`, text `#137A49` | Verdict labels only. |
| Verdict — Waspada | dot `#F08C00`, text `#9A5300` | Verdict labels only. |

### Red accent

Decided Dec 2026 (decision 14), following `brand.md` rule T2: red keeps **one meaning**, *Palsu* plus the brand. So:

1. **Current place** — a 2px **ink** line (`--color-indicator` = foreground) under a nav link or tab. It shows on hover (a preview) and stays on the current page or selected tab. No fill behind the label. In the vertical mobile menu the line sits on the left. The CMS sidebar is a separate product and keeps its muted fill.
2. **No section eyebrows on the website.** The section heading names the section; a label above it is template chrome. `Badge variant="eyebrow"` stays in the library for other products but is not used on the website.
3. **The Tanya AIFA orb** stays maroon (`--color-assistant`, white icon 9.5:1): AIFA is part of the brand, so it falls under T2's brand exception. It is the only maroon left on the website and the only red control.

Rules:
- **Maroon `#8A1813` is the AIFA orb only** on the website. It is much darker than the Palsu verdict red (dot `#E8302A`, text `#C8211C`), so it never reads as a verdict.
- **Never near a verdict:** nothing red inside fact-check cards, beside a verdict or on the hero H1 except the verdict itself. Palsu is told apart by its shape (dot + WORD).
- Focus stays ink. Errors stay `--color-destructive` (always with an icon and words).

**Taste rules:**
- One "spark" of colour per view is enough. If a screen has more than two chromatic colours outside verdicts, something is wrong.
- A verdict colour **always** comes with its word (dot + WORD) — colour never works alone.
- Photos may be full colour; the interface around them stays achromatic so the photo does the talking.
- Gradients in one place only: the brand sphere / atmospheric field (soft, blurred, like light). Never on buttons, cards or section backgrounds.

---

## 3. Typography

**One family: Inter.** One voice from the hero heading to button labels and numbers: neutral, dense, very readable in Malay at small sizes. Contrast comes from **size, weight step and colour**, never from switching fonts or going bold.

> Note: Manrope (until Nov 2026) → Montserrat (briefly, Dec 2026) → **Inter** (Dec 2026, decision 9). Inter won a side-by-side test of Montserrat, Inter and a Montserrat + Inter mix: it is denser (shorter pages on mobile, filters fit on one row), it fits small controls better, and it has true tabular figures. One family keeps the voice simple.

| Role | Size (375 → 1280px) / line height | Weight | Used for |
|---|---|---|---|
| Display | 32 → 48 fluid / 1.2 | 500 | Page H1 only (hero, article detail, About us). **48px is the largest size on the site.** |
| Section | 28 → 36 fluid / 1.2 | 500 | Section H2, carousel slide titles and the WSIS banner. Same weight as Display: every heading is 500. |
| Heading | 20 → 24 fluid / 1.2 | 500 | Feature titles / subheadings inside a section, large card titles, pop-up titles. |
| Title | 18 → 20 fluid / 1.2 | 500 | Card titles. |
| Numbers (statistics) | 36 → 48 fluid / 1.2 | **600** | Every statistic. Units (juta+, ribu, jam) at 0.42em. Tabular figures. |
| Lead | 20 / 1.5 | 400 | The one paragraph right under a page's H1 (`--text-lead`): the Utama hero subtitle, the Artikel hero lead, every article subtitle. The same on every page. |
| Intro | 16 / 1.5 | 400 | The intro paragraph under a section heading. Same size as Body; set apart by graphite colour (not ink) and space. |
| Article | 16 → 18 fluid / 1.5 | 400 | Body text in the article reading column only. |
| Body | 16 / 1.5 | 400 | Body text (`body` = 16). Graphite. Line length at most ±68 characters. |
| Label (buttons, nav, chips) | 16 / 1.5 (small: 14) | 500 | Sentence case. |
| Small / meta | 14 / 1.5 · caption 12 / 1.5 | 400–500 | Dates, meta, small labels. Smoke. |
| Eyebrow | 13 / 1.5 | 400 (verdict 600) | UPPERCASE, tracking +0.04em (the only tracking that is not 0): verdicts, eyebrows, footer headings. |
| Eyebrow badge | 13 / 1.5 | 400 | Library only (`Badge variant="eyebrow"`); **not used on the website** since Dec 2026 (decision 14). |

The role tokens live in `design-system/tokens.css` (`--text-display`, `--text-heading-lg` = Section, `--text-heading`, `--text-title`, `--text-intro`, `--text-article` (article body only, 16 → 18), `--text-body` (16, Lead included), `--text-stat` = Numbers … + `--line-height`). Large sizes are **fluid** with `clamp()` between 375px and 1280px, so each size is one smooth range (e.g. Display 32 → 48) with no media queries. The "Type roles" block at the end of `app/global.css` maps each website class to its role. Full table: `docs/design-system-rules.md` › Type roles.

**Font weight:** four steps. **600** for statistics and verdict words only; **500** for every heading, the page H1 included (Display → card title, `--font-weight-heading`) and labels (buttons, nav, chips); **400** for body, lead and eyebrows; **300** (`--font-weight-light`) only for supporting text under a 400 label (the Proses semakan accordion panel).

**Line height & tracking:** every heading 1.2, all other text 1.5. Tracking 0 everywhere (Inter is spaced well as drawn), except small UPPERCASE labels (+0.04em).

**Taste rules:**
- No weight 700+ anywhere. Emphasis = size, ink vs smoke, or white space.
- Short headings, deliberately broken into 2 balanced lines.
- UPPERCASE only for small labels (verdicts, footer eyebrows) — never for headings.
- A statistic is the "heading" of its block: large, semibold, with room to breathe; the caption under it small and muted.

---

## 4. Components

Shape language: **firm corners on the shadcn/ui scale.** Hairlines, not shadows. Round only where something is truly a circle.

| Shape role | Radius | For |
|---|---|---|
| `--radius-menu-item` · `--radius-check` | 4px | Menu items, checkboxes |
| `--radius-control` · `--radius-field` · `--radius-badge` · `--radius-menu` · `--radius-media` | 8px | Buttons, icon buttons, chips, tabs, search, inputs, selects, badges, verdict labels, menus, media inside a card |
| `--radius-card` | 12px | Cards, panels, tables |
| `--radius-card-lg` | 16px | Large cards, modals, the AIFA panel |
| `--radius-full` | circle | Avatars, verdict dots, radio, switch (knob and track), carousel dots |
| `--radius-floating` | pill | **The one pill: the Tanya AIFA button** (it floats apart from the page) |

### Card
- 12px corners (large cards and modals 16px). Warm taupe on the eggshell canvas — a card "sits" on the paper, it does not float.
- No shadow at rest. If separation is needed, a 0.5–1px `#D7D2CC` border or a layer of tone.
- Media inside a card: 8px corners.
- Photos may run full-bleed with a soft dark scrim behind the text; white text on a photo must pass 4.5:1.
- Hover: a subtle photo zoom (1.03), not a jumping card or a growing shadow.

### Chart
- Monochrome by default: ink or graphite lines and bars on the canvas, `#EBE8E4` hairline grid, 13–14px smoke labels.
- Only one series may be coloured — and its colour must mean something (e.g. a verdict). Everything else is grey.
- No 3D, no gradient fills, no colourful legends. Labelling the line or bar directly beats a legend.
- Numbers in charts use Inter's tabular figures.

### Meter (progress / score / count)
- Track: a thin rounded bar (4–8px) in `#EBE8E4`; fill: ink `#1C1917`.
- For a status (e.g. a check in progress) the fill may use a verdict colour — only when it carries meaning.
- The value beside the meter: a number + a small unit; no doubled percentages.
- Autoplay meters (e.g. carousel dots) fill linearly and stop when paused.

### Buttons
- Every button has **8px corners**, label 16 Medium (500). Height follows the fluid control scale: `sm` 32 → 36 · `md` 44 (default, fixed so fields meet the touch target) · `lg` 44 → 48; the touch target is always 44.
- **Filled** (ink, white text) — one per screen, for the most important action.
- **Outline** (canvas + 1px border) for secondary actions; **ghost** (no border, underlined label) for quiet text actions; **quiet** (no fill, no underline, tinted on hover) for toolbars, pagination and row actions.
- On photos: a white/canvas button with ink text.
- Lucide icons at 16px, 1.75px stroke, after the label (arrows) or before it (download, share).
- Press: scale 0.97 (`--press-scale`). Hover: a slightly lighter tone. Focus: 2px ink ring, offset 2px (white on photos and dark). No blue or violet.

### Other controls
- Tabs (switching views): a row of labels on a hairline; the selected tab is ink with the 2px ink line under it.
- Segmented control (settings, `mode="toggle"`): a canvas container with a thin border; the selected item "lifts" to white with a fine border — no colour.
- Nav: no fill on the current page; ink label one weight heavier + the 2px ink line under it. Sidebar: the same, with the line on the left.
- Search: large, 8px corners, a soft edge (`--color-border`) and a light lift (`--shadow-search`) so the page's main task stands out; icon on the left, filled button on the right, 4px inside the field. Toolbar searches (md, sm) keep the field edge and no shadow.
- Chip: taupe, 8px corners, the same height as a button (scale `sm` · `md` · `lg`); selected = ink.

### Tanya AIFA (the one pill)
- A floating **full pill**: white body, `--color-border-strong` hairline (3:1), soft float shadow, ink label "Tanya AIFA" (500).
- On the leading side, the chat icon in white inside a **dark red circle** (`--color-assistant`). This is the only red control in the system: the assistant is part of the brand, not an ordinary action.
- Open: the circle alone, holding ×.

---

## 5. Density

**Spacious — low density, high confidence.**

- White space is the main material. Every section has the same padding above and below, `--space-section-y` (32 → 56, fluid phone → desktop), so sections sit 64 → 112px apart; page gutter 96px on desktop.
- One idea per section: one heading, one row of content, one action. Never stack three grids on one screen.
- Inside a tight group (8–16px), the space between groups is at least 2× larger. Space builds the structure, not lines.
- Small text (13–14px) may be dense; headings and big numbers need room to breathe.
- Cards in a grid: 3–4 per row on desktop, always the same height. No rows of 6 mini cards.
- **Spacing by relationship, not by number:** inside a text group 8, between groups inside a card 16, between cards 32 (24 on phones), section heading → content 24 → 40, between sections 64 → 112.
- **Card size decides padding + radius together:** small 16/12, regular 24/12 (default), large 32→24/16 (feature, modal). A gap inside a card is never larger than the card's padding. Full table: `docs/design-system-rules.md` › Spacing & radius roles.
- When in doubt: remove one element, don't shrink everything.
- **Four breakpoints only:** 1280 · 1100 · 900 · 600. Paragraph reading width at most 68ch; centred section heads 720px.
- **Tools (the CMS) use `data-density="compact"`:** the same components with shorter controls and tighter gaps (`design-system-rules.md` › Density). The public website stays spacious.

---

## 6. Dials

Scale 1–3 (1 = low, 3 = high).

| Dial | Value | Meaning |
|---|---|---|
| **ENERGY** | **1** | Calm. Achromatic, firm medium headings, one spark of colour. No busy illustrations, no stickers, no emoji. Energy comes only from photos and verdicts. |
| **RHYTHM** | **2** | Orderly but not dull. A consistent grid, broken by one large element per section (a lead card, a big number, a full-bleed carousel). Heading left / content right repeats as a motif. |
| **MOTION** | **2** | Moves with purpose. Carousels and card rows glide slowly (autoplay, stopping on hover or focus), cards flip, photos zoom subtly. Strong ease-out, 150–600ms. **One entrance per page, on load only** (`components/PageEnter.js`): the page head enters in sequence, 100ms apart (the hero H1 rises line by line from a 600ms mask; lede, search, article title: opacity + 4px blur + 12px rise, 300ms). Below the first screen, a photo grid may reveal once as it comes into view (`MasonryGrid reveal`: fade + 24px rise + scale .95, 50ms apart); content stays visible without JS and with reduced motion. A page change is a 250ms crossfade only (the most frequent action). Menus and modals have one style each (menu 150ms, modal 250ms in and out). Exception: the logo folder pop-in (its own choreography). No parallax, and `prefers-reduced-motion` stops all autoplay motion. |

---

## 7. Do / Don't

| Do | Don't |
|---|---|
| Let photos, verdicts and the red accent be the only colour | Red buttons, coloured section backgrounds, gradients on cards |
| Headings at 500; only statistics and verdict words at 600 | Bold 700 to "grab attention" |
| Large statistics on the canvas | Bold numbers in coloured boxes |
| 8px corners for every action | Pills (except Tanya AIFA), or square buttons mixed with rounded ones |
| An ink line for "you are here" (and on hover) | Red anywhere but Palsu, the brand and the AIFA orb; a grey fill behind a nav link |
| Elevation through tone (eggshell → taupe → stone) | Layered shadows on every card |
| One filled button per screen | Three black buttons side by side |
| White space as the separator | A divider line between every block |
| Thin-stroke Lucide icons | Emoji, text glyphs (↗ →), mixed icon sets |

---

## 8. Decisions & gaps with the current implementation

Decisions (21 Nov 2026 onwards):

| # | Topic | Decision | Implementation status |
|---|---|---|---|
| 1 | Font family | ~~Manrope only.~~ ~~Montserrat only.~~ **Inter only** (Dec 2026, decision 9). | ✅ Done. |
| 2 | Display weight | ~~Every heading 500.~~ ~~Every heading 600 (decision 10).~~ **Every heading 500, the page H1 included** (Dec 2026, reverted); body and lead 400. | ✅ Done. |
| 3 | Large numbers | ~~400.~~ **600** for every statistic (`--font-weight-display`). | ✅ Done. |
| 4 | Tanya AIFA | **A white pill with a maroon orb** — the one pill and the one red control (decision 12). | ✅ Closed Dec 2026. |
| 5 | Charts & meters | The § 4 guidelines are the starting point when needed (e.g. the CMS dashboard). | ✅ Done: `Stat`, `Meter`, `BarList`, `BarChart` (monochrome). |
| 6 | System-status green | `--color-success` (dark green) for status in tools such as the CMS: "Disimpan", "Diterbitkan". Only on `Alert` icons and edges (and toast icons), never as a background or a button colour. Not a verdict: the Benar verdict keeps its own token. | ✅ Decided 26 Nov 2026. |
| 7 | Touch target in compact density | 24px (WCAG 2.2 AA 2.5.8) in `data-density="compact"`, because 44px targets overlap 40px table rows. Compact is only for mouse-first desktop tools (the CMS); the website and anything used on a phone keep 44px. | ✅ Decided 26 Nov 2026. |
| 8 | Warning colour | No warning colour (yellow/amber) for system status (the Waspada amber is a verdict colour only). `Alert` is default · success · destructive only; a warning is written in clear words in a default `Alert`. Add a colour only if a real need appears, as a new token. | ✅ Decided 26 Nov 2026. |
| 9 | Font family | **Inter** for all text, through `next/font` (website, CMS) or `@fontsource/inter` (extension). Weights 400 · 500 · 600 only. Chosen over Montserrat and a Montserrat + Inter mix after a side-by-side comparison: denser, fits mobile controls, tabular figures. | ✅ Dec 2026. |
| 10 | Weights | ~~600 headings.~~ 500 every heading, labels, nav, chips · 600 statistics and verdict words only · 400 body, lead and eyebrows. | ✅ Dec 2026 (headings back to 500). |
| 11 | Shape | The shadcn/ui scale: control, field, badge, verdict, menu and media 8 (shadcn `rounded-md`) · card 12 · large card and modal 16 · menu item and checkbox 4. Small parts went from 6 to 8 in Dec 2026 so the steps read 16 → 12 → 8. Circles (switch knob included) stay round. Density unchanged. | ✅ Dec 2026. |
| 12 | Red accent | ~~Superseded by 14.~~ One maroon `#8A1813`, darker than the Palsu red so it never competes with it: a 2px line under nav links and tabs (hover and current), section eyebrows, the Tanya AIFA orb. No hover fill on nav. Never near verdicts. The CMS sidebar is excluded (another product). | ✅ Dec 2026. Pending stakeholder (MCMC) review before release. |

| 13 | Direction | **Minimalist, calm and friendly** (Apple.com, Airbnb), serving the brand values and design principles in `brand.md` (Kepastian Menenangkan → Tenang, Celik Bersama → Mesra). Replaces "authoritative but human" and the Reuters / AP newsroom reference. | ✅ Dec 2026 (this document). |
| 15 | Utama hierarchy | "Semakan fakta terkini" has a visible head with "Semua artikel"; **one lead story** (large photo, verdict, source and date, title, first three lines) beside **five compact rows** (thumbnail, verdict and date, title); checks already in the carousel are skipped; the second block of six is gone (older checks live on Artikel). The statistics lose `/01 /02 /03`. | ✅ Dec 2026. |
| 14 | Red accent and eyebrows | Supersedes 12. Nav and tab indicator is **ink**; **no section eyebrows** on the website (`Badge variant="eyebrow"` stays in the library); the **Tanya AIFA orb stays maroon** as a brand element. Red = Palsu + brand (`brand.md` T2). | ✅ Dec 2026. |

For every new decision, update together: `design-system/tokens.css`, `design-system-rules.md` and this file.
