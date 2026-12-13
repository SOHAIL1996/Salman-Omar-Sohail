/*
Software License Agreement (BSD)
@author  Salman Omar Sohail

Deployment globe: a slowly rotating vector globe (drag to turn) drawn on one canvas.
Deployed countries fill in one after another when the globe scrolls into view.
Fast to load: nothing is fetched until the section is near the viewport, and the geo
code (javascripts/vendor/geo.min.js, ~61 KB) and Natural Earth 110m countries
(assets/countries-110m.json, ~108 KB) are served from this site, not a third-party CDN.
*/
(function () {
  "use strict";

  // Deployment sites. iso = ISO 3166-1 numeric code used by the Natural Earth data.
  const SITES = [
    { c: [6.65, 50.9667], n: "Germany", iso: "276" }, { c: [53.971, 23.657], n: "United Arab Emirates", iso: "784" },
    { c: [-74.006, 40.7128], n: "United States", iso: "840" }, { c: [12.35, 42.83], n: "Italy", iso: "380" },
    { c: [134.388, -25.735], n: "Australia", iso: "036" }, { c: [-52.997, -8.986], n: "Brazil", iso: "076" },
    { c: [9.521, 47.166], n: "Liechtenstein", iso: "438" }, { c: [9.5018, 56.2639], n: "Denmark", iso: "208" },
    { c: [2.2137, 46.2276], n: "France", iso: "250" }, { c: [8.2275, 46.8182], n: "Switzerland", iso: "756" },
    { c: [30.8025, 26.8206], n: "Egypt", iso: "818" }, { c: [-106.3468, 56.1304], n: "Canada", iso: "124" },
    { c: [4.0, 50.8333], n: "Belgium", iso: "056" }, { c: [104.1954, 35.8616], n: "China", iso: "156" },
    { c: [10.3951, 63.4305], n: "Norway", iso: "578" }, { c: [25.7482, 61.9241], n: "Finland", iso: "246" },
    { c: [-3.436, 55.3781], n: "United Kingdom", iso: "826" }, { c: [14.5501, 47.5162], n: "Austria", iso: "040" },
    { c: [12.4964, 41.9028], n: "Italy (Rome)", iso: "380" },
  ];
  const ORDER = [...new Set(SITES.map((s) => s.iso))]; // fill order
  const NAVY = [27, 54, 93], GREY = [207, 217, 229];
  const STAGGER = 140, FILL_MS = 520, SPIN = 7; // ms between countries, ms per fill, degrees per second

  let state = null;

  function loadScript(src) {
    return new Promise((res, rej) => {
      if (window.d3 && window.d3.geoOrthographic && window.topojson) return res();
      const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  async function build(box) {
    await loadScript("javascripts/vendor/geo.min.js?v=1");
    const topo = await (await fetch("assets/countries-110m.json")).json();
    if (!state || state.box !== box) return; // navigated away while loading
    const d3 = window.d3, countries = window.topojson.feature(topo, topo.objects.countries).features;
    const borders = window.topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b);
    const deployed = new Map(countries.filter((f) => ORDER.includes(f.id)).map((f) => [f.id, f]));
    const others = countries.filter((f) => !deployed.has(f.id));

    const canvas = box.querySelector("canvas"), ctx = canvas.getContext("2d"), tipEl = box.querySelector(".dg-tip");
    const proj = d3.geoOrthographic().clipAngle(90).rotate([-15, -28]).precision(0.6);
    const path = d3.geoPath(proj, ctx), grat = d3.geoGraticule10();
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let size = 0, dpr = 1, startFill = reduce ? 0 : null, dragging = false, hover = null, raf = 0, last = 0, visible = false;

    function resize() {
      size = Math.min(box.clientWidth, 620); dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.height = Math.round(size * dpr); canvas.style.width = canvas.style.height = size + "px";
      proj.scale(size / 2 - 4).translate([size / 2, size / 2]); draw(performance.now());
    }
    const progress = (iso, now) => {
      if (startFill === null) return 0;
      const t = (now - startFill - ORDER.indexOf(iso) * STAGGER) / FILL_MS;
      return reduce ? 1 : ease(Math.max(0, Math.min(1, t)));
    };
    function draw(now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, size, size);
      ctx.beginPath(); path({ type: "Sphere" }); ctx.fillStyle = "#eef3f9"; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = "#c9d5e4"; ctx.stroke();
      ctx.beginPath(); path(grat); ctx.lineWidth = 0.5; ctx.strokeStyle = "#dbe3ee"; ctx.stroke();
      ctx.beginPath(); others.forEach((f) => path(f)); ctx.fillStyle = mix(GREY, GREY, 0); ctx.fill();
      deployed.forEach((f, iso) => { ctx.beginPath(); path(f); ctx.fillStyle = mix(GREY, NAVY, progress(iso, now)); ctx.fill(); });
      if (hover && hover.f) { ctx.beginPath(); path(hover.f); ctx.lineWidth = 1.6; ctx.strokeStyle = "#7fa2cf"; ctx.stroke(); }
      ctx.beginPath(); path(borders); ctx.lineWidth = 0.5; ctx.strokeStyle = "#ffffff"; ctx.stroke();
      const centre = [-proj.rotate()[0], -proj.rotate()[1]];
      SITES.forEach((s) => {
        const a = progress(s.iso, now); if (!a || d3.geoDistance(s.c, centre) > Math.PI / 2 - 0.02) return;
        const [x, y] = proj(s.c); ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(x, y, s === (hover && hover.s) ? 6 : 4.5, 0, 2 * Math.PI); ctx.fillStyle = "#e94b3c"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#fff"; ctx.stroke();
        ctx.globalAlpha = 1;
      });
    }
    function frame(now) {
      raf = 0;
      const dt = last ? Math.min(now - last, 64) : 16; last = now;
      if (!dragging && !hover && !reduce) { const [a, b] = proj.rotate(); proj.rotate([a + (SPIN * dt) / 1000, b]); }
      draw(now);
      if (visible) raf = requestAnimationFrame(frame);
    }
    function play() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } }

    // Hover tooltip (pins first, then deployed countries).
    function pick(x, y) {
      const centre = [-proj.rotate()[0], -proj.rotate()[1]];
      for (const s of SITES) { if (d3.geoDistance(s.c, centre) > Math.PI / 2) continue; const p = proj(s.c); if (Math.hypot(p[0] - x, p[1] - y) < 9) return { s, f: deployed.get(s.iso), label: s.n }; }
      const g = proj.invert([x, y]); if (!g || d3.geoDistance(g, centre) > Math.PI / 2) return null;
      for (const [iso, f] of deployed) if (d3.geoContains(f, g)) return { f, label: SITES.find((s) => s.iso === iso).n.replace(" (Rome)", "") };
      return null;
    }
    let dragFrom = null;
    function onDown(e) { dragging = true; dragFrom = [e.clientX, e.clientY, ...proj.rotate()]; canvas.setPointerCapture(e.pointerId); tipEl.hidden = true; }
    function onMove(e) {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (dragging && dragFrom) { const k = 180 / (size * 0.9); proj.rotate([dragFrom[2] + (e.clientX - dragFrom[0]) * k, Math.max(-75, Math.min(75, dragFrom[3] - (e.clientY - dragFrom[1]) * k))]); if (!raf) draw(performance.now()); return; }
      hover = pick(x, y);
      if (hover) { tipEl.textContent = hover.label; tipEl.style.left = x + 14 + "px"; tipEl.style.top = y - 8 + "px"; tipEl.hidden = false; canvas.style.cursor = "pointer"; }
      else { tipEl.hidden = true; canvas.style.cursor = "grab"; }
      if (!raf) draw(performance.now());
    }
    function onUp() { dragging = false; dragFrom = null; }
    function onLeave() { hover = null; tipEl.hidden = true; }
    canvas.addEventListener("pointerdown", onDown); canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp); canvas.addEventListener("pointercancel", onUp); canvas.addEventListener("pointerleave", onLeave);

    // Animate only while on screen; start the country fill the first time it is properly in view.
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      visible = en.isIntersecting;
      if (visible && startFill === null && en.intersectionRatio >= 0.3) startFill = performance.now();
      if (visible) play();
    }), { threshold: [0, 0.3] });
    io.observe(box);
    const ro = new ResizeObserver(resize); ro.observe(box);
    resize();
    box.classList.add("dg-ready");

    state.dispose = () => {
      io.disconnect(); ro.disconnect(); if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onDown); canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp); canvas.removeEventListener("pointercancel", onUp); canvas.removeEventListener("pointerleave", onLeave);
    };
  }

  function init() {
    const box = document.getElementById("experience-map");
    if (!box || state) return;
    state = { box, dispose: null, near: null };
    // Fetch nothing until the globe is within ~600px of the viewport.
    state.near = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { state.near.disconnect(); build(box).catch((err) => console.error("Globe failed to load:", err)); }
    }, { rootMargin: "600px 0px" });
    state.near.observe(box);
  }
  function teardown() {
    if (!state) return;
    if (state.near) state.near.disconnect();
    if (state.dispose) state.dispose();
    state = null;
  }

  if (window.SPA && window.SPA.register) window.SPA.register("robot_deployment.html", { init, teardown });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
