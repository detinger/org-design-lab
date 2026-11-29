# STYLE.md — Org Design Lab design language

This file is the source of truth for tokens, layout, components, and conventions. All token values live in `src/styles/tokens.css`; patterns and classes live in `src/styles/msc.css`, `learn-pages.css`, and `pages.css`.

---

## 1. Character

Calm, compact workspace for learning and analytical work. Cool-grey backgrounds, bordered elevated surfaces, blue actions, small outline icons, restrained orange accent. The work (diagrams, text, decisions) is always prominent; navigation and chrome provide a quiet frame.

**Avoid:** oversized marketing headings, decorative gradients, glass-morphism, heavy shadows on every surface, pill-shaped primary buttons. Pills belong to badges, chips, filter rows, and step indicators.

---

## 2. Color tokens

All values are CSS custom properties. Source of truth: `src/styles/tokens.css`.

### Surfaces and text

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | `#f4f6f9` | `#0f141b` | App background |
| `--bg-elevated` | `#ffffff` | `#171e27` | Sidebar, cards, controls, dialogs |
| `--bg-subtle` | `#eef1f5` | `#1c2430` | Table headers, quiet grouping, neutral fills |
| `--bg-sunken` | `#e6eaf0` | `#121821` | Recessed tracks (progress bars) |
| `--bg-hover` | `#e9eef5` | `#233042` | Hovered rows and controls |
| `--border` | `#d6dce5` | `#2b3645` | Default 1 px dividers and outlines |
| `--border-strong` | `#b7c1cf` | `#3b4a5e` | Stronger outlines, hover borders |
| `--text` | `#17202c` | `#e6ebf1` | Main content and headings |
| `--text-muted` | `#4b5867` | `#b2bdcb` | Descriptions, labels, inactive nav |
| `--text-subtle` | `#5f6b79` | `#8a97a8` | Metadata, hints, secondary annotations |
| `--text-on-primary` | `#ffffff` | `#0b1520` | Text on solid primary fills |

### Brand and interaction

| Token | Light | Dark | Role |
|---|---|---|---|
| `--primary` | `#1f5f8b` | `#5aa7d8` | Actions, links, focus rings, selection |
| `--primary-hover` | `#184d72` | `#7ab9e3` | Solid primary button hover |
| `--primary-soft` | `#e3eef7` | `#16314a` | Selected nav, tinted panels |
| `--primary-strong` | `#123b59` | `#a8d3ef` | Emphasised text within primary-tinted content |
| `--accent` | `#d9822b` | `#f0a457` | Cases tone; active/milestone highlights |
| `--accent-soft` | `#fbeedd` | `#3a2a17` | Soft accent backgrounds |
| `--accent-text` | `#8a4a0f` | `#f0a457` | Text in accent-tinted areas |

### Semantic feedback

| Role | Tokens | Use |
|---|---|---|
| Error | `--error` / `--error-soft` | Failure, invalid input, destructive action |
| Warning | `--warning` / `--warning-soft` / `--warning-text` | Caution, Limits sections in Reference |
| Recommendation | `--recommendation` / `--recommendation-soft` | Advice, suggested improvement |
| Info | `--info` / `--info-soft` | Neutral information |
| Success | `--success` / `--success-soft` / `--success-text` | Completion, correct answers |

### Status scale (severity indicators)

```
--status-good:     #0ca30c
--status-warning:  #fab219
--status-serious:  #ec835a
--status-critical: #d03b3b
```

Same in both themes.

### Charts

`--chart-1` (blue), `--chart-2` (orange), `--chart-3` (green) are the three series colours. `--chart-grid`, `--chart-axis`, `--chart-muted`, `--chart-surface` complete the chart palette.

---

## 3. Section tones

Each section has a single tone that colours its navigation item, doors, chips, pager, and progress bars. Tones use a `--tone` / `--tone-soft` pair, resolved via utility classes:

| Section | Utility class | Resolved from |
|---|---|---|
| Learn | `.tone-purple` | `--fam-emergence` / `--fam-emergence-soft` |
| Cases | `.tone-orange` | `--accent` / `--accent-soft` |
| Studio | `.tone-primary` or `.tone-blue` | `--primary` / `--primary-soft` |
| Reference | `.tone-teal` | `--fam-uncertainty` / `--fam-uncertainty-soft` |
| Practice | `.tone-green` | `--success` / `--success-soft` |

The `--fam-*` family tokens (also used in figure family pickers):

```css
--fam-relationships:   #3b6fe0  (blue)
--fam-uncertainty:     #2e8f7a  (teal)
--fam-processes:       #a65a2e  (brown)
--fam-emergence:       #7c4ddb  (purple)
```

