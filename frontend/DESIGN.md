---
name: Sklad
description: >-
  Inventory manager for a small atelier. One forest hue stepped into a tonal
  ladder of surfaces, linework and text; brass hardware for actions; ember for
  signal only.
colors:
  forest-950: "oklch(0.145 0.012 132.1)"
  forest-850: "oklch(0.235 0.02 129.5)"
  forest-800: "oklch(0.267 0.033 131)"
  forest-700: "oklch(0.336 0.028 130.7)"
  forest-600: "oklch(0.406 0.032 131.4)"
  forest-500: "oklch(0.538 0.055 130.8)"
  forest-300: "oklch(0.721 0.037 130.6)"
  forest-100: "oklch(0.9 0.021 131.5)"
  forest-50: "oklch(0.971 0.006 128.5)"
  brass-500: "oklch(0.757 0.079 88.4)"
  brass-400: "oklch(0.819 0.09 88.1)"
  brass-300: "oklch(0.87 0.08 88.4)"
  ember-600: "oklch(0.621 0.076 46.1)"
  ember-500: "oklch(0.661 0.08 45.4)"
  black-20: "oklch(0% 0 0 / 20%)"
  chart-1: "oklch(0.861 0.106 130.926)"
  chart-2: "oklch(0.818 0.099 130.979)"
  chart-3: "oklch(0.783 0.094 130.478)"
  chart-4: "oklch(0.75 0.091 130.808)"
  chart-5: "oklch(0.714 0.086 130.86)"
typography:
  display:
    fontFamily: "Manrope Variable, -apple-system, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.05em"
  title:
    fontFamily: "Manrope Variable, -apple-system, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "0.05em"
  label:
    fontFamily: "Manrope Variable, -apple-system, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.08em"
  body:
    fontFamily: "Manrope Variable, -apple-system, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
  caption:
    fontFamily: "Manrope Variable, -apple-system, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  data:
    fontFamily: "Manrope Variable, -apple-system, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.3
    fontFeature: "tnum"
  input:
    fontFamily: "Manrope Variable, -apple-system, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  none: "0"
  sm: "calc(var(--radius) - 4px)"
  md: "calc(var(--radius) - 2px)"
  lg: "var(--radius)"
  xl: "calc(var(--radius) + 4px)"
  2xl: "calc(var(--radius) * 1.8)"
  3xl: "calc(var(--radius) * 2.2)"
  4xl: "calc(var(--radius) * 2.6)"
spacing:
  base: "4px"
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  8: "32px"
  10: "40px"
  16: "64px"
components:
  button-primary:
    backgroundColor: "{colors.brass-500}"
    textColor: "{colors.forest-950}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.brass-400}"
    textColor: "{colors.forest-950}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "40px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.forest-100}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "40px"
  button-outline-hover:
    backgroundColor: "oklch(0.336 0.028 130.7 / 60%)"
    textColor: "{colors.forest-100}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.forest-600}"
    textColor: "{colors.forest-50}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "40px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.forest-100}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "40px"
  button-ghost-hover:
    backgroundColor: "{colors.forest-850}"
    textColor: "{colors.forest-100}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "40px"
  button-destructive:
    backgroundColor: "{colors.ember-500}"
    textColor: "{colors.forest-950}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "40px"
  button-destructive-hover:
    backgroundColor: "{colors.ember-600}"
    textColor: "{colors.forest-950}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "40px"
  button-link:
    backgroundColor: "transparent"
    textColor: "{colors.brass-500}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0"
  button-icon:
    backgroundColor: "transparent"
    textColor: "{colors.forest-100}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    size: "40px"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.forest-100}"
    typography: "{typography.input}"
    rounded: "{rounded.none}"
    padding: "4px 0"
    width: "100%"
    height: "40px"
  textarea:
    backgroundColor: "transparent"
    textColor: "{colors.forest-100}"
    typography: "{typography.input}"
    rounded: "{rounded.none}"
    padding: "12px 0"
    width: "100%"
    height: "96px"
  card:
    backgroundColor: "{colors.forest-850}"
    textColor: "{colors.forest-100}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "32px 32px"
  dialog:
    backgroundColor: "{colors.forest-800}"
    textColor: "{colors.forest-100}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "24px"
    width: "100%"
  command-item:
    backgroundColor: "transparent"
    textColor: "{colors.forest-100}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
    width: "100%"
  command-item-selected:
    backgroundColor: "{colors.forest-850}"
    textColor: "{colors.forest-100}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
    width: "100%"
  link:
    backgroundColor: "transparent"
    textColor: "{colors.forest-100}"
    rounded: "{rounded.none}"
    padding: "0"
  link-hover:
    backgroundColor: "transparent"
    textColor: "{colors.brass-500}"
    rounded: "{rounded.none}"
    padding: "0"
  nav-link:
    backgroundColor: "transparent"
    textColor: "{colors.forest-300}"
    typography: "{typography.label}"
    padding: "0"
  nav-link-hover:
    backgroundColor: "transparent"
    textColor: "{colors.forest-100}"
    typography: "{typography.label}"
    padding: "0"
  field-error:
    backgroundColor: "{colors.ember-500}"
    textColor: "{colors.forest-950}"
    typography: "{typography.body}"
    padding: "4px 8px"
