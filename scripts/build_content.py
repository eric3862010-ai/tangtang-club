#!/usr/bin/env python3
"""Read content/content.json, render lesson markdown -> HTML, write assets/js/data.js.

Usage:
    python3 scripts/build_content.py
"""
from __future__ import annotations

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "content.json"
OUT = ROOT / "assets" / "js" / "data.js"


def inline(text: str) -> str:
    """Markdown-ish inline: links, bold, inline code. Escapes first."""
    s = html.escape(text, quote=False)

    def link(m: re.Match) -> str:
        label, href = m.group(1), m.group(2)
        return f'<a href="{href}">{label}</a>'

    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", link, s)

    def code(m: re.Match) -> str:
        return "<code>" + m.group(1) + "</code>"

    s = re.sub(r"`([^`]+)`", code, s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    return s


def is_table_sep(line: str) -> bool:
    return bool(re.match(r"^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$", line))


def split_row(line: str) -> list[str]:
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [c.strip() for c in line.split("|")]


def md_to_html(md: str) -> str:
    lines = md.replace("\r\n", "\n").split("\n")
    out: list[str] = []
    i = 0
    h2i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # raw HTML block (no blank lines inside)
        if line.lstrip().startswith("<"):
            block = []
            while i < len(lines) and lines[i].strip():
                block.append(lines[i])
                i += 1
            out.append("\n".join(block))
            continue

        # code fence
        if stripped.startswith("```"):
            lang = stripped[3:].strip()
            i += 1
            code = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code.append(lines[i])
                i += 1
            i += 1  # closing fence
            cls = f' class="code" data-lang="{html.escape(lang)}"' if lang else ' class="code"'
            out.append(f"<pre{cls}><code>{html.escape(chr(10).join(code))}</code></pre>")
            continue

        # headings
        if stripped.startswith("### "):
            out.append(f"<h3>{inline(stripped[4:])}</h3>")
            i += 1
            continue

        if stripped.startswith("## "):
            h2i += 1
            out.append(f'<h2 id="sec-{h2i}">{inline(stripped[3:])}</h2>')
            i += 1
            continue

        # table
        if stripped.startswith("|") and i + 1 < len(lines) and is_table_sep(lines[i + 1]):
            head = split_row(stripped)
            i += 2
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(split_row(lines[i]))
                i += 1
            thead = "".join(f"<th>{inline(c)}</th>" for c in head)
            tbody = "".join(
                "<tr>" + "".join(f"<td>{inline(c)}</td>" for c in row) + "</tr>"
                for row in rows
            )
            out.append(f'<div class="table-wrap"><table><thead><tr>{thead}</tr></thead><tbody>{tbody}</tbody></table></div>')
            continue

        # blockquote
        if stripped.startswith(">"):
            buf = []
            while i < len(lines) and lines[i].lstrip().startswith(">"):
                buf.append(re.sub(r"^\s*>\s?", "", lines[i]))
                i += 1
            out.append("<blockquote>" + inline(" ".join(buf)) + "</blockquote>")
            continue

        # unordered list
        if re.match(r"^\s*[-*] ", line):
            items = []
            while i < len(lines) and re.match(r"^\s*[-*] ", lines[i]):
                items.append(inline(re.sub(r"^\s*[-*] ", "", lines[i])))
                i += 1
            out.append("<ul>" + "".join(f"<li>{it}</li>" for it in items) + "</ul>")
            continue

        # ordered list
        if re.match(r"^\s*\d+\.\s", line):
            items = []
            while i < len(lines) and re.match(r"^\s*\d+\.\s", lines[i]):
                items.append(inline(re.sub(r"^\s*\d+\.\s", "", lines[i])))
                i += 1
            out.append("<ol>" + "".join(f"<li>{it}</li>" for it in items) + "</ol>")
            continue

        # paragraph
        buf = [stripped]
        i += 1
        while i < len(lines):
            nxt = lines[i].strip()
            if not nxt:
                break
            if nxt.startswith(("#", "```", "|", ">", "<")) or re.match(r"^([-*]|\d+\.)\s", nxt):
                break
            buf.append(nxt)
            i += 1
        out.append("<p>" + inline(" ".join(buf)) + "</p>")

    return "\n".join(out)


def main() -> None:
    data = json.loads(SRC.read_text(encoding="utf-8"))
    for lesson in data["lessons"]:
        lesson["body"] = md_to_html(lesson.pop("md", ""))
    # attach course order helpers
    for ci, course in enumerate(data["courses"]):
        course["lessonIds"] = [l["id"] for l in data["lessons"] if l["course"] == course["id"]]

    OUT.parent.mkdir(parents=True, exist_ok=True)
    js = (
        "/* generated by scripts/build_content.py — edit content/content.json instead */\n"
        "window.TT = "
        + json.dumps(data, ensure_ascii=False, indent=2)
        + ";\n"
    )
    OUT.write_text(js, encoding="utf-8")
    print(f"wrote {OUT} ({OUT.stat().st_size/1024:.0f} KB)")
    print("lessons:", len(data["lessons"]), "| words(zh):", sum(len(l["body"]) for l in data["lessons"]))


if __name__ == "__main__":
    main()
