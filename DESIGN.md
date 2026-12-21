---
name: Ismaël Bonneau
description: A résumé and a photo book of trips, laid out on a plain white sheet.
colors:
  paper: "#ffffff"
  ink: "#16191c"
  ink-soft: "#4a5057"
  ink-faint: "#5b6168"
  rule: "#e3e5e8"
  tint: "#f3f4f5"
  accent: "#e0412b"
  accent-text: "#c4351f"
  selection: "#fbd9d3"
  stage-red: "#e0412b"
  stage-blue: "#2366c9"
  stage-green: "#0f8a5f"
  stage-ochre: "#e8a200"
  stage-navy: "#1d3d6b"
  stage-orange: "#f07b1a"
  stage-teal: "#0f9aa0"
  stage-brown: "#9a5b34"
  stage-olive: "#7c9a1a"
  stage-gold: "#c99a00"
typography:
  display:
    fontFamily: "Overpass, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(40px, 7vw, 78px)"
    fontWeight: 900
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Overpass, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(28px, 4vw, 40px)"
    fontWeight: 900
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  dek:
    fontFamily: "Overpass, Helvetica Neue, Arial, sans-serif"
    fontSize: "21px"
    fontWeight: 400
    lineHeight: 1.5
  pull-quote:
    fontFamily: "Overpass, Helvetica Neue, Arial, sans-serif"
    fontSize: "23px"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Overpass, Helvetica Neue, Arial, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.75
  ui:
    fontFamily: "Overpass, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.7
  caption:
    fontFamily: "Overpass, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  figure:
    fontFamily: "Overpass, Helvetica Neue, Arial, sans-serif"
    fontSize: "21px"
    fontWeight: 800
    lineHeight: 1.2
    fontFeature: "\"tnum\" 1"
  mono:
    fontFamily: "Overpass Mono, ui-monospace, Menlo, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  photo: "3px"
spacing:
  gap: "8px"
  gap-phone: "6px"
  gutter: "24px"
  gutter-phone: "16px"
  text: "640px"
  wrap: "1120px"
  block: "52px"
  block-phone: "32px"
components:
  nav-link:
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    padding: "6px 0"
  nav-link-current:
    textColor: "{colors.ink}"
  back-link:
    textColor: "{colors.ink-faint}"
    typography: "{typography.caption}"
  figures-line:
    textColor: "{colors.ink-faint}"
    typography: "{typography.mono}"
    padding: "12px 0"
  photo:
    backgroundColor: "{colors.tint}"
    rounded: "{rounded.photo}"
  photo-caption:
    textColor: "{colors.ink-faint}"
    typography: "{typography.caption}"
  day-line:
    textColor: "{colors.ink-soft}"
    typography: "{typography.mono}"
  ride-map:
    backgroundColor: "{colors.tint}"
    rounded: "{rounded.photo}"
    height: "540px"
  elevation-readout:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.photo}"
    padding: "1px 8px"
---

# Design System: Ismaël Bonneau

<!-- Recorded from the shipped story pages (_layouts/ride.html, _layouts/trip.html and their includes), then extended to the home/CV page (index.html) and the bicycle and travel lists (bicycle/index.html, travel/index.html). Only the projects page is not yet redesigned; see "Legacy, pending redesign" at the end. -->

## Overview

**Creative North Star: "The Photo Book on a White Sheet"**

A trip page is a photo book laid out on plain white paper. The author's own photographs set the pace in exact, uncropped blocks: justified rows, mosaics of one big frame with a stack beside it, and full-bleed openers for panoramas. Above them sits the route, drawn across an OpenStreetMap map with its elevation profile, each stage in its own colour. The type is Overpass, a road-signage grotesque, in heavy black titles over a calm reading column.

Colour comes from two places only: the photographs and the route. The page itself is white, ink and hairlines, with one red accent for links, the current page and the day number. The system refuses the template travel blog (cover hero, centred title, uniform cropped gallery grid) and refuses app chrome (pills, tiles, cards, badges, offset shadows).

**Key Characteristics:**
- White sheet, ink text, 1px hairlines; one red accent.
- Photos never cropped, 3px corners, 8px gutters, broken out of the text column.
- Stage colours live on the map, the elevation profile and the stage list, nowhere else.
- Overpass 900 titles, Overpass 400/600 body; Overpass Mono only for measured figures.
- French chrome on story pages.

## Colors

A white sheet with near-black ink and a single signage red; all other colour is the route's or the photos'.