---

# Design System: Sklad

## Overview

**Creative North Star: "The Forest Atelier"**

Sklad is the working tool of a small atelier that builds physical goods by hand and
runs the whole business itself. The world answers to that room: a single forest
green, stepped from a near-black floor to a pale sage ink, holds every surface,
every line and every word. Brass is the only thing that shines.

The system is quiet by construction. Because recording a material receipt or a
batch is a break in the work rather than a sitting-down task, the UI recedes: one
content column, no ornament, no colour competing with the data. Identity is
carried by geometry and material — one sans face in uppercase editorial caps,
sharp unrounded corners, and depth built from tonal steps rather than floating
cards. Hierarchy comes from type weight and from how light a surface is, not from
borders drawn in a second colour.

Reliability here is visual: numbers, counts and costs must be readable at a glance
on a phone at the bench, and a destructive action must never be mistaken for an
ordinary one. Every rule below exists to keep that reading honest.

**Key Characteristics:**

- Dark-only presentation; the light block in `tailwind.css` is documentation, not a shipped mode.
- One hue for the whole world: forest (H≈131), stepped into nine tones that carry floor, surfaces, linework and text.
- Surfaces are tone steps, never a second hue: floor `forest.950` → card `forest.850` → popover `forest.800`.
- Brass has two jobs: hardware at `brass.500` (the CTA), highlight at `brass.300` (accent and focus ring).
- Borders are decoration (1.40–1.67:1); every control edge owns `--control-border` and clears 3:1.
- `rounded-none` on every shipped component — sharp sera geometry.
- Depth by tonal layering only, never a shadow; surfaces carry no ring and no shadow.
- Single-column `max-w-4xl` shell with a 4px spacing rhythm.

## Colors

The palette is one material, not a spectrum: the forest ladder carries everything
structural, brass is hardware and ember is a signal. Exact values live in the
frontmatter — this section carries meaning and role.

### Primary

- **Forest** — the world's one hue (H≈131), stepped from the near-black floor to
  the lightest ink. Structural roles read from this ladder: canvas, card, popover,
  border, quiet fill, control edge, secondary text, body ink.
- **Brass** — the action metal, in two steps that never swap jobs. `brass.500` is
  hardware: the primary CTA and the one important action on a view, always with
  `forest.950` text. `brass.300` is highlight: accent and focus edge.

### Secondary

- **`forest.600`** — the secondary action fill, one step below the card: green that
  reads as "the other button" without leaving the ladder. Its label carries the
  control, not its boundary.

### Error

- **Ember** — the one signal that is neither green nor brass. Destructive fill and
  error signal only, never a surface, series colour or decoration.

### Neutral

- **`forest.100`** — body ink and foreground icons.
- **`forest.300`** — secondary text, metadata, placeholders, inactive icons.
- **`forest.950` / `forest.850` / `forest.800`** — canvas, card, popover; a surface is
  a step, never a shadow.
- **Overlay** — the dialog scrim uses `black.20`, an alpha step rather than solid
  black.

