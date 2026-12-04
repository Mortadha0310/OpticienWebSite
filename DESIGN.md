---
name: Votre opticien
description: The optician's workbench. Frames laid on a bench-green cutting mat, tagged with their real measurements.
colors:
  bench: "#1f3b34"
  bench-deep: "#172e28"
  on-bench: "#eef2ee"
  on-bench-muted: "#a9bbb1"
  brass: "#b98a3e"
  brass-lit: "#c99a4c"
  brass-ink: "#7a5a22"
  workshop-white: "#f1f2ee"
  steel-tray: "#e2e6e1"
  ink: "#121513"
  stone: "#56615b"
  steel-rule: "#cfd6d1"
  tag-white: "#ffffff"
  danger: "#a3392c"
  success: "#2f6b4f"
typography:
  display-xl:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3rem, 8.2vw, 6rem)"
    fontWeight: 640
    lineHeight: 0.9
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 72"
  display-lg:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4.25rem)"
    fontWeight: 620
    lineHeight: 0.95
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 76"
  display-md:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.75rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 82"
  display-sm:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.35rem, 1.9vw, 1.75rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 88"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
    fontVariation: "'wdth' 100"
  ui:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    letterSpacing: "-0.005em"
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    letterSpacing: "0em"
  figure:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 450
    letterSpacing: "0em"
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 88"
rounded:
  none: "0px"
  pin: "9999px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3.5rem)"
  plate: "10px"
  section: "80px"
  section-md: "112px"
  container: "1520px"
  header: "72px"
components:
  button-brass:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "48px"
  button-brass-hover:
    backgroundColor: "{colors.brass-lit}"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.workshop-white}"
    typography: "{typography.ui}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.bench}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
  input:
    backgroundColor: "{colors.tag-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "44px"
  input-ticket:
    backgroundColor: "{colors.tag-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "24px 14px 6px"
    height: "56px"
  workshop-tag:
    backgroundColor: "{colors.tag-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "14px 16px 14px 40px"
  badge:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.workshop-white}"
    rounded: "{rounded.none}"
    padding: "4px 8px"
---

# Design System: Votre opticien

## Overview

**Creative North Star: "The Optician's Workbench"**

The site is the bench an optician works at. The chrome of the site (header, hero, page intros, service band, closing band, footer) is a bench-green cutting mat with its printed grid, numbered edge rules and 45/60 degree angle guides. Reading surfaces are a cool workshop white with a steel-tray grey for photo wells and alternating bands. On that ground, things are set down: photographs as white-bordered prints pinned with a brass pin, frames tagged with a die-cut workshop tag carrying a brass eyelet and the frame's real measurements in mono figures.

Density is calm and confident: generous section padding, a 12-column grid inside a wide container, and narrowed Archivo headlines set tight in normal case. Expertise is shown through precise data (lens, bridge, temple in millimetres; references; prices), never through decoration. Brass is the only warm note and it is spent on eyelets, pins, the booking action and link underlines.

The world deliberately rejects the category default it replaced: a cream luxury-editorial page with italic serif headlines over a row of equal cards. Corners are square everywhere except the round hardware (eyelets, pins, status dots, colour swatches).

**Key Characteristics:**
- Bench-green cutting mat owns the frame of every page; workshop white owns reading.
- Square corners and 1px steel rules; millimetre ruler ticks as edge dividers.
- Narrowed variable Archivo for headlines, Martian Mono only for real figures.
- Workshop tag with brass eyelet as the signature product label.
- Motion is "set down on the bench": a short drop and settle, never hiding content.

## Colors

A cool, workshop palette: dark bench green and steel greys, with brass as the single warm accent.

