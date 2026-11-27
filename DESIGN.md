---
name: Loreva
colors:
  surface: '#fef9f0'
  surface-dim: '#ded9d1'
  surface-bright: '#fef9f0'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f8f3ea'
  surface-container: '#f3ede4'
  surface-container-high: '#ede7df'
  surface-container-highest: '#e7e2d9'
  on-surface: '#1d1c16'
  on-surface-variant: '#424844'
  inverse-surface: '#32302a'
  inverse-on-surface: '#f6f0e7'
  outline: '#727974'
  outline-variant: '#c1c8c3'
  surface-tint: '#486458'
  primary: '#07241a'
  on-primary: '#ffffff'
  primary-container: '#1e3a2f'
  on-primary-container: '#86a496'
  inverse-primary: '#aecebe'
  secondary: '#805533'
  on-secondary: '#ffffff'
  secondary-container: '#fdc39a'
  on-secondary-container: '#794e2e'
  tertiary: '#11231b'
  on-tertiary: '#ffffff'
  tertiary-container: '#27392f'
  on-tertiary-container: '#8ea296'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#caeada'
  primary-fixed-dim: '#aecebe'
  on-primary-fixed: '#032017'
  on-primary-fixed-variant: '#304c41'
  secondary-fixed: '#ffdcc5'
  secondary-fixed-dim: '#f4bb92'
  on-secondary-fixed: '#301400'
  on-secondary-fixed-variant: '#653d1e'
  tertiary-fixed: '#d2e8da'
  tertiary-fixed-dim: '#b6ccbe'
  on-tertiary-fixed: '#0d1f17'
  on-tertiary-fixed-variant: '#384b41'
  background: '#fef9f0'
  on-background: '#1d1c16'
  surface-variant: '#e7e2d9'
typography:
  display-lg:
    fontFamily: Newsreader
    fontSize: 56px
    fontWeight: '400'
    lineHeight: 64px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Newsreader
    fontSize: 38px
    fontWeight: '400'
    lineHeight: 46px
    letterSpacing: -0.015em
  display-md:
    fontFamily: Newsreader
    fontSize: 44px
    fontWeight: '400'
    lineHeight: 52px
    letterSpacing: -0.015em
  display-md-mobile:
    fontFamily: Newsreader
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Newsreader
    fontSize: 32px
    fontWeight: '500'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Newsreader
    fontSize: 26px
    fontWeight: '500'
    lineHeight: 34px
    letterSpacing: -0.005em
  headline-sm:
    fontFamily: Newsreader
    fontSize: 21px
    fontWeight: '600'
    lineHeight: 28px
  body-xl:
    fontFamily: Newsreader
    fontSize: 21px
    fontWeight: '400'
    lineHeight: 34px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.04em
  mono-code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  mono-metadata:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-sm: 1rem
  gutter-lg: 2.5rem
  margin: 2rem
  margin-sm: 1rem
  margin-lg: 4rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system embodies the quiet authority of an enduring literary press reconciled with the distilled utility of a contemporary knowledge studio. Built for authors, researchers, and discerning readers, the emotional baseline is intentional stillness, intellectual focus, and archival permanence.

The visual direction converges on **Editorial Modernism with Tactile Restraint**:
- **Atmospheric Warmth:** Surfaces reject clinical pure whites and cold greys in favor of porous, paper-informed substrates (alabaster, warm linen, aged parchment).
- **Literary Discipline:** High-contrast structural serif typography dominates long-form publishing hierarchy, supported by an unobtrusive, precision-engineered geometric sans for dense workspace tooling and article management metadata.
- **Materiality & Translucency:** Floating toolbars, reader HUDs, and mastheads utilize frosted alabaster and obsidian blurs to anchor focus without breaking reading immersion. Interactive elements behave like pressed paper, fine-bound cloth, or stamped ink.

## Colors

The palette draws inspiration from bookbinding pigments, aged letterpress inks, and natural papyrus.

