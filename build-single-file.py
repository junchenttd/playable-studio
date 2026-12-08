#!/usr/bin/env python3
"""Build a single self-contained pitch HTML: site + clickable dashboard demo.

Inputs (all in this folder):
  index.html, styles.css, script.js, assets/dashboard.png
  demo/index.html, demo/styles.css, demo/app.js

Output:
  playable-studio-pitch.html   — one file, no external requests
"""

from __future__ import annotations

import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent

DEMO_PROJECTS = ["hyper", "puzzle", "rpg"]

OVERLAY_CSS = """
/* ---------- in-page demo overlay ---------- */
.demo-overlay {
  position: fixed; inset: 0; z-index: 90;
  display: flex; flex-direction: column;
  background: #141210;
  animation: demo-in .18s ease-out;
}
.demo-overlay[hidden] { display: none; }
@keyframes demo-in { from { opacity: 0; } to { opacity: 1; } }
.demo-bar {
  flex: 0 0 auto; display: flex; align-items: center; gap: 12px;
  padding: 8px 12px; background: #1b1814; color: #f4efe6;
  border-bottom: 1px solid rgba(255,255,255,.10);
}
.demo-bar-title { display: flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 700; letter-spacing: .02em; }
.demo-bar-title i { width: 7px; height: 7px; border-radius: 50%; background: #2ed3b7; display: block; }
.demo-bar-sub { font-size: 10px; color: rgba(244,239,230,.5); margin-left: 2px; }
.demo-switch { display: flex; gap: 4px; margin-left: auto; }
.demo-switch button {
  border: 1px solid rgba(255,255,255,.16); background: transparent; color: rgba(244,239,230,.72);
  border-radius: 999px; padding: 5px 10px; font-size: 10px; font-weight: 700;
}
.demo-switch button:hover { border-color: rgba(255,255,255,.4); color: #f4efe6; }
.demo-switch button[aria-pressed="true"] { background: #f4efe6; border-color: #f4efe6; color: #1b1814; }
.demo-close {
  width: 28px; height: 28px; border-radius: 8px; border: 1px solid rgba(255,255,255,.16);
  background: transparent; color: #f4efe6; font-size: 15px; line-height: 1; display: grid; place-items: center;
}
.demo-close:hover { background: rgba(255,255,255,.12); }
.demo-frame { flex: 1; width: 100%; border: 0; background: #f3efe7; }
body.demo-open { overflow: hidden; }
@media (max-width: 640px) {
  .demo-bar-sub { display: none; }
  .demo-switch button { padding: 5px 8px; font-size: 9px; }
}
"""

OVERLAY_HTML = """
<div class="demo-overlay" id="demoOverlay" hidden>
  <div class="demo-bar">
    <div class="demo-bar-title"><i></i>Playable Studio demo<span class="demo-bar-sub">live dashboard · editable · exportable</span></div>
    <div class="demo-switch" id="demoSwitch">
      <button type="button" data-project="hyper">Neon Runner</button>
      <button type="button" data-project="puzzle">Pair Pop</button>
      <button type="button" data-project="rpg">Hero Siege</button>
    </div>
    <button class="demo-close" id="demoClose" type="button" aria-label="Close demo">×</button>
  </div>
  <iframe class="demo-frame" id="demoFrame" title="Playable Studio dashboard demo"></iframe>
</div>
"""

OVERLAY_JS = """
(function () {
  var OVERLAY = document.getElementById('demoOverlay');
  var FRAME = document.getElementById('demoFrame');
  var SWITCH = document.getElementById('demoSwitch');
  if (!OVERLAY || !FRAME) return;

  var current = 'hyper';

  function open(project) {
    current = project || 'hyper';
    FRAME.srcdoc = DEMO_DOC.replace('%%PROJECT%%', current);
    OVERLAY.hidden = false;
    document.body.classList.add('demo-open');
    if (SWITCH) {
      SWITCH.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.project === current));
      });
    }
    var close = document.getElementById('demoClose');
    if (close) close.focus();
  }

  function close() {
    OVERLAY.hidden = true;
    FRAME.srcdoc = '';
    document.body.classList.remove('demo-open');
  }

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-demo-project]');
    if (trigger) {
      e.preventDefault();
      open(trigger.getAttribute('data-demo-project'));
      return;
    }
    if (e.target.closest('#demoClose')) { e.preventDefault(); close(); }
  });

  if (SWITCH) {
    SWITCH.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-project]');
      if (btn) open(btn.dataset.project);
    });
  }

  function onKey(e) {
    if (e.key === 'Escape' && !OVERLAY.hidden) close();
  }
  document.addEventListener('keydown', onKey);
  FRAME.addEventListener('load', function () {
    try { FRAME.contentWindow.addEventListener('keydown', onKey); } catch (err) {}
  });
})();
"""


def inline_demo() -> str:
    html = (ROOT / "demo/index.html").read_text()
    css = (ROOT / "demo/styles.css").read_text()
    js = (ROOT / "demo/app.js").read_text()

    html = html.replace(
        '<link rel="stylesheet" href="styles.css">', "<style>\n" + css + "\n</style>"
    )
    html = html.replace(
        '<script src="app.js"></script>',
        '<script>window.__DEMO_PROJECT__="%%PROJECT%%";</script>\n<script>\n'
        + js
        + "\n</script>",
    )
    return html


def build() -> Path:
    html = (ROOT / "index.html").read_text()
    css = (ROOT / "styles.css").read_text()
    js = (ROOT / "script.js").read_text()
    image = base64.b64encode((ROOT / "assets/dashboard.png").read_bytes()).decode()

    html = html.replace('<link rel="stylesheet" href="styles.css">', "<style>\n" + css + "\n" + OVERLAY_CSS + "\n</style>")
    html = html.replace('src="assets/dashboard.png"', 'src="data:image/png;base64,' + image + '"')
    html = html.replace("<script src=\"script.js\"></script>", "<script>\n" + js + "\n</script>")

    # Demo links -> in-page overlay triggers
    html = re.sub(
        r'href="demo/\?project=([a-z]+)"',
        lambda m: 'href="#demo" data-demo-project="%s"' % m.group(1),
        html,
    )
    html = html.replace('href="demo/"', 'href="#demo" data-demo-project="hyper"')

    demo_doc = inline_demo()
    payload = json.dumps(demo_doc)
    # Safe inside a <script> block
    payload = payload.replace("</", "<\\/").replace("<!--", "<\\!--")

    overlay_block = (
        OVERLAY_HTML
        + "\n<script>\nvar DEMO_DOC = "
        + payload
        + ";\n"
        + OVERLAY_JS
        + "</script>\n"
    )
    html = html.replace("</body>", overlay_block + "</body>")

    # Single-file banner in the footer meta
    html = html.replace(
        "<span>Made in Vietnam</span>",
        "<span>Single-file demo · works offline</span><span>Made in Vietnam</span>",
    )

    out = ROOT / "playable-studio-pitch.html"
    out.write_text(html)
    return out


if __name__ == "__main__":
    path = build()
    print(f"{path} — {path.stat().st_size:,} bytes")
