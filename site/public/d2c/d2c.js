// AI Blocks for D2C pages: header shadow, reveal on scroll, the live agent tape, the "a day with it" story, tabs,
// the calculator and the typing terminal. Everything reads its words from the page, so each page sets its own.
(() => {
  const doc = document.documentElement;
  doc.classList.remove("no-js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header line once the page scrolls
  const hd = document.querySelector(".hd");
  const onScroll = () => hd && hd.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Reveal blocks as they come into view (and start bar charts and meters inside them)
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
  document.querySelectorAll(".rv, .stage, .bars, .meters").forEach((el) => seen.observe(el));

  // The agent tape: new lines drop in at the top, one every few seconds
  document.querySelectorAll("[data-tape]").forEach((tape) => {
    const list = tape.querySelector("ol");
    const src = [...tape.querySelectorAll("template")].map((t) => t.innerHTML);
    if (!list || !src.length) return;
    let i = 0, clock = 7 * 60 + 2;
    const stamp = () => { clock += 3 + Math.floor(Math.random() * 9); const h = Math.floor(clock / 60) % 24, m = clock % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`; };
    const push = () => {
      const li = document.createElement("li");
      li.innerHTML = `<time>${stamp()}</time>${src[i++ % src.length]}`;
      list.prepend(li);
      while (list.children.length > 7) list.lastElementChild.remove();
    };
    for (let k = 0; k < 4; k++) push();
    if (!reduce) {
      let timer = null;
      const vis = new IntersectionObserver(([e]) => { if (e.isIntersecting && !timer) timer = setInterval(push, 3200); else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; } });
      vis.observe(tape);
    }
  });

  // "A day with it": the step in the middle of the screen picks the matching screen
  document.querySelectorAll("[data-day]").forEach((day) => {
    const steps = [...day.querySelectorAll(".day-steps li")];
    const screens = [...day.querySelectorAll(".screen")];
    const show = (n) => { steps.forEach((s, k) => s.classList.toggle("on", k === n)); screens.forEach((s, k) => s.classList.toggle("on", k === n)); };
    show(0);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) show(steps.indexOf(e.target)); }), { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((s, k) => { io.observe(s); s.addEventListener("click", () => show(k)); });
  });

  // Tabs
  document.querySelectorAll("[data-tabs]").forEach((box) => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const panes = [...box.querySelectorAll('[role="tabpanel"]')];
    const pick = (n, focus) => {
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === n)); t.tabIndex = k === n ? 0 : -1; });
      panes.forEach((p, k) => p.classList.toggle("on", k === n));
      if (focus) tabs[n].focus();
    };
    tabs.forEach((t, k) => {
      t.addEventListener("click", () => pick(k));
      t.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") pick((k + 1) % tabs.length, true); if (e.key === "ArrowLeft") pick((k - 1 + tabs.length) % tabs.length, true); });
    });
    pick(0);
  });

  // The calculator: every number is the visitor's own, and the page says so
  document.querySelectorAll("[data-calc]").forEach((calc) => {
    const kind = calc.dataset.calc;
    let cur = "INR";
    const sym = () => (cur === "INR" ? "₹" : "$");
    const money = (v) => {
      const s = sym(), a = Math.abs(v);
      if (cur === "INR") { if (a >= 1e7) return `${s}${(v / 1e7).toFixed(2)} Cr`; if (a >= 1e5) return `${s}${(v / 1e5).toFixed(1)} L`; return `${s}${Math.round(v).toLocaleString("en-IN")}`; }
      if (a >= 1e6) return `${s}${(v / 1e6).toFixed(2)}M`; if (a >= 1e3) return `${s}${(v / 1e3).toFixed(1)}K`; return `${s}${Math.round(v)}`;
    };
    const inputs = [...calc.querySelectorAll("input[type=range]")];
    const val = (id) => Number(calc.querySelector(`#${id}`).value);
    const scale = { INR: 1, USD: 1 / 80 };
    const paint = () => {
      inputs.forEach((r) => {
        const p = ((r.value - r.min) / (r.max - r.min)) * 100;
        r.style.setProperty("--p", `${p}%`);
        const out = calc.querySelector(`output[for="${r.id}"]`);
        if (!out) return;
        const f = r.dataset.fmt;
        out.textContent = f === "money" ? money(r.value * scale[cur]) : f === "pct" ? `${r.value}%` : f === "hrs" ? `${r.value} h` : r.value;
      });
      const set = (id, v) => { const el = calc.querySelector(`[data-out="${id}"]`); if (el) el.textContent = v; };
      const rate = 1000 * scale[cur]; // the value of one hour of a team member's time, in the chosen currency (₹1,000 or $12.50)
      if (kind === "founder") {
        const spend = val("c-spend") * scale[cur], losing = val("c-losing") / 100, hours = val("c-hours"), margin = val("c-margin") / 100;
        const wasted = spend * losing;             // ad money going to ads that lose money after product costs
        const cut = wasted * 0.5;                  // if half of it is moved or stopped
        const hoursBack = hours * 4.3 * 0.6;       // if 60% of the weekly reporting and checking moves to the agents
        set("wasted", money(wasted)); set("cut", money(cut)); set("hours", `${Math.round(hoursBack)} h`); set("hoursval", money(hoursBack * rate));
        set("total", money((cut + hoursBack * rate) * 12)); set("margin", `${Math.round(margin * 100)}%`);
      } else {
        const brands = val("c-brands"), hrs = val("c-hrs"), fee = val("c-fee") * scale[cur], buyers = val("c-buyers");
        const team = buyers * 140;                              // the team's working hours a month (140 each)
        const perBrand = team / brands;                         // hours each brand gets today
        const rep = Math.min(hrs * 4.3, perBrand);              // of those, hours on reporting and checks
        const now = rep * brands;
        const saved = now * 0.6;                                // if 60% of that moves to the agents
        const after = Math.max(perBrand - rep * 0.6, 1);        // hours a brand needs from a person after that
        const capacity = Math.floor(team / after);              // how many brands the same team could carry
        const extra = Math.max(0, capacity - brands);
        set("now", `${Math.round(now)} h`); set("saved", `${Math.round(saved)} h`); set("cap", `${capacity}`); set("extra", `${extra}`);
        set("total", money(extra * fee * 12));
      }
    };
    inputs.forEach((r) => r.addEventListener("input", paint));
    calc.querySelectorAll(".cur button").forEach((b) => b.addEventListener("click", () => {
      cur = b.dataset.cur; calc.querySelectorAll(".cur button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); paint();
    }));
    paint();
  });

  // The terminal types its lines once, when it comes into view
  document.querySelectorAll("[data-type]").forEach((term) => {
    const lines = [...term.querySelectorAll("template")].map((t) => t.innerHTML);
    const out = term.querySelector(".out");
    if (!out || !lines.length) return;
    if (reduce) { out.innerHTML = lines.join("<br>"); return; }
    const run = () => {
      let n = 0;
      const next = () => {
        if (n >= lines.length) { out.insertAdjacentHTML("beforeend", '<span class="cursor"></span>'); return; }
        out.insertAdjacentHTML("beforeend", (n ? "<br>" : "") + lines[n++]);
        setTimeout(next, n === 1 ? 900 : 520);
      };
      next();
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); io.disconnect(); } }, { threshold: .4 });
    io.observe(term);
  });
})();
