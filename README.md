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

   The story, in Markdown. Photos go between paragraphs, 1 to 4 per row:

   {% include row.html photos="IMG_1234.jpg" caption="Kumano Kodō, early morning" %}

   More text.

   {% include row.html photos="IMG_1240.jpg, IMG_1241.jpg, IMG_1242.jpg" %}
   ```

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

## Photos

**Remove metadata before committing** (GPS position, date, phone model):

```
python tools/strip_exif.py           # cleans every photo under assets/
python tools/strip_exif.py --check   # just lists photos that still carry metadata
```

It is lossless and keeps the orientation and colour profile. Run it again whenever you add photos; clean files are left as they are.

Resize before committing: about 2000 px on the long side, JPEG quality ~80. Camera originals (5–15 MB each) make pages slow and bloat the repository. On Windows, PowerToys Image Resizer does it from the Explorer right-click menu.

## Preview locally (optional)

With Docker:

```
docker run --rm -p 4000:4000 -v "${PWD}:/srv/site" -w /srv/site ruby:3.3-slim sh -c "apt-get update -qq && apt-get install -y -qq build-essential && gem install -N jekyll:3.10.0 kramdown-parser-gfm webrick csv base64 bigdecimal logger && jekyll serve --host 0.0.0.0 --force_polling"
```

Then open http://localhost:4000.