### Palette Architecture
- **Primary (`#1E3A2F` - Deep Literary Forest):** Anchors core actions, deep headline emphasis, active selection states, and brand signatures.
- **Secondary (`#8B5E3C` - Espresso Bronze / Terracotta):** Used for editorial accents, collection book spines, highlight callouts, curated badge fills, and contextual author touches.
- **Tertiary (`#768A7E` - Muted Sage):** Provides gentle decorative washes, non-urgent focus outlines, subtle tag indicators, and balanced active tabs.
- **Neutral (`#6B6861` - Warm Stone):** The operational core for secondary typography, metadata lines, icon states, and structural border calibrations.

### Mode Behaviors
- **Light Mode (Paper & Vellum):**
  - App Canvas: `#FAF8F5`
  - Cards & Editorial Surface: `#FFFFFF`
  - Structural Ghost Borders: `#EAE5DE`
  - Text Primary: `#1A1A18`
  - Text Secondary: `#6B6861`
  - Metadata & Footnotes: `#9E9B93`
- **Dark Mode (Warm Obsidian & Deep Ink):**
  - App Canvas: `#121110`
  - Cards & Editorial Surface: `#181715`
  - Structural Ghost Borders: `#262422`
  - Text Primary: `#F3EFEA`
  - Text Secondary: `#B4B0A7`
  - Metadata & Footnotes: `#75726C`

### Editorial Status Tones
- **Published:** Tint `#1E3A2F` base with soft sage background tint (`#E8EFEA`).
- **Draft / In Review:** Muted Ochre (`#C28838`) with soft amber tint (`#FAF3E7`).
- **Archived / Destructive:** Dried Crimson (`#9E3834`) with soft brick tint (`#FAECEB`).

## Typography

Typography delivers the core sensory experience of the platform.

### Typographic Roles
- **Long-Form Reading Prose:** Uses `body-xl` (Newsreader 21px/34px). This ratio maintains a comfortable horizontal rhythm across standard 68–75 character reading measures (max-width `680px`).
- **Interface & Tooling:** Handled by Plus Jakarta Sans for rapid parsing of dashboard tables, writer sidebars, settings, and navigation.
- **Editorial Headings:** Styled in Newsreader with optical sizing characteristics—loose, deliberate line heights and tight negative tracking on display scales.
- **Citations & System Tokens:** Rendered in JetBrains Mono at reduced sizes with uppercase tracking for word counts, read times, timestamps, and code blocks.

## Layout & Spacing

The layout model adapts between two core modalities: **The Curator’s Shelf** (a structured multi-column fluid grid for browsing, collections, and management) and **The Reader's Column** (a centered, unconstrained single-column measure).

### Responsive Breakpoints & Grids
- **Mobile (< 768px):** 4-column layout with `margin-sm` (1rem) and `gutter-sm` (1rem). Navigation collapses to an edge-to-edge frosted bottom dock.
- **Tablet (768px - 1080px):** 8-column layout with `margin` (2rem) and `gutter` (1.5rem). Split-pane reading with an optional collapsible table of contents.
- **Desktop (> 1080px):** 12-column layout with max-width wrapper of `1440px`, flanked by `margin-lg` (4rem) and `gutter-lg` (2.5rem).

### Layout Boundaries
- Long-form article containers strictly cap at `680px` centered width for optimal reading ergonomics.
- Studio editing views maintain a dynamic `320px` floating inspector panel on desktop, reflowing into an off-canvas drawer on viewport scales below `1080px`.

## Elevation & Depth

Visual hierarchy uses physical paper stacking principles and optical translucency rather than stark, heavy drop-shadows.

### Layer Architecture
1. **Canvas Base (`Level 0`):** `#FAF8F5` (`#121110` in dark mode). The raw surface on which all paper elements rest.
2. **Surface Cards (`Level 1`):** Flat crisp `#FFFFFF` bounded by an ultra-fine border (`1px solid #EAE5DE`). Shadow is ambient and warm: `0 2px 8px -2px rgba(44, 38, 30, 0.04), 0 1px 3px 0 rgba(44, 38, 30, 0.02)`.
3. **Elevated Overlays & Popovers (`Level 2`):** Dropdowns, contextual floating formatting bars, and tooltips: `0 12px 32px -4px rgba(30, 26, 20, 0.08), 0 4px 12px -2px rgba(30, 26, 20, 0.04)`.
4. **Floating Action & Modal Planes (`Level 3`):** Modal dialogs and the primary floating action button (FAB) utilize `0 20px 48px -8px rgba(30, 58, 47, 0.16)`—shadows take on a muted hint of the primary forest tone.

