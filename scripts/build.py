#!/usr/bin/env python3
"""
Software License Agreement (BSD)
@author  Salman Omar Sohail

Keeps the shared parts of every page in one place.

  VERSION             site version: every ?v= cache-bust, the sidebar label and the SPA router use it
  partials/head.html  <head> template          (between <!-- @head --> ... <!-- /@head -->)
  partials/shell.html theme button, nav mount, profile header  (<!-- @shell --> ... <!-- /@shell -->)
  partials/footer.html prev/next buttons and footer           (<!-- @footer --> ... <!-- /@footer -->)
  PAGES below          per-page title, description and scripts; order = prev/next order

Page content between the markers is yours to edit in the .html files directly.
Run after changing a partial, PAGES or VERSION (no dependencies, Python 3.8+):

  python3 scripts/build.py            # write
  python3 scripts/build.py --check    # exit 1 if any page is out of date
  python3 scripts/build.py --bump     # increment the last VERSION number, then write
"""
import html
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
THREE_JS = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
PDF_WORKER = """<script defer>
        window.addEventListener("DOMContentLoaded", function () {
            if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = "javascripts/pdf/pdf.worker.min.js";
        });
    </script>"""

# Page order is the prev/next order. js: page scripts (str, or {"src", "module"}); loaded on first visit
# and lazily by the SPA router when navigating in.
PAGES = [
    {"file": "index.html", "nav": "Profile",
     "title": "Salman Omar Sohail — Robotics Systems Engineer",
     "og_title": "Salman Omar Sohail — Robotics Systems Engineer",
     "description": "Portfolio of Salman Omar Sohail, a Robotics Systems Engineer delivering humanoid, quadruped, and mobile-manipulator deployments across industry, research, and academia.",
     "js": ["javascripts/skills_script.js"]},
    {"file": "experience.html", "nav": "Experience",
     "title": "Experience — Salman Omar Sohail",
     "description": "Industrial and research robotics experience: deployments, roles, and responsibilities across humanoid, mobile, and manipulator platforms.",
     "js": ["javascripts/experience_duration.js", "javascripts/timeline_anim.js"]},
    {"file": "academia.html", "nav": "Academia",
     "title": "Academia — Salman Omar Sohail",
     "description": "Academic background, publications, theses, and research contributions in robotics and autonomous systems.",
     "js": ["javascripts/pdf/pdf.min.js", "javascripts/pdf/pdf_viewer.js", "javascripts/timeline_anim.js"],
     "head_extra": PDF_WORKER},
    {"file": "projects.html", "nav": "Projects",
     "title": "Projects — Salman Omar Sohail",
     "description": "Selected robotics projects spanning humanoid logistics demos, robotic bar automation, retail service bots, agricultural robotics, and more.",
     "js": ["javascripts/projects_grid.js"]},
    {"file": "robots.html", "nav": "Robots",
     "title": "Robots — Salman Omar Sohail",
     "description": "Robot platforms Salman Omar Sohail has brought up, integrated or deployed: interactive 3D models, field photos and clips, and a rubric rating each platform.",
     "js": [{"src": "javascripts/model_scripts.js", "module": True}, "javascripts/3d_assets_script.js",
            THREE_JS, "javascripts/handson_gallery.js", "javascripts/rubric_script.js"]},
    {"file": "robot_deployment.html", "nav": "Deployment",
     "title": "Robot Deployments — Salman Omar Sohail",
     "description": "Rotating globe of robot deployments by Salman Omar Sohail across 18 countries in Europe, the Americas, the Middle East and Asia-Pacific.",
     "js": ["javascripts/deployment_globe.js"]},
]
CONTACT = ("https://www.linkedin.com/in/salman-omar-sohail/", "Contact", "fa-envelope")


def ver_src(src, v):
    return src if src.startswith("http") else f"{src}?v={v}"


def page_scripts(p, v):
    out = []
    for s in p["js"]:
        if isinstance(s, dict):
            out.append(f'<script type="module" src="{ver_src(s["src"], v)}"></script>')
        else:
            out.append(f'<script src="{ver_src(s, v)}" defer></script>')
    return "\n    ".join(out)