### Main color palette

A five-step tonal ramp of the same forest hue is used for data, light to dark.
Series are told apart by tone, never by adding hues; past **three** series label
them directly and vary the line dash, since a single hue stops being
distinguishable at phone size. Ember is a signal, not a series colour.

### Token mapping

Components use semantic tokens only — never a raw palette value in a component
class. Every role resolves to one palette tone. Values are in the frontmatter and
in the `.dark` block of `src/styles/tailwind.css`; this table is the mapping.
Roles bind; palette tones never do.

| Token                          | Palette tone                  |
| ------------------------------ | ----------------------------- |
| `--background`                 | `forest.950`                  |
| `--foreground`                 | `forest.100`                  |
| `--card`                       | `forest.850`                  |
| `--card-foreground`            | `forest.100`                  |
| `--popover`                    | `forest.800`                  |
| `--popover-foreground`         | `forest.100`                  |
| `--primary`                    | `brass.500`                   |
| `--primary-hover`              | `brass.400`                   |
| `--primary-foreground`         | `forest.950`                  |
| `--secondary`                  | `forest.600`                  |
| `--secondary-foreground`       | `forest.50`                   |
| `--muted`                      | `forest.850`                  |
| `--muted-foreground`           | `forest.300`                  |
| `--accent`                     | `brass.300`                   |
| `--accent-foreground`          | `forest.950`                  |
| `--destructive`                | `ember.500`                   |
| `--destructive-hover`          | `ember.600`                   |
| `--destructive-foreground`     | `forest.950`                  |
| `--invalid`                    | `ember.500`                   |
| `--border`                     | `forest.700`                  |
| `--control-border`             | `forest.500`                  |
| `--input`                      | alias of `--control-border`   |
| `--ring`                       | `brass.300`                   |
| `--overlay`                    | `black.20` (alpha step)       |
| `--sidebar`                    | `forest.950`                  |
| `--sidebar-foreground`         | `forest.100`                  |
| `--sidebar-primary`            | `brass.500`                   |
| `--sidebar-primary-foreground` | `forest.950`                  |
| `--sidebar-accent`             | `forest.850`                  |
| `--sidebar-accent-foreground`  | `forest.100`                  |
| `--sidebar-border`             | `forest.700`                  |
| `--sidebar-ring`               | `brass.300`                   |
| `--chart-1…5`                  | Main color palette, steps 1–5 |

`--primary-hover` and `--destructive-hover` are component state roles, not palette
entries: a hover steps one tone up the ramp (brass.500 → brass.400) instead of
dropping the fill's own opacity, which darkens it. `--input` is an alias of
`--control-border`, not a second colour: a text field's
underline and an outline button's edge must carry the same weight of line, or forms
and buttons stop agreeing.

### Opacity

Opacity on a palette tone comes from Tailwind modifiers on the base token (for
example `bg-foreground/10` or `ring-ring/30`); there are no separate alpha colour
tokens. Element opacity is separate from colour alpha and is not tokenized:
disabled and inactive states use `opacity: 50%`, and the command item check
indicator toggles `0%` → `100%`.

### Surface architecture

Surfaces layer tonally, from the canvas up to floating layers. Prefer the next
surface step over a shadow to lift content.

| Level       | Role                             | Token                       |
| ----------- | -------------------------------- | --------------------------- |
| Canvas      | Root page background             | `forest.950`                |
| Surface 1   | Sidebars, quiet bands            | `forest.950` / `forest.850` |
| Surface 2   | Cards, grids, callouts           | `forest.850`                |
| Surface 3   | Floating layers, nested panels   | `forest.800`                |
| Interactive | Secondary actions, active states | `forest.600`                |
| Highlight   | Primary CTA, focus               | `brass.500` / `brass.300`   |

### Linework & accents

- Interactive borders (focus, active input) use `--ring`; invalid fields swap the
  underline to `--invalid`.
- Active/interactive fills — toggle states, secondary buttons — use `--secondary`;
  quiet hover washes use `--muted`.
- Titles use `--popover-foreground`; body copy uses `--foreground`; metadata and
  inactive icons use `--muted-foreground`.
