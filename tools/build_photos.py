"""Make light versions of the site's photos and record their sizes.

    python tools/build_photos.py

For every photo in assets/bicycle/<trip>/ and assets/travel/<trip>/ it writes
  assets/img/<section>/<trip>/<name>-800.jpg and -1600.jpg   (smaller if the original is smaller)
and records each photo in _data/photos.yml (width, height, aspect ratio, versions).

The story pages then serve these light versions (srcset) instead of the
originals, and reserve each photo's exact space so nothing jumps while loading.
Run it after adding or removing photos (after tools/strip_exif.py). Unchanged
photos are skipped. Requires Pillow:  pip install Pillow

Travel originals are not published: once processed, the script moves them from
assets/travel/<trip>/ to _photos_src/travel/<trip>/ (git-ignored, never built by
Jekyll). Pages still name them by their assets/travel/... path, which is only a
key into _data/photos.yml. To drop a photo, delete its original from
_photos_src/: its light versions go at the next run. If a whole
_photos_src/<section>/<trip>/ folder is missing (originals deleted to save space),
that trip's light versions and entries are kept as they are.
"""

import re
import shutil
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Pillow is required: pip install Pillow")

ROOT = Path(__file__).resolve().parent.parent
SECTIONS = ["bicycle", "travel"]
OUT = ROOT / "assets" / "img"
DATA = ROOT / "_data" / "photos.yml"
WIDTHS = [800, 1600]
EXT = {".jpg", ".jpeg", ".png", ".webp"}
SRC = ROOT / "_photos_src"   # where unpublished originals live
MOVE = {"travel"}            # sections whose originals leave assets/ once processed


def old_entries():
    """Entries of the current photos.yml, as {key: list of its lines}."""
    out, key = {}, None
    if DATA.exists():
        for line in DATA.read_text(encoding="utf-8").splitlines():
            m = re.match(r'^"(.+)":$', line)
            if m:
                key = m.group(1)
                out[key] = [line]
            elif key and line.startswith("  "):
                out[key].append(line)
    return out


def sources(section):
    """(original file, key path) for every photo of a section, in assets/ or _photos_src/."""
    found = {}
    for base in (SRC / section, ROOT / "assets" / section):
        if base.is_dir():
            for f in base.glob("*/*"):
                if f.suffix.lower() in EXT:
                    found["/assets/" + section + "/" + f.parent.name + "/" + f.name] = f
    return sorted((f, k) for k, f in found.items())


def main():
    entries = []
    made = 0
    keep = set()
    moves = []
    for section in SECTIONS:
        for src, rel in sources(section):
            stem = src.stem
            outdir = OUT / section / src.parent.name
            with Image.open(src) as im:
                im = ImageOps.exif_transpose(im)
                w, h = im.size
                icc = im.info.get("icc_profile")
                versions = []
                for target in WIDTHS:
                    tw = min(target, w)
                    if versions and tw == versions[-1]:
                        continue
                    versions.append(tw)
                    dst = outdir / f"{stem}-{target}.jpg"
                    if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
                        continue
                    outdir.mkdir(parents=True, exist_ok=True)
                    th = round(h * tw / w)
                    small = im.convert("RGB").resize((tw, th), Image.LANCZOS)
                    small.save(dst, "JPEG", quality=82, optimize=True, progressive=True,
                               **({"icc_profile": icc} if icc else {}))
                    made += 1
            names = [f"{stem}-{t}.jpg" for t in WIDTHS][: len(versions)]
            keep.update(outdir / n for n in names)
            entries.append((rel, w, h, "/" + (outdir.relative_to(ROOT)).as_posix() + "/", versions, names))
            if section in MOVE and SRC not in src.parents:
                moves.append((src, SRC / section / src.parent.name / src.name))

    # trips whose originals folder is gone entirely: keep their light versions and entries
    kept = []
    seen = {e[0] for e in entries}
    for key, lines in old_entries().items():
        _, _, section, trip, _ = key.split("/", 4)
        if key in seen or section not in MOVE or (SRC / section / trip).is_dir():
            continue
        if (ROOT / "assets" / section / trip).is_dir() and any(
                f.suffix.lower() in EXT for f in (ROOT / "assets" / section / trip).iterdir()):
            continue
        srcs = re.findall(r'src: "/(.+?)"', "\n".join(lines))
        if srcs and all((ROOT / s).exists() for s in srcs):
            kept.append(lines)
            keep.update(ROOT / s for s in srcs)

    removed = 0
    for section in SECTIONS:  # only the generated folders: assets/img also holds the profile photos
        for f in (OUT / section).glob("*/*.jpg"):
            if f not in keep:
                f.unlink()
                removed += 1

    lines = ["# Generated by tools/build_photos.py; do not edit by hand.",
             "# key: original photo path; w/h: original size; r: width/height; v: light versions."]
    for lines_ in kept:
        lines.extend(lines_)
    for rel, w, h, d, versions, names in entries:
        lines.append(f'"{rel}":')
        lines.append(f"  w: {w}")
        lines.append(f"  h: {h}")
        lines.append(f"  r: {w / h:.4f}")
        lines.append(f"  ir: {h / w:.4f}")
        lines.append("  v:")
        for vw, n in zip(versions, names):
            lines.append(f'    - {{ w: {vw}, src: "{d}{n}" }}')
    DATA.parent.mkdir(exist_ok=True)
    DATA.write_text("\n".join(lines) + "\n", encoding="utf-8")

    for src, dst in moves:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(src), str(dst))
    if moves:
        print(f"{len(moves)} travel originals moved to {SRC.relative_to(ROOT)}/ (not published).")
    print(f"{len(entries) + len(kept)} photos recorded in {DATA.relative_to(ROOT)}, {made} light versions written, {removed} stale ones removed.")


if __name__ == "__main__":
    main()