def nav_button(cls, href, label, icon):
    if cls == "prev":
        return f'<a class="nav-button prev" href="{href}"><i class="fa-solid {icon}" aria-hidden="true"></i> {label}</a>'
    return f'<a class="nav-button next" href="{href}">{label} <i class="fa-solid {icon}" aria-hidden="true"></i></a>'


def render(tpl, **kw):
    return re.sub(r"\{\{(\w+)\}\}", lambda m: str(kw[m.group(1)]), tpl)


def routes_js(v):
    rows = []
    for p in PAGES:
        items = []
        for s in p["js"]:
            if isinstance(s, dict):
                items.append(f'{{ src: "{s["src"]}", module: true }}')
            elif s == THREE_JS:
                items.append("THREE_JS")
            else:
                items.append(f'"{s}"')
        rows.append(f'    "{p["file"]}": {{ css: [], js: [{", ".join(items)}] }},')
    return "\n".join(rows)


def replace_block(text, name, body, fname):
    pat = re.compile(rf"(<!-- @{name} -->)(.*?)(<!-- /@{name} -->)", re.S)
    if not pat.search(text):
        raise SystemExit(f"{fname}: missing <!-- @{name} --> ... <!-- /@{name} --> markers")
    return pat.sub(lambda m: m.group(1) + "\n" + body + "\n" + m.group(3), text, count=1)


def build(check=False):
    v = (ROOT / "VERSION").read_text().strip()
    parts = {n: (ROOT / "partials" / f"{n}.html").read_text().rstrip("\n") for n in ("head", "shell", "footer")}
    changed = []
    for i, p in enumerate(PAGES):
        prev = PAGES[i - 1] if i > 0 else None
        nxt = PAGES[i + 1] if i + 1 < len(PAGES) else PAGES[0]
        prev_btn = nav_button("prev", prev["file"], prev["nav"], "fa-arrow-left") if prev else nav_button("prev", CONTACT[0], CONTACT[1], CONTACT[2])
        next_btn = nav_button("next", nxt["file"], nxt["nav"] if nxt is not PAGES[0] else "Home", "fa-arrow-right")
        f = ROOT / p["file"]
        text = f.read_text()
        new = replace_block(text, "head", render(parts["head"], version=v, title=html.escape(p["title"], quote=False),
                                                 og_title=html.escape(p.get("og_title", p["title"])),
                                                 description=html.escape(p["description"]),
                                                 page_scripts=page_scripts(p, v), head_extra=p.get("head_extra", "")), p["file"])
        new = replace_block(new, "shell", render(parts["shell"], version=v), p["file"])
        new = replace_block(new, "footer", render(parts["footer"], version=v, prev=prev_btn, next=next_btn), p["file"])
        if new != text:
            changed.append(p["file"])
            if not check:
                f.write_text(new)

    router = ROOT / "javascripts" / "spa_router.js"
    rt = router.read_text()
    rpat = re.compile(r"(// @routes[^\n]*).*?(\n[ \t]*// /@routes)", re.S)
    if not rpat.search(rt):
        raise SystemExit("spa_router.js: missing // @routes ... // /@routes markers")
    rnew = rpat.sub(lambda m: m.group(1) + "\n" + routes_js(v) + m.group(2), rt, count=1)
    if rnew != rt:
        changed.append("javascripts/spa_router.js")
        if not check:
            router.write_text(rnew)

    if check:
        if changed:
            print("Out of date (run python3 scripts/build.py):", ", ".join(changed))
            sys.exit(1)
        print(f"All pages up to date (v{v}).")
    else:
        print(f"v{v}: " + (", ".join(changed) if changed else "nothing to update"))


if __name__ == "__main__":
    if "--bump" in sys.argv:
        vf = ROOT / "VERSION"
        nums = vf.read_text().strip().split(".")
        nums[-1] = str(int(nums[-1]) + 1)
        vf.write_text(".".join(nums) + "\n")
    build(check="--check" in sys.argv)
