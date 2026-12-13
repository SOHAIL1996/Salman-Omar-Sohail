/*
Software License Agreement (BSD)
@author  Salman Omar Sohail

Projects browser: category + technology filters, search, autoplaying clips (only while
on screen) and a details pop-up. Markup lives in projects.html (#projects .pg).
*/
(function () {
  "use strict";
  let state = null;

  function init() {
    const root = document.querySelector("#projects .pg");
    if (!root || state) return;
    const section = root.closest("#projects");
    const cards = [...root.querySelectorAll(".pg-card")];
    const q = root.querySelector(".pg-q"), count = root.querySelector(".pg-count");
    const modal = section.querySelector(".pg-modal");
    const activeTags = new Set();
    let cat = "all";

    function apply() {
      const term = (q.value || "").trim().toLowerCase();
      let shown = 0;
      cards.forEach((c) => {
        const tags = (c.dataset.tags || "").split("|");
        const ok = (cat === "all" || c.dataset.cat === cat) &&
          [...activeTags].every((t) => tags.includes(t)) &&
          (!term || c.textContent.toLowerCase().includes(term) || c.dataset.tags.toLowerCase().includes(term));
        c.hidden = !ok;
        shown += ok;
      });
      count.textContent = `${shown} of ${cards.length} projects`;
    }

    function onClick(e) {
      const catBtn = e.target.closest(".pg-cat");
      if (catBtn) {
        cat = catBtn.dataset.filter;
        root.querySelectorAll(".pg-cat").forEach((b) => b.setAttribute("aria-pressed", b === catBtn));
        return apply();
      }
      const tagBtn = e.target.closest("[data-tag]");
      if (tagBtn) {
        const t = tagBtn.dataset.tag;
        activeTags.has(t) ? activeTags.delete(t) : activeTags.add(t);
        root.querySelectorAll(`[data-tag="${t}"]`).forEach((b) => b.setAttribute("aria-pressed", activeTags.has(t)));
        return apply();
      }
      const card = e.target.closest(".pg-card");
      if (card && !e.target.closest("a")) open(card);
    }
    function onKey(e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("pg-card")) { e.preventDefault(); open(e.target); }
    }

    // Details pop-up: larger media plus the full text and tags.
    function open(card) {
      const m = card.querySelector(".pg-m");
      let mediaHTML;
      if (m.tagName === "VIDEO") mediaHTML = `<video muted loop playsinline autoplay poster="${m.getAttribute("poster")}" src="${m.dataset.pgVideo}"></video>`;
      else mediaHTML = `<img src="${m.dataset.pgClip || m.getAttribute("src")}" alt="${m.alt}">`;
      modal.innerHTML = `<div class="pg-modal-card" role="dialog" aria-modal="true" aria-label="${card.querySelector("h3").textContent}">
        <button type="button" class="pg-x" aria-label="Close">&times;</button>
        <div class="pg-modal-media">${mediaHTML}</div>
        <div class="pg-modal-body">${card.querySelector(".pg-body").innerHTML}</div></div>`;
      modal.querySelectorAll("[data-tag]").forEach((b) => b.removeAttribute("data-tag"));
      modal.hidden = false;
      document.body.classList.add("pg-lock");
      modal.querySelector(".pg-x").focus();
    }
    function close() { modal.hidden = true; modal.innerHTML = ""; document.body.classList.remove("pg-lock"); }
    function onModal(e) { if (e.target === modal || e.target.closest(".pg-x")) close(); }
    function onEsc(e) { if (e.key === "Escape" && !modal.hidden) close(); }

    // Fill the letterbox around portrait/square media with a blurred copy (the clip itself is never cropped).
    root.querySelectorAll(".pg-media").forEach((box) => {
      const m = box.querySelector(".pg-m");
      if (!m || box.querySelector(".pg-bg")) return;
      const bg = document.createElement("img");
      bg.className = "pg-bg"; bg.alt = ""; bg.setAttribute("aria-hidden", "true"); bg.loading = "lazy";
      bg.src = m.tagName === "VIDEO" ? m.getAttribute("poster") : m.getAttribute("src");
      box.insertBefore(bg, m);
    });

    // Clips play only while visible.
    const media = [...root.querySelectorAll(".pg-m")];
    const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((en) => {
      const m = en.target;
      if (m.tagName === "VIDEO") {
        if (en.isIntersecting) { if (!m.src) m.src = m.dataset.pgVideo; m.play().catch(() => {}); } else m.pause();
      } else if (m.dataset.pgClip) {
        if (!m.dataset.pgPoster) m.dataset.pgPoster = m.getAttribute("src");
        m.src = en.isIntersecting ? m.dataset.pgClip : m.dataset.pgPoster;
      }
    }), { rootMargin: "150px" }) : null;
    if (io && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) media.forEach((m) => io.observe(m));

    root.addEventListener("click", onClick);
    root.addEventListener("keydown", onKey);
    q.addEventListener("input", apply);
    modal.addEventListener("click", onModal);
    document.addEventListener("keydown", onEsc);
    apply();

    state = {
      dispose() {
        root.removeEventListener("click", onClick);
        root.removeEventListener("keydown", onKey);
        q.removeEventListener("input", apply);
        modal.removeEventListener("click", onModal);
        document.removeEventListener("keydown", onEsc);
        if (io) io.disconnect();
        media.forEach((m) => { if (m.tagName === "VIDEO") m.pause(); });
        close();
      },
    };
  }

  function teardown() { if (state) { state.dispose(); state = null; } }

  if (window.SPA && window.SPA.register) window.SPA.register("projects.html", { init, teardown });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