- **Error is never a coloured ink.** Error is an Ember capsule (`--destructive`
  fill, `forest.950` label) plus an `--invalid` underline: one recipe on the floor
  and on a card alike, because coloured body text would make a signal look like
  copy.
- Titles use the editorial ink `--popover-foreground`; body copy uses
  `--foreground`; metadata and inactive icons use `--muted-foreground`.

### Named Rules

**The One Voice Rule.** Brass is spent on at most one important thing per view.
`brass.500` always carries `forest.950` text; `forest.100` on `brass.500` is 1.62:1
(1.11:1 on the highlight) and must never be used.

**The One Hue Rule.** The world is a single hue (H≈131). Surfaces, linework, text
and charts all step through it; a second hue in a structural role is a bug, not a
flavour. Ember is a signal, never a surface.

**The Border Is Decoration Rule.** `--border` is allowed to whisper (1.40–1.67:1).
Anything a user is expected to see as a boundary — a control edge, an underline, a
focus edge — uses `--control-border`, `--ring` or `--invalid`, all of which clear
3:1 against the surface they sit on.

**The No Raw Palette Rule.** Components reach for semantic tokens. Raw Tailwind
palette colours (`text-green-600`, `bg-amber-500`) are off-system.

**The Error Is Ember Rule.** Destruction and error are Ember: `--invalid` for the
underline, `--destructive` (Ember fill, `forest.950` label) for the button or
capsule that acts. Never `forest.100` on Ember (2.38:1); never Ember as a surface.

**The Contrast Floor Rule.** `--muted-foreground` on any forest surface stays
≥ 4.5:1 (8.11 floor / 6.80 card). A control boundary clears 3:1 against the surface
it actually sits on (`--control-border`: 3.02–3.96). Error and destructive clear
4.5:1 (5.21–6.21).

## Typography

**Display Font:** Manrope Variable (fallback: -apple-system, system-ui, sans-serif)
**Body Font:** Manrope Variable (same family)
**Label Font:** Manrope Variable — the caps label role of the same face
**Mono Font:** system stack — Tailwind default, reserved for shadcn internals
(`kbd`, code slots); there is no designed mono face in this system.

**Character:** One face, two voices: an uppercase caps hierarchy for structure
(display, title, label) and plain sentence-case copy for reading (body, caption,
data). The caps track wide and lead tight, which gives the interface an engraved,
ledger-like calm without a second typeface.

The scale is tuned for the phone on the bench: the reading floor is 1rem, and
caps tracking stays absolute so it never shrinks with the caps.

### Hierarchy

- **Display** — page and section headings.
- **Title** — card, dialog and header titles.
- **Label** — buttons, field labels, nav links, command group headings and
  shortcuts; never wraps.
- **Body** — default copy and card content.
- **Caption** — descriptions and hints.
- **Data** — quantities, counts, prices; tabular figures.
- **Input** — form controls only, owned by `Input` and `Textarea`; one size at
  every breakpoint.

### The `Typography` component

Type is set exclusively through the `type-*` utilities, reached in features through
`@ui/Typography`. `variant` maps 1:1 onto a token; `tagName` picks the element or
component; `className` carries layout and semantic color only.

| Variant   | Token          | Default tag | Usage                            |
| --------- | -------------- | ----------- | -------------------------------- |
| `display` | `type-display` | `h1`        | Page and section headings        |
| `title`   | `type-title`   | `h2`        | Card, Dialog and header titles   |
| `label`   | `type-label`   | `span`      | Buttons, field labels, nav links |
| `body`    | `type-body`    | `p`         | Default copy, card content       |
| `caption` | `type-caption` | `p`         | Descriptions and hints           |
| `data`    | `type-data`    | `span`      | Quantities, counts, prices       |

### Named Rules

**The One Face Rule.** Manrope everywhere — copy, controls, headings and labels
(`--font-heading` aliases `--font-sans`). No serif, no second display face, no
designed mono. Geometry is expressed through caps headings and editorial spacing.

