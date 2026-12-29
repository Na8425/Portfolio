#!/usr/bin/env python3
"""Static link, asset, privacy, and content quality checker.

Internal link failures, missing anchors, missing titles, privacy leaks
("9995" or "tel:"), and visible "TODO" text fail with exit code 1.
External link failures are reported as warnings only.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_PATH = "/Portfolio/"


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.refs: list[tuple[str, bool]] = []  # (url, is_hidden)
        self.ids: set[str] = set()
        self.title = ""
        self.meta_desc = ""
        self._in_title = False
        self._skip_text = 0
        self.visible_text_parts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k.lower(): (v if v is not None else "") for k, v in attrs}
        if "id" in attr_map and attr_map["id"]:
            self.ids.add(attr_map["id"])

        is_hidden = "hidden" in attr_map
        for key in ("href", "src"):
            if key in attr_map and attr_map[key]:
                self.refs.append((attr_map[key].strip(), is_hidden))

        if tag == "title":
            self._in_title = True
        elif tag == "meta" and attr_map.get("name", "").lower() == "description":
            self.meta_desc = attr_map.get("content", "").strip()
        elif tag in ("script", "style", "noscript"):
            self._skip_text += 1

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self._in_title = False
        elif tag in ("script", "style", "noscript") and self._skip_text > 0:
            self._skip_text -= 1

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self.title += data
        elif self._skip_text == 0:
            self.visible_text_parts.append(data)


def check_external(url: str, timeout: int = 10) -> tuple[bool, str]:
    headers = {"User-Agent": "portfolio-link-checker/1.0"}
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, headers=headers, method=method)
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return True, f"HTTP {resp.status}"
        except urllib.error.HTTPError as exc:
            if method == "HEAD" and exc.code in (403, 405, 501):
                continue
            return False, f"HTTP {exc.code}"
        except Exception as exc:
            if method == "HEAD":
                continue
            return False, f"{type(exc).__name__}: {exc}"
    return False, "unreachable"


def main() -> int:
    parser = argparse.ArgumentParser(description="Check portfolio links and quality rules.")
    parser.add_argument("--no-external", action="store_true", help="Skip external HTTP checks.")
    parser.add_argument("--timeout", type=int, default=10, help="External request timeout (s).")
    args = parser.parse_args()

    html_files = sorted(
        [p for p in [ROOT / "index.html", ROOT / "404.html"] if p.exists()]
        + list((ROOT / "projects").glob("*.html"))
    )

    errors: list[str] = []
    warnings: list[str] = []
    external_urls: set[str] = set()
    page_ids: dict[Path, set[str]] = {}
    parsed_pages: dict[Path, PageParser] = {}

    # Parse all HTML pages first so cross-page anchor checks work
    for path in html_files:
        content = path.read_text(encoding="utf-8")
        p = PageParser()
        p.feed(content)
        parsed_pages[path] = p
        page_ids[path.resolve()] = p.ids

        rel = path.relative_to(ROOT).as_posix()
        if not p.title.strip():
            errors.append(f"[{rel}] Missing or empty <title>")
        if path.name != "404.html" and not p.meta_desc:
            errors.append(f"[{rel}] Missing <meta name=\"description\">")

        visible = " ".join(p.visible_text_parts)
        if re.search(r"\bTODO\b", visible):
            errors.append(f"[{rel}] Visible 'TODO' marker found in rendered page text")

    # Check internal links, anchors, and collect external URLs
    for path, p in parsed_pages.items():
        rel = path.relative_to(ROOT).as_posix()
        for ref, is_hidden in p.refs:
            if not ref or ref.startswith(("mailto:", "data:", "javascript:")):
                continue
            if ref.startswith(("http://", "https://")):
                external_urls.add(ref)
                continue
            if ref.startswith("#"):
                anchor = ref[1:]
                if anchor and anchor not in page_ids[path.resolve()]:
                    errors.append(f"[{rel}] Missing anchor #{anchor}")
                continue

            file_part, _, anchor = ref.partition("#")
            if file_part.startswith(BASE_PATH):
                target = (ROOT / file_part[len(BASE_PATH):]).resolve()
            elif file_part.startswith("/"):
                target = (ROOT / file_part.lstrip("/")).resolve()
            else:
                target = (path.parent / file_part).resolve()

            # Subpath ending in "/" maps to index.html
            if file_part.endswith("/") and target.is_dir():
                target = target / "index.html"

            if not target.exists():
                if is_hidden and file_part.endswith("assets/resume.pdf"):
                    warnings.append(f"[{rel}] Hidden resume button awaits assets/resume.pdf")
                else:
                    errors.append(f"[{rel}] Broken internal link: {ref}")
                continue

            if anchor and target.suffix == ".html":
                if target in page_ids and anchor not in page_ids[target]:
                    errors.append(f"[{rel}] Missing anchor #{anchor} in {ref}")

    # Collect external links from projects.json
    projects_file = ROOT / "projects.json"
    if projects_file.exists():
        data = json.loads(projects_file.read_text(encoding="utf-8"))
        for proj in data.get("projects", []):
            for v in proj.get("links", {}).values():
                if isinstance(v, str) and v.startswith(("http://", "https://")):
                    external_urls.add(v)
            for r in proj.get("results", []):
                src = r.get("source")
                if isinstance(src, str) and src.startswith(("http://", "https://")):
                    external_urls.add(src)
            for src in proj.get("sources", []):
                if isinstance(src, str) and src.startswith(("http://", "https://")):
                    external_urls.add(src)

    # Privacy & forbidden pattern scan across all deployed site files
    site_files = (
        list(ROOT.glob("*.html"))
        + list(ROOT.glob("*.css"))
        + list(ROOT.glob("*.js"))
        + list(ROOT.glob("*.json"))
        + list((ROOT / "projects").glob("*.html"))
    )
    for sf in sorted(set(site_files)):
        txt = sf.read_text(encoding="utf-8")
        rel = sf.relative_to(ROOT).as_posix()
        if "9995" in txt:
            errors.append(f"[{rel}] Forbidden phone fragment '9995' found")
        if re.search(r"\btel:", txt, re.IGNORECASE):
            errors.append(f"[{rel}] Forbidden 'tel:' link found")

    # External link checks (warnings only)
    ext_results: list[tuple[str, bool, str]] = []
    if not args.no_external:
        for url in sorted(external_urls):
            if url.startswith("https://na8425.github.io/Portfolio/"):
                continue  # canonical/og self-URLs checked via local files
            if url.rstrip("/") in ("https://fonts.googleapis.com", "https://fonts.gstatic.com"):
                continue  # bare preconnect origins return 404 by design
            ok, detail = check_external(url, timeout=args.timeout)
            ext_results.append((url, ok, detail))
            if not ok:
                warnings.append(f"[external] {url} -> {detail}")

    # Build summary report
    lines = [
        "## Portfolio Link & Quality Check",
        "",
        f"- HTML pages checked: {len(html_files)}",
        f"- External URLs checked: {len(ext_results)}" + (" (skipped)" if args.no_external else ""),
        f"- Errors: {len(errors)}",
        f"- Warnings: {len(warnings)}",
    ]
    if errors:
        lines += ["", "### Errors (failing)"] + [f"- {e}" for e in errors]
    if warnings:
        lines += ["", "### Warnings"] + [f"- {w}" for w in warnings]
    if not errors and not warnings:
        lines += ["", "All checks passed with no errors or warnings."]

    summary = "\n".join(lines) + "\n"
    print(summary)

    step_summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if step_summary:
        with open(step_summary, "a", encoding="utf-8") as fh:
            fh.write(summary)

    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
