# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: recruiters and hiring managers who come for the résumé and stay to discover who Ismaël is through his trip stories. They skim the home page quickly, often on a laptop, and judge both competence and personality.

Secondary: friends and family following the trips (mostly on phone), and cyclists or travellers who land on a ride page from a shared link.

## Product Purpose

A personal site that is both Ismaël Bonneau's résumé (ML engineer / data scientist, 5 years, Paris area; LLM fine-tuning and entity–relation extraction) and a presentation of himself: side projects, travel journals and multi-day bicycle trips told as photo stories. Success: a visitor leaves knowing what he does professionally and remembering him as a curious tinkerer who crosses countries by bike and takes good photographs.

## Positioning

Everything on it is first-hand: his own photographs, his own GPX tracks drawn into maps and elevation profiles, his own French narratives, a self-hosted home-server project. No template content.

## Operating Context

Static Jekyll site on GitHub Pages (ismaelbonneau.github.io). Content is written by Ismaël in Markdown (`_rides/*.md`, `_trips/*.md`) with `{% include row.html photos="…" caption="…" %}` photo rows. Photos are iPhone JPEGs (mostly 4:3 / 3:4, other ratios possible from a DSLR), cleaned with `tools/strip_exif.py`; GPX are anonymised with `tools/prepare_gpx.py`. Previewed locally with Docker Jekyll 3.10.

## Capabilities and Constraints

- Must keep `projects/homeserver/` pages (homeserver, privacy, terms): they back a Gmail API OAuth app.
- Responsive; must read well on a smartphone.
- Photos are never cropped; small corner radius; no full-screen lightbox.
- Story pages (rides and trips) in French; résumé / home in English.
- Only GitHub Pages-safe Jekyll plugins; external scripts from cdnjs (Leaflet 1.9.4 with default OpenStreetMap tiles, which the owner likes).
- Résumé confidentiality: no internal model/project/client names; public products SPECTRA and Semantic Studio may be cited.

## Brand Commitments

- No pink or violet tones; no blue/purple gradient backgrounds.
- Colour and joy are wanted (an earlier sober version read "like a newspaper article"), but nothing that feels like an app or a template (tiles, pills, badges, effects).
- Must not feel AI-generated.
- Photos lead on story pages; the photo selection is the owner's and stays.

## Evidence on Hand

- Ride stories with photos and GPX: `_rides/lille-amsterdam.md`, `lille-marseille.md`, `the-seine.md`, `the-loire.md`; photos and GPX in `assets/bicycle/<ride>/`.
- Travel stubs: `_trips/*.md` (no stories or photos yet).
- Profile photo: `assets/profile.jpg`.
- No testimonials, no metrics beyond the résumé facts; do not invent any.

## Product Principles

1. Show, don't claim: photos, routes and real words carry the personality.
2. Photos are never sacrificed: uncropped, large, well aligned, fast to load.
3. Nothing that reads as app or template chrome.
4. Writing stays in the owner's voice and language.

## Accessibility & Inclusion

WCAG AA contrast for text and captions; keyboard-usable map controls; meaningful alt text where possible.