### Frosted Translucency
Fixed top navigation bars and active writing HUD headers implement `backdrop-filter: blur(16px)` with an `85%` opacity fill matching the canvas color (`rgba(250, 248, 245, 0.85)` in light, `rgba(18, 17, 16, 0.85)` in dark), grounded by a single-pixel boundary edge.

## Shapes

The geometric identity balances soft humanism with architectural precision:
- Standard interaction elements (buttons, inputs, dropdown items) follow base `rounded` geometry (0.5rem / 8px).
- Cards, modal containers, and editorial modules adopt `rounded-lg` (1rem / 16px) and `rounded-xl` (1.5rem / 24px) for gentle containment.
- Filter chips, status pills, and the quick-action creation triggers utilize full pill geometry (`9999px`) to distinguish categorical and navigational items from reading surfaces.

## Components

### Buttons
- **Primary:** Forest Ink fill (`#1E3A2F`), warm ivory text (`#FAF8F5`), pill or `0.5rem` radius. On hover: subtle scale `1.01`, brightness increase, and slight forest ambient shadow. Active state depresses `0.98`.
- **Secondary:** Transparent fill with `1px solid #EAE5DE` border and primary charcoal text. Hover triggers an ivory card fill (`#FFFFFF`) with border shift to `#6B6861`.
- **Ghost / Text:** Borderless, warm stone text (`#6B6861`) transitioning to Forest Ink on hover with a muted sage highlight wash.

### Floating Action Button (FAB)
- Positioned `space-xl` from bottom-right on reading and dashboard views.
- Deep Forest Ink background with an off-white feather pen/plus glyph, pill or circle silhouette (`56px` height), `Level 3` elevation.
- Expands on hover into an elegant labeled pill (`Write Article`) with a smooth 200ms cubic-bezier transition.

### Chips & Status Badges
- Strict pill architecture (`rounded-full`, padding `space-xs` vertical, `space-sm` horizontal).
- Uses `label-sm` or `mono-metadata` typography.
- Status badges utilize muted tinted backgrounds with dark text:
  - *Published:* Forest wash (`rgba(30, 58, 47, 0.08)`) with `#1E3A2F` text and an inline 6px circular dot indicator.
  - *Draft:* Ochre wash (`rgba(194, 136, 56, 0.12)`) with `#8F5C1B` text.
  - *Archived:* Clay wash with dried crimson text.

### Cards (Article & Collection)
- Crisp ivory foundation (`#FFFFFF`), `1px solid #EAE5DE`, `rounded-xl` radius, padding of `space-lg`.
- Hover triggers a smooth lift: transform translateY(-2px), border shift to `#D9D3C7`, and shadow elevation shift to `Level 2`.
- Internal structure: Metadata line on top (`mono-metadata`), followed by display title (`headline-md`), concise excerpt (`body-md`), ending with an author avatar and read-time footer.

### Input Fields & Search
- Inputs use an understated warm inset wash (`#F5F2EB`) with invisible borders at rest.
- On focus, transitions to crisp white fill with `1.5px solid #1E3A2F` and an ambient tertiary sage ring (`3px` spread at `15%` opacity).
- Labels are set in `label-md` with `space-xs` bottom offset.

### Checkboxes & Radio Controls
- Radio controls use concentric rings: inactive border `#EAE5DE`, active state `#1E3A2F` outer border with a solid `#1E3A2F` centered paper pill.
- Checkboxes use a 4px corner radius, checking with an elegant micro-animated stroke tick.

### Article Reader HUD & Formatting Bar
- Centered floating toolbar above the selection point.
- Dark mode glass aesthetics even in light mode: deep warm ink backdrop (`rgba(24, 23, 21, 0.92)`), `backdrop-blur(12px)`, ivory iconography, divider lines in `#36332E`.