// Atlas AI, v2: reveals on scroll, the hero window settling flat, the header on scroll, and the screen tabs.
(() => {
  const d = document, root = d.documentElement;
  root.classList.remove("no-js");
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal each block once, as it comes into view
  const els = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  } else els.forEach((el) => el.classList.add("in"));

  // Header gains a backdrop once you scroll; the hero window tilts back to flat
  const hd = $(".hd"), win = $(".stage .window");
  let raf = 0;
  const paint = () => {
    raf = 0;
    const y = scrollY;
    hd.classList.toggle("on", y > 8);
    if (win && !reduce && innerWidth > 700) {
      const p = Math.min(1, y / (innerHeight * 0.55));
      win.style.setProperty("--tilt", (18 * (1 - p)).toFixed(2) + "deg");
      win.style.setProperty("--sc", (0.96 + 0.04 * p).toFixed(4));
    }
  };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  addEventListener("resize", paint);
  paint();

  // Screen tabs: arrows move between them, as in any tab list
  const tabs = $$(".tabs [role=tab]"), panes = $$(".viewer .pane"), cap = $(".viewer .cap");
  const show = (i, focus) => {
    tabs.forEach((t, k) => { const on = k === i; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; panes[k].classList.toggle("on", on); panes[k].toggleAttribute("hidden", false); panes[k].setAttribute("aria-hidden", !on); });
    if (cap) { $("b", cap).textContent = tabs[i].dataset.t; $("span", cap).textContent = tabs[i].dataset.p; }
    if (focus) { tabs[i].focus(); tabs[i].scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduce ? "auto" : "smooth" }); }
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(i));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); show((i + 1) % tabs.length, true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); show((i - 1 + tabs.length) % tabs.length, true); }
    });
  });
  if (tabs.length) show(0);
})();
