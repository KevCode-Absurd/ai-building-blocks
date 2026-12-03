// AI Blocks D2C OS pages: theme toggle, header, reveals, hero tilt, scroll-lit words, the pinned tour with its spotlight,
// the "how it fits" flow, the daily clock, the horizontal strip, the desk explorer and the calculator.
// One rAF-throttled scroll loop drives every scroll effect. Each part reads its words from the page.
(() => {
  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // Theme toggle (theme.js already set the starting theme before paint)
  $$(".tgl").forEach((b) => b.addEventListener("click", () => {
    const t = doc.getAttribute("data-theme") === "dark" ? "light" : "dark";
    doc.setAttribute("data-theme", t);
    try { localStorage.setItem("d2c-theme", t); } catch (e) {}
  }));

  // Reveal blocks once they come into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  $$(".rv, .split, .cycle").forEach((el) => seen.observe(el));

  // Scroll effects, collected and run together on each frame
  const jobs = [];
  const hd = document.querySelector(".hd");
  if (hd) jobs.push(() => {
    hd.classList.toggle("scrolled", scrollY > 24);
    const under = document.elementFromPoint(innerWidth / 2, 70);
    hd.classList.toggle("on-ink", !!(under && under.closest(".ink")));
  });

  // Hero: the main screen tilts flat and the two crops settle as the page scrolls
  const stage = document.querySelector(".stage");
  if (stage && !reduce) jobs.push(() => {
    const r = stage.getBoundingClientRect();
    stage.style.setProperty("--t", clamp((innerHeight - r.top) / (innerHeight * .9), 0, 1).toFixed(3));
  });

  // Scroll-lit statement: each word lights up in turn
  $$("[data-lit]").forEach((box) => {
    const p = box.querySelector("p");
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(w); return; }
            const s = document.createElement("span"); s.className = "w"; s.style.setProperty("--i", i++); s.textContent = w; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          if (n.classList.contains("down") || n.classList.contains("up")) {
            const cls = n.className; const words = n.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            words.forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) { frag.append(w); return; } const s = document.createElement("span"); s.className = "w " + cls; s.style.setProperty("--i", i++); s.textContent = w; frag.append(s); });
            n.replaceWith(frag);
          } else walk(n);
        }
      });
    };
    walk(p);
    p.style.setProperty("--n", i);
    if (reduce) { p.style.setProperty("--p", 1); return; }
    jobs.push(() => {
      const r = p.getBoundingClientRect();
      p.style.setProperty("--p", clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .35), 0, 1).toFixed(3));
    });
  });

  // Pinned tour: the step in the middle of the screen picks the screen and moves the spotlight
  $$("[data-tour]").forEach((tour) => {
    const steps = $$(".tour-steps li", tour);
    const view = tour.querySelector(".tour-view");
    if (!view) return;
    const frame = view.querySelector(".shot");
    const spot = view.querySelector(".spot");
    const count = view.querySelector("[data-count]");
    const bar = view.querySelector(".bar");
    const imgs = new Map();
    steps.forEach((s) => {
      const src = s.dataset.shot;
      if (!imgs.has(src)) {
        const im = new Image(1600, 1000); im.src = `/d2c/shots/${src}.webp`; im.alt = s.dataset.alt || ""; im.decoding = "async"; im.loading = imgs.size ? "lazy" : "eager";
        frame.insertBefore(im, spot); imgs.set(src, im);
      }
    });
    let cur = -1;
    const show = (n) => {
      if (n === cur) return; cur = n;
      steps.forEach((s, k) => s.classList.toggle("on", k === n));
      const s = steps[n];
      imgs.forEach((im, k) => im.classList.toggle("on", k === s.dataset.shot));
      const [x1, x2, y1, y2] = s.dataset.spot.split(",").map(Number);
      Object.assign(spot.style, { left: x1 + "%", width: (x2 - x1) + "%", top: y1 + "%", height: (y2 - y1) + "%" });
      if (count) count.textContent = `${String(n + 1).padStart(2, "0")} / ${String(steps.length).padStart(2, "0")}`;
      if (bar) bar.style.setProperty("--w", ((n + 1) / steps.length) * 100 + "%");
    };
    show(0);
    steps.forEach((s, k) => s.addEventListener("click", () => s.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" })));
    jobs.push(() => {
      if (!view.offsetParent) return;
      const mid = innerHeight / 2; let best = 0, d = Infinity;
      steps.forEach((s, k) => { const r = s.getBoundingClientRect(); const dd = Math.abs(r.top + r.height / 2 - mid); if (dd < d) { d = dd; best = k; } });
      show(best);
    });
  });

  // How it fits together: pick a stage, read what happens there. It walks on its own until someone picks.
  $$("[data-flow]").forEach((flow) => {
    const tabs = $$(".flow-track button", flow);
    const panes = $$(".flow-panel > div", flow);
    let cur = 0, timer = null;
    const pick = (n, focus) => {
      cur = n;
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === n)); t.tabIndex = k === n ? 0 : -1; });
      panes.forEach((p, k) => p.classList.toggle("on", k === n));
      if (focus) tabs[n].focus();
    };
    const stop = () => { clearInterval(timer); timer = null; };
    tabs.forEach((t, k) => {
      t.addEventListener("click", () => { stop(); pick(k); });
      t.addEventListener("mouseenter", () => { stop(); pick(k); });
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); stop(); pick((k + 1) % tabs.length, true); }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); stop(); pick((k - 1 + tabs.length) % tabs.length, true); }
      });
    });
    pick(0);
    if (!reduce) {
      let done = false;
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !timer && !done) timer = setInterval(() => { if (cur === tabs.length - 1) { stop(); done = true; return; } pick(cur + 1); }, 3400);
        else if (!e.isIntersecting) stop();
      }, { threshold: .45 }).observe(flow);
    }
  });

  // The daily clock: place the events on a 24 hour rail and mark the visitor's own time now
  $$("[data-clock]").forEach((c) => {
    const at = (h) => (h / 24) * 100 + "%";
    for (let h = 0; h <= 24; h += 3) {
      const t = document.createElement("i"); t.className = "tick"; t.style.left = at(h); c.append(t);
      const l = document.createElement("span"); l.className = "hr"; l.style.left = at(h); l.textContent = String(h % 24).padStart(2, "0") + ":00"; if (h < 24) c.append(l);
    }
    $$(".ev", c).forEach((e) => { e.style.left = at(Number(e.dataset.h)); });
    const now = c.querySelector(".now");
    if (now) {
      const tick = () => { const d = new Date(); const h = d.getHours() + d.getMinutes() / 60; now.style.left = at(h); now.querySelector("span").textContent = "you are here " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
      tick(); setInterval(tick, 30000);
    }
  });

  // Horizontal strip: scrolling down moves the cards sideways while the section is pinned
  $$("[data-strip]").forEach((strip) => {
    const track = strip.querySelector(".strip-track");
    const cards = $$(".strip-card", strip);
    const count = strip.querySelector("[data-count]");
    const wide = matchMedia("(min-width: 900px)");
    let dist = 0;
    const size = () => {
      const native = reduce || !wide.matches;
      strip.classList.toggle("native", native);
      if (native) { strip.style.height = ""; track.style.transform = ""; return; }
      dist = Math.max(0, track.scrollWidth - innerWidth);
      strip.style.height = `${innerHeight + dist}px`;
    };
    size(); addEventListener("resize", size); wide.addEventListener("change", size);
    jobs.push(() => {
      if (strip.classList.contains("native")) return;
      const r = strip.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, dist), 0, 1);
      track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
      if (count) count.textContent = `${String(Math.min(cards.length, 1 + Math.round(p * (cards.length - 1)))).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
    });
  });

  // Desk explorer: click a desk to see its screen. It moves on by itself until someone clicks.
  $$("[data-desk]").forEach((desk) => {
    const btns = $$(".desk-list button", desk);
    const frame = desk.querySelector(".desk-view .shot");
    const imgs = btns.map((b, k) => { const im = new Image(1600, 1000); im.src = `/d2c/shots/${b.dataset.shot}.webp`; im.alt = b.dataset.alt || ""; im.loading = "lazy"; im.decoding = "async"; frame.append(im); return im; });
    const DUR = 4800;
    let cur = 0, timer = null, auto = !reduce;
    const pick = (n) => {
      cur = n;
      btns.forEach((b, k) => { b.setAttribute("aria-selected", String(k === n)); b.style.setProperty("--dur", auto ? DUR + "ms" : "0s"); });
      imgs.forEach((im, k) => im.classList.toggle("on", k === n));
    };
    const run = () => { if (!timer && auto) timer = setInterval(() => pick((cur + 1) % btns.length), DUR); };
    const halt = () => { clearInterval(timer); timer = null; };
    btns.forEach((b, k) => b.addEventListener("click", () => { auto = false; halt(); pick(k); }));
    pick(0);
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { imgs.forEach((im) => (im.loading = "eager")); run(); } else halt(); }, { threshold: .3 }).observe(desk);
  });

  // The calculator: every number is the visitor's own, and the page says what it assumes
  $$("[data-calc]").forEach((calc) => {
    const kind = calc.dataset.calc;
    let cur = "INR";
    const sym = () => (cur === "INR" ? "₹" : "$");
    const money = (v) => {
      const s = sym(), a = Math.abs(v);
      if (cur === "INR") { if (a >= 1e7) return `${s}${(v / 1e7).toFixed(2)} Cr`; if (a >= 1e5) return `${s}${(v / 1e5).toFixed(1)} L`; return `${s}${Math.round(v).toLocaleString("en-IN")}`; }
      if (a >= 1e6) return `${s}${(v / 1e6).toFixed(2)}M`; if (a >= 1e3) return `${s}${(v / 1e3).toFixed(1)}K`; return `${s}${Math.round(v)}`;
    };
    const inputs = $$("input[type=range]", calc);
    const val = (id) => Number(calc.querySelector(`#${id}`).value);
    const scale = { INR: 1, USD: 1 / 80 };
    const paint = () => {
      inputs.forEach((r) => {
        r.style.setProperty("--p", `${((r.value - r.min) / (r.max - r.min)) * 100}%`);
        const out = calc.querySelector(`output[for="${r.id}"]`);
        if (!out) return;
        const f = r.dataset.fmt;
        out.textContent = f === "money" ? money(r.value * scale[cur]) : f === "pct" ? `${r.value}%` : f === "hrs" ? `${r.value} h` : r.value;
      });
      const set = (id, v) => { const el = calc.querySelector(`[data-out="${id}"]`); if (el) el.textContent = v; };
      const rate = 1000 * scale[cur]; // one hour of a team member's time: ₹1,000 or $12.50
      if (kind === "founder") {
        const spend = val("c-spend") * scale[cur], losing = val("c-losing") / 100, hours = val("c-hours");
        const wasted = spend * losing;          // ad money on ads that lose money after product costs
        const cut = wasted * 0.5;               // if half of it is stopped or moved
        const hoursBack = hours * 4.3 * 0.6;    // if 60% of the weekly reports and checks move to the agents
        set("wasted", money(wasted)); set("cut", money(cut)); set("hours", `${Math.round(hoursBack)} h`); set("hoursval", money(hoursBack * rate));
        set("total", money((cut + hoursBack * rate) * 12));
      } else {
        const brands = val("c-brands"), hrs = val("c-hrs"), fee = val("c-fee") * scale[cur], buyers = val("c-buyers");
        const team = buyers * 140;                         // the team's working hours a month (140 each)
        const perBrand = team / brands;                    // hours each brand gets today
        const rep = Math.min(hrs * 4.3, perBrand);         // of those, hours on reports and checks
        const now = rep * brands;
        const saved = now * 0.6;                           // if 60% of that moves to the agents
        const after = Math.max(perBrand - rep * 0.6, 1);   // hours a brand needs from a person after that
        const capacity = Math.floor(team / after);         // brands the same team could carry
        const extra = Math.max(0, capacity - brands);
        set("now", `${Math.round(now)} h`); set("saved", `${Math.round(saved)} h`); set("cap", `${capacity}`); set("extra", `${extra}`);
        set("total", money(extra * fee * 12));
      }
    };
    inputs.forEach((r) => r.addEventListener("input", paint));
    $$(".cur button", calc).forEach((b) => b.addEventListener("click", () => {
      cur = b.dataset.cur; $$(".cur button", calc).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); paint();
    }));
    paint();
  });

  // One loop for every scroll effect
  let queued = false;
  const frame = () => { queued = false; jobs.forEach((j) => j()); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  frame();
})();
