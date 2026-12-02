"""Remove metadata (GPS position, date, camera/phone model...) from the site's photos.

    python tools/strip_exif.py            # clean every photo under assets/
    python tools/strip_exif.py --check    # only list photos that still carry metadata
    python tools/strip_exif.py some/folder photo.jpg

Lossless: the image itself is not re-encoded, only metadata blocks are dropped.

JPEG: removes EXIF (GPS, dates, device...), XMP, IPTC, comments and the extra
images iPhones append after the photo (HDR gain map, depth...), which carry
their own metadata. Keeps only:
  - the orientation flag, so photos are not shown rotated;
  - the ICC colour profile, so colours stay right (iPhone photos are Display P3).
PNG: removes eXIf and text chunks.

Run it before committing new photos. Already clean files are left untouched.
Standard library only.
"""

import argparse
import struct
import sys
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JPEG_EXT = {".jpg", ".jpeg"}
PNG_EXT = {".png"}


# ---------------------------------------------------------------- JPEG

def exif_orientation(payload):
    """Orientation (1-8) from an APP1 Exif payload, or None."""
    try:
        tiff = payload[6:]
        end = {b"MM": ">", b"II": "<"}[tiff[:2]]
        ifd = struct.unpack(end + "I", tiff[4:8])[0]
        (count,) = struct.unpack(end + "H", tiff[ifd:ifd + 2])
        for k in range(count):
            e = ifd + 2 + 12 * k
            tag, typ = struct.unpack(end + "HH", tiff[e:e + 4])
            if tag == 0x0112 and typ == 3:
                return struct.unpack(end + "H", tiff[e + 8:e + 10])[0]
    except (KeyError, struct.error, IndexError):
        pass
    return None


def minimal_exif(orientation):
    """An APP1 segment holding nothing but the orientation tag."""
    tiff = (
        b"MM\x00\x2a" + struct.pack(">I", 8)            # header, IFD0 at offset 8
        + struct.pack(">H", 1)                           # one entry
        + struct.pack(">HHIHH", 0x0112, 3, 1, orientation, 0)
        + struct.pack(">I", 0)                           # no next IFD
    )
    payload = b"Exif\x00\x00" + tiff
    return b"\xff\xe1" + struct.pack(">H", len(payload) + 2) + payload


def keep_segment(marker, payload):
    if marker == 0xE0:                                   # APP0 JFIF
        return payload.startswith(b"JFIF\x00")
    if marker == 0xE2:                                   # APP2: ICC profile only (drop MPF, HDR)
        return payload.startswith(b"ICC_PROFILE\x00")
    if 0xE1 <= marker <= 0xEF or marker == 0xFE:         # other APPn, comments
        return False
    return True                                          # image data: tables, frame, scans


def clean_jpeg(data):
    """Return (cleaned bytes, list of removed things)."""
    if data[:2] != b"\xff\xd8":
        raise ValueError("not a JPEG")
    out = [b"\xff\xd8"]
    removed = []
    orientation = None
    i, n = 2, len(data)
    while i < n:
        if data[i] != 0xFF:
            raise ValueError(f"bad marker at byte {i}")
        marker = data[i + 1]
        if marker == 0xFF:                               # fill byte
            i += 1
            continue
        if marker == 0xD9:                               # end of image: drop anything after
            out.append(b"\xff\xd9")
            if i + 2 < n:
                removed.append(f"{(n - i - 2) // 1024} KB appended after the image")
            break
        if 0xD0 <= marker <= 0xD7 or marker == 0x01:     # markers without length
            out.append(data[i:i + 2])
            i += 2
            continue
        (length,) = struct.unpack(">H", data[i + 2:i + 4])
        seg = data[i:i + 2 + length]
        payload = data[i + 4:i + 2 + length]
        i += 2 + length
        if marker == 0xDA:                               # start of scan: copy entropy data
            j = i
            while j < n - 1:
                if data[j] == 0xFF and data[j + 1] != 0 and not 0xD0 <= data[j + 1] <= 0xD7:
                    break
                j += 1
            out.append(seg + data[i:j])
            i = j
            continue
        if keep_segment(marker, payload):
            out.append(seg)
        else:
            if marker == 0xE1 and payload.startswith(b"Exif\x00\x00"):
                o = exif_orientation(payload)
                if o and o != 1:
                    orientation = o
                if len(payload) > 40:                    # a minimal orientation-only block is ~32 bytes
                    removed.append("EXIF")
            elif marker == 0xE1:
                removed.append("XMP")
            elif marker == 0xE2:
                removed.append("MPF/HDR")
            elif marker == 0xED:
                removed.append("IPTC")
            elif marker == 0xFE:
                removed.append("comment")
            else:
                removed.append(f"APP{marker - 0xE0}")
    if orientation:
        # insert after SOI and JFIF (if any)
        pos = 2 if len(out) > 1 and out[1][:2] == b"\xff\xe0" else 1
        out.insert(pos, minimal_exif(orientation))
    return b"".join(out), removed


# ---------------------------------------------------------------- PNG

PNG_DROP = {b"eXIf", b"tEXt", b"iTXt", b"zTXt", b"tIME"}


def clean_png(data):
    sig = b"\x89PNG\r\n\x1a\n"
    if not data.startswith(sig):
        raise ValueError("not a PNG")
    out, removed, i = [sig], [], 8
    while i < len(data):
        (length,) = struct.unpack(">I", data[i:i + 4])
        ctype = data[i + 4:i + 8]
        chunk = data[i:i + 12 + length]
        i += 12 + length
        if ctype in PNG_DROP:
            removed.append(ctype.decode())
        else:
            out.append(chunk)
        if ctype == b"IEND":
            break
    return b"".join(out), removed


# ---------------------------------------------------------------- main

def photos(paths):
    for p in paths:
        p = Path(p)
        items = [p] if p.is_file() else sorted(p.rglob("*"))
        for f in items:
            if f.is_file() and f.suffix.lower() in JPEG_EXT | PNG_EXT:
                yield f


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("paths", nargs="*", help="files or folders (default: assets/)")
    ap.add_argument("--check", action="store_true", help="only report, change nothing (exit 1 if metadata found)")
    args = ap.parse_args()

    dirty = cleaned = total = 0
    saved = 0
    for f in photos(args.paths or [ROOT / "assets"]):
        total += 1
        data = f.read_bytes()
        try:
            new, removed = (clean_png if f.suffix.lower() in PNG_EXT else clean_jpeg)(data)
        except (ValueError, struct.error, zlib.error) as e:
            print(f"skip   {f.relative_to(ROOT) if f.is_relative_to(ROOT) else f}: {e}")
            continue
        if not removed:
            continue
        dirty += 1
        name = f.relative_to(ROOT) if f.is_relative_to(ROOT) else f
        if args.check:
            print(f"found  {name}: {', '.join(sorted(set(removed)))}")
        else:
            f.write_bytes(new)
            cleaned += 1
            saved += len(data) - len(new)
            print(f"clean  {name}: removed {', '.join(sorted(set(removed)))}")

    if args.check:
        print(f"{dirty} of {total} photos carry metadata." if dirty else f"All {total} photos are clean.")
        sys.exit(1 if dirty else 0)
    print(f"Cleaned {cleaned} of {total} photos, {saved / 1024 / 1024:.1f} MB smaller." if cleaned
          else f"All {total} photos were already clean.")


if __name__ == "__main__":
    main()
