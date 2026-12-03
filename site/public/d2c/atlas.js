// Atlas page. One WebGL canvas draws the whole story behind the text:
//  - Atlas in chains under a layered stone world, in a barren land, ordered-dithered to black and marble;
//  - five painted frames: each layer of the world cracks off, the chains snap, the golden core is freed,
//    he stands free. Each frame dissolves into the next, cell by cell, outward from the world;
//  - colour seeps in as the layers fall, then the meadow in full colour, with petals.
// Scroll position drives every value. No libraries.
(() => {
  const doc = document.documentElement;
  doc.classList.remove("no-js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SNAP = new URLSearchParams(location.search).has("snap"); // test switch: no easing, for screenshots
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;

  // ---------- Brand or agency ----------
  const body = document.body;
  const setWho = (w) => {
    body.dataset.who = w;
    $$(".who button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.set === w)));
    $$("[data-deep]").forEach((a) => (a.href = w === "a" ? "/d2c/agencies" : "/d2c/founders"));
    try { localStorage.setItem("aib-who", w); } catch {}
    let n = 0; $$(".tablet").forEach((t) => { const show = !t.classList.contains(w === "a" ? "f" : "a"); t.classList.toggle("flip", show && n++ % 2 === 1); });
  };
  $$(".who button").forEach((b) => b.addEventListener("click", () => setWho(b.dataset.set)));
  let saved = null; try { saved = localStorage.getItem("aib-who"); } catch {}
  setWho(new URLSearchParams(location.search).get("for") === "agency" ? "a" : saved === "a" ? "a" : "f");

  // ---------- Header ----------
  const hd = $(".hd");

  // ---------- Source ring ----------
  const SOURCES = ["Meta Ads", "Google Ads", "Shopify", "GA4", "Courier", "Payments", "Email + SMS", "Stock", "Product costs", "Sale calendar"];
  const ring = $(".ring"), orbit = $(".ring .orbit");
  orbit.innerHTML = SOURCES.map((s) => `<span><i>${s}</i></span>`).join("");
  const ringSpans = $$("span", orbit);
  let ringW = null; // label widths for the phone layout, measured once
  addEventListener("resize", () => (ringW = null));

  // ---------- Frame hover light ----------
  $$(".frame").forEach((f) => {
    f.addEventListener("pointermove", (e) => {
      const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      f.style.setProperty("--mx", `${x * 100}%`); f.style.setProperty("--my", `${y * 100}%`);
      f.style.setProperty("--ry", `${(x - .5) * 5}deg`); f.style.setProperty("--rx", `${(.5 - y) * 4}deg`);
    });
    f.addEventListener("pointerleave", () => { f.style.setProperty("--ry", "0deg"); f.style.setProperty("--rx", "0deg"); });
  });
  // Tablets rise in
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.style.opacity = 1; e.target.style.transform = "none"; io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  if (!reduce) $$(".tablet, .split, .laws").forEach((el) => { el.style.opacity = 0; el.style.transform = "translateY(40px)"; el.style.transition = "opacity 1s cubic-bezier(.2,.7,.1,1), transform 1.2s cubic-bezier(.2,.7,.1,1)"; io.observe(el); });

  // ---------- WebGL ----------
  const cv = $("#world");
  const gl = cv.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!gl) { doc.classList.add("no-gl"); }

  const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `
precision highp float;
uniform sampler2D uA, uS, uM;   // first frame alone (fast first paint), all five frames in a 3x2 grid, the meadow
uniform vec2 uRes, uMS;
uniform vec4 uRect;      // statue image rect on screen, device px, top-left origin
uniform vec3 uMouse;     // x, y, strength
uniform float uDpr, uTime, uStep, uColor, uScene, uDim, uHasS, uHasM;   // uStep: 0 = chained ... 4 = free

const vec3 INK = vec3(.027);
const vec3 MARBLE = vec3(.925, .914, .886);
const vec2 GC = vec2(.5, .19);   // the world's centre in the first frame (uv)

float bayer2(vec2 a){ a = floor(a); return fract(a.x * .5 + a.y * a.y * .75); }
float bayer4(vec2 a){ return bayer2(.5 * a) * .25 + bayer2(a); }
float bayer8(vec2 a){ return bayer4(.5 * a) * .25 + bayer2(a); }
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

float vnoise(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 x){ return vnoise(x) * .6 + vnoise(x * 2.1 + 7.) * .3 + vnoise(x * 4.3 + 3.) * .1; }

vec3 frameAt(float i, vec2 uv){
  vec2 cr = vec2(mod(i, 3.), floor(i / 3.));
  return texture2D(uS, (cr + clamp(uv, .002, .998)) / vec2(3., 2.)).rgb;
}

vec3 statue(vec2 p, float cellH){
  vec2 uv = (p - uRect.xy) / uRect.zw;
  vec3 col = vec3(0.);
  if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) {
    vec3 c = texture2D(uA, uv).rgb;
    if (uHasS > .5) {
      float lo = floor(min(uStep, 3.999)), f = uStep - lo;
      // the next frame breaks through from the world outward, cell by cell
      float d = clamp(length((uv - GC) * vec2(1., 1.45)) / 1.15, 0., 1.);
      float pick = step(cellH * .55 + d * .45 + .0005, f);
      c = mix(frameAt(lo, uv), frameAt(lo + 1., uv), pick);
    }
    // the painted scene melts into the black page at every edge
    float fade = 1. - smoothstep(.6, 1., length((uv - vec2(.5, .47)) * vec2(1.85, 1.42)));
    col = c * fade * mix(1., .16, uDim);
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

  vec3 col = statue(p, h);
  float t = bayer8(cell);
  float sy = p.y / uRes.y;
  float field = (1. - sy) * .62 + fbm(p / (210. * uDpr) + uTime * .03) * .38;   // spring rises from the ground up
  if (uHasM > .5) {
    float pickM = step(field + .0005, uScene * 1.3 - .12 + (t - .5) * .14);
    col = mix(col, meadow(p), pickM);
  }

  float l = dot(col, vec3(.299, .587, .114));
  l = smoothstep(.2, .82, l);   // storm greys drop to black, so the marble and the stone world read first
  vec3 mono = mix(INK, MARBLE, step(t + .02, l));
  float n = mix(2., 6., uColor);
  vec3 qc = clamp(floor(col * n + t) / n, 0., 1.);
  float pickC = step(field * .8 + h2 * .2 + .0005, uColor * 1.25 - .12 + (t - .5) * .12);
  vec3 outc = mix(mono, qc, max(pickC, lens));
  outc = mix(outc, col, max(smoothstep(.8, 1., uColor), lens * .85));
  gl_FragColor = vec4(outc, 1.);
}`;

  let prog, U = {}, tex = {}, ready = false;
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
      ["uA", "uS", "uM", "uRes", "uMS", "uRect", "uMouse", "uDpr", "uTime", "uStep", "uColor", "uScene", "uDim", "uHasS", "uHasM"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
      const blank = (unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([2, 2, 2])); return t; };
      tex.A = blank(0); tex.S = blank(1); tex.M = blank(2);
      gl.uniform1i(U.uA, 0); gl.uniform1i(U.uS, 1); gl.uniform1i(U.uM, 2);
    } catch (e) { console.warn("Atlas: WebGL off,", e.message); doc.classList.add("no-gl"); prog = null; }
  }
  const has = { A: false, S: false, M: false };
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
    load("A", 0, "/d2c/atlas-img/hero.webp").then(() => { ready = true; });
    const later = () => { load("S", 1, "/d2c/atlas-img/frames.webp"); load("M", 2, "/d2c/atlas-img/meadow.webp"); };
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
  const weight = $("#weight"), lux = $("#lux"), imp = $("#imperium"), arc = $("#arcadia");
  const beats = $$(".beat"), frags = $$(".frag"), free = $(".free"), veil = $(".veil");
  const fragSeed = frags.map((f, i) => ({ el: f, d: (i * 0.037) % 0.16, rx: parseFloat(f.style.left) / 100, ry: parseFloat(f.style.top) / 100, ph: i * 1.7 }));
  const progress = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - H)); };
  const S = { step: 0, color: 0, scene: 0, dim: 0 };

  const frame = (now) => {
    const t = now / 1000;
    const mobile = W < 760;
    hd.classList.toggle("scrolled", scrollY > 10);

    const q = progress(weight);
    const inWeight = weight.getBoundingClientRect().top < H * .5;
    // one frame per beat: the world cracks, sheds its layers, the chains snap, he stands free
    const step = clamp((q - .14) / .62) * 4;
    // dim the scene behind the screens, then bring it back for Arcadia
    const lr = lux.getBoundingClientRect();
    const dim = smooth(H * .9, H * .1, lr.top) * (1 - smooth(H * .9, H * .2, arc.getBoundingClientRect().top));
    const a = progress(arc);
    const arcIn = smooth(H, 0, arc.getBoundingClientRect().top);
    const scene = Math.max(smooth(.02, .4, a), arcIn * .0);
    const page = clamp(scrollY / Math.max(1, doc.scrollHeight - H));
    const color = Math.max(smooth(1.4, 4, step) * .55, smooth(.3, .95, page) * .35, smooth(.12, .7, a));

    // ease every value a little so fast scrolls stay smooth
    const k = reduce || SNAP ? 1 : .14;
    S.step = mix(S.step, step, k);
    S.dim = mix(S.dim, dim, k); S.scene = mix(S.scene, scene, k); S.color = mix(S.color, color, k);
    mouse.s = mix(mouse.s, mouse.ts, .1);

    // statue rect, and the world: the full globe at first, the small golden core at the end (css px)
    const sh = mobile ? H * .62 : Math.min(H * .94, W * .62);
    const sw = sh * 2 / 3;
    const cx = mobile ? W * .5 : W * .69;
    const rx = cx - sw / 2, ry = (mobile ? H * .09 : H * .075) + Math.sin(t * .6) * 2;
    const e = smooth(2, 4, S.step);
    const gx = rx + .5 * sw, gy = ry + mix(.19, .075, e) * sh;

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
    // a halo of sources in an arc over the golden core, clear of his face; on a phone, three short rows
    if (mobile) {
      if (!ringW && ring.classList.contains("on")) { const w = ringSpans.map((el) => el.offsetWidth); if (w[0]) ringW = w; }
      const RW = ringW || ringSpans.map(() => 70);
      [[0, 4], [4, 7], [7, ringSpans.length]].forEach(([a, z], ri) => {
        const idx = ringSpans.slice(a, z).map((_, j) => a + j);
        let x = -(idx.reduce((sum, i) => sum + RW[i], 0) + 6 * (idx.length - 1)) / 2;
        idx.forEach((i) => { ringSpans[i].style.transform = `translate(${(x + RW[i] / 2).toFixed(1)}px, ${ri * 25 - 26}px) translate(-50%, -50%)`; x += RW[i] + 6; });
      });
    } else {
      const rrx = sw * .62, rry = sh * .12, oy = sh * .06, n = ringSpans.length;
      ringSpans.forEach((el, i) => { const ang = Math.PI * (1.06 + (i / (n - 1)) * .88); el.style.transform = `translate(${(Math.cos(ang) * rrx).toFixed(1)}px, ${(Math.sin(ang) * rry + oy + Math.sin(t * .8 + i) * 3).toFixed(1)}px) translate(-50%, -50%)`; });
    }

    // Arcadia text, petals
    const freeOn = a > .42;
    free.classList.toggle("on", freeOn); veil.classList.toggle("on", freeOn);
    petals.on(a > .25 && a < 1.01 && arc.getBoundingClientRect().top < H);

    if (prog && ready) {
      gl.uniform2f(U.uRes, cv.width, cv.height);
      gl.uniform2f(U.uMS, sizes.M[0], sizes.M[1]);
      gl.uniform4f(U.uRect, rx * dpr, ry * dpr, sw * dpr, sh * dpr);
      gl.uniform3f(U.uMouse, mouse.x * dpr, mouse.y * dpr, mouse.s);
      gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uTime, t);
      gl.uniform1f(U.uStep, S.step);
      gl.uniform1f(U.uColor, S.color); gl.uniform1f(U.uScene, has.M ? S.scene : 0); gl.uniform1f(U.uDim, S.dim);
      gl.uniform1f(U.uHasS, has.S ? 1 : 0); gl.uniform1f(U.uHasM, has.M ? 1 : 0);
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
      ps = ps.filter((p) => p.y < c.height + 30);
      ps.forEach((p) => {
        p.x += (p.vx + Math.sin(p.a) * .6 * dpr) * dt; p.y += p.vy * dt; p.a += p.va * dt;
        x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.col; x.globalAlpha = .85;
        x.beginPath(); x.ellipse(0, 0, p.r, p.r * .55, 0, 0, Math.PI * 2); x.fill(); x.restore();
      });
      requestAnimationFrame(step);
    };
    return { on(v) { if (reduce) return; if (v && !active) { active = true; c.classList.add("on"); last = performance.now(); requestAnimationFrame(step); } else if (!v) active = false; } };
  })();

  document.addEventListener("visibilitychange", () => { if (!document.hidden) requestAnimationFrame(frame); });
  requestAnimationFrame(frame);
})();
