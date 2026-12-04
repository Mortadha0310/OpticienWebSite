---
name: Votre opticien
description: Le Miroir. The boutique's fitting mirror, where frames are tried on a face, with silvered ground, a dark tain backing and one anti-reflective blue.
colors:
  paper: "#eef0f2"
  sand: "#e2e6ea"
  white: "#ffffff"
  ink: "#0f1216"
  stone: "#58606b"
  line: "#d5dae0"
  accent: "#2b44e8"
  accent-ink: "#1f33b8"
  tint: "#e3e8ff"
  tain: "#0f1216"
  tain-raised: "#1a1f26"
  on-tain: "#f3f5f8"
  on-tain-muted: "#a7afba"
  danger: "#c2362b"
  success: "#1f7a4d"
typography:
  display-xl:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 7vw, 5.75rem)"
    fontWeight: 760
    lineHeight: 0.95
    letterSpacing: "-0.045em"
  display-lg:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 4.4vw, 3.75rem)"
    fontWeight: 740
    lineHeight: 1
    letterSpacing: "-0.04em"
  display-md:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 2.6vw, 2.4rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  display-sm:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.7vw, 1.5rem)"
    fontWeight: 680
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  title:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "\"ss01\""
  ui:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    letterSpacing: "-0.01em"
  small:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    letterSpacing: "0em"
  figure:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 560
    letterSpacing: "0.01em"
    fontFeature: "\"tnum\", \"ss01\""
  micro:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
  badge:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
rounded:
  check: "5px"
  field: "10px"
  media: "12px"
  panel-sm: "16px"
  panel: "24px"
  panel-lg: "28px"
  band: "32px"
  pill: "9999px"
  oval: "50%"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3.5rem)"
  header: "68px"
  container: "1520px"
  section: "80px"
  section-md: "112px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.white}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-accent-hover:
    backgroundColor: "{colors.accent-ink}"
  button-outline:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-lg:
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "52px"
  button-sm:
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "36px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.field}"
    padding: "0 14px"
    height: "44px"
  chip-choice:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  chip-choice-selected:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.accent-ink}"
  segment-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    height: "48px"
  product-card:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.panel-sm}"
    padding: "8px"
  product-card-media:
    backgroundColor: "{colors.sand}"
    rounded: "{rounded.media}"
  panel:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.panel}"
    padding: "24px"
  tain-band:
    backgroundColor: "{colors.tain}"
    textColor: "{colors.on-tain}"
    padding: "112px 0"
  mirror-frame:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.oval}"
    padding: "12px"
---

# Design System: Votre opticien

## Overview

**Creative North Star: "Le Miroir"**

