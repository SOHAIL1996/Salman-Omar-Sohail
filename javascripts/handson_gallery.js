/*
Software License Agreement (BSD)
@author  Salman Omar Sohail

Hands-on gallery: a 3x3 grid of small "liquid transition" sliders (concept 03, after
aircord). One WebGL canvas draws all nine tiles via scissor viewports, so the page only
needs a single GL context. Each tile keeps its own fixed set of items (read from the
<li data-src data-anim data-cap> list inside the tile). Images are drawn "contain" at
their natural aspect ratio, never stretched or cropped. Without WebGL the tile shows
its first image (the <img class="ho-fallback">) and the lightbox still works.
*/
(function () {
  "use strict";

  const PERIOD = 5200;     // ms a photo stays
  const CLIP_PERIOD = 9000; // ms a clip stays (it plays meanwhile)
  const STAGGER = 640;     // ms offset between tiles so they don't change together
  const TRANSITION = 1200; // ms

  let state = null;

  const VS = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}";
  const FS = [
    "uniform sampler2D a,b;uniform float p,ra,rb,rad;uniform vec2 res;uniform vec3 bg;varying vec2 v;",
    // rounded-rect mask so the canvas matches the tile's rounded corners
    "float rr(vec2 q,vec2 h,float r){vec2 d=abs(q)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}",
    // contain: whole image visible at its own aspect, bg colour around it
    "vec2 fit(vec2 u,float r){float s=res.x/res.y;vec2 k=s>r?vec2(s/r,1.):vec2(1.,r/s);return (u-.5)*k+.5;}",
    "float inside(vec2 u){return step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}",
    "float n(vec2 u){return sin(u.x*10.+p*6.)*.5+sin(u.y*14.-p*4.)*.5;}",
    "void main(){float d=n(v)*.1;float e=smoothstep(0.,1.,clamp(p*1.6-v.x*.6+d,0.,1.));",
    "vec2 ua=fit(v+vec2(e*.14,d*e*.16),ra),ub=fit(v-vec2((1.-e)*.14,d*(1.-e)*.16),rb);",
    "vec4 ta=texture2D(a,ua),tb=texture2D(b,ub);vec4 B0=vec4(bg,1.);",
    // transparent PNG/WebP robots sit on the card colour instead of turning black
    "vec4 A=vec4(mix(bg,ta.rgb,ta.a*inside(ua)),1.);vec4 B=vec4(mix(bg,tb.rgb,tb.a*inside(ub)),1.);",
    "vec4 col=mix(A,B,e);float m=1.-smoothstep(-.75,.75,rr((v-.5)*res,res*.5,rad));gl_FragColor=vec4(col.rgb*m,m);}"
  ].join("\n");

  function pad(n) { return String(n).padStart(2, "0"); }

  function readItems(tile) {
    return [...tile.querySelectorAll(".ho-items li")].map((li) => ({
      src: li.dataset.src, anim: li.dataset.anim || "", cap: li.dataset.cap || ""
    }));
  }

  /* Clips: WebGL shows the first frame; once settled, the real animated clip fades in on top. */
  function settle(t) {
    const it = t.items[t.idx];
    if (!t.live) return;
    if (it.anim && t.visible !== false) {
      if (t.live.dataset.src !== it.anim) {
        t.live.classList.remove("on");
        t.live.dataset.src = it.anim;
        t.live.onload = () => { if (t.live.dataset.src === it.anim) t.live.classList.add("on"); };
        t.live.src = it.anim;
      } else t.live.classList.add("on");
    } else {
      t.live.classList.remove("on");
      if (t.live.dataset.src) { t.live.removeAttribute("src"); delete t.live.dataset.src; }
    }
  }
  function periodOf(t) { return t.items[t.idx].anim ? CLIP_PERIOD : PERIOD; }

  function setTitle(t, i) {
    const it = t.items[i];
    t.count.textContent = pad(i + 1);
    let k = 0;
    t.title.classList.remove("in");
    t.title.innerHTML = it.cap.split(" ").map((w) =>
      `<span class="w">${w.split("").map((c) => `<span style="transition-delay:${(k++) * 18}ms">${c}</span>`).join("")}</span>`
    ).join(" ");
    requestAnimationFrame(() => requestAnimationFrame(() => t.title.classList.add("in")));
    if (t.clip) t.clip.hidden = !it.anim;
  }

  /* ---------- lightbox (shared) ---------- */
  function lightbox() {
    let lb = document.getElementById("hoLightbox");
    if (lb) return lb;
    document.body.insertAdjacentHTML("beforeend",
      `<div id="hoLightbox" class="ho-lb" role="dialog" aria-modal="true" aria-label="Robot media" hidden>
         <button class="ho-lb-x" type="button" aria-label="Close">×</button>
         <button class="ho-lb-prev" type="button" aria-label="Previous">‹</button>
         <figure><img alt=""><figcaption></figcaption></figure>
         <button class="ho-lb-next" type="button" aria-label="Next">›</button>
       </div>`);
    lb = document.getElementById("hoLightbox");
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.closest(".ho-lb-x")) closeLB();
      else if (e.target.closest(".ho-lb-prev")) stepLB(-1);
      else if (e.target.closest(".ho-lb-next")) stepLB(1);
    });
    return lb;
  }
  let lbTile = null, lbIdx = 0;
  function showLB() {
    const lb = lightbox(), it = lbTile.items[lbIdx];
    lb.querySelector("img").src = it.anim || it.src;
    lb.querySelector("img").alt = it.cap;
    lb.querySelector("figcaption").innerHTML =
      `<span>${lbTile.name} · ${pad(lbIdx + 1)} / ${pad(lbTile.items.length)}${it.anim ? " · clip" : ""}</span>${it.cap}`;
    lb.hidden = false;
  }
  function openLB(t) { lbTile = t; lbIdx = t.idx; showLB(); document.addEventListener("keydown", keyLB); }
  function stepLB(d) { lbIdx = (lbIdx + d + lbTile.items.length) % lbTile.items.length; showLB(); }
  function closeLB() { const lb = document.getElementById("hoLightbox"); if (lb) lb.hidden = true; document.removeEventListener("keydown", keyLB); }
  function keyLB(e) { if (e.key === "Escape") closeLB(); if (e.key === "ArrowRight") stepLB(1); if (e.key === "ArrowLeft") stepLB(-1); }

  /* ---------- main ---------- */
  function init() {
    const grid = document.querySelector(".ho-grid");
    if (!grid || state) return;
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tiles = [...grid.querySelectorAll(".ho-tile")].map((el, i) => ({
      el, i, name: el.dataset.set || "", items: readItems(el), idx: 0, next: 0, busy: false, hover: false,
      count: el.querySelector(".ho-count b"), title: el.querySelector(".ho-title"),
      bar: el.querySelector(".ho-bar i"), clip: el.querySelector(".ho-clip"), media: el.querySelector(".ho-media") || el
    })).filter((t) => t.items.length);

    const abort = new AbortController();
    const sig = { signal: abort.signal };
    tiles.forEach((t) => {
      t.live = document.createElement("img");
      t.live.className = "ho-live"; t.live.alt = ""; t.live.setAttribute("aria-hidden", "true"); t.live.decoding = "async";
      t.media.appendChild(t.live);
      setTitle(t, 0);
      t.el.addEventListener("click", () => openLB(t), sig);
      t.el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLB(t); } }, sig);
      t.el.addEventListener("mouseenter", () => { t.hover = true; }, sig);
      t.el.addEventListener("mouseleave", () => { t.hover = false; }, sig);
    });
    state = { abort, raf: 0 };

    if (typeof THREE === "undefined") return; // fallback images stay visible
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setScissorTest(true);
    const canvas = renderer.domElement;
    canvas.className = "ho-canvas";
    canvas.setAttribute("aria-hidden", "true");
    grid.prepend(canvas);
    grid.classList.add("ho-gl");

    const bgHex = getComputedStyle(grid).getPropertyValue("--ho-tile-bg").trim() || "#ffffff";
    const radius = parseFloat(getComputedStyle(grid).getPropertyValue("--ho-media-radius")) || 10;
    const bg = new THREE.Color(bgHex);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const loader = new THREE.TextureLoader();
    const cache = new Map();
    function tex(src) {
      if (!cache.has(src)) {
        const t = loader.load(src, (tx) => { tx.hoRatio = tx.image.width / tx.image.height; });
        t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.encoding = THREE.sRGBEncoding;
        t.hoRatio = 1.4;
        cache.set(src, t);
      }
      return cache.get(src);
    }
    tiles.forEach((t) => {
      t.scene = new THREE.Scene();
      t.mat = new THREE.ShaderMaterial({
        uniforms: { a: { value: tex(t.items[0].src) }, b: { value: tex(t.items[0].src) }, p: { value: 0 },
          ra: { value: 1.4 }, rb: { value: 1.4 }, rad: { value: 14 }, res: { value: new THREE.Vector2(1, 1) }, bg: { value: new THREE.Vector3(bg.r, bg.g, bg.b) } },
        vertexShader: VS, fragmentShader: FS
      });
      t.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), t.mat));
      // preload the rest of this tile's set
      t.items.forEach((it) => tex(it.src));
    });

    function size() {
      const r = grid.getBoundingClientRect();
      renderer.setSize(r.width, r.height, false);
      canvas.style.width = r.width + "px"; canvas.style.height = r.height + "px";
    }
    size();
    const ro = "ResizeObserver" in window ? new ResizeObserver(size) : null;
    if (ro) ro.observe(grid); else window.addEventListener("resize", size, sig);

    let visible = true;
    const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      tiles.forEach((t) => { t.visible = visible; if (!t.busy) settle(t); });
    }, { rootMargin: "100px" }) : null;
    if (io) io.observe(grid);

    const t0 = performance.now();
    tiles.forEach((t) => { t.next = t0 + periodOf(t) + t.i * STAGGER; settle(t); });

    function go(t, now) {
      const nx = (t.idx + 1) % t.items.length;
      t.mat.uniforms.a.value = tex(t.items[t.idx].src);
      t.mat.uniforms.b.value = tex(t.items[nx].src);
      t.start = now; t.busy = true; t.to = nx;
      if (t.live) t.live.classList.remove("on");
      setTitle(t, nx);
    }

    function frame(now) {
      state.raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const gr = canvas.getBoundingClientRect(), dpr = renderer.getPixelRatio();
      renderer.setClearColor(0x000000, 0);
      renderer.setScissor(0, 0, gr.width, gr.height); renderer.clear();
      tiles.forEach((t) => {
        const u = t.mat.uniforms;
        if (!t.busy && !t.hover && !reduce && now >= t.next && t.items.length > 1) go(t, now);
        if (t.busy) {
          const k = reduce ? 1 : Math.min(1, (now - t.start) / TRANSITION);
          u.p.value = k;
          if (k >= 1) {
            t.idx = t.to; t.busy = false; u.a.value = tex(t.items[t.idx].src); u.p.value = 0;
            t.next = now + periodOf(t);
            settle(t);
          }
        } else if (t.hover) {
          t.next = Math.max(t.next, now + 900);
        }
        if (t.bar) t.bar.style.transform = `scaleX(${t.busy ? 0 : Math.min(1, 1 - (t.next - now) / periodOf(t))})`;
        u.ra.value = u.a.value.hoRatio || 1.4;
        u.rb.value = u.b.value.hoRatio || 1.4;
        const r = t.media.getBoundingClientRect();
        const x = r.left - gr.left, y = gr.bottom - r.bottom, w = r.width, h = r.height;
        if (w < 2 || h < 2) return;
        u.res.value.set(w * dpr, h * dpr);
        u.rad.value = radius * dpr;
        renderer.setViewport(x, y, w, h);
        renderer.setScissor(x, y, w, h);
        renderer.render(t.scene, camera);
      });
    }
    state.raf = requestAnimationFrame(frame);
    state.dispose = () => {
      if (ro) ro.disconnect(); if (io) io.disconnect();
      tiles.forEach((t) => { t.mat && t.mat.dispose(); t.scene && t.scene.traverse((o) => o.geometry && o.geometry.dispose()); });
      cache.forEach((t) => t.dispose());
      renderer.dispose(); canvas.remove(); grid.classList.remove("ho-gl");
      tiles.forEach((t) => t.live && t.live.remove());
    };
  }

  function teardown() {
    if (!state) return;
    cancelAnimationFrame(state.raf);
    state.abort.abort();
    if (state.dispose) state.dispose();
    closeLB();
    state = null;
  }

  if (window.SPA && window.SPA.register) window.SPA.register("robots.html", { init, teardown });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