Tone-coloured small text uses `--tone-ink` (computed as `color-mix(in srgb, var(--tone) 62%, var(--text))`) to maintain contrast on light surfaces.

### Org-domain categorical colours

For stream and category colouring in encyclopedia tiles and the timeline map:

```css
--org-stream-aligned, --org-stream-aligned-soft
--org-platform,       --org-platform-soft
--org-enabling,       --org-enabling-soft
--org-complicated-subsystem, --org-complicated-subsystem-soft
--org-governance,     --org-governance-soft
--org-experience,     --org-experience-soft
--org-partnership,    --org-partnership-soft
--org-proposed,       --org-proposed-soft
```

Both themes are defined. All values are in `tokens.css`.

---

## 4. Typography

```css
--font-sans: 'Inter', 'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
--font-mono: 'JetBrains Mono', 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
```

No font files are bundled; Inter and JetBrains Mono are served from Google Fonts via the HTML `<head>`. Add self-hosted variants if matching across machines is important.

| Element | Size | Weight | Notes |
|---|---|---|---|
| Body | 14 px | 400 | Line-height 1.5 |
| Lesson/article body | 15 px | 400 | Line-height 1.7 |
| Reference summary | 16 px | 400 | `.ref-summary` |
| Home hero h1 | 42 px | 700 | Tracking `−0.02em` |
| Section first heading | 32 px | 700 | `.first-heading` |
| Page heading | 26–32 px | 700 | varies by context |
| Tile title | 16 px | 650 | `.tile-title` |
| Label / eyebrow | 12 px | 600 | `.eyebrow`, sentence-case (not uppercase) |
| Small metadata | 11–12 px | 600 | badges, nav numbers |
| Monospace | 12.5 px | 400 | `.formula`, code blocks |

Figures, tiles, and navigation use `font-weight: 650` where available (variable font interpolation); fall back to 700.

---

## 5. Shape and elevation

```css
--radius-sm:  6px   /* buttons, table cells */
--radius:    10px   /* cards, callouts */
--radius-lg: 14px   /* lesson cards, pager links */
--radius-xl: 18px   /* tiles, doors, hero, settings cards */
```

Shadows:

```css
--shadow-sm:  0 1px 2px rgba(16,24,40,.06)
--shadow:     0 2px 8px rgba(16,24,40,.08), 0 1px 2px rgba(16,24,40,.06)
--shadow-lg:  0 12px 32px rgba(16,24,40,.16)
--tile-shadow: 0 1px 2px rgba(16,24,40,.05), 0 6px 18px rgba(16,24,40,.06)
--focus-ring: 0 0 0 3px rgba(31,95,139,.35)
```

Tiles and doors use `--tile-shadow`; interactive overlays use `--shadow-lg`. The focus ring uses `--primary` with 35 % opacity (45 % in dark theme).

---

## 6. Shell and layout

### Sidebar

```css
--nav-width:           232px   /* desktop expanded */
--nav-width-collapsed:  64px   /* icon-only */
--header-height:        56px   /* mobile toolbar */
```

The `.shell` grid is `232px minmax(0,1fr)`. The sidebar is `position: sticky; top:0; height:100vh`. On desktop (≥ 1001 px) the top toolbar is hidden — the sidebar names the section. Below 820 px the shell is single-column and the sidebar becomes a fixed drawer.

The sidebar bottom row contains the theme switch (three-way: light/dark/system) and the collapse button.

### Sections with sub-pages (Learn)

```
.nav-sections > li.nav-item       — section heading (e.g. "Learn")
  .nav-sub > .nav-sub-item        — path or lesson links
```

`.nav-item.within` highlights the active section; `.nav-sub-item[aria-current="page"]` highlights the active sub-page.

### Content area

```
main.content { padding: 28px 32px 48px; }
.page { max-width: 1080px; margin: 0 auto; }
.page.wide { max-width: none; }
```

Full-bleed mode (Timeline tab, Studio editor): `main.content.content--bleed { padding:0; display:flex; flex-direction:column; }`.

### Layout utilities

| Class | Columns | Use |
|---|---|---|
| `.grid.two` | 2 equal | Narrow paired content |
| `.grid.three` | 3 equal | Stat rows, three-up cards |
| `.grid.cards` | auto-fill ≥ 260 px | Generic card grid |
| `.split` | 2 equal | Before/after comparisons |
| `.workspace` | 380 px + flex-1 | Sidebar + canvas |
| `.workspace.inspector` | flex-1 + 340 px | Canvas + inspector |
| `.with-index` | 220 px + flex-1 | Sticky left nav + main |
| `.side-by-side` | 1fr 1fr | Inline comparisons |
| `.lab-layout` | 320 px + flex-1 | Config panel + results |
| `.tiles` | auto-fill ≥ 220 px | Tile grid |
| `.tiles.wide` | auto-fill ≥ 280 px | Wider tile grid |

