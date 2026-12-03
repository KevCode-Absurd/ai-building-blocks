// D2C OS sales pages: the weight comes off layer by layer, then the colour comes back.
// ---------- Petals: a light canvas of pink petals; asleep when there is nothing to draw ----------
const petals = (() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const want = {};
  let cv, cx, list = [], raf = 0, W = 0, H = 0, dpr = 1, fade = 0;
  const target = () => Math.round(Math.max(0, ...Object.values(want)) * (innerWidth < 700 ? 34 : 64));
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const tones = [["#ffd3df", "#f08aa8"], ["#ffe4ea", "#f6a3bb"], ["#fff1f4", "#f4b6c6"], ["#ffe9c9", "#f3c27a"]];
  const spawn = (top) => ({ x: Math.random() * W, y: top ? -20 - Math.random() * H * 0.3 : Math.random() * H, s: (innerWidth < 700 ? 4 : 6) + Math.random() * (innerWidth < 700 ? 6 : 9), vy: 0.5 + Math.random() * 0.9, vx: -0.4 + Math.random() * 0.6, a: Math.random() * 6.28, va: -0.03 + Math.random() * 0.06, w: Math.random() * 6.28, t: tones[(Math.random() * tones.length) | 0] });
  const draw = () => {
    cx.clearRect(0, 0, W, H);
    const n = target();
    fade += ((n > 0 ? 1 : 0) - fade) * 0.06;
    if (!n && fade < 0.03) { list = []; }
    cx.globalAlpha = fade;
    if (list.length < n && Math.random() < 0.35) list.push(spawn(true));
    list = list.filter((p) => {
      p.w += 0.02; p.x += p.vx + Math.sin(p.w) * 0.6; p.y += p.vy; p.a += p.va;
      if (p.y > H + 30 || p.x < -40 || p.x > W + 40) return list.length <= n && (Object.assign(p, spawn(true)), true);
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.scale(1, 0.55 + Math.abs(Math.sin(p.w)) * 0.45);
      const g = cx.createLinearGradient(-p.s, 0, p.s, 0); g.addColorStop(0, p.t[0]); g.addColorStop(1, p.t[1]);
      cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, -p.s * 0.6); cx.bezierCurveTo(p.s, -p.s * 0.9, p.s, p.s * 0.6, 0, p.s * 0.7); cx.bezierCurveTo(-p.s, p.s * 0.6, -p.s, -p.s * 0.9, 0, -p.s * 0.6); cx.fill();
      cx.restore(); return true;
    });
    raf = list.length || n ? requestAnimationFrame(draw) : 0;
    if (!raf) cx.clearRect(0, 0, W, H);
  };
  return {
    level(v, who) {
      if (reduce) return;
      want[who] = v;
      if (!cv && target() > 0) { cv = document.createElement("canvas"); cv.className = "petals"; cv.setAttribute("aria-hidden", "true"); document.body.append(cv); cx = cv.getContext("2d"); size(); addEventListener("resize", size); }
      if (cv && !raf && (target() > 0 || list.length)) raf = requestAnimationFrame(draw);
    },
  };
})();

