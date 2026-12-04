// Atlas AI pages (/d2c/founders and /d2c/agencies). One WebGL canvas draws the whole story behind the text:
//  - the burdened statue, ordered-dithered to black and marble;
//  - the globe lifting off his shoulders, gaining a gold grid (Atlas AI holding the world);
//  - the statue dissolving, cell by cell, into the freed statue;
//  - colour seeping in, then the meadow in full colour, with petals.
// Scroll position drives every value. No libraries.
(() => {
  const doc = document.documentElement;
  doc.classList.remove("no-js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SNAP = new URLSearchParams(location.search).has("snap"); // test switch: no easing, for screenshots
  if (SNAP) doc.classList.add("snap");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;

  // ---------- Header ----------
  const hd = $(".hd");

  // ---------- Light or dark ----------
  const themeBtn = $(".theme"), themeMeta = $('meta[name="theme-color"]');
  let light = doc.dataset.theme === "light";
  const setTheme = (t, save) => {
    light = t === "light";
    doc.dataset.theme = t;
    if (themeMeta) themeMeta.setAttribute("content", light ? "#f4f1ea" : "#070707");
    if (themeBtn) themeBtn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    if (save) try { localStorage.setItem("aib-theme", t); } catch {}
  };
  setTheme(light ? "light" : "dark", false);
  if (themeBtn) themeBtn.addEventListener("click", () => setTheme(light ? "dark" : "light", true));

  // ---------- Source ring (each page lists its own sources on .ring) ----------
  const ring = $(".ring"), orbit = $(".ring .orbit");
  const SOURCES = (ring.dataset.sources || "Meta Ads,Google Ads,Shopify,GA4,Shiprocket,Klaviyo,WhatsApp,Stock,Product costs,Sale calendar").split(",");
  orbit.innerHTML = SOURCES.map((s) => `<span><i>${s}</i></span>`).join("");
  const ringSpans = $$("span", orbit);

  // ---------- Frame hover light ----------
  $$(".frame").forEach((f) => {
    f.addEventListener("pointermove", (e) => {
      const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      f.style.setProperty("--mx", `${x * 100}%`); f.style.setProperty("--my", `${y * 100}%`);
      f.style.setProperty("--ry", `${(x - .5) * 5}deg`); f.style.setProperty("--rx", `${(.5 - y) * 4}deg`);
    });
    f.addEventListener("pointerleave", () => { f.style.setProperty("--ry", "0deg"); f.style.setProperty("--rx", "0deg"); });
  });
  // Cards rise in, a little staggered within each row; charts inside them start when they arrive
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  $$(".reveal").forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.transitionDelay = (Math.min(sibs.indexOf(el), 5) * 70) + "ms";
    if (reduce || SNAP) el.classList.add("in"); else io.observe(el);
  });

  // ---------- Screens strip: focus, drag, counter, arrows, and a larger view ----------
  const strip = $("#screens.c-strip .bento"), sNav = $(".strip-nav");
  if (strip && sNav) {
    const tiles = $$(".tile", strip), [prev, next] = $$(".sn-btn", sNav);
    const count = $(".sn-count b", sNav), rail = $(".sn-rail", sNav);
    const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
    const gap = () => parseFloat(getComputedStyle(strip).columnGap) || 18;
    const step = () => (tiles[0] ? tiles[0].offsetWidth + gap() : 400);
    let raf = 0;
    const paint = () => {
      raf = 0;
      const sl = strip.scrollLeft, max = strip.scrollWidth - strip.clientWidth, w = step(), x0 = tiles[0] ? tiles[0].offsetLeft : 0;
      tiles.forEach((t) => { const d = Math.min(1, Math.abs(t.offsetLeft - x0 - sl) / w); t.style.setProperty("--f", reduce ? 0 : d.toFixed(3)); });
      const at = Math.min(tiles.length - 1, Math.round(sl / w));
      count.textContent = ROMAN[at] || String(at + 1);
      rail.style.setProperty("--p", (max > 0 ? (sl / max) * (1 - 1 / tiles.length) + 1 / tiles.length : 1).toFixed(3));
      prev.disabled = sl < 8; next.disabled = sl > max - 8;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const go = (dir) => strip.scrollBy({ left: dir * step(), behavior: reduce ? "auto" : "smooth" });
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    strip.addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    strip.addEventListener("keydown", (e) => {
      if (e.target !== strip) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    paint();

    // Drag with a mouse; it glides on after you let go, then settles on a screen
    let drag = null, moved = 0;
    strip.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, sl: strip.scrollLeft, t: performance.now(), v: 0 }; moved = 0;
    });
    addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx));
      if (moved > 4 && !strip.classList.contains("drag")) strip.classList.add("drag");
      if (moved <= 4) return;
      const now = performance.now(), before = strip.scrollLeft;
      strip.scrollLeft = drag.sl - dx;
      drag.v = (strip.scrollLeft - before) / Math.max(1, now - drag.t); drag.t = now;
    });
    addEventListener("pointerup", () => {
      if (!drag) return;
      const v = drag.v; drag = null;
      if (!strip.classList.contains("drag")) return;
      const target = Math.round((strip.scrollLeft + v * 220) / step()) * step();
      strip.classList.remove("drag");
      strip.scrollTo({ left: target, behavior: reduce ? "auto" : "smooth" });
    });
    strip.addEventListener("click", (e) => { if (moved > 4) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);

    // The larger view: the screen grows out of its frame into the middle of the page
    const shots = $$(".shot", strip);
    let box = null, cur = 0;
    const flip = (img, rect, back) => {
      const r = img.getBoundingClientRect();
      const k = [{ transform: `translate(${rect.left - r.left}px, ${rect.top - r.top}px) scale(${rect.width / r.width})`, opacity: back ? 1 : .7 }, { transform: "none", opacity: 1 }];
      return img.animate(back ? k.reverse() : k, { duration: reduce ? 0 : 560, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" });
    };
    const fill = (i) => {
      const s = shots[i], base = s.dataset.full, img = $(".lbx-img", box), small = $("img", s), t = tiles[i];
      img.src = small.currentSrc || small.src;        // the frame's own image first, so it shows at once
      img.alt = small.alt;
      const hi = new Image();
      hi.decoding = "async";
      hi.onload = () => { if (cur === i) img.src = hi.src; };
      hi.onerror = () => { if (!hi.src.endsWith(".webp")) hi.src = base + ".webp"; };
      hi.src = base + ".avif";
      $(".lbx-cap", box).innerHTML = `<b>${t.dataset.n}</b>${$("h3", t).textContent}`;
    };
    const show = (i) => {
      cur = (i + shots.length) % shots.length;
      if (!reduce) $(".lbx-img", box).animate([{ opacity: .25, transform: "scale(.985)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
      fill(cur);
      strip.scrollTo({ left: tiles[cur].offsetLeft - tiles[0].offsetLeft, behavior: "auto" });
    };
    const close = () => {
      if (!box || !box.open) return;
      const img = $(".lbx-img", box), to = shots[cur].getBoundingClientRect();
      box.classList.remove("on");
      const a = flip(img, to, true);
      a.onfinish = () => { box.close(); a.cancel(); shots[cur].focus({ preventScroll: true }); };
    };
    const arrow = (d) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const build = () => {
      box = document.createElement("dialog");
      box.className = "lbx";
      box.setAttribute("aria-label", "Screen, larger");
      box.innerHTML = '<div class="lbx-stage"><img class="lbx-img" alt="" width="1148" height="610" decoding="async"></div>' +
        `<button type="button" class="lbx-x" aria-label="Close">${arrow("M3.5 3.5l9 9M12.5 3.5l-9 9")}</button>` +
        `<div class="lbx-bar"><button type="button" aria-label="Previous screen">${arrow("M13 8H3M7 4L3 8l4 4")}</button><span class="lbx-cap"></span><button type="button" aria-label="Next screen">${arrow("M3 8h10M9 4l4 4-4 4")}</button></div>`;
      document.body.appendChild(box);
      const [bp, bn] = $$(".lbx-bar button", box);
      $(".lbx-x", box).addEventListener("click", close);
      bp.addEventListener("click", () => show(cur - 1));
      bn.addEventListener("click", () => show(cur + 1));
      box.addEventListener("click", (e) => { if (e.target === box || e.target.classList.contains("lbx-stage")) close(); });
      box.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
      box.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); });
    };
    const open = (i) => {
      if (!box) build();
      cur = i; fill(i);
      const from = shots[i].getBoundingClientRect();
      box.showModal();
      box.classList.add("on");
      flip($(".lbx-img", box), from, false);
    };
    shots.forEach((s, i) => s.addEventListener("click", () => open(i)));
  }

  // ---------- WebGL ----------
  const cv = $("#world");
  const gl = cv.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!gl) { doc.classList.add("no-gl"); }

  const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `
precision highp float;
uniform sampler2D uA, uB, uM;
uniform vec2 uRes, uMS;
uniform vec4 uRect;      // statue image rect on screen, device px, top-left origin
uniform vec3 uG;         // globe centre x, y and radius, device px
uniform vec3 uMouse;     // x, y, strength
uniform float uDpr, uTime, uLift, uFree, uColor, uScene, uDim, uGold, uHasB, uHasM, uLight, uIntro;   // uLight: 1 prints ink on paper

const vec3 INK = vec3(.027);
const vec3 MARBLE = vec3(.925, .914, .886);
const vec3 PAPER = vec3(.957, .945, .918);
const vec3 INKP = vec3(.25, .24, .22);   // light mode: soft grey ink on marble
const vec3 GOLD = vec3(.84, .70, .42);   // the accent: warm gold
const vec2 GC = vec2(.4932, .1888);   // globe centre in the burdened image (uv)
const vec2 GR = vec2(.2930, .1953);   // globe radius in the burdened image (uv)

float bayer2(vec2 a){ a = floor(a); return fract(a.x * .5 + a.y * a.y * .75); }
float bayer4(vec2 a){ return bayer2(.5 * a) * .25 + bayer2(a); }
float bayer8(vec2 a){ return bayer4(.5 * a) * .25 + bayer2(a); }
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

float vnoise(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 x){ return vnoise(x) * .6 + vnoise(x * 2.1 + 7.) * .3 + vnoise(x * 4.3 + 3.) * .1; }

vec3 statue(vec2 p, float cellH){
  vec2 uv = (p - uRect.xy) / uRect.zw;
  vec3 bg = vec3(uLight);   // the page: black, or white paper in light mode
  vec3 col = bg;
  if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) {
    vec3 a = texture2D(uA, uv).rgb;
    // the globe's old place goes dark as soon as it starts to lift
    float inOld = 1. - smoothstep(.96, 1., length((uv - GC) / GR));
    a = mix(a, vec3(mix(.015, .97, uLight)), inOld * smoothstep(0., .06, uLift));
    vec3 b = texture2D(uB, uv).rgb;
    float pick = step(cellH * .72 + uv.y * .28 + .0005, uFree) * uHasB;   // the freed statue arrives top-down, cell by cell
    // the painted scene melts into the black page at every edge
    float fade = 1. - smoothstep(.6, 1., length((uv - vec2(.5, .53)) * vec2(1.85, 1.75)));
    col = mix(mix(bg, mix(a, b, pick), fade), bg, uDim * .84);
  }
  // the globe, wherever it is now
  vec2 q = (p - uG.xy) / uG.z;
  float r = length(q);
  if (r < 1.) {
    vec3 g = texture2D(uA, GC + q * GR).rgb;
    float z = sqrt(1. - r * r);
    float lon = atan(q.x, z) + uTime * .22;
    float lat = asin(clamp(q.y, -1., 1.));
    float grid = max(smoothstep(.965, 1., cos(lon * 10.)), smoothstep(.965, 1., cos(lat * 9.)));
    float dots = step(.985, hash(floor(vec2(lon * 40., lat * 40.)))) * step(.5, fract(uTime * .5 + hash(floor(vec2(lon * 40., lat * 40.)))));
    vec3 lit = g * (1. + .25 * uGold);
    lit = mix(lit, GOLD * 1.25, (grid * .85 + dots) * uGold * (.4 + .6 * z));
    lit += GOLD * pow(1. - z, 3.) * .9 * uGold;                     // rim light
    float edge = mix(1., smoothstep(1., .9, r), smoothstep(0., .25, uLift)); // the hands let go
    col = mix(col, mix(lit, bg, uDim * (uRes.x < 760. * uDpr ? .78 : .74)), edge);
  }
  return col;
}

vec3 meadow(vec2 p){
  float s = max(uRes.x / uMS.x, uRes.y / uMS.y);
  vec2 focus = vec2(uRes.x < uRes.y ? .27 : .5, .5);   // on a phone, keep the statue in frame
  vec2 uv = (p - uRes * .5) / s / uMS + focus;
  uv.x += sin(uTime * .07) * .004 * (1. - uv.y);
  return texture2D(uM, uv).rgb;
}

void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float md = length(frag - uMouse.xy) / (150. * uDpr);
  float lens = (1. - smoothstep(.55, 1., md)) * uMouse.z;
  float px = uDpr * mix(mix(3., 1., smoothstep(.62, 1., uColor)), 1., lens);
  vec2 cell = floor(frag / px);
  vec2 p = (cell + .5) * px;
  float h = hash(cell + floor(uDpr));
  float h2 = hash(cell * 1.7 + 11.3);

  // the first seconds: the statue gathers out of drifting dust
  vec2 sp = p;
  float r0 = 1. - uIntro;
  sp += ((vec2(h, h2) - .5) * 560. + vec2(0., 90.)) * r0 * r0 * uDpr;
  vec3 col = statue(sp, h);
  col = mix(vec3(uLight), col, step(h * .9, uIntro * 1.08));
  float t = bayer8(cell);
  float sy = p.y / uRes.y;
  float field = (1. - sy) * .62 + fbm(p / (210. * uDpr) + uTime * .03) * .38;   // spring rises from the ground up
  if (uHasM > .5) {
    float pickM = step(field + .0005, uScene * 1.3 - .12 + (t - .5) * .14);
    col = mix(col, meadow(p), pickM);
  }

  float l = dot(col, vec3(.299, .587, .114));
  l = smoothstep(.13, .84, l);   // storm greys drop to black, so the marble reads first
  vec3 mono = mix(mix(INK, INKP, uLight), mix(MARBLE, PAPER, uLight), step(t + .02, l + uLight * .05));   // paper stays clean paper
  float n = mix(2., 6., uColor);
  vec3 qc = clamp(floor(col * n + t) / n, 0., 1.);
  float pickC = step(field * .8 + h2 * .2 + .0005, uColor * 1.25 - .12 + (t - .5) * .12);
  vec3 outc = mix(mono, qc, max(pickC, lens));
  outc = mix(outc, col, max(smoothstep(.8, 1., uColor), lens * .85));
  if (uLight > .5) {   // marble by day: warm stone with soft veins
    float v = fbm(frag / (320. * uDpr) + 3.1);
    float v1 = 1. - smoothstep(0., .06, abs(sin((frag.x * .55 + frag.y) / (430. * uDpr) + v * 6.)));
    float v2 = 1. - smoothstep(0., .035, abs(sin((frag.x - frag.y * .45) / (270. * uDpr) + v * 9. + 2.)));
    outc *= 1. - (v1 * .075 + v2 * .045) * (1. - uScene);
    outc *= vec3(1., .994, .978);
  }
  gl_FragColor = vec4(outc, 1.);
}`;

  let prog, U = {}, tex = {}, ready = false, introT0 = 0;
  const sizes = { M: [1600, 1067] };
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ["uA", "uB", "uM", "uRes", "uMS", "uRect", "uG", "uMouse", "uDpr", "uTime", "uLift", "uFree", "uColor", "uScene", "uDim", "uGold", "uHasB", "uHasM", "uLight", "uIntro"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
      const blank = (unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([2, 2, 2])); return t; };
      tex.A = blank(0); tex.B = blank(1); tex.M = blank(2);
      gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1); gl.uniform1i(U.uM, 2);
    } catch (e) { console.warn("Atlas: WebGL off,", e.message); doc.classList.add("no-gl"); prog = null; }
  }
  const has = { A: false, B: false, M: false };
  const load = (key, unit, src) => new Promise((res) => {
    const img = new Image(); img.decoding = "async"; img.src = src;
    img.onload = () => {
      if (!prog) return res();
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[key]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (key === "M") sizes.M = [img.naturalWidth, img.naturalHeight];
      has[key] = true; res();
    };
    img.onerror = () => res();
  });
  if (prog) {
    load("A", 0, "/d2c/atlas-img/hero.webp").then(() => { ready = true; introT0 = performance.now(); });
    const later = () => { load("B", 1, "/d2c/atlas-img/free.webp"); load("M", 2, "/d2c/atlas-img/meadow.webp"); };
    addEventListener("load", () => ("requestIdleCallback" in window ? requestIdleCallback(later, { timeout: 1500 }) : setTimeout(later, 300)));
  }

  // ---------- Layout ----------
  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (prog) gl.viewport(0, 0, cv.width, cv.height);
  };
  addEventListener("resize", resize); resize();

  // ---------- Mouse lens ----------
  const mouse = { x: -9999, y: -9999, s: 0, ts: 0 };
  addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; mouse.x = e.clientX; mouse.y = e.clientY; mouse.ts = 1; }, { passive: true });
  document.addEventListener("pointerleave", () => (mouse.ts = 0));

  // ---------- Scroll state ----------
  const weight = $("#weight"), lux = $("[data-dim]"), arc = $("#arcadia");
  const beats = $$(".beat"), frags = $$(".frag"), free = $(".free"), veil = $(".veil");
  const fragSeed = frags.map((f, i) => ({ el: f, d: (i * 0.037) % 0.16, rx: parseFloat(f.style.left) / 100, ry: parseFloat(f.style.top) / 100, ph: i * 1.7 }));
  const progress = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - H)); };
  const S = { lift: 0, free: 0, color: 0, scene: 0, dim: 0, gold: 0, tour: 0, tx: .69, ts: 1, ty: 0, bloomed: false };
  // where the statue stands for each section: [centre x, size, drop], as parts of the screen
  const TOUR = { profit: [.88, .72, .12], handle: [.5, .9, .08], start: [.12, .72, .12], day: [.86, .78, .1], screens: [.88, .68, .14], rules: [.12, .72, .12], questions: [.86, .78, .1] };
  const tourEls = Object.keys(TOUR).map((id) => [document.getElementById(id), TOUR[id]]).filter((a) => a[0]);
  const tourAt = () => {
    if (!tourEls.length) return { x: .69, s: 1, y: 0 };
    const pts = tourEls.map(([el, v]) => { const r = el.getBoundingClientRect(); return [r.top + r.height / 2 - H / 2, v]; });
    const i = pts.findIndex((p) => p[0] > 0);
    let a, b, f = 0;
    if (i === -1) a = b = pts[pts.length - 1][1];
    else if (i === 0) a = b = pts[0][1];
    else { a = pts[i - 1][1]; b = pts[i][1]; const d0 = -pts[i - 1][0], d1 = pts[i][0]; f = d0 / Math.max(1, d0 + d1); }
    const e = f * f * (3 - 2 * f), x = mix(a[0], b[0], e);
    return { x: W < 760 ? .5 + (x - .5) * .45 : x, s: mix(a[1], b[1], e), y: mix(a[2], b[2], e) - Math.sin(f * Math.PI) * .06 };
  };

  const frame = (now) => {
    const t = now / 1000;
    const mobile = W < 760;
    hd.classList.toggle("scrolled", scrollY > 10);

    const q = progress(weight);
    const inWeight = weight.getBoundingClientRect().top < H * .5;
    const lift = smooth(.5, .8, q);
    const freeT = smooth(.56, .93, q);
    const gold = smooth(.6, .92, q);
    // dim the scene behind the screens, then bring it back for Arcadia
    const lr = lux.getBoundingClientRect();
    const tourOn = smooth(H * .9, H * .1, lr.top) * (1 - smooth(H * .9, H * .2, arc.getBoundingClientRect().top));
    const dim = tourOn * (mobile ? .9 : .76);   // less dim than before: the statue stays with you
    const a = progress(arc);
    const arcIn = smooth(H, 0, arc.getBoundingClientRect().top);
    const scene = Math.max(smooth(.02, .4, a), arcIn * .0);
    const page = clamp(scrollY / Math.max(1, doc.scrollHeight - H));
    // colour is the story: hard black and white while he carries the world, colour rising from the
    // ground as the world lifts off, warm colour once he stands free, full colour in Arcadia
    const color = Math.max(smooth(.46, .97, q) * .62, smooth(.3, .95, page) * .35, smooth(.12, .7, a));

    // ease every value a little so fast scrolls stay smooth
    const k = reduce || SNAP ? 1 : .14;
    S.lift = mix(S.lift, lift, k); S.free = mix(S.free, freeT, k); S.gold = mix(S.gold, gold, k);
    S.dim = mix(S.dim, dim, k); S.scene = mix(S.scene, scene, k); S.color = mix(S.color, color, k);
    mouse.s = mix(mouse.s, mouse.ts, .1);
    const tw = tourAt();
    S.tour = mix(S.tour, tourOn, k); S.tx = mix(S.tx, tw.x, k * .6); S.ts = mix(S.ts, tw.s, k * .6); S.ty = mix(S.ty, tw.y, k * .6);
    const ts = mix(1, S.ts, S.tour);
    const intro = SNAP || reduce ? 1 : (introT0 ? 1 - Math.pow(1 - clamp((now - introT0) / 2400), 3) : 0);

    // statue rect and globe, in css px
    const shrink = (1 - S.lift * (mobile ? .12 : .2)) * ts;
    const sh = (mobile ? H * .62 : Math.min(H * .94, W * .62)) * shrink;
    const sw = sh * 2 / 3;
    const cx = mix(mobile ? W * .5 : W * .69, S.tx * W, S.tour);
    const drop = S.lift * H * (mobile ? .12 : .2);
    const rx = cx - sw / 2, ry = (mobile ? H * .09 : H * .075) + drop + S.ty * H * S.tour + Math.sin(t * .6) * 2;
    const g0x = rx + .4932 * sw, g0y = ry + .1888 * sh, g0r = .293 * sw;
    const e = S.lift;
    const gr = mix(g0r, (mobile ? H * .085 : H * .11) * ts, e);
    const gx = mix(g0x, cx, e), gy = mix(g0y, ry - (mobile ? H * .015 : H * .08) * ts, e) - Math.sin(e * Math.PI) * H * .04;

    // beats
    let on = 0; beats.forEach((b, i) => { if (q >= parseFloat(b.dataset.at)) on = i; });
    beats.forEach((b, i) => b.classList.toggle("on", inWeight && i === on && q < .999 && weight.getBoundingClientRect().bottom > H * .4));

    // fragments: scatter in, shiver, then get pulled into the globe
    const pull = smooth(.46, .7, q);
    fragSeed.forEach((f) => {
      const appear = smooth(f.d, f.d + .12, q);
      const fx = f.rx * W, fy = f.ry * H;
      const jx = Math.sin(t * 1.3 + f.ph) * 6 * (1 - pull), jy = Math.cos(t * 1.1 + f.ph) * 5 * (1 - pull);
      const tx = mix(0, gx - fx, pull * pull), ty = mix(0, gy - fy, pull * pull);
      const sc = 1 - pull * .85;
      f.el.style.opacity = (appear * (1 - smooth(.62, .7, q)) * (mobile && f.rx < .5 ? .55 : 1)).toFixed(3);
      f.el.style.transform = `translate(${(tx + jx).toFixed(1)}px, ${(ty + jy).toFixed(1)}px) translate(-50%, -50%) scale(${sc.toFixed(3)}) rotate(${((1 - appear) * 8 - pull * 30).toFixed(1)}deg)`;
    });

    // source ring around the held globe
    const ringOn = q > .74 && q < .999;
    ring.classList.toggle("on", ringOn);
    ring.style.transform = `translate(${gx}px, ${gy}px)`;
    const rr = gr * (mobile ? 1.9 : 2.1);
    ringSpans.forEach((s, i) => { const ang = (i / ringSpans.length) * Math.PI * 2 + t * .08; s.style.transform = `translate(${(Math.cos(ang) * rr).toFixed(1)}px, ${(Math.sin(ang) * rr * .5).toFixed(1)}px) translate(-50%, -50%)`; });

    // Arcadia text, petals
    const freeOn = a > .42;
    free.classList.toggle("on", freeOn); veil.classList.toggle("on", freeOn);
    if (freeOn && !S.bloomed) { S.bloomed = true; petals.burst(); }   // (10) petals bloom up from the meadow
    petals.on(a > .25 && a < 1.01 && arc.getBoundingClientRect().top < H);

    if (prog && ready) {
      gl.uniform2f(U.uRes, cv.width, cv.height);
      gl.uniform2f(U.uMS, sizes.M[0], sizes.M[1]);
      gl.uniform4f(U.uRect, rx * dpr, ry * dpr, sw * dpr, sh * dpr);
      gl.uniform3f(U.uG, gx * dpr, gy * dpr, gr * dpr);
      gl.uniform3f(U.uMouse, mouse.x * dpr, mouse.y * dpr, mouse.s);
      gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uTime, t);
      gl.uniform1f(U.uLift, S.lift); gl.uniform1f(U.uFree, S.free); gl.uniform1f(U.uGold, S.gold);
      gl.uniform1f(U.uColor, S.color); gl.uniform1f(U.uScene, has.M ? S.scene : 0); gl.uniform1f(U.uDim, S.dim);
      gl.uniform1f(U.uIntro, intro);
      gl.uniform1f(U.uHasB, has.B ? 1 : 0); gl.uniform1f(U.uHasM, has.M ? 1 : 0); gl.uniform1f(U.uLight, light ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    hd.classList.toggle("light", S.scene > .5);
    window.__atlas = S;
    if (!document.hidden) requestAnimationFrame(frame);
  };

  // ---------- Petals (plain 2D canvas, only in Arcadia) ----------
  const petals = (() => {
    const c = $("#petals"), x = c.getContext("2d");
    const COLS = ["#e8433a", "#f4f1ea", "#f7c948", "#7a8be0", "#f39bb0"];
    let ps = [], active = false, last = 0;
    const size = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; };
    addEventListener("resize", size); size();
    const spawn = () => ({ x: Math.random() * c.width, y: -20 * dpr, vx: (Math.random() * .6 + .2) * dpr, vy: (Math.random() * .8 + .6) * dpr, r: (Math.random() * 4 + 3) * dpr, a: Math.random() * 6.28, va: (Math.random() - .5) * .06, col: COLS[(Math.random() * COLS.length) | 0] });
    const step = (now) => {
      if (!active && !ps.length) { c.classList.remove("on"); return; }
      const dt = Math.min(3, (now - last) / 16.7 || 1); last = now;
      if (active && ps.length < (innerWidth < 760 ? 22 : 46) && Math.random() < .4) ps.push(spawn());
      x.clearRect(0, 0, c.width, c.height);
      ps = ps.filter((p) => p.y < c.height + 30 || p.vy < 0);
      ps.forEach((p) => {
        p.x += (p.vx + Math.sin(p.a) * .6 * dpr) * dt; p.y += p.vy * dt; p.a += p.va * dt; if (p.g) p.vy = Math.min(p.vy + p.g * dt, 1.6 * dpr);
        x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.col; x.globalAlpha = .85;
        x.beginPath(); x.ellipse(0, 0, p.r, p.r * .55, 0, 0, Math.PI * 2); x.fill(); x.restore();
      });
      requestAnimationFrame(step);
    };
    const burst = () => {
      if (reduce) return;
      const n = innerWidth < 760 ? 34 : 70;
      for (let i = 0; i < n; i++) ps.push({ ...spawn(), x: (.1 + Math.random() * .8) * c.width, y: c.height + 10 * dpr, vx: (Math.random() - .5) * 2.2 * dpr, vy: -(Math.random() * 7 + 6) * dpr, g: .11 * dpr });
      if (!active) { c.classList.add("on"); last = performance.now(); requestAnimationFrame(step); }
    };
    return { burst, on(v) { if (reduce) return; if (v && !active) { active = true; c.classList.add("on"); last = performance.now(); requestAnimationFrame(step); } else if (!v) active = false; } };
  })();

  // ================= 4 Dec: ten upgrades, shared by both pages =================
  const ROMANS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

  // ---------- (2) Money moves: numbers count up when they arrive; the result lands with a stamp ----------
  const NUM = /([+\-\u2212]?)(\$?)(\d[\d,]*(?:\.\d+)?)/;
  const countUp = (el, dur, delay) => {
    if (reduce || SNAP || el.dataset.cu) return false;
    const txt = el.textContent, m = txt.match(NUM);
    if (!m) return false;
    el.dataset.cu = "1";
    const raw = m[3], val = parseFloat(raw.replace(/,/g, "")), dec = (raw.split(".")[1] || "").length, comma = raw.includes(",");
    const pre = txt.slice(0, m.index + m[1].length + m[2].length), post = txt.slice(m.index + m[0].length);
    const fmt = (v) => pre + (comma ? v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec)) + post;
    el.textContent = fmt(0);
    setTimeout(() => {
      const t0 = performance.now();
      const tick = (now) => {
        const x = clamp((now - t0) / dur), e = 1 - Math.pow(1 - x, 3);
        el.textContent = x < 1 ? fmt(dec ? val * e : Math.round(val * e)) : txt;
        if (x < 1) requestAnimationFrame(tick); else el.dispatchEvent(new Event("counted"));
      };
      requestAnimationFrame(tick);
    }, delay);
    return true;
  };
  const stampOn = (el) => el.addEventListener("counted", () => el.classList.add("stamp"), { once: true });
  const inner = (td) => { if (td.tagName !== "TD") return td; if (!td.firstElementChild) td.innerHTML = `<span>${td.innerHTML}</span>`; return td.firstElementChild; };
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    $$(".wf li > b, .be .num, .vt td.n, .bx li.flag strong", e.target).forEach((el, i) => {
      const t = inner(el), keep = el.closest(".keep, .kp");
      if (countUp(t, keep ? 1500 : 1100, 260 + i * 85) && keep) stampOn(t);
    });
  }), { threshold: .3 });
  $$(".panel").forEach((p) => { $$(".vt td.n", p).forEach(inner); cio.observe(p); });
  // the hero card writes itself: each line slides in, its number counts, and "You keep" lands last
  $$(".hero .rc li").forEach((li) => {
    const v = li.lastElementChild, d = (parseFloat(getComputedStyle(li).animationDelay) || 0) * 1000;
    if (countUp(v, li.classList.contains("keep") ? 900 : 520, d + 120) && li.classList.contains("keep")) stampOn(v);
  });

  // ---------- (3) The temple on phones: swipe between pillars, with Roman numeral tabs ----------
  const cols = $("#handle .cols");
  if (cols) {
    const cs = $$(".col", cols);
    const tabs = document.createElement("div");
    tabs.className = "col-tabs";
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "Pillars");
    tabs.innerHTML = cs.map((c, i) => `<button type="button" role="tab" aria-selected="${i ? "false" : "true"}"><b>${ROMANS[i]}</b>${$("h3", c).textContent}</button>`).join("");
    cols.before(tabs);
    const btns = $$("button", tabs);
    const swipe = () => cols.scrollWidth > cols.clientWidth + 4;
    const sync = () => {
      const mid = cols.scrollLeft + cols.clientWidth / 2;
      let at = 0, best = 1e9;
      cs.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < best) { best = d; at = i; } });
      btns.forEach((b, i) => b.setAttribute("aria-selected", i === at ? "true" : "false"));
      const on = swipe();
      cs.forEach((c, i) => { c.classList.toggle("lit", on && i === at); if (on && i === at) c.classList.add("in"); });
    };
    let sq = 0;
    cols.addEventListener("scroll", () => { if (!sq) sq = requestAnimationFrame(() => { sq = 0; sync(); }); }, { passive: true });
    btns.forEach((b, i) => b.addEventListener("click", () => cols.scrollTo({ left: cs[i].offsetLeft - (cols.clientWidth - cs[i].offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" })));
    addEventListener("resize", sync);
    sync();
    // (9) pillars light up: hover with a mouse, tap on a touch screen
    cs.forEach((c) => c.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !swipe()) { cs.forEach((o) => o !== c && o.classList.remove("lit")); c.classList.toggle("lit"); } }, { passive: true }));
  }

  // ---------- (4) A lens on the key number in each app screen ----------
  const lio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    lio.unobserve(e.target);
    const b = e.target.dataset.full.replace(/-2296$/, "-1600"), i = $(".lens i", e.target);
    i.style.backgroundImage = `url("${b}.webp")`;
    i.style.backgroundImage = `image-set(url("${b}.avif") type("image/avif"), url("${b}.webp") type("image/webp"))`;
  }), { rootMargin: "400px" });
  $$(".shot[data-lens]").forEach((s) => {
    const [x, y, label] = s.dataset.lens.split("|");
    const l = document.createElement("span");
    l.className = "lens";
    l.setAttribute("aria-hidden", "true");
    l.innerHTML = `<i></i><em>${label}</em>`;
    const home = () => { s.style.setProperty("--x", x); s.style.setProperty("--y", y); s.classList.remove("roam"); };
    home();
    s.appendChild(l);
    lio.observe(s);
    s.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || reduce) return;
      const r = s.getBoundingClientRect();
      s.style.setProperty("--x", ((e.clientX - r.left) / r.width * 100).toFixed(2));
      s.style.setProperty("--y", ((e.clientY - r.top) / r.height * 100).toFixed(2));
      s.classList.add("roam");
    });
    s.addEventListener("pointerleave", home);
  });

  // ---------- (5) Roman numeral spine: each section gets its numeral, and a fluted column fills as you read ----------
  const secs = $$("main > section").filter((s) => s.id && (s.classList.contains("sec") || s.id === "arcadia"));
  const label = (s) => $(".sh .mono, .free .mono", s);
  secs.forEach((s, i) => { const m = label(s); if (m && !m.dataset.n) { m.dataset.n = ROMANS[i]; m.innerHTML = `<b class="rn">${ROMANS[i]}</b>${m.innerHTML}`; } });
  const spine = document.createElement("nav");
  spine.className = "spine";
  spine.setAttribute("aria-label", "Sections on this page");
  spine.innerHTML = '<span class="sp-col" aria-hidden="true"><i></i></span>' + secs.map((s, i) => `<a href="#${s.id}"><b>${ROMANS[i]}</b><span>${(label(s) || s).textContent.replace(ROMANS[i], "").trim()}</span></a>`).join("");
  document.body.appendChild(spine);
  const marks = $$("a", spine), spFill = $(".sp-col i", spine);
  const hdProg = document.createElement("i");
  hdProg.className = "hd-prog";
  hdProg.setAttribute("aria-hidden", "true");
  hd.appendChild(hdProg);
  const place = () => { const total = Math.max(1, doc.scrollHeight - H); secs.forEach((s, i) => marks[i].style.setProperty("--at", clamp((s.offsetTop - H * .3) / total).toFixed(4))); };
  addEventListener("load", place);
  addEventListener("resize", place);
  setTimeout(place, 1200);
  place();

  // ---------- (10) On phones, a slim call bar after the hero ----------
  const hcta = $(".hd .btn"), ft = $(".ft");
  const bar = document.createElement("div");
  bar.className = "callbar";
  if (hcta) bar.innerHTML = `<a class="btn btn-m" href="${hcta.getAttribute("href")}">Book a call <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;
  document.body.appendChild(bar);

  let rq = 0;
  const onScroll = () => {
    rq = 0;
    const total = Math.max(1, doc.scrollHeight - H), p = clamp(scrollY / total);
    spFill.style.transform = `scaleY(${p.toFixed(4)})`;
    hdProg.style.transform = `scaleX(${p.toFixed(4)})`;
    let on = -1;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < H * .5) on = i; });
    marks.forEach((m, i) => m.classList.toggle("on", i === on));
    const ending = free.classList.contains("on") || ft.getBoundingClientRect().top < H;
    spine.classList.toggle("show", scrollY > H * .8 && !ending);
    bar.classList.toggle("show", !!hcta && scrollY > H * .9 && !ending);
  };
  addEventListener("scroll", () => { if (!rq) rq = requestAnimationFrame(onScroll); }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // ---------- (9) Surfaces that respond: cards tilt toward the cursor with a marble glint; a tap presses them ----------
  $$(".panel, .step, .laws li, #screens .tile, .qa, .hero .scroll.s-glass .sheet").forEach((el) => {
    el.classList.add("tilt");
    const move = (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, m = Math.min(3.2, 760 / r.width);
      el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      el.style.setProperty("--ry", ((x - .5) * m * 2).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((.5 - y) * m * 1.6).toFixed(2) + "deg");
      el.classList.add("hov");
    };
    const rest = () => { el.classList.remove("hov", "press"); el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); };
    el.addEventListener("pointermove", (e) => { if (!reduce && e.pointerType === "mouse") move(e); });
    el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") rest(); });
    el.addEventListener("pointerdown", (e) => { if (reduce || e.pointerType === "mouse") return; move(e); el.classList.add("press"); setTimeout(rest, 700); }, { passive: true });
  });

  document.addEventListener("visibilitychange", () => { if (!document.hidden) requestAnimationFrame(frame); });
  requestAnimationFrame(frame);
})();