**The Body Floor Rule.** Unstyled text never lands on preflight defaults: the base
`body` rule carries `type-body`, so raw `p`, `span`, `div` and reset headings inherit
the body role (1rem / 500 / 1.5 / `pretty`) instead of 400-weight browser text. Roles
still come from `Typography` or the matching `type-*` utility, which win the cascade.

**The Token-Or-Nothing Rule.** Never set type with raw utilities (`text-xs`,
`text-sm`, `font-*`, `leading-*`, `tracking-*`) in project components. Go through
`Typography`. Replace, don't layer: Tailwind emits raw size utilities _after_ the
`type-*` utilities, so a leftover `text-sm` wins the cascade — and `cn()` will not
resolve the collision. The scale is exposed as `@utility type-*`, not as `--text-*`
theme keys, because `cn()` classifies unknown `text-*` strings as colors.

**The Measure Rule.** Prose never spans the shell. Copy caps at `--measure-prose`
(65ch) in the prose slots — `CardDescription`, `DialogDescription`,
`FieldDescription`, `CommandEmpty` — never on `type-body` itself, which also
covers full-width controls.

**The Wrapping Rule.** Caps headings (`type-display`, `type-title`) carry
`text-wrap: balance` so a two- or three-line title breaks evenly instead of
orphaning a word; reading copy (`type-body`, `type-caption`) carries
`text-wrap: pretty`, which stops Russian's short prepositions and conjunctions from
stranding at a line end. Where the property is unsupported the declaration is
simply dropped — no fallback is needed.

## Layout

The shell is a single content column, centred, under a static header. Density is
comfortable and rhythmic — 4px base unit, everything on `gap-*` stacks rather than
margins.

- **App shell** (`src/layout/App.layout.tsx`): the shell owns the gutters — header and
  main share `px-4 sm:px-6`, so the wordmark and the content column line up at every
  width. `main` is `mx-auto flex max-w-4xl flex-col gap-8 px-4 pt-6 pb-16 sm:px-6`;
  the header is static, so there is no clearance offset and no `container` utility.
  The column _and_ the standard vertical stack live here; pages do not wrap themselves.
  A surface is added by widening this shell, not by re-inventing the container.
- **Rhythm:** 4px base spacing unit (Tailwind dynamic scale). Stacks use `gap-*`:
  `gap-2` inside controls, `gap-4` / `gap-6` / `gap-8` between blocks. Off-grid
  steps (2/6/10/14px) exist only inside upstream `@base` primitives (`Select`,
  `Command`, `Dialog`, `InputGroup`) where their own geometry needs them — never in
  `@ui` components or feature layouts.
- **Header:** `flex items-center justify-between px-4 py-4 sm:px-6`; the nav is a
  `gap-4 sm:gap-8` flex list — the tracked caps fit a 375px viewport at `gap-4`, the
  narrowest width the shell promises. Nav links are `--muted-foreground`, shift to
  `--foreground` on hover, and stay `--foreground` for the current route (`aria-current`).
- **Filter and form rows:** `flex items-end gap-4` (rows of fields + submit), `gap-8`
  between larger groups.
- **Field groups:** `Field` is `flex w-full flex-col gap-3` with the `FieldLabel`
  above the control; `FieldGroup` stacks fields at `gap-10`.
- **Responsive:** one column at every width; forms collapse to stacked fields on
  narrow viewports. No horizontal overflow at 375px or 1280px.

### Named Rules

**The One Column Rule.** Content lives in one `max-w-4xl` column. New surfaces
inherit the shell instead of introducing a second grid.

## Elevation & Depth

Depth is **tonal**, never shadowed. A black shadow on this ladder renders as
nothing, so the system lifts content only by moving one surface step: cards sit
above the canvas because `forest.850` is a step up from `forest.950`, and floating
layers sit above cards because they move to `forest.800`. Surfaces carry no ring
either: tone draws the edge.

### Shadow Vocabulary

There is none. No `shadow-*` value belongs to the token set and no component casts
one. A layer is identified by its tonal step, and by the scrim where one exists: a
layer that opens over a scrim lets the scrim do the lifting, exactly like the
sheet.

### Named Rules

**The Tone-Only Rule.** To lift content, move one step up the ladder
(950 → 850 → 800). Never add a shadow, and never a ring, to prove the lift — if a
surface does not read as raised, its tone step is wrong.