(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  document.documentElement.classList.add("js");
  document.body.classList.add("js");

  // One loop for every scroll effect
  const jobs = [];
  let ticking = false;
  const run = () => { ticking = false; for (const j of jobs) j(); };
  const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick);

  // Reveal on view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  $$(".rv, .split").forEach((el) => seen.observe(el));

  // Header: solid once you scroll, light when over the light world, and a progress line
  const hd = $(".hd");
  if (hd) {
    const sp = document.createElement("div"); sp.className = "sprog"; sp.setAttribute("aria-hidden", "true"); sp.innerHTML = "<i></i>"; hd.append(sp);
    const lights = $$(".lw, .dawnband");
    jobs.push(() => {
      hd.classList.toggle("solid", scrollY > 40);
      const max = document.documentElement.scrollHeight - innerHeight;
      sp.style.setProperty("--sp", max > 0 ? (scrollY / max).toFixed(4) : 0);
      const lit = lights.some((s) => { const r = s.getBoundingClientRect(); return r.top < 60 && r.bottom > 60; });
      document.body.classList.toggle("lit", lit);
    });
  }

  // Hero: slow parallax, and dust in the air
  const heroImg = $(".hero-art img");
  if (heroImg && !reduce) jobs.push(() => { if (scrollY < innerHeight * 1.2) heroImg.style.setProperty("--hy", (scrollY * 0.18).toFixed(1)); });
  $$(".dust").forEach((d) => {
    if (reduce) return;
    for (let n = 0; n < 26; n++) {
      const i = document.createElement("i");
      i.style.left = Math.random() * 100 + "%"; i.style.top = 40 + Math.random() * 70 + "%";
      i.style.animationDelay = -Math.random() * 18 + "s"; i.style.animationDuration = 12 + Math.random() * 14 + "s";
      const s = 1 + Math.random() * 2.5; i.style.width = i.style.height = s + "px";
      d.append(i);
    }
  });

  // ---------- Layer by layer: rings peel off, cards climb the helix, chains break, colour floods in ----------
  $$("[data-lift]").forEach((sec) => {
    const cards = $$(".mod", sec);
    const M = cards.length; // modules plus the closing card
    const rings = $$(".rings .r", sec);
    const imgBreak = $(".a-break", sec), imgFree = $(".a-free", sec);
    const countEl = $("[data-k]", sec);
    const meters = $$(".tally [data-lever]", sec);
    const vines = $$(".vines", sec);
    const helix = $(".helix", sec);
    sec.style.setProperty("--m", M);
    cards.forEach((c, i) => c.style.setProperty("--i", i));

    // vine lengths, leaves and flowers
    const grow = [];
    vines.forEach((svg) => {
      $$("path", svg).forEach((p) => { const L = Math.ceil(p.getTotalLength()); p.style.setProperty("--len", L); });
      $$(".lf, .fl", svg).forEach((el) => grow.push(el));
    });

    // chain links that fly off when the chains break
    const links = $(".links", sec);
    if (links && !reduce) {
      const spots = [[30, 46], [68, 44], [33, 88], [66, 90], [50, 30], [24, 60], [76, 60]];
      const link = '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="3.2"><rect x="4" y="8" width="18" height="10" rx="5"/></svg>';
      for (let n = 0; n < 22; n++) {
        const [x, y] = spots[n % spots.length];
        const w = document.createElement("span"); w.innerHTML = link; const el = w.firstChild;
        el.style.left = x + (Math.random() * 8 - 4) + "%"; el.style.top = y + (Math.random() * 8 - 4) + "%";
        const a = Math.random() * Math.PI * 2, d = 160 + Math.random() * 380;
        el.style.setProperty("--dx", Math.cos(a) * d + "px"); el.style.setProperty("--dy", Math.sin(a) * d - 80 + "px");
        el.style.setProperty("--r", Math.random() * 720 - 360 + "deg");
        links.append(el);
      }
    }

    const levers = {};
    cards.forEach((c, i) => (c.dataset.lever || "").split(" ").filter(Boolean).forEach((l) => { (levers[l] = levers[l] || []).push(i); }));
    const BREAK = Math.floor((M - 1) * 0.5) + 0.5;
    let last = -1, burst = false;

    const put = (k) => {
      const kk = clamp(k, 0, M - 1);
      helix.style.setProperty("--k", kk.toFixed(3));
      const sat = clamp(kk / (M - 1.4), 0, 1);
      sec.style.setProperty("--sat", sat.toFixed(3));
      cards.forEach((c, i) => {
        const d = Math.abs(i - kk);
        c.style.opacity = d > 2.2 ? 0 : clamp(1 - d * (innerWidth < 900 ? 1.9 : 0.8), 0, 1).toFixed(3);
        c.style.pointerEvents = d < 0.5 ? "auto" : "none";
        c.classList.toggle("on", d < 0.5);
      });
      // ring j peels as module j comes forward
      rings.forEach((r, j) => {
        const q = clamp((kk - j + 0.35) / 0.9, 0, 1);
        r.classList.toggle("lit", q > 0.05);
        r.style.transform = q ? `scale(${1 + q * 0.55}) rotate(${(j % 2 ? -1 : 1) * q * 50}deg)` : "";
        r.style.opacity = (1 - q).toFixed(3);
      });
      // art: chained -> breaking -> free
      if (imgBreak) imgBreak.style.opacity = clamp((kk - (BREAK - 0.7)) / 0.8, 0, 1).toFixed(3);
      if (imgFree) imgFree.style.opacity = clamp((kk - (M - 2.6)) / 1.2, 0, 1).toFixed(3);
      const b = kk >= BREAK;
      if (b !== burst) { burst = b; sec.classList.toggle("burst", b); }
      const lifted = Math.min(M - 1, Math.floor(kk + 0.5));
      if (countEl && lifted !== last) { last = lifted; countEl.textContent = lifted; }
      meters.forEach((m) => { const list = levers[m.dataset.lever] || []; const done = list.filter((i) => i < kk + 0.5).length; m.style.setProperty("--f", list.length ? (done / list.length).toFixed(3) : 0); });
      vines.forEach((v) => v.style.setProperty("--g", sat.toFixed(3)));
      grow.forEach((el) => el.classList.toggle("on", sat >= Number(el.dataset.at || 0)));
      petals.level(b ? 0.18 + sat * 0.3 : 0, "lift");
    };

    if (reduce) { put(M - 1); return; }
    put(0);
    jobs.push(() => {
      const r = sec.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
      put(p * 1.06 * (M - 1) - 0.1);
      const inside = r.top < 0 && r.bottom > innerHeight;
      document.body.classList.toggle("in-scene", inside);
      if (!inside) petals.level(0, "lift");
    });
  });

  // ---------- Where every rupee goes: what Meta sees vs what you keep ----------
  $$("[data-rupee]").forEach((box) => {
    const btns = $$(".switch button", box), pill = $(".switch .pill", box);
    const camps = $$(".camp", box), verdict = $(".verdict", box);
    const fmt = (v, c) => (v < 0 ? "−" : v > 0 && c ? "+" : "") + "₹" + Math.abs(v).toLocaleString("en-IN");
    const set = (mode) => {
      const keep = mode === "keep";
      box.classList.toggle("keep", keep);
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
      const on = btns.find((b) => b.dataset.mode === mode);
      if (pill && on) { pill.style.width = on.offsetWidth + "px"; pill.style.transform = `translateX(${on.offsetLeft - 5}px)`; }
      const vals = camps.map((c) => (keep ? Number(c.dataset.profit) : Number(c.dataset.roas)));
      const best = Math.max(...vals);
      camps.forEach((c, i) => {
        const v = vals[i];
        $(".big", c).firstChild.textContent = keep ? fmt(v, true) : v.toFixed(1) + "x";
        $(".big small", c).textContent = keep ? "Profit after every cost" : "ROAS in Meta";
        c.classList.toggle("win", v === best);
        c.classList.toggle("pos", keep && v > 0); c.classList.toggle("neg", keep && v < 0);
        const bar = $(".bar i", c);
        const max = keep ? Math.max(...vals.map(Math.abs)) : best;
        bar.style.setProperty("--w", (Math.abs(v) / max) * 100 + "%");
        bar.style.setProperty("--c", keep ? (v < 0 ? "var(--loss)" : "var(--win)") : "var(--brown)");
      });
      if (verdict) verdict.innerHTML = keep ? verdict.dataset.keep : verdict.dataset.meta;
    };
    btns.forEach((b) => b.addEventListener("click", () => set(b.dataset.mode)));
    set("meta");
    addEventListener("resize", () => set(box.classList.contains("keep") ? "keep" : "meta"));
    // flip once on its own when it first comes into view, so people see the twist
    if (!reduce) {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => { if (!box.dataset.touched) set("keep"); }, 2200); } }, { threshold: 0.5 });
      io.observe(box);
      btns.forEach((b) => b.addEventListener("click", () => { box.dataset.touched = 1; }));
    }
  });

  // ---------- Your day: drag from before to after ----------
  $$("[data-day]").forEach((day) => {
    const r = $("input[type=range]", day);
    const put = () => day.style.setProperty("--cut", r.value + "%");
    r.addEventListener("input", put); put();
    if (!reduce) {
      const io = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return; io.disconnect();
        let t0 = 0; const from = 88, to = 50;
        const step = (t) => { if (day.dataset.touched) return; if (!t0) t0 = t; const q = clamp((t - t0) / 1600, 0, 1); const e = 1 - Math.pow(1 - q, 3); r.value = from + (to - from) * e; put(); if (q < 1) requestAnimationFrame(step); };
        r.value = from; put(); setTimeout(() => requestAnimationFrame(step), 400);
      }, { threshold: 0.45 });
      io.observe(day);
      r.addEventListener("pointerdown", () => { day.dataset.touched = 1; });
    }
  });

  // ---------- Value cards ----------
  $$(".val > div").forEach((c, k) => { c.style.transitionDelay = k * 0.08 + "s"; seen.observe(c); });

  // ---------- The calculator: every number is the visitor's own ----------
  $$("[data-calc]").forEach((calc) => {
    let cur = "inr";
    const rate = { inr: 1, usd: 1 / 80 };
    const inputs = $$("input[type=range]", calc);
    const val = (id) => Number(calc.querySelector(`#${id}`).value);
    const money = (v) => {
      v = v * rate[cur];
      if (cur === "usd") return "$" + Math.round(v).toLocaleString("en-US");
      if (v >= 1e7) return "₹" + (v / 1e7).toFixed(2) + " Cr";
      if (v >= 1e5) return "₹" + (v / 1e5).toFixed(1) + " L";
      return "₹" + Math.round(v).toLocaleString("en-IN");
    };
    const paint = () => {
      inputs.forEach((r) => {
        const out = calc.querySelector(`output[for="${r.id}"]`);
        if (!out) return;
        out.textContent = r.dataset.kind === "money" ? money(Number(r.value)) : r.value + (r.dataset.unit || "");
      });
      const spend = val("c-spend"), share = val("c-share") / 100, hours = val("c-hours");
      const lost = spend * share, saved = lost * 0.5;
      const hrs = hours * 4.33 * 0.6, hrsVal = hrs * 1000;
      const set = (id, v) => { const el = calc.querySelector(`[data-out="${id}"]`); if (el) el.textContent = v; };
      set("lost", money(lost)); set("saved", money(saved)); set("hours", Math.round(hrs) + " h"); set("hval", money(hrsVal)); set("year", money((saved + hrsVal) * 12));
    };
    inputs.forEach((r) => r.addEventListener("input", paint));
    $$(".cur button", calc).forEach((b) => b.addEventListener("click", () => { cur = b.dataset.cur; $$(".cur button", calc).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); paint(); }));
    paint();
  });

  // ---------- Agency: the 7am check scans every client ----------
  $$("[data-triage]").forEach((sec) => {
    const tiles = $$(".tr-tile", sec), board = $(".tr-board", sec);
    const nFlag = $("[data-n-flag]", sec), nOk = $("[data-n-ok]", sec);
    const put = (p) => {
      const scan = clamp(p, 0, 1);
      board.style.setProperty("--scan", scan.toFixed(3));
      board.style.setProperty("--scan-o", p > 0.01 && p < 0.99 ? 1 : 0);
      const cols = getComputedStyle(board).gridTemplateColumns.split(" ").length || 4;
      const rows = Math.ceil(tiles.length / cols);
      let done = 0, fl = 0;
      tiles.forEach((t, i) => {
        const checked = scan * rows >= Math.floor(i / cols) + 0.5;
        t.classList.toggle("ok", checked && !t.dataset.flag);
        t.classList.toggle("flag", checked && !!t.dataset.flag);
        if (checked) { done++; if (t.dataset.flag) fl++; }
      });
      if (nFlag) nFlag.textContent = fl;
      if (nOk) nOk.textContent = done - fl;
    };
    const go = () => {
      if (reduce) { put(1); return; }
      let t0 = 0; const step = (t) => { if (!t0) t0 = t; const q = clamp((t - t0) / 3200, 0, 1); put(q); if (q < 1) requestAnimationFrame(step); };
      put(0); requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); go(); } }, { threshold: 0.4 });
    io.observe(sec);
    const again = $(".tr-go", sec);
    if (again) again.addEventListener("click", go);
  });

  // ---------- Finale parallax and petals ----------
  const freeImg = $(".free-art img"), freeSec = $(".free");
  if (freeSec) jobs.push(() => {
    const r = freeSec.getBoundingClientRect();
    if (freeImg && !reduce) freeImg.style.setProperty("--fy", (r.top * -0.12).toFixed(1));
    const vis = clamp((innerHeight - r.top) / innerHeight, 0, 1) * (r.bottom > 0 ? 1 : 0);
    petals.level(vis > 0.15 ? 1 : 0, "free");
  });

  // ---------- Magnetic buttons ----------
  if (fine && !reduce) $$(".btn-gold").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 10}px, ${((e.clientY - r.top) / r.height - 0.5) * 8}px)`; });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });

  // ---------- Floating call button ----------
  const heroCta = $(".hero .btn-gold"), endSec = $(".free");
  if (heroCta && endSec) {
    const f = document.createElement("a"); f.className = "fcta"; f.href = heroCta.href; f.innerHTML = `<i></i>${heroCta.dataset.short || "Book a call"}`;
    f.setAttribute("tabindex", "-1"); f.setAttribute("aria-hidden", "true"); document.body.append(f);
    const hero = $(".hero");
    jobs.push(() => { const past = hero.getBoundingClientRect().bottom < 0; const atEnd = endSec.getBoundingClientRect().top < innerHeight * 0.6; f.classList.toggle("show", past && !atEnd); });
  }

  kick();
})();
