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
   ---

   The story, in Markdown (in French). Photos go between paragraphs; they are never cropped:

   {% include row.html photos="IMG_1234.jpg" caption="Kumano Kodō, early morning" %}

   More text.

   {% include row.html photos="IMG_1240.jpg, IMG_1241.jpg, IMG_1242.jpg" %}

   {% include mosaic.html big="IMG_1250.jpg" stack="IMG_1251.jpg, IMG_1252.jpg" caption="…" %}
   ```

   - `row.html` with **one photo** sizes it by its shape: a panorama (wider than 16:10) runs the full screen width, a landscape gets the wide measure, a portrait stays in the text column. Force it with `fit="bleed"`, `fit="wide"` or `fit="column"`.
   - `row.html` with **2 to 5 photos** puts them side by side at the same height. On a phone they split into two lines.
   - `mosaic.html`: one big photo with 2 or 3 smaller ones stacked beside it, both sides the same height. Best with landscapes in the stack. `side="right"` puts the big one on the right.
   - Day titles: `## Jour 3 · Paris → Orléans, 150 km`.

2. Put the photos in `assets/travel/Japon/`. The card on the Travel page uses `cover`, or the first photo of the folder.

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

It writes 800 px and 1600 px copies to `assets/img/` and records each photo's size in `_data/photos.yml`. Pages serve those copies (the browser picks the right one) and reserve each photo's exact space, so nothing jumps while loading. A photo missing from `_data/photos.yml` still shows, from its original file, but heavier and without its reserved space. Commit `assets/img/` and `_data/photos.yml` with the photos.

## Preview locally (optional)

With Docker:

```
docker run --rm -p 4000:4000 -v "${PWD}:/srv/site" -w /srv/site ruby:3.3-slim sh -c "apt-get update -qq && apt-get install -y -qq build-essential && gem install -N jekyll:3.10.0 kramdown-parser-gfm webrick csv base64 bigdecimal logger && jekyll serve --host 0.0.0.0 --force_polling"
```

Then open http://localhost:4000.