## Shapes

Form language is **sharp**: buttons, inputs, textareas, cards, dialogs, popovers,
menu items and separators all set `rounded-none`. Nothing is a pill, nothing is
soft — the geometry is cut, like a leather edge or a brass plate. The `--radius`
ladder (frontmatter `rounded.*`, based on `--radius: 0.625rem`) stays registered in
`tailwind.css` for surfaces that legitimately opt in, but a component recipe must
never restore rounding on its own.

Boundaries are drawn two ways only: a full box border on controls (`Button` carries
`border border-transparent` plus a variant border), and a bottom-only underline on
text fields (`border-b-input`). Surfaces draw neither: they separate by tone alone.
Clipping is equally plain — images inside cards are square to the card edge,
no rounded masks, no bleed.

### Named Rules

**The Sharp Sera Rule.** `rounded-none` is the default and the shipped answer. If a
component wants a radius, that is a system-level decision recorded here first — not
a local `rounded-lg`.

## Components

Character: **sharp-edged brass hardware on a forest ladder.** Controls are cut
square, actions are brass or one step of green, and every surface they sit on is a
step in the same hue.

### Buttons

- **Shape:** square (radius 0); `border border-transparent` so variants swap the
  boundary without changing geometry.
- **Width:** buttons hug their label — 24px horizontal padding on the default
  and large sizes, 16px at `sm`; label text is never pinned to a fixed box
  (a pinned label clips any Russian copy that outgrows it). Icon buttons stay
  fixed 40×40.
- **Typography:** `type-label` (uppercase caps) in every variant and size.
- **Primary (brass):** `--primary` fill + `--primary-foreground` text; hover
  `brass.400`; active nudges down 1px (`translate-y-px`).