The site is the boutique's fitting mirror. Frames are tried on a face before they are shown in a grid: the first viewport and the try-on page both stand an oval mirror on its stand, a photographed model (Femme or Homme, chosen from the frame's gender; or the visitor's own face) inside it, and the frame's real photographic cut-out sitting on the eyes. Everything else is the shop around that mirror: silvered pale ground, white panels set on it like display trays, and the dark tain (the mirror's backing) used for full-width bands and the footer.

The register is clean, bright and precise. One accent only, "bleu verre", the blue of an anti-reflective coating, carries every action, focus and selection. Type is a single grotesk set tight and bold for display and plain for reading; numbers that are measurements, references or prices use the same face in tabular figures, never a monospace costume. Density is moderate: generous section rhythm, compact information inside panels.

Motion is quiet and never hides content. The mirror rises a few pixels and a single reflection sweeps across its glass when it appears; a newly chosen frame drops onto the face; scroll reveals settle content that is already visible from the first paint. Reduced motion collapses all of it.

**Key Characteristics:**
- The oval mirror on a stand is the signature container (home hero, /essayage stage).
- Silvered ground (paper), white panels, dark tain bands with hairline rows.
- One accent (bleu verre) for actions, focus, selection; tint for selected fills.
- Schibsted Grotesk only; tabular figures for the frame code, prices and counts.
- Pill actions, 12px media corners, 16–32px rounded panels.
- Every product carries its frame code: lens □ bridge temple.

## Colors

A cool, silvered neutral field with one saturated blue and one near-black that doubles as the mirror's tain.

### Primary
- **Bleu Verre** (accent): primary calls to action ("Essayer sur mon visage"), focus outlines, selected borders, the try-on action on product cards, slider fills, link underlines (2px decoration under brand and "see all" links).
- **Deep Bleu Verre** (accent-ink): hover state of accent buttons; text on tint (selected chips, "Conseillée" badge, demo notice).
- **Lens Tint** (tint): selected chip fill, the 3px selection ring around active frame chips, text selection, the demo-notice strip.

### Neutral
- **Silvered Paper** (paper): page ground and theme colour; the well behind frame drawings inside chips.
- **Deep Silver** (sand): photo wells behind product images, ghost/subtle button hover.
- **Panel White** (white): cards, panels, inputs, the mirror's rim, secondary pill buttons.
- **Ink** (ink): text, primary (dark) buttons, the selected state of segmented controls (camera / photo / mannequin).
- **Stone** (stone): secondary text, captions, hints, long-form prose.
- **Hairline** (line): every 1px border and divider on the light ground; input strokes.

### Tain (dark surfaces)
- **Tain** (tain): the mirror's dark backing; full-width bands (services) and the footer. Same value as ink by design.
- **Raised Tain** (tain-raised): panels set on a tain band (a-propos value cards).
- **On-Tain** (on-tain) / **Muted On-Tain** (on-tain-muted): text on tain; muted for intros, body copy and footer column labels. Hairline rows on tain use white at 12% (`--tain-line`).

### Status
- **Danger** (danger): field errors, destructive buttons. **Success** (success): the privacy shield in the try-on, in-stock dot.

### Named Rules
**The One Blue Rule.** Bleu verre is the only chromatic colour in the interface. It marks what can be pressed or what is selected; it is never a decorative fill, a background band or a heading colour. Colour on the page otherwise comes from the frames themselves.

**The Admin-Overridable Rule.** paper, sand, ink, stone, accent and line are CSS variables the store owner can override from the admin theme. Build with the variables, never with their literal hex, so an override reaches every surface.

## Typography

**Display Font:** Schibsted Grotesk (with ui-sans-serif, system-ui)
**Body Font:** Schibsted Grotesk
**Figures:** Schibsted Grotesk with tabular numerals (`tnum`) and `ss01`

**Character:** One newsy grotesk doing everything: heavy, tightly tracked, normal-case display that reads like a shop sign; a plain, slightly compact body; and the same face in tabular figures for measurements so numbers line up without changing voice.

### Hierarchy
- **Display XL** (760, clamp(2.75rem, 7vw, 5.75rem), 0.95, -0.045em): the hero headline and every page title (PageIntro). Max about 13ch in the hero.
- **Display LG** (740, clamp(2.1rem, 4.4vw, 3.75rem), 1, -0.04em): section headings, product name on the product page, the footer statement.
- **Display MD** (700, clamp(1.6rem, 2.6vw, 2.4rem), 1.05, -0.03em): secondary headings inside sections.
- **Display SM** (680, clamp(1.25rem, 1.7vw, 1.5rem), 1.15, -0.02em): panel headings ("Votre forme de visage", "Montures à essayer"), service row titles.
- **Lead** (400, 1.0625rem, 1.65): section intros, page descriptions, long-form prose (max 68ch, stone).
- **Title** (600, 1.0625rem): frame name under the mirror, prominent item names.
- **Body** (400, 1rem, about 1.6): running text; product card names are 1rem at 600, -0.01em.
- **UI** (600, 0.9375rem, -0.01em): buttons, inputs, nav links, "see all" links, product meta lines.
- **Small** (0.875rem): chips, small buttons, card prices, captions under the hero actions.
- **Label** (500, 0.8125rem, no tracking, normal case): form labels, footer column labels, hints, field errors, the card's "Essayer" pill.
- **Figure** (560, 0.8125rem, 0.01em, tabular): frame codes, references, prices, counts. Sized up to 0.9375rem where a price or code is the item's main fact.
- **Micro** (0.75rem): frame shape and price lines in try-on chips, the demo-notice strip, "prix d'exemple".
- **Badge** (600, 0.6875rem): pill badges such as "Conseillée".

### Named Rules
**The Frame Code Rule.** Every frame shows its measurements as `lens□bridge temple` (for example `53□18 145`) in tabular figures, on product cards, the product page, the hero caption and the try-on panel. It is the product's fingerprint, not decoration; when the measurements are missing, the reference takes its place.

**The No Costume Rule.** Figures are the body face in tabular numerals. No monospace, no letterspaced uppercase labels; labels are normal-case at 0.8125rem.

## Layout

A 12-column grid inside a centred container (max 1520px) with a fluid gutter of clamp(1.25rem, 4vw, 3.5rem). The header is fixed at 68px, frosted silver (paper at 86% with backdrop blur), hides on scroll down past 480px and returns on scroll up; content clears it with `calc(var(--header-h) + …)`.

The hero splits 6/6 (7/5 at xl): headline, one sentence, two pill actions on the left; the mirror, its caption and four frame chips on the right. On mobile the headline and actions come first and the mirror sits right under them at about 15rem wide. Page intros put the display title across 8 columns with a one-line description in the remaining 4, ending on a hairline. The try-on page splits 7/5: the mirror (sticky on desktop) on the left; the selected-frame panel, face-shape chips and frame grid on the right.

Sections breathe at 80px vertical padding, 112px from md. Panels use 20–24px internal padding; product cards 8px around the media with 14px above the text.

## Elevation & Depth

Mostly flat and tonal: white panels on silvered paper, tain bands under both. Shadows are soft, long and low-opacity, tinted with ink; they lift only the mirror, accent buttons and cards on hover. No hard or offset shadows.

### Shadow Vocabulary
- **Mirror lift** (`0 40px 70px -40px rgb(15 18 22 / 0.55), 0 2px 4px rgb(15 18 22 / 0.08)`): the mirror's white rim, in the hero and on /essayage.
- **Card hover** (`0 24px 44px -30px rgb(15 18 22 / 0.4)`): product, collection and brand cards on hover only.
- **Accent glow** (`0 8px 18px -10px rgb(43 68 232 / 0.9)`; hero CTA `0 14px 30px -14px rgb(43 68 232 / 0.8)`): under accent pill buttons.
- **Selection ring** (`0 0 0 3px var(--tint)`): with an accent border on the active frame chip.
- **Frame on face** (`drop-shadow(0 5px 5px rgb(0 0 0 / 0.22))`): the frame cut-out (or drawn fallback) sitting on the model or photo.

### Named Rules
**The Silvered Glass Rule.** The mirror's glass is a soft top light over a pale silver gradient (radial white at 30% 0%, then #f6f7f9 to #e3e7ec). That glass is reserved for the mirror; other surfaces stay flat white or sand.

## Shapes

Soft, rounded and consistent. Actions are full pills. Media (product photos, frame wells) use 12px corners; cards use 16px; panels 24px; large feature panels 28px; the widest feature bands 32px. Fields are 10px, checkboxes 5px. The one non-rectangular form is the oval: the mirror is a full 50% ellipse with the mannequin's proportions, framed by a 12px white rim and set on a short silver stem and a pill-shaped foot.

Catalogue photography: every frame has two packshots (face, trois-quarts) on one shared cool studio backdrop (#E4E8EC with a soft vignette), plus a transparent try-on cut-out (1280×480, lens centres at x=380/900, y=232; clear lenses fully transparent, sun lenses tinted). Product cards show one status badge at most (new, then sale, then best-seller); the product page shows them all and, above its CTAs, a small oval mirror with the matching model wearing the frame. Brand cards lead with two packshots of that brand (hover swaps them). Prices are set in Tunisian dinars, written `1 290 DT`.

Frames are drawn, not photographed, when no cut-out exists: an SVG front view generated from shape, colour and lens data in a 320×120 viewBox with lens centres 130 units apart, scaled so lens + bridge is about 68mm against a 63mm pupil distance (FRAME_FIT = 68/63).

## Components

### Buttons
- **Shape:** full pill (9999px); heights 36px (sm), 44px (md), 52px (lg); hero actions 48px, 56px from sm.
- **Primary (ink):** ink fill, white UI text; hover to a slightly lifted ink.
- **Accent:** bleu verre fill, white text, accent glow; hover to accent-ink. The one action per view that starts a try-on or contacts the store.
- **Outline:** white fill, 1px ink/20 border; hover deepens the border to ink/40.
- **On tain:** accent pill plus outline pill in on-tain/25-30.
- **Press:** scale to 0.98. Icons from a single line-icon set at 1.05em.

### Chips
- **Face-shape chips:** 40px pill, white with hairline border, 0.875rem semibold. Selected: accent border, tint fill, accent-ink text and a check.
- **Segmented source control (camera / photo / mannequin):** three 48px pills; the selected one fills with ink. Ink, not accent, because it picks a mode, not an item.
- **Frame chips:** white 16px tiles holding the drawn frame on a paper well; selected: accent border plus the 3px tint ring. In the hero, four chips swap the frame on the mannequin.

### Cards / Containers
- **Product card:** white, 16px corners, 8px inset; 4:5 photo well in sand at 12px corners, second view cross-fades and the photo eases to 1.03 on hover. Top-right round quick-view and WhatsApp buttons appear on hover; bottom-left a white "Essayer" pill turns accent on card hover. Below: name (1rem semibold), brand, price, stock, and the frame code in figures.
- **Panels:** white at 24px (try-on selected frame, FAQ, empty states); 28–32px for feature panels.
- **Shadow strategy:** see Elevation; flat at rest.

### Inputs / Fields
- **Style:** 44px, white, 1px hairline stroke, 10px corners, 0.9375rem.
- **Focus:** border turns accent; global focus-visible is a 2px accent outline offset 3px.
- **Error / Disabled:** danger border and a 0.8125rem danger message; disabled at 50% opacity.
- **Toggles:** checkbox and switch fill with accent when on.

### Navigation
- Fixed frosted header with logo, UI-weight links, search and WhatsApp icon buttons, and a persistent accent pill "Essayer sur mon visage". Link underlines draw in from the left (1px). Mobile: centred logo, menu button on the left opening a sheet.
- **Footer:** tain, a display-lg statement with accent and outline pills, then label-headed columns separated by 12% white hairlines.

### Tain Band with Hairline Rows
A full-width tain section: heading and intro in on-tain / on-tain-muted on the left, and on the right a list whose rows are separated by 1px tain hairlines, each with a line drawing, a display-sm title and a muted description.

### The Fitting Mirror (signature)
An oval of mirror glass with the mannequin's proportions inside a white 12px rim (mirror-lift shadow), on a silver stem and foot. It holds a studio portrait (femme or homme, switched by a small pill seated on the rim's lower edge, pupils aligned to a fixed eye grid so no detection is needed), the visitor's camera feed or photo (processed on-device), and the frame placed from eye landmarks; on /essayage the frame can be dragged, scaled and rotated, with sliders for size, tilt and height. A caption under it gives name, brand · shape, frame code and price.
- **Motion:** the mirror rises 16px over 1s on appearance; one reflection sweep (a 105° white band) crosses the glass once, 1.8s after a 0.4s delay; a newly chosen frame drops 24–28px into place over 0.6s while the old one fades in 0.15s. All on ease-out-expo (cubic-bezier(0.16, 1, 0.3, 1)).

## Do's and Don'ts

### Do:
- **Do** use the oval mirror as the container wherever a frame is shown on a face.
- **Do** show the frame code (lens □ bridge temple) in tabular figures on every product surface.
- **Do** keep bleu verre for actions, focus and selection only; use tint plus accent-ink for selected fills.
- **Do** make every action a pill, every product photo a 12px well on a white card.
- **Do** separate rows with 1px hairlines (line on paper, 12% white on tain).
- **Do** keep content visible from the first paint: reveals settle content a few pixels; they never fade it in from nothing.
- **Do** respect prefers-reduced-motion: animations and transitions collapse to 0.01ms.
- **Do** reference colours through their CSS variables so admin theme overrides apply.

### Don't:
- **Don't** add a second accent colour or use the blue as a background band.
- **Don't** use monospace or letterspaced uppercase labels for figures or metadata.
- **Don't** put a small label line (kicker) above headings; sections open on the heading itself.
- **Don't** use hard, offset or dark heavy shadows; depth is soft and ink-tinted.
- **Don't** play the reflection sweep more than once, or animate the frame continuously.
- **Don't** reuse the earlier looks: cream editorial serif or the green workbench (bench green, brass, cutting mat, workshop tags).
