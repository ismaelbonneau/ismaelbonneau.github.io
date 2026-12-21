# ismaelbonneau.github.io

Personal site: resume, projects, travel journal, bicycle trips. Built by GitHub Pages with Jekyll (no build step on your side: push and it deploys).

## Where things live

| What | File |
|---|---|
| Resume (home page) | `index.html` |
| Name, location, GitHub / LinkedIn / email links | `_config.yml` → `author` |
| Profile picture | `assets/profile.jpg` |
| Projects | `_data/projects.yml` |
| Trips | `_trips/*.md` + photos in `assets/travel/<folder>/` |
| Bicycle trips | `_rides/*.md` + GPX and photos in `assets/bicycle/<folder>/` |
| Styles / scripts | `assets/css/site.css`, `assets/js/` |
| Homeserver OAuth pages (Gmail API) | `projects/homeserver/*.html`, standalone, URLs must not change |

## Add a trip

1. Create `_trips/japan.md` (the file name becomes the URL: `/travel/japan/`):

   ```markdown
   ---
   title: Japan
   country: Japan
   period: "October 2025"
   date: 2025-10-01
   summary: "Two weeks between Tokyo and the Kii peninsula."
   photos_dir: /assets/travel/Japon/
   cover: /assets/travel/Japon/IMG_1200.jpg   # optional big photo under the title
   list_photo: /assets/travel/Japon/IMG_1300.jpg   # optional landscape (4:3 to 16:9) for the Travel list
   title_alt: "日本"            # optional: the title in the country's language, under the French one
   title_alt_lang: ja           # its language (ar, fa, he are set right to left)
   title_alt_font: "…"          # a font listed in _data/title_fonts.yml
   title_alt_sub: ""            # optional second form, smaller (e.g. Latin spelling)
   color: "#1d5fa6"             # the country colour: native title, "Jour N", the rule on the list
   ---

   The story, in Markdown (in French). Photos go between paragraphs; they are never cropped:

   {% include row.html photos="IMG_1234.jpg" caption="Kumano Kodō, early morning" %}

   More text.

   {% include row.html photos="IMG_1240.jpg, IMG_1241.jpg, IMG_1242.jpg" %}

   {% include mosaic.html big="IMG_1250.jpg" stack="IMG_1251.jpg, IMG_1252.jpg" caption="…" %}

   {% include grid.html photos="IMG_1260.jpg, IMG_1261.jpg, IMG_1262.jpg, IMG_1263.jpg" caption="…" %}

   {% include squares.html photos="IMG_1270.jpg, IMG_1271.jpg, IMG_1272.jpg" labels="Ramen|Onigiri|Mochi" notes="Tokyo|Nara|" caption="À table" %}
   ```

   A section title can carry the same native line: `<h2>La plage<span class="h2-alt" lang="ar" dir="rtl">الشاطئ</span></h2>`. A word in Arabic inside the text: `<span lang="ar" dir="rtl">المدينة</span>`.

   - `row.html` with **one photo** sizes it by its shape: a panorama (wider than 16:10) runs the full screen width, a landscape gets the wide measure, a portrait stays in the text column. Force it with `fit="bleed"`, `fit="wide"` or `fit="column"`.
   - `row.html` with **2 to 5 photos** puts them side by side at the same height. On a phone they split into two lines, except a pair, which stays side by side unless both photos are landscapes (same for a `mosaic.html` with a single stacked photo). Add `phone="stack"` to a pair (`row.html` or `mosaic.html`) to show it one above the other, each at full width.
   - `mosaic.html`: one big photo with 2 or 3 smaller ones stacked beside it, both sides the same height. Best with landscapes in the stack. `side="right"` puts the big one on the right.
   - `grid.html`: photos in lines of 2 (or `cols="3"`), each line at one height, so each photo stays big. Stays 2 per line on a phone. Works with any count: a lone last photo keeps the same size as the others, centred.
   - `squares.html`: a plate of square photos (dishes, objects), 3 per line with an optional label and note under each, or `cols="4"` for a tight plate with one caption. Crop the photos square yourself first: the site never crops, so a photo that is not square keeps its shape.
   - Day titles: `## Jour 3 · Paris → Orléans, 150 km`.

2. Put the photos in `assets/travel/Japon/`, then run the two photo scripts below. The Travel list shows `list_photo`, else `cover`. Travel originals are not published: `build_photos.py` moves them to `_photos_src/travel/Japon/` (git-ignored) once their light versions exist, and pages keep naming them by their `assets/travel/...` path.

   A native-title font is added once to `_data/title_fonts.yml` (its Google Fonts name, CSS stack, weight and a size scale); pages download only the letters of the titles that use it. Pick a country colour from the photos, at least 4.5:1 on white.

## Add a bicycle trip

1. Drop the raw GPX exports (Strava, Komoot...) in `_gpx_raw/<trip>/`. That folder is git-ignored: raw files hold timestamps, heart rate and your exact start point.
2. Run `python tools/prepare_gpx.py`. It writes light, anonymised copies (500 m trimmed at each end, ~50x smaller) to `assets/bicycle/<trip>/`, keeping the exact distance and climbing.
3. Create `_rides/<trip>.md` like a trip, plus:

```yaml
from: Lille
to: Amsterdam
days: 3
photos_dir: /assets/bicycle/lille-amsterdam/
gpx: [day-1.gpx, day-2.gpx, day-3.gpx]   # relative to photos_dir, one per stage
strava_activities: []                     # optional Strava activity ids
```

Each stage gets its own colour on the map and a line under it with its distance and climbing.

Then run `python tools/ride_stats.py` (again after any GPX change). It writes each trip's distance, climbing and map area to `_data/rides.yml`, which the bicycle list reads: distances show without JavaScript and the overview map opens on the right area. A trip missing from that file still appears, just without its km.

## Photos

**Remove metadata before committing** (GPS position, date, phone model):

```
python tools/strip_exif.py           # cleans every photo under assets/
python tools/strip_exif.py --check   # just lists photos that still carry metadata
```

It is lossless and keeps the orientation and colour profile. Run it again whenever you add photos; clean files are left as they are.

Resize before committing: about 2000 px on the long side, JPEG quality ~80. Camera originals (5–15 MB each) bloat the repository. On Windows, PowerToys Image Resizer does it from the Explorer right-click menu.

**Then build the light versions** (needs `pip install Pillow`):

```
python tools/build_photos.py
```

It writes 800 px and 1600 px copies to `assets/img/` and records each photo's size in `_data/photos.yml`. Pages serve those copies (the browser picks the right one) and reserve each photo's exact space, so nothing jumps while loading. A photo missing from `_data/photos.yml` still shows, from its original file, but heavier and without its reserved space (travel photos have no published original, so run the script). Commit `assets/img/` and `_data/photos.yml` with the photos.

Travel originals live in `_photos_src/travel/<folder>/`, outside the site. To remove a photo, delete its original there and run the script again. If you delete a whole `_photos_src/travel/<folder>/` to save space, the script keeps that trip's light versions as they are (but you can no longer rebuild them).

## Preview locally (optional)

With Docker:

```
docker run --rm -p 4000:4000 -v "${PWD}:/srv/site" -w /srv/site ruby:3.3-slim sh -c "apt-get update -qq && apt-get install -y -qq build-essential && gem install -N jekyll:3.10.0 kramdown-parser-gfm webrick csv base64 bigdecimal logger && jekyll serve --host 0.0.0.0 --force_polling"
```

Then open http://localhost:4000.