### Primary
- **Bench Green** (bench): the cutting-mat ground. Header, hero, page intros, service band, "nouveautés" band, footer. Always paired with the drawn mat on large surfaces. Also the hover state of the ink primary button and the browser theme colour.
- **Deep Bench** (bench-deep): the scrolled header background (at 96% over content, with backdrop blur).
- **Mat Print** (on-bench): text and headlines on the bench.
- **Faded Mat Print** (on-bench-muted): secondary text on the bench, header icons at rest, ruler ticks and mat numerals.
- **Mat lines** (`--bench-line` 6% and `--bench-line-strong` 13% of #e9efe9 over the bench): the mat's fine and major grid, and dividers inside bench sections.

### Secondary
- **Brass** (brass): eyelets, pins, the "Réserver un essai" booking action, link underlines (2px), selection highlight, focus ring, caret, the services' line drawings, the demo notice strip. Text on brass is always ink.
- **Lit Brass** (brass-lit): hover state of every brass button.
- **Brass Ink** (brass-ink): brass when it must be read as text or a small mark on light surfaces (tag "Voir la monture" link, diagram keys A/B/C/D, the pin's ring).

### Neutral
- **Workshop White** (workshop-white): the page and reading surfaces; text on ink buttons and badges.
- **Steel Tray** (steel-tray): photo wells behind product and collection images, alternate section bands, subtle button, ghost hover.
- **Tag White** (tag-white): workshop tags, the white print border around photos, input fields, brand-tile hover.
- **Ink** (ink): body text, headlines on light surfaces, the default primary button, badges.
- **Stone** (stone): secondary text, brand names under product names, breadcrumbs, label text.
- **Steel Rule** (steel-rule): every 1px border and divider on light surfaces, input strokes.
- **Danger / Success** (danger, success): form errors and out-of-stock dot; in-stock dot and sent-confirmation mark.

### Named Rules
**The Bench Frames, Paper Reads Rule.** Bench green is for the page's frame and its persuasion bands; long reading, catalogue grids and forms sit on workshop white. A bench section of any size carries the drawn mat.

**The Brass Is Hardware Rule.** Brass appears as physical hardware (eyelet, pin, underline) or as the one booking action. It is never a background band, a large fill, or body text on light surfaces (use brass-ink there).

**The Admin Palette Rule.** Six roles (background, surface, text, muted, accent, border) are overridable from the admin and map to workshop-white, steel-tray, ink, stone, brass and steel-rule. New UI must read colours through those variables, never hard-code them; the bench greens are not admin-overridable.

## Typography

**Display Font:** Archivo variable (wdth axis), narrowed for headlines (with ui-sans-serif, system-ui)
**Body Font:** Archivo variable at normal width
**Label/Mono Font:** Martian Mono (wdth 88), for figures only

**Character:** One grotesque in two widths: compressed, heavy and tight for headlines, plain and open for reading. The mono is a measuring instrument, not a voice.

### Hierarchy
- **Display XL** (640, wdth 72, clamp(3rem, 8.2vw, 6rem), 0.9): hero headline and page-intro titles on the bench.
- **Display LG** (620, wdth 76, clamp(2.25rem, 5vw, 4.25rem), 0.95): section titles, product name, footer closing line.
- **Display MD** (600, wdth 82, clamp(1.75rem, 3vw, 2.75rem), 1): brand names in the brand grid, mega-menu titles, prose h2 (1.6rem).
- **Display SM** (600, wdth 88, clamp(1.35rem, 1.9vw, 1.75rem), 1.1): service titles, feature titles.
- **Body** (400, 1.0625rem, 1.65): intros and prose in stone, capped at 42–68ch.
- **UI** (600, 0.9375rem, -0.005em): buttons, nav links (500), text links.
- **Label** (500–600, 0.8125rem, no tracking, normal case): footer column heads, filter groups, field labels, stock labels.
- **Figure** (Martian Mono 450, 0.75rem, tabular): measurements (52□18 145), references, prices (0.875rem on cards), counts.

### Named Rules
**The Real Figures Rule.** Martian Mono is used only for real data: measurements, references, prices, counts, mat numerals. Never for headings, labels or decoration.

**The Normal Case Rule.** Headlines and labels are normal case with zero or negative tracking. No uppercase tracked labels and no kicker line above a heading on storefront surfaces; a section is a title plus at most one line of intro.

## Layout

A centred container (max 1520px) with a fluid gutter (clamp(1.25rem, 4vw, 3.5rem)). Composition sits on a 12-column grid from md/lg up: hero 7 + 5, page intro 8 + 4, services 4 + 8 with a sticky left column, product page 7 + 5 with a sticky info column, footer 7 + 5 then 3/2/2/3/2.

Vertical rhythm: content sections use 80px padding, 112px from md (`py-20 md:py-28`); section heading to content 48px, 64px from md. The fixed header is 72px (plus a 28px demo strip when on) and hides on scroll down past 480px, returns on scroll up. On the home page it is transparent over the hero until scrolled.

Catalogue grids are 2 columns on mobile, 3 at md, 4 at xl; the brand grid is a ruled table of cells (shared 1px borders) rather than separated cards. Mobile stacks everything in source order; the hero tag overlaps the plate's lower edge at every width.

## Elevation & Depth

Flat surfaces with physical props. Sections never float; depth comes only from objects set down on the mat: a white-bordered print, a tag, a pinned image. Those cast a long, soft, low shadow as if lit from above. UI panels (mega menu, dialogs, toasts) get one wide ambient drop.

### Shadow Vocabulary
- **Print on the mat** (`box-shadow: 0 28px 40px -24px rgb(0 0 0 / 0.6), 0 2px 6px rgb(0 0 0 / 0.25)`): photos printed and pinned on bench sections.
- **Print on paper** (`box-shadow: 0 22px 34px -24px rgb(0 0 0 / 0.45)`): the same print on workshop white.
- **Tag drop** (`filter: drop-shadow(0 10px 14px rgb(0 0 0 / 0.18)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.12))`): workshop tags (a filter, so the die-cut shape casts it).
- **Brass edge** (`box-shadow: inset 0 -2px 0 rgb(0 0 0 / 0.18)`): the pressed lower lip of brass buttons.
- **Panel** (`box-shadow: 0 24px 48px -32px rgb(0 0 0 / 0.35)`): mega-menu panel under the header; toasts use `0 12px 30px -12px rgb(0 0 0 / 0.35)`.

### Named Rules
**The Set-Down Rule.** Only objects that could lie on a bench (print, tag, pin) cast shadows. Cards, sections and buttons do not lift on hover.

## Shapes

Square corners (0px) throughout: buttons, inputs, tags, badges, images, dialogs, toasts. The only round shapes are hardware and indicators: the brass eyelet (12px ring, 3px brass border, hole showing the surface behind), the brass pin (14px), stock dots (8px), colour swatches (28px).

The workshop tag is the one cut silhouette: chamfered 16px at both corners of its start end, a punched eyelet, and a dashed perforation line 32px in. Prints have a 10px white border. Dividers are 1px steel rules; bench edges carry the millimetre ruler (tick every 8px, long tick every 40px, 10px tall, 45% opacity). Line drawings (services, frame diagram) are 1–1.1px strokes, no fills.

## Components

### Buttons
Solid, flat and square, with a slight press (1px down on active).
- **Shape:** square (0px).
- **Brass (booking):** brass ground, ink text, 600 at 0.9375rem, 48px tall (56px in the booking ticket, 40px in the header), 24px side padding, inset lower lip, trailing arrow. Used only for "Réserver un essai" / "Prendre rendez-vous".
- **Primary:** ink ground, workshop-white text, 44px (52px large); hovers to bench green. The product page's request action.
- **Outline:** 1px ink at 70% stroke, hovers to filled ink. Light and outline-light variants mirror these on the bench.
- **Text link:** 600 weight, 2px brass underline offset 0.35em, hover turns the underline ink (or on-bench on the bench); trailing arrow nudges 2px. Nav links use a 1px underline that draws in from the left.
- **Transitions:** 300ms on the expo-out curve.

### Chips / Badges
- **Badges:** ink block, workshop-white 600 text at 0.75rem, 4px × 8px, square; stacked top-start over product photos ("Nouveau", "Best-seller", "Prix doux").
- **Stock label:** 8px round dot (success / brass / stone / danger) plus stone 0.8125rem text.

### Cards / Containers
- **Product card:** a 4:5 photo in a steel-tray well with no border, and a workshop tag overlapping its foot by 24px, inset 8px at the end. The tag holds name (1.0625rem/600), brand in stone, price in mono, stock label and the measuring code in mono. Hover: photo crossfades to the second image with a slight zoom (700ms), the tag lifts 6px, quick-view and WhatsApp squares appear top-end.
- **Brand cell:** a ruled grid cell, workshop white, 24px padding, 192px min height, turning tag-white on hover.
- **Corner / Background / Shadow:** square; per the Elevation section only tags and prints cast shadows.

### Inputs / Fields
- **Style:** tag-white field, 1px steel-rule stroke, square, 44px tall, 14px padding, 0.9375rem ink text.
- **Focus:** stroke turns ink; global focus-visible is a 2px brass outline offset 3px.
- **Error / Disabled:** danger stroke with a 0.8125rem danger message below; disabled at 50% opacity.
- **Ticket field:** 56px with the label floated inside the top-start at 0.75rem stone.

### Navigation
- **Header:** always on the bench (transparent over the home hero at top, deep bench at 96% with blur otherwise), ruler ticks along its lower edge. Links 0.9375rem/500 in on-bench with the draw-in underline; icons in on-bench-muted turning on-bench; the brass booking button at the end.
- **Mega panel:** drops onto workshop white below the header, 12-column, title in Display MD, link groups headed by a stone label.
- **Mobile:** centred logo, menu button start, sheet from the side.

### Workshop Tag (signature)
A tag-white die-cut label with a brass eyelet whose hole shows the colour behind it (`hole` = the surface it sits on), a dashed perforation, and a drop shadow. It carries the frame's name, brand, reference, measurements (lens □ bridge temple) and price. Used on product cards, the product page summary and the hero, where it hangs tilted -2° off the pinned print.

### Bench Mat (signature)
The drawn cutting mat behind every bench section: 40px fine grid, 200px major grid, numbered top and left edge rules in mono 9px (hidden below md, where the gutter is too tight to keep them clear of content), dashed 45° and 60° guides from the top-left with no text labels. Printing stays at the edges, never under or over content. Drawn at 1:1, clipped by its section, never scaled.

### Booking Ticket
A one-row workshop-white strip (6px padding) holding name, phone and the brass submit button; becomes a confirmation line with a success-green check square once sent.

### Virtual try-on (added)

- **Try-on studio (/essayage):** the stage is a print pinned on a cutting-mat panel (bench, BenchMat), not a mirror: white 10px border, brass pin, square corners. Source buttons sit on the bench (selected = brass). The chosen frame is described on a workshop tag (name, brand · shape, real measurements, price in DT). Status messages use a full 1px border in the tone colour, never a side bar.
- **Model wearing a frame:** two photographed models (femme / homme, pupils on a fixed 400×480 eye grid) wear the frame's transparent cut-out. Used in the home hero (featured frame), the home "Essayez-les avant de venir" band on steel-tray (four frame compartments swap the frame on the pinned print, with its tag) and a small pinned print on the product page above the brass "Essayer sur mon visage".
- **Product cards on phones:** the tag is a size container; under 13rem the price drops under the name and the eyelet margin narrows (`WorkshopTag compact`). One status label per card (new, then price drop, then best-seller).
- **Brand cards:** a white compartment with a 1px steel border, two packshots of the brand (second on hover), name, one line, an eyelet and the model count. The seed's "Marque de démonstration" sentence is stripped (`brandLine`).
- **Footer:** empty columns (visit, hours, follow) are hidden; links are grouped as Boutique / L’atelier. The closing band offers "Réserver un essai" and "Essayer sur mon visage", and is not shown on /essayage, /a-propos and /contact.

## Do's and Don'ts

### Do:
- **Do** put the frame of each page on bench green with the drawn mat, and the reading on workshop white.
- **Do** show every frame's real measurements, reference and price in Martian Mono on a workshop tag.
- **Do** keep corners square; reserve round shapes for eyelets, pins, dots and swatches.
- **Do** spend brass on hardware and the one booking action; use brass-ink when brass must be read on a light surface.
- **Do** divide with 1px steel rules, and mark bench edges with the millimetre ruler.
- **Do** animate by setting down: a 12–18px drop and settle on the expo-out curve (cubic-bezier(0.16, 1, 0.3, 1)), visible from first paint, respecting reduced motion.

### Don't:
- **Don't** return to the cream luxury-editorial look: no italic serif headlines, no row of equal floating cards as the hero.
- **Don't** put an uppercase tracked kicker or eyebrow above headings on storefront surfaces.
- **Don't** use Martian Mono for anything that is not a real figure.
- **Don't** round buttons, inputs, tags, images or panels.
- **Don't** lift cards or sections with hover shadows; only prints and tags cast shadows.
- **Don't** invent figures, testimonials or stock data to fill a tag or a band.
- **Don't** hard-code the six admin-overridable colours; read them through their variables.
