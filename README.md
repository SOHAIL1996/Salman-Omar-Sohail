# Portfolio
![maintainer](https://img.shields.io/badge/Maintainer-Salman-blue)
![maintenance-status](https://img.shields.io/badge/Maintenance-passively--maintained-yellowgreen.svg)

> [!IMPORTANT]
> This repository is used to host the webpage for the portfolio of M.Sc. Salman Omar Sohail.

[Portfolio site](https://sohail1996.github.io/Salman-Omar-Sohail/index.html)

---

## GitHub Profiles

- [SOHAIL1996](https://github.com/SOHAIL1996): personal
- [SOHAILGD](https://github.com/SOHAILGD): Grid Dynamics
- [SOHAILMBS](https://github.com/SOHAILMBS): MyBotShop GmbH

---

## Research Paper Repositories

1. [Automated Testing of Standard Conformance for Robots](https://github.com/SOHAIL1996/property_based_tester)
2. [Property-Based Testing in Simulation for Verifying Robot Action Execution in Tabletop Manipulation](https://github.com/SOHAIL1996/Automatic_Test_Generation_For_Robot_Self_Examination)


## Site structure

```text
index.html, experience.html, academia.html, projects.html, robots.html, robot_deployment.html   pages (edit content directly)
skills.html, rubric.html     redirects so old links keep working
partials/                    shared pieces
  head.html                  <head>: meta, fonts, shared scripts          -> written into each page by build.py
  shell.html                 skip link, theme button, nav mount, profile header -> written into each page
  footer.html                prev/next buttons and footer                -> written into each page
  navbar.html, topbar.html, scrolling_images.html   fetched at runtime by javascripts/common_script.js
VERSION                      site version (cache-busting ?v=, sidebar label, SPA router)
scripts/build.py             syncs partials, page scripts and VERSION into the pages and the SPA router
css_common.css               all styles
javascripts/                 page and shared scripts; vendor/ and pdf/ hold third-party code
assets/                      3D models (.glb) and map data
media/                       images and videos
```

Each page keeps its shared parts between marker comments (`<!-- @head -->`, `<!-- @shell -->`,
`<!-- @footer -->`); do not edit inside them by hand. Page titles, descriptions, scripts and the
prev/next order live in `PAGES` at the top of `scripts/build.py`.

```bash
python3 scripts/build.py           # after editing a partial, PAGES or VERSION
python3 scripts/build.py --bump    # new release: 7.0 -> 7.1, rewrite every ?v=
python3 scripts/build.py --check   # fails if a page is out of date
```

## Test Server

```bash
python -m http.server 8000
```