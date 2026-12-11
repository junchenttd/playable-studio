#!/usr/bin/env python3
"""Build the standalone, self-contained dashboard demo.

Inputs:  demo/index.html, demo/styles.css, demo/app.js
Output:  demo/playable-studio-demo.html
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent


def build() -> Path:
    html = (ROOT / "demo/index.html").read_text()
    css = (ROOT / "demo/styles.css").read_text()
    js = (ROOT / "demo/app.js").read_text()

    html = html.replace(
        '<link rel="stylesheet" href="styles.css">', "<style>\n" + css + "\n</style>"
    )
    html = html.replace(
        '<script src="app.js"></script>', "<script>\n" + js + "\n</script>"
    )

    out = ROOT / "demo/playable-studio-demo.html"
    out.write_text(html)
    return out


if __name__ == "__main__":
    path = build()
    print(f"{path} — {path.stat().st_size:,} bytes")
