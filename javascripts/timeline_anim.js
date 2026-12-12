/*
Software License Agreement (BSD)
@author  Salman Omar Sohail

Experience spine animation: as the page scrolls, the navy line fills down each year's
segment, year numerals slide in, and each role's dot and card ease in when reached.
Skipped entirely for prefers-reduced-motion (the static spine is shown instead).
*/
(function () {
  "use strict";
  let state = null;

  function init() {
    const spine = document.querySelector(".tl-spine");
    if (!spine || state) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    spine.classList.add("tl-anim");
    const groups = [...spine.querySelectorAll(".tl-group")];
    const reveal = [...spine.querySelectorAll(".tl-year, .tl-entry")];

    const io = "IntersectionObserver" in window
      ? new IntersectionObserver((es) => es.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("tl-in"); io.unobserve(e.target); }
        }), { rootMargin: "0px 0px -12% 0px", threshold: 0.08 })
      : null;
    reveal.forEach((el) => (io ? io.observe(el) : el.classList.add("tl-in")));

    let raf = 0;
    function update() {
      raf = 0;
      const mark = window.innerHeight * 0.62; // the line "pen" sits a bit below mid-screen
      groups.forEach((g) => {
        const r = g.getBoundingClientRect();
        const k = Math.max(0, Math.min(1, (mark - r.top) / Math.max(1, r.height)));
        g.style.setProperty("--tl-fill", k.toFixed(4));
      });
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(update); }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    state = {
      dispose() {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        if (raf) cancelAnimationFrame(raf);
        if (io) io.disconnect();
        spine.classList.remove("tl-anim");
      }
    };
  }

  function teardown() { if (state) { state.dispose(); state = null; } }

  if (window.SPA && window.SPA.register) {
    window.SPA.register("experience.html", { init, teardown });
    window.SPA.register("academia.html", { init, teardown });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