- **Outline (the app's default secondary action):** `--control-border` edge,
  transparent fill; hover fills with `--border/60` — a neutral lift, not a brass wash.
- **Secondary (green):** `--secondary` fill + `--secondary-foreground` text; hover
  blends 5% `--foreground` into the fill. The fill itself is 2.23:1 against the
  floor — exempt from the boundary floor because the 8.17:1 label carries the
  control.
- **Ghost / tertiary:** transparent; hover applies `--muted` background with
  `--foreground` text.
- **Destructive:** `--destructive` (Ember) fill + `--destructive-foreground`
  (`forest.950`) label; hover `ember.600`. The only place Ember fills a large
  control, and never a surface.
- **Link:** `--primary` text, underlined, `underline-offset-4`.
- **Focus / invalid:** `focus-visible:border-ring` plus a 2px `ring-ring/30` ring
  (`brass.300` at 30%); `aria-invalid` swaps both to `--invalid` — the full-strength edge
  plus an `invalid/10` ring.
- **Disabled:** `opacity: 50%`, pointer events off — never use this state for pending work.
- **Icon:** `IconButton` = `variant="outline"` + `size="icon"` (`size-10`), edge on
  `--control-border`, hover on `--border/60`.

### Chips

There is no chip or badge component in the shipped system. Status is carried by
typography and by the surface a value sits in (e.g. a `MaterialTypeLabel` in
`--muted-foreground`). Add a chip only by adding it to this document first.

### Cards / Containers

- **Corner Style:** square (radius 0).
- **Background:** `--card` (`forest.850`), text `--card-foreground`.
- **Elevation:** `--card` against the canvas is the only lift — no shadow, no ring
  (see Elevation).
- **Internal Padding:** `--card-spacing` = 32px by default, 20px at `size="sm"`,
  applied as vertical padding, inter-block `gap` and horizontal padding on
  `CardHeader` / `CardContent` / `CardFooter`.
- **Anatomy:** `CardHeader` (title + optional `CardAction` in the right column) →
  `CardDescription` → `CardContent` → `CardFooter`. `CardTitle` is `type-title`;
  descriptions are `type-body` in `--muted-foreground`. `Separator` (`bg-border`,
  `h-px`) divides, it does not outline.
- **Card content voice:** facts render as `Fact` rows — `type-label` in
  `--muted-foreground` beside a `type-data` value in `--card-foreground`, stacked
  at `gap-2`. Context lines and enumerations (breadcrumbs, summaries) are
  `type-caption` in `--muted-foreground`; a missing value stays a plain muted
  caption, never a zeroed fact. Card title links keep `type-title` styling and
  reveal the link voice (brass underline + `--primary` text) on hover only;
  hidden cards dim to `opacity-60`.

### Inputs / Fields

- **Style:** transparent background, no box — a single bottom underline in
  `--control-border` (alias of `--input`), `rounded-none`, height 40px,
  `type-input`.
- **Focus:** the underline switches to `--ring`.
- **Placeholder** is `--muted-foreground`; typed text is `--foreground`.
- **Invalid:** the underline switches to `--invalid` and the field carries an Ember
  capsule — `--destructive` fill with `--destructive-foreground` label
  (`FieldError`: `w-fit px-2 py-1`). One recipe on every surface (6.21:1 on the
  floor, 5.21:1 on a card), because the underline alone is too subtle to carry the
  state. It is a fill with dark ink, never Ember text.
- **Disabled:** `opacity: 50%`, cursor not allowed.
- **Composition:** `Field` (vertical, `gap-3`) owns label + control + error;
  `FieldLabel` and `FieldTitle` are `type-label`; `FieldDescription` is `type-body`
  in `--muted-foreground`. `FieldGroup` stacks at `gap-10`.
- **Control heights move together:** button `default` 40px, `sm` 36px, `xs` 28px,
  `lg` 44px; input 40px. Change them as a set or forms misalign.

### Dialog & Popover

Floating layers are tier 3: `--popover` surface (`forest.800`), `rounded-none`,
`gap-6`, 24px padding, `max-w-md` from `sm` up. The backdrop is
`--overlay` at 20% with a small backdrop blur, and open/close transitions are
`duration-100` fade + zoom. The layer carries no ring and no shadow: it is
identified by its tonal step and the scrim, not by its edge.

**A dialog carries no corner ✕.** Its dismissal is a footer control, and that
control is mandatory: `DialogFooter` always renders it — a `DialogClose` on a
ghost button labelled `Закрыть`. Escape and an
outside press are bonus paths, never the only ones — the scrim dismisses at every
breakpoint, including the 16px gutter a dialog leaves on a phone. The dismissal
is ghost rather than outline because the dialog's own surface is only 1.10:1 from
the card beneath, so a boundary there would be a whisper anyway; on a raised
surface a control changes pattern instead of leaning on a line. Deleting the ✕ is
a deliberate deviation from upstream shadcn — re-apply it after any `shadcn add`.

### Command Palette (signature)

The command palette is the search entry on Home and Materials, and it is the
clearest single expression of the world. It rests as one line on the `--popover`
surface: a `--popover` slab with square corners and no outline of its own, holding
a search icon and a `type-body` placeholder. There is no underline under the field
and no divider to the list — the slab edge is the boundary, and a brass caret is
the only state signal. No list, heading, or item renders at rest. Focus or
typing opens it.

The open list is an absolute overlay flush under the line — `top-full`, full width,
`z-50`, the same `--popover` fill, no border and no divider — so the
palette reads as one continuous panel, and surrounding content never moves.
Internals are unchanged: `type-label` group headings in `--muted-foreground`,
`type-body` items at `px-3 py-2` that light up with `data-selected:bg-muted` — a
step _down_ from the popover, since the list already sits on the highest surface —
and `type-label` shortcuts at the right edge. Selection is tonal, not brass; brass
stays reserved. Escape, an outside click, or a selection closes it; the empty
message lives inside the open overlay.

### Links

Both recipes are owned by the component (`@ui/Link`); a consumer's `className` is
for layout only, never for colour.

- **`Link`** — inline navigation inside copy and rows: ink `--foreground`, whose
  underline is the interactive marker at `decoration-primary` /
  `underline-offset-4`, moving to `--primary` ink on hover. The brass is the
  _line_, not the text: brass ink on a card is 7.66:1, but the line is what marks
  a link on a touch screen, and body copy stays in `forest.100` on the canvas and
  on a card alike. `Link` sets no type of its own; the surrounding role carries it.
- **`NavLink`** — a route link for navigation rows: `type-label` in
  `--muted-foreground` shifting to `--foreground` on hover and staying
  `--foreground` for the current route (`aria-current="page"`), with
  `whitespace-nowrap` and a color transition.

### Navigation

The header holds a `type-title` wordmark ("Sklad") and a horizontal nav of
`NavLink`s, `gap-4 sm:gap-8` apart; it lays the list out and carries no link
recipe of its own. The sidebar tokens exist in the palette but the shipped shell
uses the header; if a sidebar appears it takes `--sidebar*` verbatim — all of
which now sit on the same forest ladder.

### Separator & Loading

`Separator` is a Base UI separator on `bg-border` at `h-px` (horizontal) — never a
hand-rolled div; it is decoration, so it takes the decorative border. `Spinner` is
`Loader2Icon` at `size-4` with `animate-spin`, `role="status"`.

**Async actions stay enabled.** Never disable a control because work is pending.
Disabled controls leave the focus order and hide why the action stopped working. Keep
the action available, guard its handler so repeated activation does nothing, and show a
visible status — a `Spinner` with a verb such as «Создаём…» — when the wait is
noticeable. A quiet no-op is acceptable for imperceptible waits.

## Do's and Don'ts

### Do:

- **Do** reach for `Button variant="outline"` for the app's default secondary
  action, and `variant="default"` (brass) for the one primary CTA on a view.
- **Do** keep destructive/confirm actions visually distinct with
  `variant="destructive"` (Ember fill, `forest.950` label), and pair destructive
  intent with a Dialog confirmation.
- **Do** put `forest.950` text on brass — `--primary-foreground` every time.
- **Do** put every boundary that must be seen — control edges, underlines, focus
  edges — on `--control-border`, `--ring` or `--invalid`.
- **Do** step surfaces up the forest ladder (950 → 850 → 800); that step is the
  only lift.
- **Do** use `gap-*` stacks and the `max-w-4xl` shell for new surfaces.
- **Do** keep `--muted-foreground` for secondary text and `--foreground` for body.
- **Do** set all type through `Typography` / the `type-*` tokens.
- **Do** keep `rounded-none` on shipped components.
- **Do** use tabular figures (`type-data`) for any column of numbers.
- **Do** chart with the main color palette: `--chart-1` for a single series, deeper
  steps in order for up to three, and direct labels past that.
- **Do** verify the `--muted-foreground` pairing stays ≥ 4.5:1 when the forest
  ladder changes.

### Don't:

- **Don't** put `--foreground` (`forest.100`) text on `--primary`; it is 1.62:1.
- **Don't** introduce a second hue into surfaces, linework or text — Ember is a
  signal, not a surface, and there is no second material family.
- **Don't** ring or shadow a surface (card, dialog, command list) — they separate by
  tone alone; a border or shadow there is maintenance that reads as almost nothing.
- **Don't** draw a control edge with `--border`; 1.40–1.67:1 is a whisper, not a
  boundary.
- **Don't** render error as a coloured ink — the Ember capsule plus `--invalid`
  underline is the only recipe.
- **Don't** put a corner ✕ on a dialog — dismissal is the footer's ghost `Закрыть`,
  which `DialogFooter` renders for every dialog (upstream shadcn's ✕ is removed on
  purpose).
- **Don't** add radius, colors, fonts or shadows outside the token set.
- **Don't** override a component's colors via `className`.
- **Don't** introduce serif, mono or additional display faces, and don't use
  `font-mono` in project components.
- **Don't** bypass semantic tokens with raw palette colors (`text-green-600` etc.).
  tonal ladder of one hue; label the series or vary the line dash.
- **Don't** communicate status or error by color alone — pair it with a message or
  icon.
- **Don't** disable a control to communicate that its action is loading.
- **Don't** add in-page back links to detail/create pages; use header nav and browser back instead.
- **Don't** add Cancel buttons to full-page create/edit forms (use submit + navigation away); keep Cancel only inside ephemeral confirmations where it belongs.
- **Don't** maintain or introduce a light theme unless the product requirements
  explicitly change.