### Primary
- **Signage Red** (#e0412b): link underlines (2px, 4px offset), link hover, the 3px underline of the current nav item, the "Jour N" in each day line, focus rings (3px outline, 3px offset), and the hover state of the stage list. Its tint (#fbd9d3) is used only for text selection.

### Neutral
- **Paper** (#ffffff): the only page ground.
- **Ink** (#16191c): body text, titles, the 2px header and pager rules, the elevation line and its cursor, map start/end markers.
- **Soft Ink** (#4a5057): dek, day line, secondary prose.
- **Faint Ink** (#5b6168): captions, back link, figure labels, axis labels, footer (6.4:1 on white).
- **Hairline** (#e3e5e8): the rules around the figures line, under each stage, above the footer.
- **Tint** (#f3f4f5): placeholder behind photos and the map while they load; inline code.

### Route stages
Ten stage colours, applied in this order by `assets/js/ride.js` (STAGE_COLORS): red #e0412b, blue #2366c9, green #0f8a5f, ochre #e8a200, navy #1d3d6b, orange #f07b1a, teal #0f9aa0, brown #9a5b34, olive #7c9a1a, gold #c99a00. Stage N uses the same colour on the map polyline (4.5px over an 8px white casing), on its filled area under the elevation line (0.8 opacity), and as the underline of its number in the stage list.

### Named Rules
**The Two Sources Rule.** Colour comes from the photographs and the route. Page chrome stays white, ink and hairline; the accent is the only exception.

**The Stage Thread Rule.** A stage colour appears only where it identifies that stage: map line, elevation fill, stage-number underline. Never as a background, badge or text colour.

**The Trip Colour Rule.** On the bicycle list, colour identifies a trip, not a stage: each ride sets a fixed `color:` in its front matter (from the stage palette, never the accent red), used on its map line, its legend stroke and the first 56px of its entry rule (4px). Adding a trip never recolours the others.

**The Country Colour Rule.** On the travel side, colour identifies a country: each trip may set `color:` (taken from its photographs, at least 4.5:1 on white: Tunisie #1d5fa6, the blue of the doors of Tunis and La Marsa; Ouzbékistan #12808f, the turquoise of the domes; Andalousie #9c5a12, the ochre of the Plaza de España and the Mezquita; Tanger #1e6b45, the green of the mosque carpets and the Moroccan flag). It appears in exactly three places: the native title, the "Jour N" of the story's day lines (replacing the red), and the first 56px of the trip's rule on the travel list. Never as a background, a block or link colour.

**Accent as text.** Small text in the accent (the "Jour N" label, hover states) uses `--accent-text` #c4351f (5.4:1 on white); #e0412b itself is 4.2:1 and stays for underlines, rules and the nav marker.

## Typography

**Display / Body Font:** Overpass (fallback Helvetica Neue, Arial), loaded at 400, 600, 800, 900 and italic 400. A road-signage grotesque: heavy and blunt in titles, plain in text.
**Label-Mono Font:** Overpass Mono 400/600, reserved for measured figures: km, D+, dates, day lines, stage distances, axis labels, the elevation readout.

### Hierarchy
- **Display** (900, clamp(40px, 7vw, 78px), line-height 1.02, -0.025em, max 14em): the trip title, left-aligned.
- **Headline** (900, clamp(28px, 4vw, 40px), line-height 1.02, -0.025em, max 16em): a day's route ("Lille → Amiens") inside the prose.
- **Dek** (400, 21px / 1.5, Soft Ink, max 34em; 18px on phones): the one-line summary under the title.
- **Figure** (800, 21px, tabular numerals, Ink; 18px on phones): the values in the figures line, each followed by its unit in mono Faint Ink.
- **Body** (400, 19px / 1.75 in prose, 17px on phones; page default 18px / 1.7): the narrative column, max 640px.
- **Pull quote** (600, 23px / 1.5): blockquotes in prose, no rule or indent.
- **UI** (600, 15 to 16px): nav, back link, brand (900, 20px), pager titles (800, 20px).
- **Caption** (400, 15px / 1.5, Faint Ink, left-aligned, max 46em): under photo blocks.
- **Mono** (400, 13 to 15px): day line (14px), figures labels (15px), stage distances and pager labels (13px), axis (12px).

### Named Rules
**The Measured Figures Rule.** Mono is for things you could measure with a GPS or a calendar. Prose, captions and headings never use it.

## Layout

Three measures: the text column (640px), the wide measure (1120px), and full bleed (100vw). The header, figures line, map and pager sit on the wide measure; prose sits on the text column; photo blocks break out of the text column to the wide measure (`.pb` is recentred with left 50% / translateX(-50%)), and single panoramas break to full bleed. Page gutter 24px (16px on phones). One breakpoint carries the story pages: 700px.

Story page order: back link, title, dek, figures line (one ruled line), then the map (540px tall, 300px on phones; on trips, the cover photo instead, edge to edge and uncropped on phones), the elevation profile (130px) and the numbered stage list (two columns of at least 300px, one on phones), then the prose with photo blocks, optional Strava embeds, and a pager with previous/next trip above a 2px ink rule. Footer at 120px below.

Vertical rhythm: photo blocks 52px apart (32px on phones); prose headings start 2.6em above (2.2em on phones); day line 8px under its heading and 26px above the text.

### Named Rules
**The Never Crop Rule.** No photo is ever cropped by the site (square plates use crops the author made). Every image carries its aspect ratio (`--ar`) from `_data/photos.yml` and is sized from it: a row gives every photo the same height (flex-grow = ratio × 100) and is capped so portraits stay within min(78vh, 760px); a grid is a stack of such rows; a mosaic solves the stack width so both sides end at exactly the same height (capped at 80vh); a single photo is sized by its shape.

**The Shape Decides Rule.** A single photo with ratio ≥ 1.6 goes full bleed (no radius), ≥ 1 goes wide (capped at ratio × 85vh), anything taller sits in the text column. `fit=` can override.

## Elevation & Depth

Flat. No shadows anywhere in the story system: depth comes from photographs and from hairlines. The only stacked elements are functional overlays on the map and profile: the map hint (white at 92% opacity, 3px radius) and the elevation readout (ink chip, paper text, 3px radius).

## Shapes

One radius, 3px, on photos, the map, the map hint and the elevation readout. Full-bleed photos have no radius. Rules are 1px Hairline (figures line, stage rows, footer) or 2px Ink (under the header, above the pager). Nothing is pill-shaped.

## Components

### Site header and nav
Plain text on a 2px ink rule. Brand at 900 / 20px; nav items 600 / 16px (15px on phones) with 26px gaps. Hover turns red; the current page carries a 3px red underline (inset box-shadow). Nav labels switch to French on French pages (CV, Projets, Voyages, Vélo).

### Back link
"← Tous les voyages à vélo" in Faint Ink, 600 / 15px, no underline; red on hover.

### Figures line
A `dl` on one line between two hairlines: each value in Overpass 800 / 21px tabular, its unit in mono Faint Ink after it (D+ before). The route ("Lille → Marseille") at 600 / 17px. Wraps with 6px × 32px gaps.

### Photo block (signature)
`row.html` (1 to 5 photos), `mosaic.html` (one big photo, 2 or 3 stacked, `side="right"` to mirror), `squares.html` (square plate, see below), `grid.html` (lines of 2, or `cols="3"`, each justified like a row, one gutter apart; an incomplete last line keeps full-line photo size, centred; unchanged on phones) and `pic.html` (one figure with srcset 800/1600 from `tools/build_photos.py` and exact width/height). 8px gutters (6px on phones), 3px radius, Tint placeholder, lazy loaded, caption below in Faint Ink. On phones a row splits into two justified lines (a pair stays side by side unless both are landscapes) and a mosaic stacks the big photo above a row of the stack (with a single stacked photo it follows the pair rule). No lightbox.

### Route map, elevation profile, stage list (signature)
Leaflet 1.9.4 with default OpenStreetMap tiles; each stage a coloured polyline on a white casing; start marker white with ink ring, finish marker ink. The profile below is an ink 1.5px line over stage-coloured fills, with a 1px ink cursor, a mono readout chip and mono min/max/top axis labels. The stage list is numbered in mono 600 / 13px ink, each number underlined 3px in its stage colour (no badges or dots); place names 600, distances mono Faint Ink, 1px hairline between rows. Hovering a stage or its line highlights it (others drop to 0.25 opacity, the chosen line thickens to 7px) and turns its name red.

### Day heading
An h2 with the day's route, then a mono line `<p class="day"><b>Jour N</b> · 126 km</p>`: "Jour N" in red 600 (in the country colour on a trip that sets one), the rest Soft Ink 14px.

### Pager
Previous/next trip on a 2px ink rule: mono 13px label ("Voyage précédent") above an 800 / 20px title.

### Native title (travel)
The trip's name in the country's own language and script, set under the French h1 (left aligned, also for right-to-left scripts) in the country colour and a typeface chosen for that country from `_data/title_fonts.yml`: Reem Kufi 700 for Arabic (تونس, a Kufic that echoes the inscriptions of Kairouan's Great Mosque), Aref Ruqaa 700 for Tanger (طنجة, the everyday Ruqʿa hand of signs, so two Arabic titles never share a face), Ibarra Real Nova 700 for Andalucía (the Spanish printing type of Joaquín Ibarra), Yeseva One for Uzbek Cyrillic (Ўзбекистон), with an optional second form (Oʻzbekiston) in Overpass 600 Soft Ink beside it. Size clamp(30–50px) × the font's scale on the story page, 30px × scale on the list (no second form there). Fonts are loaded only where used, subset to the title's letters (Google Fonts `text=`). The French title stays Overpass 900: the native title is the only per-country typography.

Section titles can be doubled the same way: `<h2>La plage<span class="h2-alt" lang="ar" dir="rtl">الشاطئ</span></h2>` sets the second line in the native-title font and country colour at 0.72em × scale, always on its own line under the French title, left aligned (Tanger, Tunisie, Andalousie, Ouzbékistan in Uzbek Cyrillic; Yeseva One has no Ҳ, so avoid words with it; a name identical in both languages, like Antequera, gets none). For an Arabic or Spanish title the font subset also takes the whole alphabet so these subtitles render. Arabic words inside the text stay in the system Arabic face at 1.12em, marked `<span lang="ar" dir="rtl">`; Spanish words are set in italics, `<i lang="es">`.

### Square plate
`squares.html`: a fixed grid of the author's own square crops for a succession of dishes or objects. 3 columns capped at 900px, with an optional label (Ink 600) and note (Faint Ink) under each photo, or 4 columns at the full wide measure with one caption for the block; 2 and 3 columns on phones. Photos keep their real ratio (the site still never crops), so only author-cropped squares make a regular plate.

### Separator dot
Inline separators in Overpass text (the footer) are a `.sep` span set in Overpass Mono (lines already in mono, like the day line, use a plain dot) with 0.45em on each side: Overpass's own middle dot sits off-centre.

### CV sheet (home page)
A ruled sheet in English. Head: name at 900 / clamp(48–84px), pitch 600 / 24px, a short Soft Ink paragraph, plain underlined contact links (10px vertical padding for touch), and the portrait as an uncropped 300px rectangle on the right (140px above the name on phones). Then a figures line (years, current role, location). Each section starts on a 2px ink rule with its label (900 / 28px) in a 260px left column; entries are hairline-separated two-column rows: title 800 / 19px (employer or school on a second line in Soft Ink 600), text Soft Ink 17px, dates in mono. "Off the clock" is one sentence linking to Projects, Travel and Bicycle trips, with no photos. Prints on one A4 page: a print-only contact line replaces the links, photos and nav are hidden. An A4 page is about 680px wide, so the phone rules also match in print and the print block undoes them.

### Story list (bicycle and travel lists)
French. Title 900 / clamp(44–78px) and a short Soft Ink paragraph, no kicker. The bicycle list opens on one Leaflet map with every ride (each in its trip colour, white casing; mouse: tooltip and click opens the ride; touch: the first tap unlocks panning, a tap on a route opens a small label linking to the ride) and a legend of short coloured strokes with the ride names, rendered by Liquid so it survives a failed map. Hovering or focusing a legend link or an entry thickens that trip on the map. Each entry sits on a 2px ink rule whose first 56px carry the trip colour: left column with the linked title (900), a figures line (km from `_data/rides.yml`, written by `tools/ride_stats.py`; days; the period in mono Soft Ink) and a 2–3 sentence summary (the title and the photo link to the ride; the photo link is out of the tab order); right column the cover photo, uncropped, at most min(560px, 75vh) tall. The travel list adds the native title under each title (in the country font and colour), takes the rule colour from the country, and shows `list_photo` (a 4:3 to 16:9 landscape) when set, else the cover. On phones the photo goes above the text. A trip without a photo takes the full width; empty figures lines are not rendered.

## Do's and Don'ts

### Do:
- **Do** keep the page ground #ffffff and let photos and route stages carry the colour.
- **Do** size every photo from its real aspect ratio; run `tools/build_photos.py` after adding photos so `_data/photos.yml` has it.
- **Do** use 3px corners and 8px gutters on photos (6px on phones), and remove the radius only on full-bleed photos.
- **Do** keep stage colours in STAGE_COLORS order and use them only on the map line, the elevation fill and the stage-number underline.
- **Do** put measured figures (km, D+, dates, "Jour N") in Overpass Mono and everything else in Overpass.
- **Do** write story-page chrome in French.

### Don't:
- **Don't** crop a photo (no `object-fit: cover`, no fixed-ratio frames) or open it in a lightbox.
- **Don't** add pills, tiles, cards, badges, icon chips or offset shadows; this is a book page, not an app.
- **Don't** add kickers or eyebrow labels above titles; the back link and figures line do that job.
- **Don't** use pink, violet or blue/purple gradient backgrounds.
- **Don't** centre the trip title or put it over a cover image.

## Legacy, pending redesign

`assets/css/site.css` still carries rules for the projects page, which is not yet redesigned: the aliases `--cream`, `--cream-deep`, `--white`, `--line`, `--tomato`, `--sun`, `--sky`, `--teal`, `--leaf` and their `-tint` values, `--sec`, `--sec-tint`, `.page-intro`, `.pill`, `.project` (with an offset shadow on phones), and flattened `.btn` (now a plain underlined link) and `.chips` (now a mono list with dot separators). They are not part of this system and must not be reused; replace them when the projects page is redesigned.
