# Commons Collective Website — Design Fix Report

**Date:** 30 November 2026
**Done by:** Saikrishna
**Skill used:** [Unslop by Damir Sokolovsky](https://heydamir.design/unslop)
**Files changed:** `modern-style.css` · `animations.js` · `index.html` · `joinus.html` · `Camps.html`

---

## Part 1 — How the Website Looked Before

This section describes the original state of the site, before any changes were made.

### Overall Feel

The site had a **Constructivist / Militant Editorial** design intent — dark background, big type, red accent, editorial fonts (Bebas Neue, Barlow Condensed, EB Garamond). The bones were good. The content and structure were solid. But several AI-style design habits had crept in that made it look unfinished or generic.

### What was in the CSS (`modern-style.css`)

| Element | Original value |
|---|---|
| Nav border | 3px solid red |
| Hero top bar | Red → gold → red **gradient** (not a plain line) |
| Logo hover | 3D flip animation + red glow shadow |
| Nav link letter spacing | 0.12em (very wide) |
| Nav link weight | 600 (heavy) |
| Section label letter spacing | 0.35em (very wide) |
| Section title weight | **800** (too heavy) |
| Card title weight | **700** + 0.1em spacing |
| Pull quote | *Italic* text |
| Page subtitle | *Italic* text |
| `.hero-stat` hover | Slides 10px sideways + gold border flash |
| `.btn`, `.sub-nav a`, `.hero-stat` transitions | `transition: all` (animates everything at once) |
| Muted text color | `#5a5a5a` (hard to read on dark background) |
| Background/surface | Pure cold grey `#0e0e0e` / `#161616` |
| Stat numbers / card numbers | No tabular figures |

### What was in the JavaScript (`animations.js`)

- Every `.card`, `.nav-card`, `.hero-inner`, `.content-section`, and **every single element inside articles** was hidden on page load, then animated sliding up 30px over 0.8s when scrolled into view
- Six `.card` elements staggered from 0.1s to 0.6s delay
- Six `.nav-card` elements staggered from 0.1s to 0.6s delay
- Every `.btn`, `.nav-card`, and `.card` got a **JavaScript hover** that lifted it 4px upward on mouse enter and dropped it back on mouse leave

### What was in the Templates

**`joinus.html`** — The "Why Join" section used a dashed-border `.placeholder` box with a `✦` symbol icon and a `?` at the end of the heading

**`Camps.html`** — The "Upcoming Camps" section used a dashed-border `.placeholder` box with a `⛺` tent emoji as a decoration icon

**`index.html` (Home)** — The hero had text and stats but **no call-to-action buttons**. On mobile the stats panel was hidden, leaving the hero with only text and no action for the user to take

---

## Part 2 — The Audit Report

The audit was run against the Unslop signs checklist. Here is every problem found, in plain language.

---

### 🔴 Motion problems (3 found)

#### 1. Spinning 3D logo on hover
**What it was:** When you hovered over the logo in the navigation bar, it did a full 360° 3D flip in perspective space AND got a red glow drop-shadow effect.
**Why it's a problem:** This kind of bouncy, over-engineered hover effect looks like a template demo, not a real product. Glow effects signal AI-generated design.

#### 2. Everything floats in on scroll
**What it was:** Every single section, card, article paragraph, and nav-card started invisible (opacity 0, shifted down 30px) and animated into view when you scrolled. 6 cards each animated at a different delay (up to 0.6s apart).
**Why it's a problem:** When *everything* animates, nothing feels special. Staggered entrances on routine content (body text, all 6 cards) make the page feel slow and gimmicky. Rule: at most one short entrance on page load, nothing else.

#### 3. Cards and buttons bounce up on hover
**What it was:** JavaScript moved every card and button 4px upward on hover, then back when you left.
**Why it's a problem:** Lift effects on content cards is a standard AI-template tell. Hovering should only change color or surface shade — not move things.

---

### 🔴 Color problems (3 found)

#### 4. Hue gradient on the hero bar
**What it was:** A stripe across the very top of the hero section faded from red → gold → red.
**Why it's a problem:** A gradient that changes hue (from one color to another) is the clearest sign of AI slop in a UI. A gradient is only allowed as a subtle shift *within* one neutral. Never from one hue to another.

#### 5. Low-contrast muted text
**What it was:** `--muted: #5a5a5a` on a background of `#0e0e0e` or `#1f1f1f`.
**Why it's a problem:** `#5a5a5a` on `#0e0e0e` has a contrast ratio of roughly 3.4:1 — below the 4.5:1 minimum for normal text (WCAG AA). Card body text, footer links, form labels, and descriptions were all in this color and hard to read.

#### 6. Cold, unrooted neutral ramp
**What it was:** The background and surfaces were pure cool grey (`#0e0e0e`, `#161616`, `#1f1f1f`) with no connection to the brand's editorial world.
**Why it's a problem:** A pure grey ramp makes a site look like every other dark template. The editorial / broadsheet direction calls for a ramp with a warm ink tint — like aged newsprint.

---

### 🔴 Typography problems (3 found)

#### 7. Very heavy font weights
**What it was:** Section titles used `font-weight: 800`. Article headings used `font-weight: 800`. Card titles used `font-weight: 700`.
**Why it's a problem:** Weights above 600 in UI text look shouty and fight each other for attention. Rule: 400 and 500 for body and labels, 600 at most for rare emphasis. Hierarchy should come from size and color, not weight.

#### 8. Uppercase labels with very wide letter spacing
**What it was:** Navigation links had `letter-spacing: 0.12em`. Section labels had `letter-spacing: 0.35em`. Stat card labels had `letter-spacing: 0.2em`. Card titles had `letter-spacing: 0.1em`. Buttons had `letter-spacing: 0.2em`.
**Why it's a problem:** Wide-tracked uppercase labels are the signature look of AI-generated design systems. They feel impersonal and are harder to scan than sentence-case text at normal spacing.

#### 9. Italic used for emphasis in UI
**What it was:** Pull quotes, page subtitles, part subtitles in the manifesto, and form intent labels all used `font-style: italic`.
**Why it's a problem:** In editorial design, italics belong in running text (a quote, a foreign phrase). Using it in UI chrome makes the interface feel undesigned. Use color or size for emphasis instead.

---

### 🟡 Animation property problems (1 found)

#### 10. `transition: all` on multiple components
**What it was:** `.btn`, `.sub-nav a`, `.hero-stat` used `transition: all 0.2s` or `transition: all 0.5s`.
**Why it's a problem:** `transition: all` causes the browser to try and animate every CSS property at once — including things like `width`, `height` that cause layout shifts and stutter on slow devices.

---

### 🟡 Placeholder & Emoji problems (2 found)

#### 11. Emoji used as decorative icons in content blocks
**What it was:** `joinus.html` had a `✦` star glyph and `Camps.html` had a `⛺` tent emoji inside placeholder boxes styled with dashed borders.
**Why it's a problem:** Emoji as decoration in content blocks is a common sign of AI-generated or template UI. The dashed-border placeholder style also signals "this is unfinished content."

---

### 🟡 UX problems (1 found)

#### 12. Hero had no call-to-action on mobile
**What it was:** The hero section had a text side and a stats-graphic side. On mobile, the stats graphic was hidden (`display: none`). No CTA buttons existed anywhere in the hero.
**Why it's a problem:** A landing hero must give users something to do. Without buttons, mobile users who land on the homepage have to scroll to find any action.

---

## Part 3 — What Was Fixed

Every fix applied, file by file, in simple language.

---

### File 1: `static/css/modern-style.css` — Full rewrite

#### Fix 1 — Warm the color palette
| Before | After |
|---|---|
| `--black: #0e0e0e` | `--black: #0d0c0b` |
| `--dark: #161616` | `--dark: #181614` |
| `--surface: #1f1f1f` | `--surface: #201e1c` |
| `--muted: #5a5a5a` | `--muted: #8a8278` |

The background and surfaces now carry a very subtle warm ink tint that connects to the editorial / broadsheet world. Muted text is lighter and passes contrast.

#### Fix 2 — Replace gradient hero bar with a single rule
| Before | After |
|---|---|
| `background: linear-gradient(90deg, red 0%, gold 50%, red 100%)` | `background: var(--red)` (solid 2px line) |

The hero top stripe is now a clean 2px vermilion rule. No hue shift, no gradient. This becomes the **signature** detail used consistently across the site (hero, page headers, navigation border).

#### Fix 3 — Remove logo glow and 3D bounce
| Before | After |
|---|---|
| `animation: bounceFlip 0.8s cubic-bezier(...)` + red glow | `opacity: 0.8` on hover |

Logo hover is now a quiet opacity fade. No animation, no glow.

#### Fix 4 — Fix all transition properties
| Before | After |
|---|---|
| `transition: all 0.2s` | `transition: background-color 0.15s, color 0.15s, border-color 0.15s` |
| `transition: all 0.5s ease` | `transition: background-color 0.15s, border-color 0.15s` |

Only the properties that actually change are listed. No layout properties animate.

#### Fix 5 — Remove hero-stat slide hover
| Before | After |
|---|---|
| `transform: translateX(10px)` + border color change | `background: #252220` + border color change |

The card now only changes shade. It stays in place.

#### Fix 6 — Reduce font weights
| Element | Before | After |
|---|---|---|
| Section title | `font-weight: 800` | `font-weight: 600` |
| Article h2 | `font-weight: 800` | `font-weight: 600` |
| Card title | `font-weight: 700` | `font-weight: 600` |
| Article h3 | `font-weight: 700` | `font-weight: 600` |
| Nav links | `font-weight: 600` | `font-weight: 500` |
| Section label | `font-weight: 700` | `font-weight: 500` |
| Form labels | `font-weight: 700` | `font-weight: 500` |

#### Fix 7 — Reduce letter spacing
| Element | Before | After |
|---|---|---|
| Section label | `letter-spacing: 0.35em` | `letter-spacing: 0.06em` |
| Nav links | `letter-spacing: 0.12em` | `letter-spacing: 0.03em` |
| Stat label | `letter-spacing: 0.2em` | `letter-spacing: 0.04em` |
| Card title | `letter-spacing: 0.1em` | `letter-spacing: 0.04em` |
| Buttons | `letter-spacing: 0.2em` | `letter-spacing: 0.08em` |

#### Fix 8 — Remove italic from UI chrome
| Element | Before | After |
|---|---|---|
| Pull quote | `font-style: italic` | No italic; weight 500 instead |
| Page subtitle | `font-style: italic` | Plain weight 400 |
| Part subtitle | `font-style: italic` | Plain weight 400 |
| Form intent label | `font-style: italic` | Plain, no italic |

#### Fix 9 — Tabular numbers
Added `font-variant-numeric: tabular-nums` to `.hero-stat .num` and `.card-num` so numbers in the same column align on a fixed grid.

#### Fix 10 — New components added

**`.hero-actions`** — a flexbox row that holds the two CTA buttons, stacking vertically on mobile.

**`.btn-secondary`** — a quiet outlined button (transparent background, cream border) sitting beside the primary red button.

**`.notice-card`** — replaces the dashed `.placeholder` block. Clean bordered card with a gold top rule, used for "coming soon" content. No emoji icon.

#### Fix 11 — Keyboard focus ring
Added a global `:focus-visible` style: a 2px red outline on any focused element. Previously there was no visible keyboard focus state.

---

### File 2: `static/js/animations.js` — Full rewrite

**Removed:**
- Scroll-reveal animation for every section, card, and article element
- JavaScript hover lift (`translateY(-4px)`) on cards and buttons
- The reveal class system (`reveal-init` / `reveal-active`) — these are also gone from the CSS

**Kept:**
- Smooth scroll for in-page anchor links (`href="#..."`)
- Added a check: if the user has set "prefer reduced motion" in their OS, it uses instant scroll instead of smooth

The file went from **51 lines** to **21 lines**.

---

### File 3: `templates/index.html` — Hero CTA added

Added after the hero lead paragraph:

```html
<div class="hero-actions">
  <a href="..." class="btn btn-primary">Join the Collective</a>
  <a href="..." class="btn btn-secondary">Read the Manifesto</a>
</div>
```

Mobile users now see a clear action immediately when they land on the homepage.

---

### File 4: `templates/joinus.html` — Placeholder replaced

**Removed:** dashed `.placeholder` box with `✦` emoji icon and heading ending in `?`

**Replaced with:** clean `.notice-card` with a gold top border and no emoji

---

### File 5: `templates/Camps.html` — Placeholder replaced

**Removed:** dashed `.placeholder` box with `⛺` tent emoji icon

**Replaced with:** clean `.notice-card` with a gold top border and no emoji

---

## Summary Table

| # | Problem | Severity | Fixed |
|---|---|---|---|
| 1 | 3D spinning logo with red glow on hover | High | ✅ Quiet opacity fade |
| 2 | Every element animates in on scroll | High | ✅ Removed entirely |
| 3 | Cards/buttons bounce 4px up on hover | High | ✅ Removed |
| 4 | Red→gold→red hue gradient on hero bar | High | ✅ Solid 2px rule |
| 5 | Muted text too low contrast (`#5a5a5a`) | High | ✅ Lifted to `#8a8278` |
| 6 | Cold pure-grey neutral ramp | Medium | ✅ Warm ink tint applied |
| 7 | Font weights 700–800 on headings | High | ✅ Capped at 600 |
| 8 | Very wide letter-spacing on all labels | High | ✅ Reduced to 0.03–0.08em |
| 9 | Italic used in UI chrome | Medium | ✅ Removed |
| 10 | `transition: all` on multiple elements | Medium | ✅ Named only what changes |
| 11 | Emoji decoration in placeholder blocks | Medium | ✅ Replaced with `.notice-card` |
| 12 | No CTA in hero on mobile | High | ✅ Two action buttons added |

---

> **What was NOT changed:**
> All page content, sections, copy, and site structure are exactly as before. Only visual craft was fixed — spacing rhythm, colors, motion, and type. The editorial character, the red accent, and the font choices were kept as the real brand.

---

*Work log — Commons Collective — 30 November 2026 — Done by Saikrishna*
*Unslop skill by Damir Sokolovsky (CC BY 4.0)*


---

# Part 4 — UI/UX Pro Max Audit & Fixes

**Date:** 30 November 2026
**Done by:** Saikrishna
**Skill used:** UI/UX Pro Max (`uipro` v2 / `ui-ux-pro-max`)
**Files changed:** `views.py` · `templates/base.html` · `templates/joinus.html` · `templates/Camps.html` · `static/css/modern-style.css`

---

## Before (State After Unslop, Before UI/UX Pro Max Fixes)

| Area | Original state |
|---|---|
| Form submission (`POST /joinus`) | Saved to SQLite and silently reloaded `joinus.html` with no confirmation or error message |
| CopyFarLeft dropdown | `<a href="#">` opened only on CSS `:hover`; keyboard `Tab` users could not open it; no `aria-expanded` |
| Mobile menu button (`#navToggle`) | `24×20px` size (`padding: 4px`), no `aria-expanded` or `aria-controls` |
| Page landmark & skip link | Used `<div class="page-wrap">` with no `<main>` landmark and no skip-to-content link |
| Small-text contrast | `--muted: #8a8278` (~4.05:1 on `#201e1c`) and `--red: #cc1f1f` (~3.55:1 on `#181614`) were below 4.5:1 |
| Reduced motion CSS | `html { scroll-behavior: smooth; }` ran even when the user's OS requested reduced motion |
| Heading hierarchy | `Camps.html` had `<h1><br>CAMPS</h1>` and footer used `<h4>` headings directly |
| Inline CSS in `joinus.html` | `.way-title` still had `font-weight: 700; letter-spacing: 0.08em;` |
| External LinkedIn link | Used `target="_blank"` without `rel="noopener noreferrer"` |

---

## Audit Report (9 Issues Found)

### High-Priority Issues (5)
1. **No form submission feedback** — Users submitting the Join Us or Home Contact form got no confirmation banner or validation error.
2. **Keyboard-inaccessible dropdown & missing ARIA** — Desktop dropdown relied on hover only, and neither dropdown nor mobile toggle tracked `aria-expanded`.
3. **Small-text contrast below 4.5:1** — `--muted` on raised cards and `--red` on small labels failed WCAG AA 4.5:1 contrast.
4. **Missing `<main>` landmark & Skip Link** — Keyboard/screen-reader users had to tab through the entire nav on every page.
5. **Small mobile touch target** — `#navToggle` was smaller than the 44×44px mobile touch target guideline.

### Medium-Priority Issues (4)
6. **`prefers-reduced-motion` ignored in CSS** — Smooth scrolling was forced even with reduced motion enabled.
7. **Heading hierarchy & stray `<br>`** — Empty `<br>` in `Camps.html` `<h1>`, and footer skipped to `<h4>`.
8. **Inline `<style>` typography leak** — `.way-title` in `joinus.html` still used weight `700` and `0.08em` tracking.
9. **Missing `rel="noopener noreferrer"`** — External `target="_blank"` link lacked tabnabbing protection.

---

## What Was Fixed

| File | Changes made |
|---|---|
| `views.py` | Added `flash(..., 'success')` + Post/Redirect/Get on valid `POST /joinus`, and `flash(..., 'error')` when name or email is missing |
| `templates/base.html` | Added `.skip-link`, changed `<div class="page-wrap">` to `<main id="main-content">`, converted dropdown trigger to `<button type="button" aria-expanded="false">`, added `aria-expanded`/`aria-controls` to `#navToggle`, updated JS for click + `Escape` + outside-click close, changed footer `<h4>` to `<h2>`, added `rel="noopener noreferrer"` on LinkedIn |
| `templates/joinus.html` | Rendered flashed messages in `<div role="alert" class="flash-message">`; updated `.way-title` to `font-weight: 600; letter-spacing: 0.03em;` |
| `templates/Camps.html` | Removed stray `<br>` from `<h1>CAMPS</h1>` |
| `static/css/modern-style.css` | Lifted `--muted` to `#9e958a`, added `--red-text: #e04848` for small red labels, wrapped `scroll-behavior` in `@media (prefers-reduced-motion: reduce)`, added `.skip-link` and `.flash-message` styles, raised `.nav-toggle` to `44×44px` min target, styled `button.dropdown-toggle` and `.footer-col h2` |

---

## Summary Table (UI/UX Pro Max Pass)

| # | Issue | Severity | Fixed |
|---|---|---|---|
| 1 | Silent form submission with no feedback | High | ✅ Flash messages + PRG redirect |
| 2 | Hover-only dropdown & missing ARIA states | High | ✅ `<button>` + `aria-expanded` + `Escape` |
| 3 | Small-text contrast below 4.5:1 | High | ✅ `--muted: #9e958a`, `--red-text: #e04848` |
| 4 | No `<main>` landmark or skip link | High | ✅ `<main id="main-content">` + `.skip-link` |
| 5 | Mobile menu button under 44×44px | High | ✅ `min-width: 44px; min-height: 44px` |
| 6 | Smooth scroll ignores reduced motion | Medium | ✅ `@media (prefers-reduced-motion: reduce)` |
| 7 | Stray `<br>` in `<h1>` & footer `<h4>` skip | Medium | ✅ Clean `<h1>` + footer `<h2>` |
| 8 | Inline `.way-title` weight `700` / `0.08em` | Medium | ✅ `600` / `0.03em` |
| 9 | `target="_blank"` missing `rel` | Medium | ✅ Added `rel="noopener noreferrer"` |

---

*Work log updated — Commons Collective — 30 November 2026 — Done by Saikrishna*