---

## 7. Core components

### Buttons (`.btn`)

Height 34 px, `border-radius: var(--radius-sm)`. Variants: `.primary`, `.ghost`, `.danger`. Size modifier: `.small` (28 px). CTA size: `.cta` (min-height 46 px, 15 px text).

Icon-only buttons use `.icon-btn` (36 × 36 px, radius 10 px). Tooltips via `data-tip` attribute.

### Cards (`.card`)

Background `--bg-elevated`, 1 px border, `--radius`, `--shadow-sm`. Modifier `.card.subtle` (no shadow, `--bg-subtle`). Adjacent cards stack with `margin-top: 16px`; inside a grid they have no margin.

### Badges (`.badge`)

Height 20 px, pill shape. Variants: `.primary`, `.accent`, `.warning`, `.success`, `.error`, `.evidence`.

### Callouts (`.callout`)

Flex row with icon. Default uses `--info-soft`. Variants: `.warning`, `.error`, `.success`, `.evidence`, `.recommendation`.

### Progress bar (`.progress`)

Height 8 px, `--bg-sunken` track, `--primary` fill. Smaller variant (6 px) used in lesson cards, case doors, and path pages — set `height: 6px` inline.

### Stepper (`.stepper`)

Horizontal pill list of step buttons. `[aria-current="step"]` gets an `--accent` inset bottom border. On narrow screens (< 820 px) the stepper is hidden and replaced by `.stepper-compact` (a single text line).

### Tables (`.table-wrap > table.data`)

`border-collapse: collapse`, 13 px, sticky `thead`. `.td.num` right-aligned tabular-nums. Row states: `.selected` (primary-soft), `.flag` (error-soft).

### Segmented controls (`.seg`)

Inline-flex, 1 px border, 32 px height. `[aria-pressed="true"]` gets `--primary-soft` background and `--primary` text.

---

## 8. Tiles and doors

### Tiles (`.tile`)

`border-radius: var(--radius-xl)`, `--tile-shadow`, min-height 150 px. Interior elements: `.tile-icon` (44 × 44, radius 12), `.tile-title` (16 px 650), `.tile-text` (13 px muted), `.tile-meta` (auto margin-top, 11 px), `.tile-num` (absolute top-right, 40 px 800 in `--tone-soft`).

Hover: `translateY(−3 px)` (reduced-motion respects `prefers-reduced-motion`).

### Doors

Section entry points on the home page and Learn index. `.tile.door` adds a `linear-gradient(155deg, --tone-soft, --bg-elevated 72%)` background, a 52 × 52 tone-coloured icon, and an auto-margin "Open" footer. On narrow screens (< 620 px) doors reflow to a horizontal grid-row layout.

`.lrn-door` (Learn doors) are taller cards with an art panel at the top (`--tone-soft` background), body with icon + number, and a footer with progress bar and go arrow.

---

## 9. Learn-specific components

### Section header (`.lrn-head`)

Gradient left-to-right from `--tone-soft` to `--bg-elevated`. Contains: back link (`.lrn-back`), tone icon (56 × 56, radius 18), h1, lede, and an optional aside (button row).

### Pager (`.lrn-pager`)

Two-column grid. Each link (`.lrn-pager-link`) is a bordered card, min-height 72 px. `.is-next` has a right-aligned gradient in `--tone-soft`.

### Chips (`.lrn-chip`)

Pill, 32 px min-height, `--tone` border and soft background. Chip number uses a filled circle in `--tone`.

### Lesson article (`.lesson-article`)

max-width 76ch, 15 px body, 1.7 line-height. Headings: h2 20 px, h3 16 px. Callouts, quotes (`.lesson-quote`), and try-it blocks (`.lesson-try`) have tone-coloured left borders.

### Quiz

Rendered at lesson end. Wrapper `.quiz` has a gradient heading with a tone icon. Each question `.quiz-q` shows options as full-width buttons. After submission: `.is-right` (success colours), `.is-wrong` (error colours), `.quiz-feedback` with an inline explanation.

---

## 10. Case components

`.cs-step` — pill step buttons with a numbered circle. `[aria-current="step"]` gets a 2 px tone border and soft background.

