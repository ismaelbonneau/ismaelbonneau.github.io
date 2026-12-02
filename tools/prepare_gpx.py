"""Turn raw GPX exports (Strava, Komoot, GPS...) into light, privacy-safe GPX for the site.

    python tools/prepare_gpx.py

Reads   _gpx_raw/<trip>/*.gpx           (private: git-ignored, never published)
Writes  assets/bicycle/<trip>/<name>.gpx (published)

For each track it:
  - keeps only latitude, longitude and elevation (drops times, heart rate, cadence, temperature);
  - trims the first and last 500 m so start/end addresses (home, hotel) are not exposed;
  - simplifies the line (Douglas-Peucker, ~4 m tolerance): files go from MB to ~100 KB;
  - stores the full-resolution distance and climbing in the file, so the site shows exact numbers.

Standard library only. Options: --trim METERS, --tolerance METERS.
"""

import argparse
import math
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "_gpx_raw"
OUT = ROOT / "assets" / "bicycle"


def haversine(a, b):
    r, k = 6371008.8, math.pi / 180
    dlat, dlon = (b[0] - a[0]) * k, (b[1] - a[1]) * k
    s = (
        math.sin(dlat / 2) ** 2
        + math.cos(a[0] * k) * math.cos(b[0] * k) * math.sin(dlon / 2) ** 2
    )
    return 2 * r * math.asin(math.sqrt(s))


def read_points(path):
    root = ET.parse(path).getroot()
    pts, name = [], None
    for el in root.iter():
        tag = el.tag.rsplit("}", 1)[-1]
        if tag == "name" and name is None and el.text:
            name = el.text.strip()
        if tag in ("trkpt", "rtept"):
            ele = None
            for c in el:
                if c.tag.rsplit("}", 1)[-1] == "ele" and c.text:
                    ele = float(c.text)
            pts.append((float(el.get("lat")), float(el.get("lon")), ele))
    return name, pts


def stats(pts):
    dist = gain = 0.0
    ref = None
    for i, p in enumerate(pts):
        if i:
            dist += haversine(pts[i - 1], p)
        if p[2] is None:
            continue
        if ref is None:
            ref = p[2]
        elif p[2] - ref >= 5:
            gain += p[2] - ref
            ref = p[2]
        elif ref - p[2] >= 5:
            ref = p[2]
    return dist, gain


def trim(pts, meters):
    if meters <= 0 or len(pts) < 3:
        return pts

    def cut(seq):
        d = 0.0
        for i in range(1, len(seq)):
            d += haversine(seq[i - 1], seq[i])
            if d >= meters:
                return i
        return len(seq) - 1

    a = cut(pts)
    b = len(pts) - cut(pts[::-1])
    return pts[a:b] if b - a > 2 else pts


def simplify(pts, tol):
    """Iterative Douglas-Peucker on a local metric projection."""
    if len(pts) < 3:
        return pts
    lat0 = math.radians(sum(p[0] for p in pts) / len(pts))
    xy = [(p[1] * 111320 * math.cos(lat0), p[0] * 110540) for p in pts]
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        (x1, y1), (x2, y2) = xy[i], xy[j]
        dx, dy = x2 - x1, y2 - y1
        norm = math.hypot(dx, dy) or 1e-9
        best, idx = 0.0, None
        for k in range(i + 1, j):
            x, y = xy[k]
            d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / norm
            if d > best:
                best, idx = d, k
        if idx is not None and best > tol:
            keep[idx] = True
            stack += [(i, idx), (idx, j)]
    return [p for p, k in zip(pts, keep) if k]


def write(path, name, pts, dist, gain):
    def esc(s):
        return (
            s.replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace('"', "&quot;")
        )

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<gpx version="1.1" creator="prepare_gpx.py" xmlns="http://www.topografix.com/GPX/1/1">',
        f"<metadata><desc>distance_m={dist:.0f};gain_m={gain:.0f}</desc></metadata>",
        f"<trk><name>{esc(name or path.stem)}</name><trkseg>",
    ]
    for lat, lon, ele in pts:
        e = f"<ele>{ele:.0f}</ele>" if ele is not None else ""
        lines.append(f'<trkpt lat="{lat:.5f}" lon="{lon:.5f}">{e}</trkpt>')
    lines.append("</trkseg></trk></gpx>")
    path.write_text("\n".join(lines), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    ap.add_argument(
        "--trim",
        type=float,
        default=500,
        help="meters removed at both ends (default 500)",
    )
    ap.add_argument(
        "--tolerance",
        type=float,
        default=4,
        help="simplification tolerance in meters (default 4)",
    )
    args = ap.parse_args()

    files = sorted(RAW.glob("*/*.gpx"))
    if not files:
        sys.exit(f"No GPX found in {RAW}/<trip>/")
    for src in files:
        name, pts = read_points(src)
        if len(pts) < 2:
            print(f"skip {src} (no points)")
            continue
        dist, gain = stats(pts)
        light = simplify(trim(pts, args.trim), args.tolerance)
        dst = OUT / src.parent.name / src.name
        dst.parent.mkdir(parents=True, exist_ok=True)
        write(dst, name, light, dist, gain)
        print(
            f"{src.parent.name}/{src.name}: {dist / 1000:.1f} km, +{gain:.0f} m, "
            f"{len(pts)} -> {len(light)} points, {src.stat().st_size // 1024} KB -> {dst.stat().st_size // 1024} KB"
        )


if __name__ == "__main__":
    main()
