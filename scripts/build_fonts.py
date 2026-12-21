#!/usr/bin/env python3
"""Build self-hosted WOFF2 subsets for the site from Google Fonts.

Run from the project root:  python3 scripts/build_fonts.py
Needs network access once; the downloaded glyphs then live in assets/fonts/.
"""
from __future__ import annotations

import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONT_DIR = ROOT / "assets" / "fonts"
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
      "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36")

FAMILIES = [
    ("Chiron GoRound TC", [900], "chiron-goround"),
    ("Noto Sans TC", [400, 500, 700], "noto-sans-tc"),
    ("Barlow Condensed", [600, 700], "barlow-condensed"),
    ("Shippori Mincho", [700], "shippori-mincho"),
]

LATIN = "".join(chr(c) for c in range(32, 127)) + "—–·’‘“”…"


def project_text() -> str:
    parts = []
    for p in (list(ROOT.glob("*.html"))
              + [ROOT / "assets/js/data.js", ROOT / "assets/js/app.js",
                 ROOT / "assets/js/site.js", ROOT / "assets/js/join.js", ROOT / "assets/js/studio.js",
                 ROOT / "assets/js/chapters.js", ROOT / "content/content.json"]):
        if p.exists():
            parts.append(p.read_text(encoding="utf-8", errors="ignore"))
    return "".join(parts)


def request_css(family: str, weights: list[int], text: str) -> str:
    query = urllib.parse.urlencode({
        "family": f"{family}:wght@" + ";".join(map(str, weights)),
        "text": text,
        "display": "swap",
    })
    req = urllib.request.Request("https://fonts.googleapis.com/css2?" + query,
                                 headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as response:
        return response.read().decode("utf-8")


def main() -> None:
    FONT_DIR.mkdir(parents=True, exist_ok=True)
    text = project_text()
    chars = "".join(dict.fromkeys(c for c in text if (ord(c) >= 32)))
    print(f"glyph text: {len(chars)} unique chars")
    for family, weights, prefix in FAMILIES:
        family_text = chars + LATIN
        css = request_css(family, weights, family_text)
        blocks = re.findall(r"@font-face\s*\{([^}]+)\}", css)
        print(f"{family}: {len(blocks)} blocks")
        for block in blocks:
            wm = re.search(r"font-weight:\s*(\d+)", block)
            um = re.search(r"url\((https://[^)]+)\)", block)
            if not wm or not um:
                continue
            weight = int(wm.group(1))
            out = FONT_DIR / f"{prefix}-{weight}.woff2"
            req = urllib.request.Request(um.group(1), headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as response:
                data = response.read()
            out.write_bytes(data)
            print(f"  {out.name}: {len(data)/1024:.0f} KB")


if __name__ == "__main__":
    main()