`.cs-option` — full-width decision buttons. After selection: `.verdict-strong` (success border), `.verdict-weak` (error border). Feedback appears as `.cs-feedback` below the option text.

`.cs-body` — max-width 820 px, `.cs-lead` at 15.5 px.

---

## 11. Reference components

`.ref-card` — tile in the concepts grid, left accent border in `--tone`, clamp-2 summary.

`.ref-core .tile` — gradient core-concept tile, 38 × 38 tone icon.

`.ref-search` — pill search input with leading SVG icon.

`.ref-chips` — stream filter chips. Inactive chips use `--border-strong` / `--bg-elevated`.

**Timeline map** — full-bleed (`.ref-page`, `.content--bleed`). The pan/zoom canvas is `.ref-tl-pane` (overflow hidden, grab cursor). Bubbles are `.ref-map-bubble` (absolute positioned, circle, `--tone-soft` fill, `--tone` border). `.is-major` has a 3 px border. Labels are `.ref-map-label` (pointer-events none). The floating action bar `.ref-map-bar` sits top-right of the pane. Zoom controls `.ref-tl-controls` are bottom-right, stacked vertically, backdrop-blurred.

---

## 12. Studio components (`.st-*`)

`.st-designs` — grid of saved design cards, auto-fill ≥ 440 px. Each `.st-design-item` is an elevated card with a 180 px preview thumbnail (`.st-design-preview`).

`.st-hero` — two-column hero with h1, lede, CTA buttons, and an SVG illustration (`.st-hero-art`).

Studio editor itself is a full-bleed React Flow canvas; styles are in `src/features/studio/studio.css`.

---

## 13. Figure system

Figures render through `src/ui/figure/FigureCard.tsx`. All cards use `border-radius: var(--radius-lg)` and `--tile-shadow` (`.figure-card`). The walkthrough bar (Play / Step / Reset) respects `prefers-reduced-motion`. Charts use `--chart-*` tokens; every chart has a data table alternative.

Graph figures (node–edge diagrams) are pre-laid-out at build time by elkjs and stored in `layouts.generated.json`. After changing `graphDefs.ts`, run `npm run gen:layouts`.

---

## 14. Responsive breakpoints

| Breakpoint | Change |
|---|---|
| ≥ 1001 px | Top toolbar hidden; sidebar always visible |
| ≤ 1240 px | Learn doors: 4 → 2 columns; case doors: 3 → 2 |
| ≤ 1100 px | `.workspace` becomes single-column; `.grid.three` → 2 columns; `.tiles.four` → 2 |
| ≤ 960 px | `.split` stacks; `.workspace.inspector` stacks; Learn doors → 1 column |
| ≤ 900 px | `.with-index` stacks; `.grid.two`/`.three` → 1 column; `.lab-layout` stacks |
| ≤ 820 px | Shell → single column; sidebar becomes a fixed drawer; toolbar visible; `.stepper` hidden; mobile-only elements shown |
| ≤ 760 px | Lesson cards: lesson-go chevron hidden; `.lrn-quick-fams` stacks |
| ≤ 720 px | Timeline map pane hidden; replaced by `.ref-map-list` |
| ≤ 620 px | Doors reflow to horizontal rows |
| ≤ 520 px | Journey bubbles smaller; `.tiles.three` → 2 columns; `.fit-row` stacks |
| 390 px | Minimum supported width; Playwright tests this explicitly |

---

## 15. Accessibility

- Minimum contrast: 4.5:1 for body text; 3:1 for large text. `--text-subtle` at small sizes should be avoided — use `--text-muted` instead (`.subtle-text` class has a comment explaining this).
- Focus ring: `var(--focus-ring)` applied via `:focus-visible`. Never remove `:focus-visible` outlines.
- All interactive figures have an "As text" table alternative.
- Charts have data tables via `<details>` or adjacent `<table>`.
- The drawer Menu button moves focus into the sidebar; Escape closes it and returns focus.
- Dialogs trap focus. `aria-current="page"` marks active nav links; `aria-current="step"` marks the active step in steppers.
- axe coverage runs on all core routes in both themes in the Playwright suite.

---

## 16. Theming

Three modes: **light** (`[data-theme="light"]`), **dark** (`[data-theme="dark"]`), and **system** (follows `prefers-color-scheme`). The choice is saved to localStorage as `"theme"`. The `ThemeProvider` applies `data-theme` to `<html>`.

The theme switch in the sidebar bottom row cycles light → dark → system. On mobile (< 820 px) a single icon button cycles through the three modes instead.

The playful-layer dark tokens also target `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }` so the system-theme case inherits dark family tokens without a `data-theme` attribute.
