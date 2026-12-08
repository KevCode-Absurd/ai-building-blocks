/* Atlas Town: pixel world engine + page interactions. No dependencies. */
(function () {
  "use strict";
  var MW = 1536, MH = 1024;
  var S = "/d2c/town/s/";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* native sprite sizes (px) */
  var DIM = {"adbuyer": [36, 51], "bookworm": [57, 45], "boxcrab": [57, 46], "clerk": [32, 54], "courier": [41, 54], "crane": [60, 54], "founder": [32, 51], "foxlet": [49, 54], "keeper": [36, 52], "librarian": [34, 52], "mayor": [38, 54], "mole": [58, 47], "mossy": [51, 43], "moth": [57, 49], "oracle": [40, 52], "owl": [57, 54], "painter": [41, 52], "parrot": [59, 50], "piggy": [47, 52], "postie": [38, 52], "scout": [35, 52], "sheep": [57, 54], "slime": [60, 46], "watch": [36, 54]};
  var HD = {"adbuyer": [94, 133], "bookworm": [132, 103], "boxcrab": [131, 107], "clerk": [88, 139], "courier": [105, 139], "crane": [138, 125], "founder": [82, 133], "foxlet": [115, 125], "keeper": [93, 133], "librarian": [90, 135], "mayor": [99, 139], "mole": [133, 108], "mossy": [118, 99], "moth": [132, 116], "oracle": [104, 134], "owl": [132, 125], "painter": [106, 135], "parrot": [136, 115], "piggy": [109, 120], "postie": [99, 135], "scout": [90, 133], "sheep": [132, 125], "slime": [137, 108], "watch": [95, 138]};
  /* creatures are drawn a bit smaller than people */
  var PET = { mossy: 1, piggy: 1, foxlet: 1, owl: 1, crane: 1, bookworm: 1, slime: 1, boxcrab: 1, parrot: 1, mole: 1, moth: 1, sheep: 1 };

  /* ---------------- theme ---------------- */
  var root = document.documentElement;
  var modeBtn = $("#mode");
  function theme() { return root.getAttribute("data-theme") === "night" ? "night" : "day"; }
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("atlas-town-theme", t); } catch (e) {}
    modeBtn.setAttribute("aria-label", t === "night" ? "Switch to day mode" : "Switch to night mode");
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute("content", t === "night" ? "#0c1426" : "#6fcf9f");
    $$(".art-night").forEach(function (im) { im.loading = "eager"; });
    document.dispatchEvent(new CustomEvent("themechange"));
  }
  modeBtn.addEventListener("click", function () { setTheme(theme() === "night" ? "day" : "night"); });
  setTheme(theme());

  /* ---------------- world engine ---------------- */
  var worlds = [];
  function World(stage, opts) {
    this.stage = stage;
    this.layer = $(".actors", stage);
    this.scale = (opts && opts.scale) || 2;
    this.actors = [];
    this.active = false;
    worlds.push(this);
    var self = this;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { self.active = es[0].isIntersecting; }, { threshold: 0.05 }).observe(stage);
    } else { this.active = true; }
  }
  World.prototype.add = function (name, x, y, o) {
    var a = new Actor(this, name, x, y, o || {});
    this.actors.push(a);
    return a;
  };
  World.prototype.until = function () {
    var self = this;
    return new Promise(function (res) {
      (function check() { if (self.active && !document.hidden) res(); else setTimeout(check, 300); })();
    });
  };

  function Actor(world, sprite, x, y, o) {
    this.w = world; this.sprite = sprite; this.x = x; this.y = y;
    this.speed = o.speed || 90; this.path = []; this.done = null; this.dir = 1;
    var d = DIM[sprite] || [32, 46], k = (o.scale || world.scale) * (PET[sprite] ? 0.72 : 1);
    var el = document.createElement("div");
    el.className = "actor idle";
    el.style.width = (d[0] * k / MW * 100) + "%";
    el.innerHTML = '<div class="bubble"></div><div class="body"><img alt="" src="' + S + sprite + '.png" width="' + d[0] + '" height="' + d[1] + '" draggable="false"></div>';
    this.el = el; this.bub = el.firstChild;
    if (o.lift) el.style.marginTop = (-o.lift / MH * 100) + "%";
    world.layer.appendChild(el);
    if (o.flip) this.face(-1);
    this.place();
  }
  Actor.prototype.place = function () {
    this.el.style.left = (this.x / MW * 100) + "%";
    this.el.style.top = (this.y / MH * 100) + "%";
    this.el.style.zIndex = Math.round(this.y);
  };
  Actor.prototype.face = function (d) { this.dir = d; this.el.classList.toggle("flip", d < 0); };
  Actor.prototype.go = function (pts, speed) {
    var self = this;
    if (speed) this.speed = speed;
    this.path = pts.map(function (p) { return [p[0], p[1]]; });
    if (reduce) { var last = this.path[this.path.length - 1]; if (last) { this.x = last[0]; this.y = last[1]; } this.path = []; this.place(); return Promise.resolve(); }
    this.el.classList.add("walk"); this.el.classList.remove("idle");
    return new Promise(function (res) { self.done = res; });
  };
  Actor.prototype.tick = function (dt) {
    if (!this.path.length) return;
    var t = this.path[0], dx = t[0] - this.x, dy = t[1] - this.y, dist = Math.hypot(dx, dy), step = this.speed * dt;
    if (Math.abs(dx) > 2) this.face(dx < 0 ? -1 : 1);
    if (dist <= step) { this.x = t[0]; this.y = t[1]; this.path.shift(); }
    else { this.x += dx / dist * step; this.y += dy / dist * step; }
    this.place();
    if (!this.path.length) {
      this.el.classList.remove("walk"); this.el.classList.add("idle");
      var d = this.done; this.done = null; if (d) d();
    }
  };
  Actor.prototype.say = function (text, ms, cls) {
    var b = this.bub;
    b.className = "bubble" + (cls ? " " + cls : "");
    b.textContent = text;
    b.style.marginLeft = "0px";
    b.classList.add("on");
    var stg = this.w.stage;
    requestAnimationFrame(function () {
      var r = b.getBoundingClientRect(), R = stg.getBoundingClientRect(), sh = 0;
      if (r.left < R.left + 6) sh = R.left + 6 - r.left; else if (r.right > R.right - 6) sh = R.right - 6 - r.right;
      if (sh) b.style.marginLeft = sh + "px";
    });
    clearTimeout(this._t);
    var self = this;
    this._t = setTimeout(function () { b.classList.remove("on"); }, ms || 2400);
    return sleep(ms || 2400).then(function () { return sleep(200); });
  };
  Actor.prototype.emote = function (sym, ms, cls) { return this.say(sym, ms || 1400, "emote " + (cls || "")); };
  Actor.prototype.patrol = function (route) {
    var self = this, i = 0;
    (function next() {
      var p = route[i % route.length]; i++;
      self.w.until().then(function () { return self.go([[p[0], p[1]]]); })
        .then(function () { return sleep(p[2] || 0); }).then(next);
    })();
    return this;
  };
  Actor.prototype.follow = function (lead, dx, dy) {
    this.lead = lead; this.fx = dx; this.fy = dy || 0; return this;
  };

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.25, (now - last) / 1000); last = now;
    for (var i = 0; i < worlds.length; i++) {
      var w = worlds[i]; if (!w.active) continue;
      for (var j = 0; j < w.actors.length; j++) {
        var a = w.actors[j];
        if (a.lead) {
          var tx = a.lead.x - a.lead.dir * a.fx, ty = a.lead.y + a.fy, dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
          if (d > 3) {
            var sp = Math.max(60, d * 3) * dt;
            if (Math.abs(dx) > 2) a.face(dx < 0 ? -1 : 1);
            a.x += dx / d * Math.min(sp, d); a.y += dy / d * Math.min(sp, d);
            a.el.classList.add("walk"); a.el.classList.remove("idle");
          } else { a.el.classList.remove("walk"); a.el.classList.add("idle"); if (a.lead.dir !== a.dir) a.face(a.lead.dir); }
          a.place();
        } else a.tick(dt);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------------- hero town ---------------- */
  var hero = new World($("#hero-stage"), { scale: 2 });
  var H = {};
  H.atlas = hero.add("mayor", 770, 650);
  H.penny = hero.add("clerk", 280, 600).patrol([[280, 600, 1600], [280, 660, 0], [575, 660, 1400], [280, 660, 0]]);
  H.remy = hero.add("adbuyer", 1250, 595).patrol([[1250, 595, 1500], [1250, 662, 0], [1060, 662, 1600], [1250, 662, 0]]);
  H.juno = hero.add("scout", 1318, 885).patrol([[1318, 885, 1400], [1318, 912, 0], [1150, 912, 0], [1150, 668, 0], [950, 668, 1500], [1150, 668, 0], [1150, 912, 0]]);
  H.otto = hero.add("keeper", 270, 892).patrol([[270, 892, 1400], [535, 905, 0], [535, 700, 1400], [535, 905, 0]]);
  H.pip = hero.add("postie", 690, 885).patrol([[690, 885, 1300], [855, 900, 0], [855, 668, 0], [905, 668, 1300], [855, 668, 0], [855, 900, 0]]);
  H.coco = hero.add("painter", 150, 395).patrol([[150, 395, 2400], [430, 395, 2400]]);
  H.wren = hero.add("librarian", 660, 662).patrol([[660, 662, 3200], [700, 662, 2600]]);
  H.sable = hero.add("oracle", 990, 918).patrol([[990, 918, 2600], [1070, 918, 2600]]);
  H.bram = hero.add("watch", 90, 672).patrol([[90, 672, 900], [1490, 672, 900]]);
  H.kit = hero.add("courier", 830, 655);
  H.you = hero.add("founder", 860, 240);
  hero.add("sheep", 930, 252).follow(null);
  var heroPets = [["parrot", H.remy, 34], ["mole", H.juno, 36], ["piggy", H.penny, 32], ["boxcrab", H.otto, 34], ["moth", H.pip, 30, -40], ["slime", H.coco, 34], ["bookworm", H.wren, 34], ["foxlet", H.sable, 36], ["owl", H.bram, 30, -36], ["crane", H.kit, 34, -30], ["mossy", H.atlas, 36]];
  heroPets.forEach(function (p) { var a = hero.add(p[0], p[1].x - p[2], p[1].y + (p[3] || 0)); a.follow(p[1], p[2], p[3] || 0); });
  var sheep = hero.actors.filter(function (a) { return a.sprite === "sheep"; })[0]; sheep.lead = null;

  async function heroScript() {
    await sleep(1200);
    for (;;) {
      await hero.until();
      await H.bram.emote("!", 1200, "warn");
      await H.bram.say("Spend, but no sales, on one ad.");
      await H.otto.say("Summer Sale size M just sold out.");
      await H.remy.say("Its ad still spends $380 a day!");
      await H.penny.say("That's below our 2.7 break-even.");
      await H.atlas.say("Top of the 9am list. Kit!");
      await H.kit.go([[1020, 660], [1020, 270], [905, 250]], 170);
      H.kit.face(-1);
      await H.kit.say("Your 9am brief!", 1900);
      await H.you.say("YES 1.", 1500);
      sheep.emote("Zzz", 1600);
      await H.kit.go([[1020, 270], [1020, 660], [830, 655]], 170);
      await hero.until();
      await H.pip.say("Repeat-buyer flows drafted.");
      await H.coco.say("Fresh hooks for the tired ad.");
      await H.juno.say("Found search terms wasting money.");
      await H.wren.say("Checked. Sounds like us.");
      await H.sable.say("Forecast: holds up for 30 days.");
      await sleep(800);
    }
  }
  heroScript();

  /* ---------------- before / after ---------------- */
  var rStage = $("#route-stage");
  var route = new World(rStage, { scale: 1.7 });
  var STOPS = [
    { n: "Cost sheet", p: [255, 765], sx: 255, sy: 705, say: "costs_v7_FINAL.xlsx… or v8?" },
    { n: "Meta Ads", p: [132, 395], sx: 132, sy: 340, say: "ROAS 3.1. Looks great!" },
    { n: "Shopify", p: [176, 112], sx: 176, sy: 58, say: "Sales down 8%. Wait, what?" },
    { n: "GA4", p: [662, 458], sx: 662, sy: 402, say: "A different sales number again." },
    { n: "Google Ads", p: [935, 122], sx: 935, sy: 66, say: "Claims the same orders as Meta." },
    { n: "Klaviyo", p: [1392, 428], sx: 1392, sy: 374, say: "Email says it drove 30% too." },
    { n: "Shipping", p: [897, 760], sx: 897, sy: 703, say: "The shipping bill jumped." },
    { n: "Bank", p: [1404, 880], sx: 1404, sy: 823, say: "Cash is lower than all of them." }
  ];
  var LEGS = [
    [[60, 1000], [150, 960], [200, 880], [255, 765]],
    [[300, 700], [410, 560], [175, 470], [132, 395]],
    [[230, 300], [300, 150], [176, 112]],
    [[300, 150], [430, 210], [545, 350], [662, 458]],
    [[790, 420], [870, 280], [935, 122]],
    [[1170, 160], [1420, 160], [1470, 290], [1392, 428]],
    [[1300, 520], [1120, 565], [1000, 690], [897, 760]],
    [[915, 860], [1100, 875], [1240, 875], [1404, 880]]
  ];
  var rSigns = $(".signs-route", rStage);
  rSigns.innerHTML = '<span class="sign" style="--x:60;--y:950">Home</span>' + STOPS.map(function (s, i) { return '<span class="sign" data-i="' + i + '" style="--x:' + s.sx + ';--y:' + s.sy + '">' + s.n + "</span>"; }).join("");
  var all = [[60, 1000]]; LEGS.forEach(function (l) { all = all.concat(l.slice(1)); });
  $("#trail-path").setAttribute("d", "M" + all.map(function (p) { return p.join(" "); }).join(" L"));
  var walker = route.add("founder", 60, 1000);
  var walkerPet = route.add("sheep", 30, 1000); walkerPet.follow(walker, 30, 4);
  var clock = $("#hud-clock"), label = $("#hud-label"), walkBtn = $("#walk-btn");
  var walking = false;
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60; return h + ":" + (mm < 10 ? "0" : "") + mm; }
  async function walkMorning() {
    if (walking) return; walking = true; walkBtn.disabled = true;
    $$(".sign", rSigns).forEach(function (s) { s.classList.remove("hit"); });
    walker.x = 60; walker.y = 1000; walker.place();
    var t = 8 * 60; clock.textContent = fmt(t); label.textContent = "Stops 0 / 8";
    for (var i = 0; i < LEGS.length; i++) {
      if (rStage.dataset.mode !== "before") break;
      await walker.go(LEGS[i].slice(1), 260);
      t += 16; clock.textContent = fmt(t);
      label.textContent = "Stops " + (i + 1) + " / 8";
      var sg = $('.sign[data-i="' + i + '"]', rSigns); if (sg) sg.classList.add("hit");
      await walker.say(STOPS[i].say, 1500);
    }
    if (rStage.dataset.mode === "before") {
      clock.textContent = "10:10"; label.textContent = "8 shops · 8 answers";
      await walker.emote("…", 1400);
      await walker.say("And I still don't know.", 2000);
    }
    walking = false; walkBtn.disabled = false; walkBtn.textContent = "Walk it again";
  }
  walkBtn.addEventListener("click", walkMorning);
  if ("IntersectionObserver" in window) {
    var io0 = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io0.disconnect(); setTimeout(walkMorning, 600); } }, { threshold: 0.5 });
    io0.observe(rStage);
  }

  /* after: parcels flow from every shop door into HQ */
  var afterCast = [];
  var DOORS = [[280, 600, "boxcrab"], [1250, 595, "parrot"], [1318, 885, "mole"], [270, 892, "boxcrab"], [690, 885, "moth"], [300, 390, "slime"], [1000, 918, "foxlet"]];
  var HQDOOR = [770, 640];
  function startAfter() {
    if (afterCast.length) { afterCast.forEach(function (a) { a.el.style.display = ""; }); return; }
    DOORS.forEach(function (d, i) {
      var a = route.add(d[2], d[0], d[1], { scale: 2 });
      afterCast.push(a);
      (async function loop() {
        await sleep(i * 500);
        for (;;) {
          await route.until();
          if (rStage.dataset.mode !== "after") { await sleep(500); continue; }
          a.x = d[0]; a.y = d[1]; a.place(); a.el.style.opacity = 1;
          await a.go([[d[0], 668], [HQDOOR[0] + (i - 3) * 26, 668], [HQDOOR[0] + (i - 3) * 18, HQDOOR[1]]], 150 + i * 8);
          a.emote("+", 700);
          await sleep(700);
          a.el.style.opacity = 0;
          await sleep(500);
        }
      })();
    });
    var mayor = route.add("mayor", 770, 650, { scale: 2 });
    afterCast.push(mayor);
    (async function () { for (;;) { await route.until(); if (rStage.dataset.mode === "after") await mayor.say("All in one place. Numbers agree.", 2600); await sleep(2600); } })();
  }
  function setBA(after) {
    rStage.dataset.mode = after ? "after" : "before";
    $("#tab-before").setAttribute("aria-selected", String(!after));
    $("#tab-after").setAttribute("aria-selected", String(after));
    $("#pane-ba").setAttribute("aria-labelledby", after ? "tab-after" : "tab-before");
    $(".ba-copy-before").hidden = after; $(".ba-copy-after").hidden = !after;
    walker.el.style.display = after ? "none" : ""; walkerPet.el.style.display = after ? "none" : "";
    if (after) { clock.textContent = "9:00"; label.textContent = "One database · numbers agree"; startAfter(); }
    else { afterCast.forEach(function (a) { a.el.style.display = "none"; }); clock.textContent = "8:00"; label.textContent = "Stops 0 / 8"; }
  }
  $("#tab-before").addEventListener("click", function () { setBA(false); });
  $("#tab-after").addEventListener("click", function () { setBA(true); });
  tabKeys($$(".ba-tab"));

  /* ---------------- crew party screen ---------------- */
  var CREW = [
    { id: "you", n: "You", s: "founder", pet: "sheep", petn: "Snoozebun", pt: "Cloud", role: "The founder", say: "I make the big calls. The crew does the rounds.", watch: "The big picture: brand, products, where cash goes next", hand: "A yes or a no, in your own words", run: "About two minutes at 9am", get: "Your mornings back for the work only you can do", rule: "Nothing goes live without your yes." },
    { id: "atlas", n: "Atlas", s: "mayor", pet: "mossy", petn: "Hexling", pt: "Data · Crystal", role: "Ranks every finding", say: "I sort everything the crew finds by money at stake, so you only see what matters.", watch: "Every finding from every agent", hand: "Kit, for your 9am brief", run: "Before every brief", get: "Calls ranked P0 to P4 by revenue, cost, brand, urgency and confidence", rule: "Once you decide, you never see the same call twice." },
    { id: "remy", n: "Remy", s: "adbuyer", pet: "parrot", petn: "Blazcaw", pt: "Fire · Sound", role: "Meta ads buyer", say: "I pause what loses money and scale what really earns.", watch: "Every Meta campaign, ad set and ad, against your real break-even", hand: "Penny to check profit, Coco when an ad gets tired", run: "Overnight, then every 2 hours from 8am", get: "Pauses, scale-ups and new campaigns as paused drafts", rule: "Budgets never jump more than 20% in two days. New ads get a 72-hour shield." },
    { id: "juno", n: "Juno", s: "scout", pet: "mole", petn: "Burrowlens", pt: "Ground", role: "Google ads scout", say: "I dig through your search terms for money leaks.", watch: "Search, Shopping and Performance Max", hand: "Atlas, with the waste sized in dollars", run: "Every morning", get: "Wasted search terms, negative keyword lists, sharper product titles", rule: "Read-only. Suggests, never edits." },
    { id: "penny", n: "Penny", s: "clerk", pet: "piggy", petn: "Coinbuck", pt: "Metal · Grass", role: "Profit keeper", say: "I count what you really keep after every cost.", watch: "Orders, product costs, shipping, returns, fees and discounts", hand: "Everyone. Every call is judged on her numbers", run: "Nightly close at 00:30, then every refresh", get: "True profit, your break-even ROAS and cash left after ads", rule: "Every number comes from your own data. Never guessed." },
    { id: "otto", n: "Otto", s: "keeper", pet: "boxcrab", petn: "Cratecrab", pt: "Water · Steel", role: "Stock and shipping", say: "I make sure ads never sell what we don't have.", watch: "Stock levels, sold-out sizes, reorder dates", hand: "Remy, when an ad spends on sold-out stock", run: "Every refresh", get: "Order-by dates, cash needed for the next PO, sold-out alerts", rule: "Flags first. Hides sold-out items only if you switch that on." },
    { id: "pip", n: "Pip", s: "postie", pet: "moth", petn: "Envelynx", pt: "Wind", role: "Repeat buyers", say: "I turn first orders into second and third orders.", watch: "Email, SMS and WhatsApp flows, and when customers reorder", hand: "Wren to check the voice, your team to publish", run: "Weekly, or whenever you ask", get: "Welcome, cart, reorder and win-back flows as ready drafts", rule: "Never messages a customer. Drafts only." },
    { id: "coco", n: "Coco", s: "painter", pet: "slime", petn: "Pigmentoad", pt: "Water · Art", role: "Creative lab", say: "I spot tired ads early and paint the next ones.", watch: "Ad fatigue, hooks, formats and what each idea earns", hand: "Sable to forecast, Remy to set up as paused drafts", run: "Creative read every Monday", get: "Three clear creative moves a week, fresh briefs and static ads", rule: "Every claim is checked against your Brand Brain." },
    { id: "wren", n: "Wren", s: "librarian", pet: "bookworm", petn: "Scrollapede", pt: "Psychic · Paper", role: "Brand Brain", say: "I know your products, offers and voice by heart.", watch: "Your facts, offers, tone and what has worked before", hand: "Everyone who writes", run: "Every time something is written", get: "Ads, emails and pages that sound like you, with true facts", rule: "If a fact isn't in your brand file, it doesn't ship." },
    { id: "sable", n: "Sable", s: "oracle", pet: "foxlet", petn: "Oraquill", pt: "Psychic · Crystal", role: "Forecasts and creative map", say: "I show how each move is likely to play out.", watch: "Every ad, campaign and test, and the ones like it", hand: "Atlas, with a forecast on every proposal", run: "With every proposal", get: "30-day forecasts, a map of your ads and the gaps worth testing", rule: "Shows a range, not a promise." },
    { id: "bram", n: "Bram", s: "watch", pet: "owl", petn: "Nocturnis", pt: "Fire · Dark", role: "Night watch", say: "I check every 15 minutes, day and night.", watch: "Spend jumps, ROAS drops, order drops, spend with no sales, stale data", hand: "Atlas. Urgent ones can reach you right away", run: "Every 15 minutes", get: "Leaks caught in hours, not at month end", rule: "Quiet hours from 10pm to 8am, unless it's urgent." },
    { id: "kit", n: "Kit", s: "courier", pet: "crane", petn: "Origrane", pt: "Flying · Paper", role: "Messenger", say: "I bring you one short brief, not forty alerts.", watch: "Atlas's ranked list", hand: "You, by email, Slack, Teams or WhatsApp", run: "9am, once a day", get: "One brief. Reply YES 1 3 and it's done.", rule: "Only ever messages you. Every number is checked against the facts." }
  ];
  var plist = $("#party-list"), pcard = $("#party-card");
  plist.innerHTML = CREW.map(function (c, i) {
    return '<button class="pm" role="tab" id="pm-' + c.id + '" aria-selected="' + (i === 0) + '" aria-controls="party-card" tabindex="' + (i === 0 ? 0 : -1) + '"><img src="' + S + c.s + '.png" alt="" width="' + DIM[c.s][0] + '" height="' + DIM[c.s][1] + '"><span>' + c.n + "<small>" + c.role + "</small></span></button>";
  }).join("");
  function showCrew(i) {
    var c = CREW[i];
    $$(".pm", plist).forEach(function (b, j) { b.setAttribute("aria-selected", String(i === j)); b.tabIndex = i === j ? 0 : -1; });
    pcard.setAttribute("aria-labelledby", "pm-" + c.id);
    pcard.innerHTML = '<div class="pc-art"><img class="pc-main" src="/d2c/town/hd/' + c.s + '.png" alt="" width="' + HD[c.s][0] + '" height="' + HD[c.s][1] + '"><img class="pc-pet" src="/d2c/town/hd/' + c.pet + '.png" alt="" width="' + HD[c.pet][0] + '" height="' + HD[c.pet][1] + '"><span class="pc-pet-name">Buddy: <b>' + c.petn + "</b><br><span class=pc-type>" + c.pt + "</span></span></div>" +
      '<div class="pc-head"><h3>' + c.n + '</h3><p class="pc-role">' + c.role + '</p><p class="pc-say">“' + c.say + "”</p></div>" +
      '<dl class="pc-rows"><dt>Watches</dt><dd>' + c.watch + "</dd><dt>Hands off to</dt><dd>" + c.hand + "</dd><dt>When</dt><dd>" + c.run + "</dd><dt>You get</dt><dd>" + c.get + "</dd><dt>Never breaks</dt><dd>" + c.rule + "</dd></dl>";
  }
  $$(".pm", plist).forEach(function (b, i) { b.addEventListener("click", function () { showCrew(i); }); });
  tabKeys($$(".pm", plist), function (i) { showCrew(i); }, true);
  showCrew(1);

  /* ---------------- HQ meetings ---------------- */
  var hq = new World($("#hq-stage"), { scale: 3.1 });
  var SPOTS = [[640, 482], [770, 482], [900, 482], [1065, 615], [900, 775], [770, 775], [640, 775], [480, 615]];
  var HOME = {
    atlas: [770, 330], remy: [300, 610], juno: [1260, 610], penny: [300, 950], otto: [1260, 950], pip: [150, 760],
    coco: [1420, 760], wren: [560, 330], sable: [990, 330], bram: [470, 950], kit: [1100, 950]
  };
  var HA = {};
  Object.keys(HOME).forEach(function (k) {
    var c = CREW.filter(function (x) { return x.id === k; })[0];
    HA[k] = hq.add(c.s, HOME[k][0], HOME[k][1]);
  });
  var QUESTS = {
    leak: { lines: [["bram", "My 15-minute check: one ad is spending with no sales."], ["otto", "Summer Sale size M sold out at 6:40am."], ["remy", "Its ad still spends $380 a day."], ["penny", "That's below your 2.7 break-even. Every order loses money."], ["wren", "The page is also missing the promo end date."], ["atlas", "P0. Saves about $1,150 a week. Needs a yes."], ["kit", "On your 9am list, with one-click undo."]], res: "<b>P0 · Pause the Summer Sale ad</b><br>Saves about $1,150 a week. Waiting for your yes." },
    scale: { lines: [["penny", "Hero Collection is at 3.6 ROAS. Break-even is 2.7."], ["sable", "Forecast holds up for 30 days at a higher budget."], ["otto", "Stock covers it. No reorder needed yet."], ["remy", "I propose +20%. That's the most we move in two days."], ["atlas", "P1. About +$410 a week in profit."], ["kit", "Filed for 9am. You say yes, Remy does it."]], res: "<b>P1 · Scale Hero Collection +20%</b><br>About +$410 a week. Waiting for your yes." },
    tired: { lines: [["sable", "The unboxing video is wearing out. Clicks have slipped for two weeks."], ["coco", "Three fresh hooks on the same idea, ready as drafts."], ["wren", "Checked every claim against your brand file."], ["remy", "Set up as a paused campaign. Nothing spends yet."], ["atlas", "P2. Review when you have five minutes."], ["kit", "In Monday's creative read."]], res: "<b>P2 · Three creative moves</b><br>Paused drafts, ready for your review." },
    repeat: { lines: [["penny", "First-time buyers tend to come back around day 40."], ["pip", "Reorder and win-back flows drafted for email, SMS and WhatsApp."], ["wren", "Voice checked. Offers match your rules."], ["coco", "Product images pulled from your catalogue."], ["atlas", "P2. Repeat sales from customers you already paid for."], ["kit", "Drafts wait for your team to publish."]], res: "<b>P2 · Ten repeat-buyer flows</b><br>Ready-to-review drafts. Your team publishes." }
  };
  var logEl = $("#log-lines"), resEl = $("#log-result"), runId = 0;
  async function runQuest(q) {
    var id = ++runId, Q = QUESTS[q];
    $$(".quest").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.q === q)); });
    logEl.innerHTML = ""; resEl.hidden = true;
    var cast = []; Q.lines.forEach(function (l) { if (cast.indexOf(l[0]) < 0) cast.push(l[0]); });
    Object.keys(HA).forEach(function (k) { if (cast.indexOf(k) < 0) HA[k].go([HOME[k]], 240); });
    await Promise.all(cast.map(function (k, i) { var s = SPOTS[i % SPOTS.length]; return HA[k].go([s], 260); }));
    cast.forEach(function (k, i) { HA[k].face(SPOTS[i % SPOTS.length][0] > 770 ? -1 : 1); });
    for (var i = 0; i < Q.lines.length; i++) {
      if (id !== runId) return;
      await hq.until();
      var l = Q.lines[i], c = CREW.filter(function (x) { return x.id === l[0]; })[0];
      var li = document.createElement("li");
      li.innerHTML = '<img src="/d2c/town/hd/' + c.s + '.png" alt=""><span><b>' + c.n + ":</b> " + l[1] + "</span>";
      logEl.appendChild(li);
      await HA[l[0]].say(l[1].length > 34 ? l[1].slice(0, l[1].lastIndexOf(" ", 32)) + "…" : l[1], 2300);
    }
    if (id !== runId) return;
    resEl.innerHTML = Q.res; resEl.hidden = false;
    HA.kit.emote("✉", 1400);
  }
  $$(".quest").forEach(function (b) { b.addEventListener("click", function () { runQuest(b.dataset.q); }); });
  tabKeys($$(".quest"), function (i) { runQuest($$(".quest")[i].dataset.q); });
  $("#hq-replay").addEventListener("click", function () { runQuest(($(".quest[aria-selected=true]") || {}).dataset.q || "leak"); });
  onSeen($("#hq-stage"), function () { runQuest("leak"); });

  /* ---------------- profit HP bar ---------------- */
  var hpFill = $("#hp-fill"), hpVal = $("#hp-val");
  async function playHP() {
    var v = 100; hpFill.style.width = "100%"; hpFill.style.background = "var(--hp-hi)"; hpVal.textContent = "$100";
    var lis = $$("#hp-steps li"); lis.forEach(function (l) { l.classList.remove("hit"); });
    await sleep(400);
    for (var i = 0; i < lis.length; i++) {
      v -= +lis[i].dataset.v; lis[i].classList.add("hit");
      hpFill.style.width = v + "%"; hpVal.textContent = "$" + v;
      hpFill.style.background = v > 50 ? "var(--hp-hi)" : v > 25 ? "var(--hp-mid)" : "var(--hp-lo)";
      await sleep(reduce ? 0 : 650);
    }
  }
  $("#hp-play").addEventListener("click", playHP);
  onSeen($(".hpcard"), playHP);

  /* ---------------- creative map ---------------- */
  var cv = $("#cmap"), cx = cv.getContext("2d");
  var GROUPS = {
    ever: { n: "Evergreen scaler", c: "#3fcf6e", v: "Holds up", next: "Clone the angle into two fresh hooks as paused drafts.", ctr: [0.55, 0.45, 0.2] },
    core: { n: "Steady core", c: "#5aa0ff", v: "Steady", next: "Keep it. Test one new opening line.", ctr: [0.1, 0.1, -0.45] },
    fast: { n: "Fast burner", c: "#f2c230", v: "Wearing out", next: "Refresh the hook before it drops under break-even.", ctr: [-0.15, 0.55, 0.45] },
    below: { n: "Below break-even", c: "#e3564a", v: "Losing money", next: "Pause it, or fix the offer first.", ctr: [-0.55, -0.4, 0.05] },
    early: { n: "Early signal", c: "#b88cff", v: "Promising", next: "Give it more budget, slowly.", ctr: [0.45, -0.45, -0.1] }
  };
  var HOOKS = ["Founder demo", "Unboxing", "Before and after", "Customer review", "Problem and fix", "Gift guide", "Behind the scenes", "Side-by-side", "How-to", "Bundle offer", "Social proof", "Price drop"];
  var FMT = ["video", "static", "carousel", "creator video"];
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var ADS = [];
  var plan = { ever: [8, 7000, 16000, 3.2, 4.3], core: [12, 2500, 7000, 2.8, 3.4], fast: [9, 3000, 9000, 2.4, 3.1], below: [9, 900, 6000, 1.2, 2.5], early: [8, 200, 1200, 3.0, 5.0] };
  Object.keys(plan).forEach(function (g) {
    var p = plan[g], C = GROUPS[g].ctr;
    for (var i = 0; i < p[0]; i++) {
      ADS.push({ g: g, name: HOOKS[Math.floor(rnd() * HOOKS.length)] + " · " + FMT[Math.floor(rnd() * FMT.length)], spend: Math.round(p[1] + rnd() * (p[2] - p[1])), roas: +(p[3] + rnd() * (p[4] - p[3])).toFixed(2), x: C[0] + (rnd() - .5) * .42, y: C[1] + (rnd() - .5) * .42, z: C[2] + (rnd() - .5) * .42 });
    }
  });
  var view = "quad", rotY = 0.6, rotX = -0.35, drag = null, pick = null, pts = [];
  var minL = Math.log(150), maxL = Math.log(20000);
  var spends = ADS.map(function (a) { return a.spend; }).sort(function (a, b) { return a - b; }), med = spends[Math.floor(spends.length / 2)];
  $("#legend").innerHTML = Object.keys(GROUPS).map(function (k) { return '<li><i style="background:' + GROUPS[k].c + '"></i>' + GROUPS[k].n + "</li>"; }).join("");
  function sizeCanvas() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  }
  function draw() {
    var W = cv.width, Hh = cv.height, u = W / 760;
    cx.imageSmoothingEnabled = false;
    cx.fillStyle = "#0b1222"; cx.fillRect(0, 0, W, Hh);
    for (var s = 0; s < 70; s++) { var sx = (s * 97 % 760) * u, sy = (s * 53 % 520) * u; cx.fillStyle = "rgba(180,200,255," + (0.08 + (s % 5) * 0.03) + ")"; cx.fillRect(sx, sy, 2 * u, 2 * u); }
    pts = [];
    if (view === "quad") {
      var L = 60 * u, R = W - 24 * u, T = Math.max(64 * u, 50 * W / Math.max(1, cv.getBoundingClientRect().width)), B = Hh - 44 * u;
      var X = function (sp) { return L + (Math.log(sp) - minL) / (maxL - minL) * (R - L); };
      var Y = function (ro) { return B - (ro - 0.8) / (5.2 - 0.8) * (B - T); };
      var xm = X(med), yb = Y(2.7);
      cx.fillStyle = "rgba(184,140,255,.08)"; cx.fillRect(L, T, xm - L, yb - T);
      cx.fillStyle = "rgba(63,207,110,.10)"; cx.fillRect(xm, T, R - xm, yb - T);
      cx.fillStyle = "rgba(150,165,200,.05)"; cx.fillRect(L, yb, xm - L, B - yb);
      cx.fillStyle = "rgba(227,86,74,.10)"; cx.fillRect(xm, yb, R - xm, B - yb);
      cx.strokeStyle = "rgba(195,207,245,.45)"; cx.lineWidth = 2 * u; cx.setLineDash([6 * u, 6 * u]);
      cx.beginPath(); cx.moveTo(L, yb); cx.lineTo(R, yb); cx.moveTo(xm, T); cx.lineTo(xm, B); cx.stroke(); cx.setLineDash([]);
      var dprC = W / Math.max(1, cv.getBoundingClientRect().width), narrow = W / dprC < 480, uf = Math.max(u, 0.72 * dprC);
      var f = function (sz) { return "600 " + Math.round(sz * uf) + "px 'Pixelify Sans', monospace"; };
      cx.font = f(13); cx.fillStyle = "#9fb0d8"; cx.textAlign = "left"; cx.fillText(narrow ? "Break-even 2.7" : "Break-even ROAS 2.7", L + 10 * u, yb - 8 * u);
      cx.font = f(16);
      cx.textAlign = "left"; cx.fillStyle = "#cdb6ff"; cx.fillText(narrow ? "Hidden gems" : "Hidden gems · scale up", L + 10 * u, T + 24 * uf);
      cx.textAlign = "right"; cx.fillStyle = "#7fe3a2"; cx.fillText(narrow ? "Scale" : "Scale & protect", R - 10 * u, T + 24 * uf);
      cx.textAlign = "left"; cx.fillStyle = "#b8c3dc"; cx.fillText("Small tests", L + 10 * u, B - 12 * u);
      cx.textAlign = "right"; cx.fillStyle = "#ff9b8f"; cx.fillText(narrow ? "Leaks" : "Money leaks · pause or fix", R - 10 * u, B - 12 * u);
      cx.font = f(13); cx.fillStyle = "#9fb0d8"; cx.textAlign = "center"; cx.fillText("Spend →", (L + R) / 2, B + 28 * u);
      cx.save(); cx.translate(26 * u, (T + B) / 2); cx.rotate(-Math.PI / 2); cx.fillText("ROAS →", 0, 0); cx.restore(); cx.textAlign = "left";
      ADS.forEach(function (a) { pts.push({ a: a, x: X(a.spend), y: Y(a.roas), r: (5 + Math.sqrt(a.spend) / 22) * u, d: 0 }); });
    } else {
      if (!drag && !reduce) rotY += 0.004;
      var cy = Math.cos(rotY), sy2 = Math.sin(rotY), cxr = Math.cos(rotX), sxr = Math.sin(rotX), sc = Math.min(W, Hh) * 0.42;
      var P = function (x, y, z) { var x1 = x * cy - z * sy2, z1 = x * sy2 + z * cy, y1 = y * cxr - z1 * sxr, z2 = y * sxr + z1 * cxr; var f = 2.6 / (2.6 + z2); return [W / 2 + x1 * sc * f, Hh / 2 - y1 * sc * f, z2, f]; };
      cx.strokeStyle = "rgba(195,207,245,.22)"; cx.lineWidth = 2 * u;
      var c8 = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(function (p) { return P(p[0] * .9, p[1] * .9, p[2] * .9); });
      [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(function (e) { cx.beginPath(); cx.moveTo(c8[e[0]][0], c8[e[0]][1]); cx.lineTo(c8[e[1]][0], c8[e[1]][1]); cx.stroke(); });
      Object.keys(GROUPS).forEach(function (k) { var C = GROUPS[k].ctr, p = P(C[0], C[1], C[2]); cx.fillStyle = GROUPS[k].c + "22"; cx.beginPath(); cx.arc(p[0], p[1], 70 * u * p[3], 0, 7); cx.fill(); });
      ADS.forEach(function (a) { var p = P(a.x, a.y, a.z); pts.push({ a: a, x: p[0], y: p[1], r: (4 + Math.sqrt(a.spend) / 26) * u * p[3], d: p[2] }); });
      pts.sort(function (m, n) { return n.d - m.d; });
      cx.fillStyle = "#9fb0d8"; cx.font = Math.round(12 * Math.max(u, 0.72 * W / Math.max(1, cv.getBoundingClientRect().width))) + "px 'Pixelify Sans', monospace"; cx.fillText("Drag to turn · close dots look alike", 14 * u, Hh - 16 * u);
    }
    pts.forEach(function (p) {
      var s = Math.max(5, Math.round(p.r * 1.2)), g = GROUPS[p.a.g], o = 3 * u;
      var dia = function (r) { cx.beginPath(); cx.moveTo(p.x, p.y - r); cx.lineTo(p.x + r, p.y); cx.lineTo(p.x, p.y + r); cx.lineTo(p.x - r, p.y); cx.closePath(); };
      cx.fillStyle = "#050a16"; dia(s + o); cx.fill();
      cx.fillStyle = g.c; dia(s); cx.fill();
      cx.fillStyle = "rgba(0,0,0,.28)"; cx.beginPath(); cx.moveTo(p.x, p.y + s); cx.lineTo(p.x + s, p.y); cx.lineTo(p.x, p.y); cx.closePath(); cx.fill();
      cx.fillStyle = "rgba(255,255,255,.75)"; cx.fillRect(p.x - s * .45, p.y - s * .35, Math.max(2, s * .28), Math.max(2, s * .28));
      if (pick === p.a) { cx.strokeStyle = "#fff"; cx.lineWidth = 3 * u; dia(s + 8 * u); cx.stroke(); }
    });
  }
  var mapOn = false;
  function mapLoop() { if (mapOn) draw(); requestAnimationFrame(mapLoop); }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { mapOn = es[0].isIntersecting; if (mapOn) { sizeCanvas(); } }, { threshold: 0.05 }).observe(cv);
  else mapOn = true;
  window.addEventListener("resize", function () { if (mapOn) sizeCanvas(); });
  requestAnimationFrame(mapLoop);
  function evPt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
  function choose(a) {
    pick = a; var g = GROUPS[a.g];
    $("#map-card").querySelector(".map-title").textContent = a.name;
    $("#map-card").querySelector(".map-body").innerHTML = '<span style="color:' + g.c + ';font-weight:700">' + g.n + "</span> · " + g.v;
    $("#map-card").querySelector(".map-detail").innerHTML = '<div class="map-stats"><span>30-day spend<b>$' + a.spend.toLocaleString("en-US") + "</b></span><span>ROAS<b>" + a.roas.toFixed(1) + '</b></span></div><p class="map-body"><b>Next:</b> ' + g.next + "</p>";
  }
  cv.addEventListener("pointerdown", function (e) { drag = { p: evPt(e), moved: 0 }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", function (e) {
    if (!drag) return; var p = evPt(e), dx = p[0] - drag.p[0], dy = p[1] - drag.p[1];
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (view === "3d") { rotY += dx * 0.008; rotX = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.008)); }
    drag.p = p;
  });
  cv.addEventListener("pointerup", function (e) {
    var moved = drag ? drag.moved : 0; drag = null;
    if (moved > 8) return;
    var p = evPt(e), best = null, bd = 1e9;
    pts.forEach(function (q) { var d = Math.hypot(q.x - p[0], q.y - p[1]); if (d < bd) { bd = d; best = q; } });
    if (best && bd < 40 * (cv.width / 760)) { choose(best.a); $("#map-hint").textContent = "Tap another dot"; }
  });
  $$(".map-tabs button").forEach(function (b) { b.addEventListener("click", function () { view = b.dataset.view; $$(".map-tabs button").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); }); }); });
  tabKeys($$(".map-tabs button"), function (i) { $$(".map-tabs button")[i].click(); });
  choose(ADS[0]);

  /* ---------------- 9am encounter ---------------- */
  var bText = $("#bt-text"), foeHP = $("#foe-hp"), meHP = $("#me-hp"), foeImg = $("#foe-img"), approved = false;
  foeHP.style.width = "82%"; meHP.style.width = "58%";
  var typing = 0;
  async function type(t) {
    var id = ++typing; bText.textContent = "";
    if (reduce) { bText.textContent = t; return; }
    var t0 = performance.now();
    for (;;) { if (id !== typing) return; var n = Math.min(t.length, Math.ceil((performance.now() - t0) / 16)); bText.textContent = t.slice(0, n); if (n >= t.length) return; await sleep(16); }
  }
  $$(".bm").forEach(function (b) {
    b.addEventListener("click", async function () {
      var act = b.dataset.act;
      if (act === "approve") {
        if (approved) { type("Already paused. Bram keeps watching in case anything changes."); return; }
        approved = true; foeImg.classList.add("hit");
        await type("You said yes. Remy paused the ad, then read it back from Meta to be sure.");
        foeHP.style.width = "0%"; meHP.style.width = "78%";
        await sleep(900); foeImg.classList.remove("hit"); foeImg.classList.add("down");
        $("#foe-sub").textContent = "Paused"; $("#me-sub").textContent = "+ about $1,150 a week";
        await sleep(400); type("The leak is gone. That saves about $1,150 a week (example). Changed your mind? Press Undo.");
      } else if (act === "proof") {
        type("Otto: size M sold out at 6:40am. Remy: $380 spent since, no sales. Penny: your break-even ROAS is 2.7.");
      } else if (act === "hold") {
        type(approved ? "Done. It stays paused. You can still undo it any time." : "Held. Bram keeps an eye on it, and it comes back in tomorrow's brief.");
      } else if (act === "undo") {
        if (!approved) { type("Nothing to undo yet. Every change you approve can be undone in one click."); return; }
        approved = false; foeImg.classList.remove("down"); foeHP.style.width = "82%"; meHP.style.width = "58%";
        $("#foe-sub").textContent = "−$380 a day"; $("#me-sub").textContent = "72-hour shield on new ads";
        type("Undone. The ad is back exactly as it was. What will you do?");
      }
    });
  });
  var CH = {
    email: ["Atlas AI · Your 9am brief", "Tue 9:00 · 3 calls today · yesterday is final", "Reply: <b>YES 1 2</b> · or tell us why not"],
    slack: ["#founder-brief · Atlas AI", "9:00 AM · approval card", "Tap Approve, or reply <b>YES 1 2</b> in the thread"],
    teams: ["Atlas AI in Microsoft Teams", "9:00 AM · Founder channel", "Approve on the card, or reply <b>YES 1 2</b>"],
    wa: ["Atlas AI", "9:00 · WhatsApp", "Reply <b>YES 1 2</b> · or “no to 2, launch is Friday”"]
  };
  $$(".chan button").forEach(function (b) {
    b.addEventListener("click", function () {
      var c = CH[b.dataset.ch];
      $$(".chan button").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); });
      $("#msg").dataset.ch = b.dataset.ch; $("#msg-from").textContent = c[0]; $("#msg-sub").textContent = c[1]; $("#msg-reply").innerHTML = c[2];
    });
  });
  tabKeys($$(".chan button"), function (i) { $$(".chan button")[i].click(); });

  /* ---------------- app screens ---------------- */
  var tvImg = $("#tv-img"), tvLink = $("#tv-link"), tvCap = $("#tv-cap"), shot = "brand-overview";
  function showShot() {
    var dir = theme() === "night" ? "v2" : "v2-light";
    tvImg.style.opacity = 0.2;
    tvImg.onload = function () { tvImg.style.opacity = 1; };
    tvImg.src = "/d2c/shots/" + dir + "/" + shot + "-1200.webp";
    tvLink.href = "/d2c/shots/" + dir + "/" + shot + "-2296.webp";
  }
  $$("#tv-tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      shot = b.dataset.shot; tvCap.textContent = b.dataset.cap; tvImg.alt = "The " + b.textContent + " screen of the app";
      $$("#tv-tabs button").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); });
      showShot();
    });
  });
  tabKeys($$("#tv-tabs button"), function (i) { $$("#tv-tabs button")[i].click(); });
  document.addEventListener("themechange", showShot);
  showShot();

  /* ---------------- closing scene ---------------- */
  var close = new World($("#close-stage"), { scale: 2 });
  var line = ["mayor", "adbuyer", "scout", "clerk", "keeper", "postie", "painter", "librarian", "oracle", "watch", "courier", "founder"];
  var CA = line.map(function (s, i) { return close.add(s, 466 + i * 56, 672); });
  var crane = close.add("crane", -60, 560);
  (async function () {
    for (;;) {
      await close.until();
      crane.x = -60; crane.y = 600; crane.place(); crane.face(1);
      await crane.go([[400, 610], [900, 590], [1600, 540]], 260);
      CA[CA.length - 1].emote("♥", 1400);
      await CA[0].say("See you at 9am.", 2200);
      await sleep(2500);
    }
  })();

  /* ---------------- helpers ---------------- */
  function onSeen(el, fn) {
    if (!el) return;
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: 0.35 });
    io.observe(el);
  }
  function tabKeys(tabs, act, vertical) {
    tabs.forEach(function (t, i) {
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = null;
        if (k === "ArrowRight" || (vertical && k === "ArrowDown")) n = (i + 1) % tabs.length;
        if (k === "ArrowLeft" || (vertical && k === "ArrowUp")) n = (i - 1 + tabs.length) % tabs.length;
        if (k === "Home") n = 0; if (k === "End") n = tabs.length - 1;
        if (n === null) return;
        e.preventDefault(); tabs[n].focus(); if (act) act(n); else tabs[n].click();
      });
    });
  }
})();
