/* Atlas Town v2: zoomed-out interactive town + page interactions. No dependencies. */
(function () {
  "use strict";
  var MW = 1536, MH = 1024;
  var S = "/d2c/v2town/s/", SH = "/d2c/v2town/s/hd/", BD = "/d2c/v2town/b/";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var pickOne = function (a) { return a[Math.floor(Math.random() * a.length)]; };

  /* native sprite sizes (px) and the finer hd copies */
  var DIM = {"adbuyer":[20,26],"bookworm":[19,18],"boxcrab":[19,18],"clerk":[18,25],"courier":[21,28],"crane":[20,19],"founder":[18,27],"foxlet":[16,20],"keeper":[18,25],"librarian":[15,29],"mayor":[19,25],"mole":[18,17],"mossy":[17,17],"moth":[18,18],"oracle":[20,27],"owl":[19,20],"painter":[20,27],"parrot":[20,18],"piggy":[17,19],"postie":[18,27],"scout":[20,25],"sheep":[18,19],"shop1":[19,27],"shop2":[17,27],"shop3":[18,27],"shop4":[19,27],"shop5":[20,28],"shop6":[24,27],"slime":[19,19],"watch":[19,28]};
  var HD = {"adbuyer":[39,52],"bookworm":[44,42],"boxcrab":[43,41],"clerk":[36,50],"courier":[42,56],"crane":[45,43],"founder":[35,54],"foxlet":[38,45],"keeper":[36,50],"librarian":[31,57],"mayor":[37,49],"mole":[41,39],"mossy":[39,39],"moth":[42,41],"oracle":[40,54],"owl":[44,45],"painter":[40,55],"parrot":[45,42],"piggy":[39,43],"postie":[36,54],"scout":[39,50],"sheep":[42,43],"shop1":[39,54],"shop2":[34,54],"shop3":[35,55],"shop4":[39,53],"shop5":[41,56],"shop6":[47,54],"slime":[43,43],"watch":[38,55]};
  var PET = { mossy: 1, piggy: 1, foxlet: 1, owl: 1, crane: 1, bookworm: 1, slime: 1, boxcrab: 1, parrot: 1, mole: 1, moth: 1, sheep: 1 };
  function spr(name, k) { var d = DIM[name], w = d[0] * k, h = d[1] * k; return '<img class="px" src="' + S + name + '.png" alt="" width="' + w + '" height="' + h + '" style="width:' + w + "px;height:" + h + 'px">'; }
  function sprHD(name, k) { var d = HD[name], w = Math.round(d[0] * k), h = Math.round(d[1] * k); return '<img class="px" src="' + SH + name + '.png" alt="" width="' + w + '" height="' + h + '" style="width:' + w + "px;height:" + h + 'px">'; }
  function logo(id) { return id ? '<svg aria-hidden="true"><use href="#lg-' + id + '"/></svg>' : ""; }

  /* ---------------- theme ---------------- */
  var root = document.documentElement;
  var modeBtn = $("#mode");
  function theme() { return root.getAttribute("data-theme") === "night" ? "night" : "day"; }
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("atlas-town-theme", t); } catch (e) {}
    modeBtn.setAttribute("aria-label", t === "night" ? "Switch to day mode" : "Switch to night mode");
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute("content", t === "night" ? "#0c1426" : "#6fcf9f");
    if (t === "night") wakeNight();
    document.dispatchEvent(new CustomEvent("themechange"));
  }
  /* night art only loads once someone needs it */
  function wakeNight() { $$("img[data-src]").forEach(function (im) { im.loading = "eager"; if (im.dataset.srcset) im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; delete im.dataset.srcset; }); }
  ["pointerenter", "focus", "touchstart"].forEach(function (ev) { modeBtn.addEventListener(ev, wakeNight, { once: true, passive: true }); });
  modeBtn.addEventListener("click", function () { setTheme(theme() === "night" ? "day" : "night"); });
  setTheme(theme());

  /* ---------------- world engine ---------------- */
  var worlds = [];
  function World(stage, opts) {
    this.stage = stage;
    this.layer = $(".actors", stage);
    this.scale = (opts && opts.scale) || 2;
    this.roads = !!(opts && opts.roads);   /* people here walk on the roads only (v2town/roads.js) */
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
    this.speed = o.speed || 60; this.path = []; this.done = null; this.dir = 1; this.paused = false;
    this.road = !o.html && !o.offRoad && (o.road || world.roads) && !!window.TOWN_PATHS;
    if (this.road) { var p0 = window.TOWN_PATHS.onRoad([x, y]); this.x = p0[0]; this.y = p0[1]; }
    var el;
    if (o.html) {
      el = document.createElement("div");
      el.className = o.cls || "pk";
      el.innerHTML = o.html;
      (o.layer || world.layer).appendChild(el);
      this.el = el; this.bub = null; this.h = 0;
    } else {
      var d = DIM[sprite] || [18, 26], k = (o.scale || world.scale) * (PET[sprite] ? 0.72 : 1);
      el = document.createElement(o.tap ? "button" : "div");
      if (o.tap) { el.type = "button"; el.setAttribute("aria-label", o.label || sprite); }
      el.className = "actor idle" + (o.tap ? " tap" : "") + (PET[sprite] ? " pet" : "");
      this.zb = PET[sprite] ? 4 : 10;
      el.style.width = (d[0] * k / MW * 100) + "%";
      el.innerHTML = '<span class="bubble" aria-hidden="true"></span><span class="body" style="display:block"><img alt="" src="' + S + sprite + '.png" width="' + d[0] + '" height="' + d[1] + '" draggable="false"></span>' + (o.bag ? '<span class="bag" aria-hidden="true"></span>' : "") + (o.shadow ? '<span class="shadow" aria-hidden="true"></span>' : "");
      this.el = el; this.bub = el.firstChild; this.h = d[1] * k;
      if (o.lift) { this.lift = o.lift; }
      world.layer.appendChild(el);
    }
    if (o.flip) this.face(-1);
    this.place();
  }
  Actor.prototype.place = function () {
    this.el.style.left = (this.x / MW * 100) + "%";
    this.el.style.top = ((this.y - (this.lift || 0)) / MH * 100) + "%";
    this.el.style.zIndex = Math.round(this.y) + (this.zb || 10);
  };
  Actor.prototype.face = function (d) { this.dir = d; this.el.classList.toggle("flip", d < 0); };
  Actor.prototype.go = function (pts, speed) {
    var self = this;
    if (speed) this.speed = speed;
    if (this.road) {   /* each leg follows the roads; a start off the road steps onto it first */
      var P = window.TOWN_PATHS, cur = [this.x, this.y], out = [];
      if (!P.isRoad(this.x, this.y)) { cur = P.onRoad(cur); this.x = cur[0]; this.y = cur[1]; this.place(); }
      pts.forEach(function (p) { out = out.concat(P.route(cur, p)); cur = p; });
      this.path = out;
    } else this.path = pts.map(function (p) { return [p[0], p[1]]; });
    if (reduce) { var last = this.path[this.path.length - 1]; if (last) { this.x = last[0]; this.y = last[1]; } this.path = []; this.place(); return sleep(30); }
    this.el.classList.add("walk"); this.el.classList.remove("idle");
    return new Promise(function (res) { self.done = res; });
  };
  Actor.prototype.tick = function (dt) {
    if (!this.path.length || this.paused) return;
    var t = this.path[0], dx = t[0] - this.x, dy = t[1] - this.y, dist = Math.hypot(dx, dy), step = this.speed * dt;
    if (Math.abs(dx) > 1) this.face(dx < 0 ? -1 : 1);
    if (dist <= step) { this.x = t[0]; this.y = t[1]; this.path.shift(); }
    else { this.x += dx / dist * step; this.y += dy / dist * step; }
    var tr = this.trail || (this.trail = []), lt = tr[tr.length - 1];   /* footsteps, for a pet that follows */
    if (!lt || Math.hypot(this.x - lt[0], this.y - lt[1]) > 4) { tr.push([this.x, this.y]); if (tr.length > 40) tr.shift(); }
    this.place();
    if (!this.path.length) {
      this.el.classList.remove("walk"); this.el.classList.add("idle");
      var d = this.done; this.done = null; if (d) d();
    }
  };
  Actor.prototype.pause = function () { this.paused = true; this.el.classList.remove("walk"); this.el.classList.add("idle"); };
  Actor.prototype.resume = function () { this.paused = false; if (this.path.length) { this.el.classList.add("walk"); this.el.classList.remove("idle"); } };
  Actor.prototype.say = function (text, ms, cls) {
    var b = this.bub; if (!b) return sleep(ms || 2400);
    b.className = "bubble" + (cls ? " " + cls : "");
    b.textContent = text;
    b.style.marginLeft = "0px";
    b.classList.add("on");
    var stg = this.w.stage;
    requestAnimationFrame(function () {
      var r = b.getBoundingClientRect(), R = stg.getBoundingClientRect(), sh = 0;
      if (r.left < R.left + 6) sh = R.left + 6 - r.left; else if (r.right > R.right - 6) sh = R.right - 6 - r.right;
      if (sh) b.style.marginLeft = sh + "px";
      if (r.bottom - b.offsetHeight - 14 < R.top + 6) b.classList.add("below");
    });
    clearTimeout(this._t);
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
  Actor.prototype.follow = function (lead, dx, dy) { this.lead = lead; this.fx = dx; this.fy = dy || 0; return this; };

  var last = performance.now(), onFrame = [];
  function frame(now) {
    var dt = Math.min(0.25, (now - last) / 1000); last = now;
    for (var i = 0; i < worlds.length; i++) {
      var w = worlds[i]; if (!w.active) continue;
      for (var j = 0; j < w.actors.length; j++) {
        var a = w.actors[j];
        if (a.lead) {
          var tx = a.lead.x - a.lead.dir * a.fx, ty = a.lead.y + a.fy;
          if (a.road) {   /* on the roads a pet trots along its person's own footsteps */
            var tr = a.lead.trail || [], need = a.fx, px = a.lead.x, py = a.lead.y;
            if (tr.length) {
              tx = px; ty = py;
              for (var q = tr.length - 1; q >= 0 && need > 0; q--) {
                var seg = Math.hypot(px - tr[q][0], py - tr[q][1]);
                if (seg >= need) { tx = px + (tr[q][0] - px) * need / seg; ty = py + (tr[q][1] - py) * need / seg; need = 0; }
                else { need -= seg; tx = px = tr[q][0]; ty = py = tr[q][1]; }
              }
              ty += a.fy;
            } else if (!window.TOWN_PATHS.isRoad(tx, ty)) { tx = a.lead.x; ty = a.lead.y + a.fy; }
          }
          var dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
          if (d > 2) {
            var sp = Math.max(40, d * 3) * dt;
            if (Math.abs(dx) > 1) a.face(dx < 0 ? -1 : 1);
            a.x += dx / d * Math.min(sp, d); a.y += dy / d * Math.min(sp, d);
            a.el.classList.add("walk"); a.el.classList.remove("idle");
          } else { a.el.classList.remove("walk"); a.el.classList.add("idle"); if (a.lead.dir !== a.dir) a.face(a.lead.dir); }
          a.place();
        } else a.tick(dt);
      }
    }
    for (var f = 0; f < onFrame.length; f++) onFrame[f]();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------------- the crew ---------------- */
  var CREW = [
    { id: "you", n: "You", s: "founder", pet: "sheep", petn: "Snoozebun", pt: "Cloud", role: "The founder", desk: "home", say: "I make the big calls. The crew does the rounds.", watch: "The big picture: brand, products, where cash goes next", hand: "A yes or a no, in your own words", run: "About two minutes at 9am", get: "Your mornings back for the work only you can do", rule: "Nothing goes live without your yes.",
      talk: ["This is you, the founder.", "The crew does the rounds. You make the big calls in about two minutes a day.", "The rest of the day is yours: products, creative and the next big bet."],
      chat: ["YES 1 3.", "Back to the product.", "Two minutes. Done."] },
    { id: "atlas", n: "Atlas", s: "mayor", pet: "mossy", petn: "Hexling", pt: "Data · Crystal", role: "Runs Atlas HQ", desk: "hq", say: "Every agent reports to me. I rank what they find by money at stake.", watch: "Every finding from every agent, in one database", hand: "Kit, for your 9am brief", run: "Before every brief", get: "Calls ranked P0 to P4 by money, brand risk, urgency and confidence", rule: "Once you decide, you never see the same call twice.",
      talk: ["I'm Atlas. Every agent in town reports to me at HQ.", "I keep one private database for your brand, so every screen shows the same numbers.", "Each morning I rank every finding P0 to P4 by money at stake, brand risk, urgency and confidence. You only see what matters."],
      chat: ["Ranking today's finds.", "P0 first. Always.", "All numbers agree."] },
    { id: "remy", n: "Remy", s: "adbuyer", pet: "parrot", petn: "Blazcaw", pt: "Fire · Sound", role: "Meta Ads buyer", desk: "meta", say: "I pause what loses money and scale what really earns.", watch: "Every Meta campaign, ad set and ad, against your real break-even", hand: "Penny to check profit, Coco when an ad gets tired", run: "Overnight, then every 2 hours from 8am", get: "Pauses, scale-ups and new campaigns as paused drafts", rule: "Budgets move at most 20% in 48 hours. New ads get a 72-hour shield.",
      talk: ["Hi, I'm Remy. I run the Meta Ads studio.", "I judge every campaign, ad set and ad on real profit, not on what Ads Manager claims.", "I pause what loses money and scale what earns, at most 20% every two days. New ads get 72 hours before I judge them."],
      chat: ["Scaling the winner +20%.", "This ad set is below 2.7.", "New launch: a paused draft."] },
    { id: "juno", n: "Juno", s: "scout", pet: "mole", petn: "Burrowlens", pt: "Ground", role: "Google Ads scout", desk: "google", say: "I dig through your search terms for money leaks.", watch: "Search, Shopping and Performance Max", hand: "Atlas, with the waste sized in dollars", run: "Every morning", get: "Wasted search terms, negative keyword lists, sharper titles and ad copy", rule: "Read-only. Suggests, never edits.",
      talk: ["I'm Juno. I keep the Google Ads lighthouse.", "I dig through Search, Shopping and Performance Max for search terms that spend and never sell.", "I hand you a ready negative keyword list and fresh ad copy. I never edit your account myself."],
      chat: ["Search waste found.", "Negative list ready.", "Feed titles look thin."] },
    { id: "penny", n: "Penny", s: "clerk", pet: "piggy", petn: "Coinbuck", pt: "Metal · Grass", role: "Profit keeper", desk: "bank", say: "I count what you really keep after every cost.", watch: "Orders, product costs, shipping, packing, returns, fees and discounts", hand: "Everyone. Every call is judged on her numbers", run: "Nightly close at 00:30, then every refresh", get: "True profit, your break-even ROAS and cash left after ads", rule: "Every number comes from your own data. Never guessed.",
      talk: ["I'm Penny, at the bank.", "I count what you really keep after product cost, shipping, packing, payment fees, returns and refunds.", "Every night at 00:30 I close yesterday. I also work out your real break-even ROAS."],
      chat: ["Yesterday is final.", "Break-even ROAS: 2.7.", "Margin: exact, not guessed."] },
    { id: "otto", n: "Otto", s: "keeper", pet: "boxcrab", petn: "Cratecrab", pt: "Water · Steel", role: "Stock and reorders", desk: "warehouse", say: "I make sure ads never sell what we don't have.", watch: "Stock levels, sold-out sizes, reorder dates, slow movers", hand: "Remy, when an ad spends on sold-out stock", run: "Every refresh", get: "Order-by dates, cash needed for the next order, sold-out alerts", rule: "Never places an order. Hides sold-out items only if you switch that on.",
      talk: ["Otto here, from the warehouse.", "I watch stock, sold-out sizes and reorder dates.", "If an ad keeps sending people to something we don't have, I tell Remy right away."],
      chat: ["Size M is running low.", "Reorder by Friday.", "Slow mover spotted."] },
    { id: "pip", n: "Pip", s: "postie", pet: "moth", petn: "Envelynx", pt: "Wind", role: "Repeat buyers", desk: "radio", say: "I turn first orders into second and third orders.", watch: "Email, SMS, WhatsApp and push, and when customers reorder", hand: "Wren to check the voice, your team to send", run: "Weekly, or whenever you ask", get: "Welcome, cart, reorder and win-back flows as ready drafts", rule: "Never messages a customer. Drafts only.",
      talk: ["I'm Pip. I run the radio tower: email, SMS, WhatsApp and push.", "I turn first orders into second and third orders with welcome, cart, reorder and win-back flows.", "Everything I write stays a draft until your team sends it."],
      chat: ["Win-back flow drafted.", "Day 40: time to reorder.", "Email setup looks healthy."] },
    { id: "coco", n: "Coco", s: "painter", pet: "slime", petn: "Pigmentoad", pt: "Water · Art", role: "Creatives and landing pages", desk: "creative", say: "I spot tired ads early and paint the next ones.", watch: "Ad fatigue, hooks, formats, and how each page converts", hand: "Sable to forecast, Remy to set up as paused drafts", run: "Creative read every Monday", get: "Three clear creative moves a week, fresh ads and tested pages", rule: "Every claim is checked against your Brand Brain.",
      talk: ["I'm Coco. I split my day between the creative greenhouse and the test lab.", "I spot tired ads early and make fresh ones: static sprints, product page sets and video.", "In the lab I build landing pages and test them, so more of your clicks turn into orders."],
      chat: ["Three fresh hooks.", "This ad is getting tired.", "Page version 2 is ready."] },
    { id: "wren", n: "Wren", s: "librarian", pet: "bookworm", petn: "Scrollapede", pt: "Psychic · Paper", role: "Brand Brain and AI search", desk: "library", say: "I know your products, offers and voice by heart.", watch: "Your facts, offers, tone, and what ChatGPT, Gemini and Claude say about you", hand: "Everyone who writes", run: "Every time something is written", get: "Ads, emails and pages that sound like you, with true facts", rule: "If a fact isn't in your Brand Brain, it doesn't ship.",
      talk: ["I'm Wren. I keep the library, which holds your Brand Brain.", "I know your products, prices, offers and voice. Any claim that isn't true gets cut.", "I also check how ChatGPT, Gemini and Claude talk about your brand, and fix what they get wrong."],
      chat: ["That claim isn't true. Cut.", "Sounds like us.", "ChatGPT named us!"] },
    { id: "sable", n: "Sable", s: "oracle", pet: "foxlet", petn: "Oraquill", pt: "Psychic · Crystal", role: "Forecasts and creative map", desk: "observatory", say: "I show how each move is likely to play out.", watch: "Every ad, campaign and test, and the ones like it", hand: "Atlas, with a forecast on every proposal", run: "With every proposal", get: "Forecasts at 7, 14, 30 and 60 days, a map of your ads and gaps worth testing", rule: "Shows a range, not a promise.",
      talk: ["I'm Sable, up in the observatory.", "I place every ad on a map and forecast each move at 7, 14, 30 and 60 days.", "I always give you a range, not a promise."],
      chat: ["A range, not a promise.", "A gap on the map. Try it?", "Likely holds for 30 days."] },
    { id: "bram", n: "Bram", s: "watch", pet: "owl", petn: "Nocturnis", pt: "Fire · Dark", role: "Night watch", desk: "tower", say: "I check every 15 minutes, day and night.", watch: "Spend jumps, ROAS drops, order drops, spend with no sales, stale or missing data", hand: "Atlas. Urgent ones can reach you right away", run: "Every 15 minutes", get: "Leaks caught in hours, not at month end", rule: "Quiet hours from 10pm to 8am, unless it's urgent.",
      talk: ["Bram, on the watchtower.", "I check spend, sales, stock and tracking every 15 minutes, day and night.", "From 10pm to 8am I only wake you for something urgent. Never more than two alerts a day."],
      chat: ["15-minute check: all clear.", "Spend jump spotted!", "Quiet hours. Still watching."] },
    { id: "kit", n: "Kit", s: "courier", pet: "crane", petn: "Origrane", pt: "Flying · Paper", role: "Messenger", desk: "home", say: "I bring you one short brief, not forty alerts.", watch: "Atlas's ranked list", hand: "You, by email, Slack, Teams or WhatsApp", run: "9am, once a day", get: "One brief. Reply YES 1 3 and it's done.", rule: "Only ever messages you. Every number is checked against the facts.",
      talk: ["I'm Kit, the messenger.", "Once a day at 9am, I bring you one short brief by email, Slack, Teams or WhatsApp.", "Reply in your own words, like “YES 1 3”, and the crew gets to work."],
      chat: ["Brief goes out at 9.", "Three calls today."] }
  ];
  var CR = {}; CREW.forEach(function (c) { CR[c.id] = c; });
  /* the agency page runs the same town for every client brand */
  var AGENCY = document.body.dataset.aud === "agency";
  if (AGENCY) {
    var me = CR.you;
    me.role = "The agency lead"; me.say = "I set the standard. The crew runs it on every client.";
    me.watch = "Every client, every buyer, every retainer"; me.hand = "A yes or a no from the right buyer";
    me.run = "A few minutes per buyer at 9am"; me.get = "Buyers who look after more clients, with time for strategy";
    me.rule = "Nothing goes live on a client account without a buyer's yes.";
  }
  var BUDDY = {
    mossy: "Hexling hums when the numbers agree.", parrot: "Blazcaw squawks the moment spend jumps.", mole: "Burrowlens digs up search terms that waste money.",
    piggy: "Coinbuck keeps every coin counted.", boxcrab: "Cratecrab counts boxes all day long.", moth: "Envelynx carries drafts. It never sends them.",
    slime: "Pigmentoad leaves paint prints on every new ad.", bookworm: "Scrollapede has read every page of your brand file.", foxlet: "Oraquill sniffs out patterns in old ads.",
    owl: "Nocturnis never sleeps.", crane: "Origrane is folded from yesterday's brief.", sheep: "Snoozebun sleeps in now. So can you."
  };

  /* ---------------- buildings ---------------- */
  var BLD = [
    { id: "store", n: "Online store", logo: "shopify", box: [205, 180, 480, 340], sy: "-2%", who: ["shop1", "shop3"], sub: "Shopify or WooCommerce",
      talk: ["Your online store. Shopify, WooCommerce or your own.", "Every number in town starts here, from real orders. Never from what an ad platform claims."],
      role: "Where every real sale lands", intro: "Your Shopify or WooCommerce store is the town's front door. Atlas reads it, view-only, and every number in town starts from the real orders here.",
      does: ["Reads orders, refunds, discounts and stock every 2 hours", "Counts revenue from real orders, never from what Meta or Google claim", "Matches each sale to its product, size and true cost", "Settles yesterday at 00:30, once every order is in", "Leaves your customers' names and emails alone"],
      get: "One true sales number that every screen agrees on.", never: "Never edits your store, prices or products.", logos: ["shopify", "woo"], shot: "brand-overview", shotn: "Brand overview",
      demo: '<table class="demo-t"><tr><th>Order</th><th>Item</th><th>Total</th><th>Came from</th></tr><tr><td class="n">#1042</td><td>Linen shirt, M</td><td class="n">$68</td><td>Meta ad</td></tr><tr><td class="n">#1043</td><td>Gift box of 3</td><td class="n">$54</td><td>Google search</td></tr><tr><td class="n">#1044</td><td>Linen shirt, L</td><td class="n">$68</td><td>Reorder email</td></tr><tr><td class="n">#1045</td><td>Canvas tote</td><td class="n">$32</td><td>ChatGPT answer</td></tr></table>' },
    { id: "hq", n: "Atlas HQ", logo: "db", box: [580, 145, 945, 375], sy: "-1%", hq: 1, who: ["mayor", "mossy"], crew: "atlas", sub: "One database, one list",
      talk: ["Atlas HQ. Every agent reports here.", "One private database for your brand. Every screen reads from it, and every finding is ranked P0 to P4 before it reaches you."],
      role: "One database, one ranked list", intro: "Atlas HQ keeps one private database for your brand. Every agent writes what they find here, and Atlas turns it into one short, ranked list.",
      does: ["Keeps one database that every screen and brief reads from", "Collects every finding from every agent", "Ranks each one P0 to P4 by money at stake, brand risk, urgency and confidence", "Holds the Action Queue: each proposal with its proof, forecast and undo", "Remembers what you said no to, so you never see the same call twice"],
      get: "A short, ranked list instead of forty alerts.", never: "Never acts without your yes. Unanswered approvals expire after 72 hours.", logos: ["db"], shot: "agent-os", shotn: "Agent command",
      demo: '<table class="demo-t"><tr><th></th><th>Call</th><th>Money at stake</th></tr><tr><td><span class="pri p0">P0</span></td><td>Pause the Summer Sale ad</td><td class="n c-g">+$1,150/wk</td></tr><tr><td><span class="pri p1">P1</span></td><td>Scale Hero Collection +20%</td><td class="n c-g">+$410/wk</td></tr><tr><td><span class="pri p2">P2</span></td><td>Cut search waste</td><td class="n c-g">+$150/wk</td></tr><tr><td><span class="pri p2">P3</span></td><td>Reorder size M by Friday</td><td class="n">$4,800 cash</td></tr></table>' },
    { id: "meta", n: "Meta Ads studio", logo: "meta", box: [1080, 155, 1310, 335], sy: "-2%", who: ["adbuyer", "parrot"], crew: "remy", sub: "Facebook and Instagram ads",
      talk: ["The Meta Ads studio. Remy works here.", "Every campaign, ad set and ad is judged on real profit. Losers get paused, winners get scaled, and new launches start as paused drafts."],
      role: "Meta Ads, judged on profit", intro: "Remy watches your whole Meta account against your real break-even ROAS, and brings you the moves worth making, with proof and an undo.",
      does: ["Watches every campaign, ad set and ad against your real break-even ROAS", "Pauses losers and scales winners, at most +20% every 48 hours", "Builds new campaigns in Launch Studio as paused drafts", "Finds out why results dropped: the ad, the audience, the page or the tracking", "Flags ads still spending on sold-out products", "Runs a setup check on your pixel and purchase data"],
      get: "Pauses, scale-ups and new launches, each with proof and a one-click undo.", never: "Never spends past your daily cap. New ads get a 72-hour shield, and no pause before they spend 1.5 times your target cost per sale.", logos: ["meta"], shot: "manager", shotn: "Ads manager",
      demo: '<table class="demo-t"><tr><th>Ad set</th><th>ROAS</th><th>vs 2.7</th><th>Call</th></tr><tr><td>Broad Hero SKU</td><td class="n">3.6</td><td class="n c-g">above</td><td><span class="pill-x c-g">Scale +20%</span></td></tr><tr><td>Interest Gifting</td><td class="n">2.3</td><td class="n c-r">below</td><td><span class="pill-x c-r">Pause</span></td></tr><tr><td>New UGC launch</td><td class="n">1.9</td><td class="n">too early</td><td><span class="pill-x c-b">Shield 48h</span></td></tr><tr><td>Retargeting 7 days</td><td class="n">4.8</td><td class="n c-g">above</td><td><span class="pill-x">Hold</span></td></tr></table>' },
    { id: "google", n: "Google lighthouse", logo: "gads", box: [1300, 280, 1485, 595], sy: "6%", who: ["scout", "mole"], crew: "juno", sub: "Search, Shopping, PMax",
      talk: ["The Google lighthouse. Juno keeps the light on.", "Juno reads Search, Shopping and Performance Max, finds search terms that spend but never sell, and writes the fix. Read-only."],
      role: "Google Ads, read-only", intro: "Juno reads your Google Ads account and finds the money that leaks out through search terms, thin product titles and tired ad copy.",
      does: ["Reads Search, Shopping and Performance Max", "Finds search terms that spend but never sell, sized in dollars", "Builds negative keyword lists you can paste in", "Audits your product feed titles and bidding", "Writes fresh search ad headlines and PMax copy"],
      get: "A weekly list of search waste to cut and copy to test.", never: "Read-only. Suggests changes, never edits your account.", logos: ["gads", "ga4"], shot: "google-overview", shotn: "Google overview",
      demo: '<table class="demo-t"><tr><th>Search term</th><th>Spend</th><th>Orders</th><th>Call</th></tr><tr><td>free linen pattern</td><td class="n">$212</td><td class="n">0</td><td><span class="pill-x c-r">Add negative</span></td></tr><tr><td>rival brand shirts</td><td class="n">$148</td><td class="n">0</td><td><span class="pill-x c-y">Your call</span></td></tr><tr><td>linen shirt men</td><td class="n">$390</td><td class="n">14</td><td><span class="pill-x c-g">Keep</span></td></tr><tr><td>cheap shirts</td><td class="n">$96</td><td class="n">0</td><td><span class="pill-x c-r">Add negative</span></td></tr></table>' },
    { id: "creative", n: "Creative greenhouse", logo: "", box: [105, 390, 390, 612], sy: "8%", who: ["painter", "slime"], crew: "coco", sub: "Ads, images and video",
      talk: ["The creative greenhouse, where new ads grow.", "Coco grows fresh ads from the ideas that already earn: static sprints, product page images and video, all checked against your Brand Brain."],
      role: "Fresh ads, grown from what works", intro: "Coco studies which hooks and formats earn, then grows the next round of ads from them, before the current ones wear out.",
      does: ["Static ad sprints of 5, 10, 20 or 50 images", "Recreates a winning ad with fresh hooks", "A 12-image set for each product page", "A 6-stage video pipeline, from script to final cut", "Finds creators and UGC that fit your brand", "A Weekly Creative Read every Monday, with three clear moves"],
      get: "Fresh ads every week, built from what already works.", never: "Every claim is checked against the Brand Brain. New ads launch only as paused drafts.", logos: ["meta", "gads"], shot: "creative-static", shotn: "Static ads",
      demo: '<div class="tiles"><div style="background:linear-gradient(160deg,#3fcf6e,#1f8a4c)">Founder demo<small>Winner · scale</small></div><div style="background:linear-gradient(160deg,#f2c230,#c98a12)">Unboxing<small>Getting tired</small></div><div style="background:linear-gradient(160deg,#5aa0ff,#2f5fc0)">Before and after<small>Testing</small></div><div style="background:linear-gradient(160deg,#b88cff,#6a3df0)">Gift guide<small>New draft</small></div></div>' },
    { id: "lab", n: "Test lab", logo: "", box: [430, 315, 595, 465], sy: "4%", who: ["painter"], crew: "coco", sub: "Landing pages and CRO",
      talk: ["The test lab. Landing pages get tested here.", "Coco builds pages, runs a 10-point audit and tests one change at a time, so more of the clicks you pay for turn into orders."],
      role: "Landing pages and conversion", intro: "You already pay for the clicks. The test lab makes sure more of them turn into orders, one tested change at a time.",
      does: ["Clones a page you like into your own style", "5 funnel templates, exported as HTML or a Shopify section", "A 10-point conversion audit, with heatmaps", "A 3-step ladder: quick fixes, then bigger tests", "Speed fixes, with a backup of every change", "Checks each ad matches its landing page on 5 points", "Logs every experiment, version 1 to 3, with its result"],
      get: "Pages that turn more of your paid clicks into orders.", never: "Pages stay drafts until your team publishes them.", logos: ["shopify"], shot: "lp-cro", shotn: "CRO audit",
      demo: '<table class="demo-t"><tr><th>Version</th><th>Change</th><th>Conversion</th></tr><tr><td class="n">v1</td><td>Original product page</td><td class="n">2.1%</td></tr><tr><td class="n">v2</td><td>Clearer headline, price higher up</td><td class="n c-g">2.5%</td></tr><tr><td class="n">v3</td><td>Reviews under the buy button</td><td><span class="pill-x c-b">Testing</span></td></tr></table>' },
    { id: "library", n: "Library", logo: "", box: [935, 325, 1110, 460], sy: "4%", who: ["librarian", "bookworm"], crew: "wren", sub: "Brand Brain and AI search",
      talk: ["The library. Your Brand Brain lives here.", "Wren keeps your products, prices, offers and voice, checks every draft against them, and watches what AI assistants say about you."],
      role: "Brand Brain, SEO and AI search", intro: "The library holds everything true about your brand. Every agent checks it before they write, and Wren makes sure search engines and AI assistants get it right too.",
      does: ["Holds your products, prices, offers, voice and past winners", "Checks every ad, email and page for true facts and your tone", "Asks up to 50 buyer questions to ChatGPT, Gemini and Claude to see who gets named", "Maps your rivals and catches wrong facts about your brand", "Sets AI-crawler rules, llms.txt and product schema", "Plans and drafts SEO content"],
      get: "Copy that sounds like you, and a brand AI assistants describe correctly.", never: "If a fact isn't in your Brand Brain, it doesn't ship.", logos: ["google"], shot: "brandbrain", shotn: "Brand Brain",
      demo: '<table class="demo-t"><tr><th>Buyer question</th><th>ChatGPT</th><th>Gemini</th><th>Claude</th></tr><tr><td>best linen shirt for summer</td><td class="c-g">named</td><td class="c-r">missing</td><td class="c-g">named</td></tr><tr><td>is your brand worth it</td><td class="c-g">named</td><td class="c-y">wrong price</td><td class="c-g">named</td></tr><tr><td>linen vs cotton shirts</td><td class="c-r">missing</td><td class="c-r">missing</td><td class="c-g">named</td></tr></table>' },
    { id: "radio", n: "Radio tower", logo: "klaviyo", box: [845, 645, 990, 870], sy: "0%", who: ["postie", "moth"], crew: "pip", sub: "Email, SMS, WhatsApp, push",
      talk: ["The radio tower. Pip broadcasts to your past buyers.", "Email, SMS, WhatsApp and push flows that turn first orders into repeat orders. Drafts only. Your team sends."],
      role: "Repeat buyers", intro: "The cheapest sale is the second one. Pip drafts the messages that bring past buyers back, at the moment they tend to reorder.",
      does: ["Connects to Klaviyo, WhatsApp and push", "Audits your email setup from 0 to 100, including SPF, DKIM and DMARC", "Drafts 10 core flows: welcome, cart, browse, reorder, win-back and more", "An email studio, plus SMS, WhatsApp and push composers", "A send calendar, so promos don't pile up", "Learns when first-time buyers tend to come back"],
      get: "Repeat sales from customers you already paid to win.", never: "Drafts only. Never messages a customer.", logos: ["klaviyo", "wa", "mail"], shot: "ret-flows", shotn: "Automated flows",
      demo: '<table class="demo-t"><tr><th>Flow</th><th>Channel</th><th>Status</th></tr><tr><td>Welcome series</td><td>Email</td><td><span class="pill-x c-p">Draft</span></td></tr><tr><td>Abandoned cart</td><td>Email + SMS</td><td><span class="pill-x c-p">Draft</span></td></tr><tr><td>Reorder at day 40</td><td>WhatsApp</td><td><span class="pill-x c-p">Draft</span></td></tr><tr><td>Win-back at day 90</td><td>Email</td><td><span class="pill-x c-p">Draft</span></td></tr></table>' },
    { id: "warehouse", n: "Warehouse", logo: "ship", box: [85, 635, 425, 885], sy: "4%", who: ["keeper", "boxcrab"], crew: "otto", sub: "Stock and reorders",
      talk: ["The warehouse. Otto counts every box.", "Otto stops ads from selling what you don't have, and tells you when to reorder and how much cash it needs."],
      role: "Stock, reorders and cash", intro: "Nothing burns money faster than ads for an empty shelf. Otto keeps stock and ads in step, and plans reorders before you run out.",
      does: ["Spots sold-out products that ads still promote", "Plans reorders from each product's weekday sales pattern, back-tested over 14 days", "Gives order-by dates that respect minimum orders and case packs", "Finds slow movers tying up cash", "Checks the cash needed for the next purchase order"],
      get: "No more ads for empty shelves, and reorders on time.", never: "Never places an order. Hides sold-out items only if you switch that on.", logos: ["shopify", "ship", "sheets"], shot: "founder-stock", shotn: "Reorder planner",
      demo: '<table class="demo-t"><tr><th>Product</th><th>Days left</th><th>Order by</th></tr><tr><td>Linen shirt, M</td><td class="n c-r">4</td><td class="n c-r">Today</td></tr><tr><td>Linen shirt, L</td><td class="n">19</td><td class="n">Dec 21</td></tr><tr><td>Gift box of 3</td><td class="n">33</td><td class="n">Jan 6 · min 200</td></tr><tr><td>Canvas tote</td><td class="n c-y">140</td><td>Slow mover</td></tr></table>' },
    { id: "bank", n: "Bank", logo: "", box: [540, 650, 795, 870], sy: "0%", who: ["clerk", "piggy"], crew: "penny", sub: "Real profit and cash",
      talk: ["The bank. Penny counts what you really keep.", "Profit after product cost, shipping, packing, fees, returns and ad spend. Every campaign is judged on it."],
      role: "Real profit and cash", intro: "Ad platforms count top-line sales. Penny counts the money that is left, for the whole brand and for every campaign.",
      does: ["Profit after product cost, shipping, packing, payment fees, returns and refunds", "Labels each margin as exact or estimated", "Works out your real break-even ROAS", "MER and blended cost per customer", "Profit for every campaign", "A founder P&L and cash view", "Incrementality estimates, clearly labelled as estimates"],
      get: "What you really keep, every morning.", never: "Every number comes from your own data. Never guessed.", logos: ["sheets", "ship"], shot: "profit", shotn: "Profit",
      demo: '<table class="demo-t"><tr><td>Sales from real orders</td><td class="n">$48,200</td></tr><tr><td>Product cost</td><td class="n c-r">−$14,460</td></tr><tr><td>Shipping and packing</td><td class="n c-r">−$5,780</td></tr><tr><td>Returns and refunds</td><td class="n c-r">−$3,860</td></tr><tr><td>Payment fees</td><td class="n c-r">−$1,450</td></tr><tr><td>Ad spend</td><td class="n c-r">−$12,530</td></tr><tr><td><b>Profit</b> · margin exact</td><td class="n c-g">$10,120</td></tr></table>' },
    { id: "observatory", n: "Observatory", logo: "", box: [1020, 675, 1180, 855], sy: "0%", who: ["oracle", "foxlet"], crew: "sable", sub: "Forecasts and ad map",
      talk: ["The observatory. Sable looks ahead.", "Every ad goes on a map, and every proposal gets a forecast at 7, 14, 30 and 60 days. Always a range, never a promise."],
      role: "Forecasts and the creative map", intro: "Before you say yes, Sable shows how a move is likely to play out, as a range, checked against what really happened before.",
      does: ["Places every ad on a map in 5 groups: evergreen, steady, fast burner, below break-even, early signal", "Forecasts each move at 7, 14, 30 and 60 days, as a range", "Upload up to 20 new creatives and see where they would likely land", "Proposed campaigns load as paused drafts", "Checks itself with a 30-day backtest"],
      get: "A clear view of what is likely to happen before you spend.", never: "Shows ranges, not promises.", logos: ["meta"], shot: "simulator", shotn: "Simulator",
      demo: '<div class="bars"><div><span>Scale Hero +20%</span><i><b style="--a:31%;--b:45%"></b><u style="--m:38%"></u></i><span class="n">+$410</span></div><div><span>New UGC ad</span><i><b style="--a:6%;--b:36%"></b><u style="--m:21%"></u></i><span class="n">+$140</span></div><div><span>Pause Gifting</span><i><b style="--a:69%;--b:94%"></b><u style="--m:84%"></u></i><span class="n">+$1,150</span></div></div><p class="note" style="text-align:left;margin-top:8px">30-day profit range, with the most likely point marked.</p>' },
    { id: "tower", n: "Watchtower", logo: "", box: [80, 0, 195, 125], sy: "50%", sx: "165%", who: ["watch", "owl"], crew: "bram", sub: "15-minute checks",
      talk: ["The watchtower. Bram is always up there.", "Every 15 minutes, day and night: spend jumps, ROAS drops, order drops, spend with no sales and stale data."],
      role: "Every 15 minutes, day and night", intro: "Most leaks are cheap if you catch them in an hour. Bram looks every 15 minutes, so you hear about them before they cost a week.",
      does: ["Checks every 15 minutes, day and night", "Catches spend jumps, ROAS drops, order drops and spend with no sales", "Spots stale or missing purchase data before it skews your ads", "Quiet hours from 10pm to 8am", "Never more than two alerts a day"],
      get: "Leaks caught in hours, not at month end.", never: "Only something urgent breaks quiet hours.", logos: ["meta", "gads", "shopify"], shot: "control-center", shotn: "System",
      demo: '<table class="demo-t"><tr><td class="n">06:15</td><td>All clear</td></tr><tr><td class="n">06:30</td><td>All clear</td></tr><tr><td class="n">06:40</td><td>Size M sold out · told Otto</td></tr><tr><td class="n">06:45</td><td class="c-r">One ad spending with no sales · P0</td></tr><tr><td class="n">07:00</td><td class="c-g">Data fresh ✓</td></tr></table>' },
    { id: "home", n: "Your home", logo: "mail", box: [1305, 680, 1505, 855], sy: "2%", who: ["founder", "sheep", "courier"], crew: "you", sub: "Your 9am brief",
      talk: ["Your home. Kit drops off your brief at 9am.", "One short list, ranked by money at stake. Reply YES 1 3, and get back to your day."],
      role: "Two minutes at 9am", intro: "Everything in town ends here: one short brief, in the app you already use, with yes or no buttons.",
      does: ["Kit brings one 9am brief by email, Slack, Teams or WhatsApp", "Each call ranked P0 to P4, with the proof, the money at stake and the undo", "Reply in your own words: “YES 1 3” or “no to 2, launch is Friday”", "Your reply is picked up within 5 minutes", "Every approved change is read back from Meta to confirm it"],
      get: "About two minutes a morning.", never: "Dry run stays on until you switch it off.", logos: ["mail", "slack", "teams", "wa"], shot: "actions", shotn: "Action queue",
      demo: '<ol class="msg-items"><li><span class="pri p0">P0</span><div><b>Pause the Summer Sale ad</b><span>Saves about $1,150 a week.</span></div></li><li><span class="pri p1">P1</span><div><b>Scale the Hero Collection +20%</b><span>About +$410 a week.</span></div></li></ol><p class="msg-reply">Reply: <b>YES 1 2</b></p>' }
  ];
  var BI = {}; BLD.forEach(function (b) { BI[b.id] = b; });
  function bImg(id, cls) { return '<img class="px bd ' + (cls || "") + '" src="' + BD + id + '-day.webp" alt=""><img class="px bn ' + (cls || "") + '" src="' + BD + id + '-night.webp" alt="" loading="lazy">'; }

  /* ---------------- hero town ---------------- */
  var stage = $("#hero-stage");
  var hero = new World(stage, { scale: 2, roads: 1 });
  var spotsEl = $("#spots"), packEl = $("#packets");
  spotsEl.innerHTML = BLD.map(function (b) {
    return '<button class="spot" type="button" data-b="' + b.id + '" aria-label="' + b.n + ": " + b.sub + '" style="--x0:' + b.box[0] + ";--y0:" + b.box[1] + ";--x1:" + b.box[2] + ";--y1:" + b.box[3] + ";--sy:" + b.sy + (b.sx ? ";--sx:" + b.sx : "") + '"><span class="sp-sign' + (b.hq ? " sp-sign-hq" : "") + '">' + logo(b.logo) + b.n + "</span></button>";
  }).join("");

  var H = {};
  function person(id, x, y, o) {
    var c = CR[id];
    var a = hero.add(c.s, x, y, { tap: 1, label: "Talk to " + c.n + ", " + c.role, shadow: 1, offRoad: o && o.offRoad });
    a.crew = c; H[id] = a; return a;
  }
  person("atlas", 795, 402).patrol([[795, 402, 4200], [765, 455, 3000], [735, 402, 3600], [765, 455, 2600]]);
  person("remy", 1195, 352).patrol([[1195, 352, 3600], [1285, 346, 2400], [1150, 368, 2800]]);
  person("juno", 1345, 612).patrol([[1345, 612, 3200], [1215, 648, 2600], [1300, 648, 2000]]);
  person("penny", 675, 882).patrol([[675, 882, 3600], [610, 905, 2400], [740, 905, 2800]]);
  person("otto", 300, 895).patrol([[300, 895, 3000], [420, 902, 2400], [210, 902, 2600]]);
  person("pip", 945, 888).patrol([[945, 888, 3400], [870, 905, 2200], [1005, 905, 2400]]);
  person("coco", 245, 560).patrol([[245, 560, 3400], [262, 612, 0], [450, 630, 0], [520, 520, 0], [535, 474, 3400], [520, 520, 0], [450, 630, 0], [262, 612, 0]]);
  person("wren", 990, 482).patrol([[990, 482, 4200], [930, 500, 3000], [1030, 470, 2600]]);
  person("sable", 1100, 878).patrol([[1100, 878, 4000], [1040, 902, 2600], [1150, 902, 2200]]);
  person("bram", 150, 132, { offRoad: 1 });   /* on watch at the top of the tower */
  person("kit", 830, 410);
  person("you", 1440, 872);
  var pets = [["mossy", "atlas", 24], ["parrot", "remy", 24, 0, 18], ["mole", "juno", 24], ["piggy", "penny", 22], ["boxcrab", "otto", 24], ["moth", "pip", 22, 0, 22], ["slime", "coco", 24], ["bookworm", "wren", 24], ["foxlet", "sable", 24], ["owl", "bram", 22, 0, 24], ["crane", "kit", 24, 0, 20], ["sheep", "you", 30]];
  var PA = {};
  pets.forEach(function (p) {
    var owner = H[p[1]], c = CR[p[1]];
    var a = hero.add(p[0], owner.x - p[2], owner.y + (p[3] || 0), { tap: 1, label: c.petn + ", " + c.n + "'s buddy", lift: p[4] || 0, shadow: !p[4], offRoad: p[1] === "bram" });
    a.buddy = { n: c.petn, of: c, sprite: p[0] };
    a.follow(owner, p[2], p[3] || 0);
    PA[p[1]] = a;
  });
  PA.you.lead = null; (function () { var q = window.TOWN_PATHS ? window.TOWN_PATHS.onRoad([1472, 878]) : [1472, 878]; PA.you.x = q[0]; PA.you.y = q[1]; })(); PA.you.place(); PA.you.face(-1);

  /* shoppers walk into the store and come out with a bag */
  var SHOP_IN = [
    [[175, 352], [300, 352], [330, 344], [330, 318]],
    [[640, 522], [530, 512], [452, 440], [402, 356], [345, 348], [330, 318]]
  ];
  var LINES = ["I found you through a Meta ad.", "Back for my second order. The email reminded me.", "I searched on Google and clicked you first.", "ChatGPT said you make the best ones.", "A friend sent me your link.", "The size I wanted is back in stock!"];
  var shoppers = ["shop1", "shop2", "shop3", "shop4", "shop5", "shop6"].map(function (s, i) {
    var r = SHOP_IN[i % 2];
    var a = hero.add(s, r[0][0], r[0][1], { tap: 1, label: "Talk to a shopper", bag: 1, shadow: 1 });
    a.shopper = LINES[i]; a.el.style.opacity = 0; a.el.style.transition = "opacity .35s";
    return a;
  });
  shoppers.forEach(function (a, i) {
    (async function loop() {
      await sleep(i * 2600 + 400);
      for (;;) {
        await hero.until();
        var rin = SHOP_IN[(i + Math.floor(Math.random() * 2)) % 2], rout = SHOP_IN[(i + 1) % 2].slice().reverse();
        a.el.classList.remove("has-bag");
        a.x = rin[0][0]; a.y = rin[0][1]; a.place(); a.el.style.opacity = 1;
        await a.go(rin.slice(1), 46 + i * 3);
        a.el.style.opacity = 0;
        await sleep(2200 + Math.random() * 1600);
        a.el.classList.add("has-bag"); a.el.style.opacity = 1;
        sendPacket("store", "shopify");
        if (Math.random() < 0.5) a.emote("♥", 1000);
        await a.go(rout.slice(1), 46 + i * 3);
        a.el.style.opacity = 0;
        await sleep(3000 + Math.random() * 5000);
      }
    })();
  });

  /* data packets: every building reports to HQ */
  var HQD = [765, 392];
  var ROUTES = {
    store: [[330, 345], [400, 352], [450, 440], [530, 512], [668, 522], [765, 455], HQD],
    meta: [[1195, 350], [1140, 360], [1110, 430], [1000, 470], [868, 515], [765, 455], HQD],
    google: [[1345, 610], [1200, 650], [1040, 650], [868, 560], [765, 455], HQD],
    library: [[990, 480], [868, 515], [765, 455], HQD],
    lab: [[535, 470], [530, 512], [668, 522], [765, 455], HQD],
    creative: [[245, 560], [262, 612], [450, 630], [668, 560], [765, 455], HQD],
    warehouse: [[300, 895], [470, 902], [470, 640], [668, 560], [765, 455], HQD],
    bank: [[675, 882], [785, 905], [785, 620], [765, 455], HQD],
    radio: [[945, 888], [785, 905], [785, 620], [765, 455], HQD],
    observatory: [[1100, 878], [1040, 902], [1040, 650], [868, 560], [765, 455], HQD]
  };
  var PK_ICON = { store: "shopify", meta: "meta", google: "gads", library: "db", lab: "ga4", creative: "meta", warehouse: "ship", bank: "sheets", radio: "klaviyo", observatory: "db" };
  var pool = [];
  function sendPacket(b, icon) {
    if (reduce || !hero.active) return;
    var r = ROUTES[b]; if (!r) return;
    var p = pool.pop() || hero.add("pk", 0, 0, { html: logo(icon || PK_ICON[b]), layer: packEl });
    p.el.querySelector("use").setAttribute("href", "#lg-" + (icon || PK_ICON[b]));
    p.x = r[0][0]; p.y = r[0][1] - 26; p.place(); p.el.style.opacity = 1;
    p.go(r.slice(1).map(function (q) { return [q[0], q[1] - 26]; }), 120).then(function () { p.el.style.opacity = 0; setTimeout(function () { pool.push(p); }, 320); });
  }
  (async function packets() {
    var keys = Object.keys(ROUTES);
    await sleep(1500);
    for (;;) { await hero.until(); sendPacket(pickOne(keys)); await sleep(1400 + Math.random() * 1200); }
  })();

  /* ambient chatter: one bubble at a time */
  var story = false;
  (async function chatter() {
    await sleep(2500);
    for (;;) {
      await hero.until();
      if (!story && !talkOpen()) {
        var ids = ["atlas", "remy", "juno", "penny", "otto", "pip", "coco", "wren", "sable", "bram"];
        var id = pickOne(ids), a = H[id];
        if (!a.paused) await a.say(pickOne(a.crew.chat), 2600);
      }
      await sleep(1800 + Math.random() * 1600);
    }
  })();

  /* Kit's 9am run */
  var KIT_RUN = [[800, 420], [765, 458], [868, 560], [1040, 650], [1040, 902], [1300, 905], [1330, 872], [1408, 872]];
  async function kitGo(pts) { while (H.kit.paused) await sleep(300); return H.kit.go(pts, 70); }
  (async function heroScript() {
    await sleep(6000);
    for (;;) {
      await hero.until();
      story = true;
      await H.bram.emote("!", 1200, "warn");
      await H.bram.say("Spend, but no sales, on one ad.", 2200);
      await H.atlas.say("P0 for the 9am list. Kit!", 2200);
      story = false;
      await kitGo(KIT_RUN.slice());
      H.kit.face(1);
      story = true;
      await H.kit.say("Your 9am brief!", 1900);
      await H.you.say("YES 1.", 1500);
      PA.you.emote("Zzz", 1600);
      story = false;
      await kitGo(KIT_RUN.slice().reverse().concat([[830, 410]]));
      await sleep(14000);
    }
  })();

  /* hover card */
  var tip = $("#tip"), tipOn = null;
  function tipFor(a) {
    if (a.crew) return "<b>" + a.crew.n + "</b><span>" + a.crew.role + "</span><em>Tap to talk</em>";
    if (a.buddy) return "<b>" + a.buddy.n + "</b><span>" + a.buddy.of.n + "'s buddy</span><em>Tap to say hi</em>";
    return "<b>Shopper</b><span>Buying from your store</span><em>Tap to talk</em>";
  }
  function placeTip() {
    if (!tipOn) return;
    var a = tipOn, top = a.y - (a.lift || 0) - a.h - 8;
    tip.style.left = Math.max(8, Math.min(92, a.x / MW * 100)) + "%";
    if (top < 110) { tip.style.top = (a.y / MH * 100) + "%"; tip.style.transform = "translate(-50%,10px)"; }
    else { tip.style.top = (top / MH * 100) + "%"; tip.style.transform = ""; }
  }
  function showTip(a) { tipOn = a; tip.innerHTML = tipFor(a); tip.hidden = false; placeTip(); }
  function hideTip(a) { if (!a || tipOn === a) { tipOn = null; tip.hidden = true; } }
  onFrame.push(placeTip);

  /* GBA talk box */
  var talk = $("#talk"), tFace = $("#talk-face"), tName = $("#talk-name"), tRole = $("#talk-role"), tText = $("#talk-text"), tActs = $("#talk-acts");
  var T = { card: null, i: 0, who: null, typing: 0, full: true, back: null };
  function talkOpen() { return !talk.hidden; }
  async function typeTalk(s) {
    var id = ++T.typing; T.full = false; tText.textContent = "";
    if (reduce) { tText.textContent = s; T.full = true; return; }
    var t0 = performance.now();
    for (;;) { if (id !== T.typing) return; var n = Math.min(s.length, Math.ceil((performance.now() - t0) / 22)); tText.textContent = s.slice(0, n); if (n >= s.length) { T.full = true; return; } await sleep(22); }
  }
  function showPage() {
    var c = T.card, last = T.i >= c.pages.length - 1;
    typeTalk(c.pages[T.i]);
    tActs.innerHTML = "";
    if (!last) {
      var nx = document.createElement("button"); nx.type = "button"; nx.className = "btn btn-go t-next"; nx.textContent = "Next";
      nx.addEventListener("click", nextPage); tActs.appendChild(nx); nx.focus({ preventScroll: true });
    } else {
      (c.acts || []).forEach(function (ac, k) {
        var b = document.createElement("button"); b.type = "button"; b.className = "btn " + (k === 0 ? "btn-go" : "btn-ghost"); b.textContent = ac.label;
        b.addEventListener("click", function () { closeTalk(); ac.fn(); }); tActs.appendChild(b);
      });
      var cl = document.createElement("button"); cl.type = "button"; cl.className = "btn btn-ghost"; cl.textContent = "Bye"; cl.addEventListener("click", function () { closeTalk(); }); tActs.appendChild(cl);
      (tActs.firstChild).focus({ preventScroll: true });
    }
  }
  function nextPage() {
    if (!T.full) { T.typing++; tText.textContent = T.card.pages[T.i]; T.full = true; return; }
    if (T.i < T.card.pages.length - 1) { T.i++; showPage(); }
  }
  function openTalk(card, who, back) {
    closeTalk(true);
    T.card = card; T.i = 0; T.who = who; T.back = back || (who && who.el);
    hideTip();
    if (who) { who.pause(); who.el.classList.add("talking"); var pa = who.crew && PA[who.crew.id]; if (pa) pa.paused = true; }
    tFace.className = "talk-face px" + (card.bld ? " bld" : "");
    tFace.src = card.face; tName.textContent = card.name; tRole.textContent = card.role || "";
    talk.hidden = false;
    showPage();
  }
  function closeTalk(silent) {
    if (talk.hidden) return;
    T.typing++; talk.hidden = true;
    var w = T.who;
    if (w) { w.resume(); w.el.classList.remove("talking"); var pa = w.crew && PA[w.crew.id]; if (pa) pa.paused = false; }
    if (!silent && T.back && T.back.focus) T.back.focus({ preventScroll: true });
    T.who = null;
  }
  $("#talk-x").addEventListener("click", function () { closeTalk(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (!es[0].isIntersecting) closeTalk(true); }, { threshold: 0.12 }).observe($(".town-shell"));
  tText.addEventListener("click", nextPage);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && talkOpen()) closeTalk(); });

  function cardFor(a) {
    if (a.crew) {
      var c = a.crew, b = BI[c.desk];
      return { face: SH + c.s + ".png", name: c.n, role: c.role, pages: c.talk, acts: [{ label: c.id === "you" ? "See your 9am brief" : "See " + c.n + "'s building", fn: function () { openDesk(c.desk, true); } }] };
    }
    if (a.buddy) return { face: SH + a.buddy.sprite + ".png", name: a.buddy.n, role: a.buddy.of.n + "'s buddy", pages: [BUDDY[a.buddy.sprite]], acts: [{ label: "Talk to " + a.buddy.of.n, fn: function () { openTalk(cardFor(H[a.buddy.of.id]), H[a.buddy.of.id]); } }] };
    return { face: SH + a.sprite + ".png", name: "Shopper", role: "Buying from your store", pages: [a.shopper, "Every order like mine lands in your store first. Atlas counts it once, from the real order, and Penny works out what it really earned."], acts: [{ label: "See the online store", fn: function () { openDesk("store", true); } }] };
  }
  hero.actors.forEach(function (a) {
    if (!a.el.classList.contains("tap")) return;
    a.el.addEventListener("click", function () { openTalk(cardFor(a), a.crew ? a : (a.buddy ? a : a)); });
    a.el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") showTip(a); });
    a.el.addEventListener("pointerleave", function () { hideTip(a); });
    a.el.addEventListener("focus", function () { showTip(a); });
    a.el.addEventListener("blur", function () { hideTip(a); });
  });
  $$(".spot", spotsEl).forEach(function (s) {
    s.addEventListener("click", function () {
      var b = BI[s.dataset.b];
      openTalk({ face: BD + b.id + "-" + theme() + ".webp", bld: 1, name: b.n, role: b.sub, pages: b.talk, acts: [{ label: "See inside", fn: function () { openDesk(b.id, true); } }] }, null, s);
    });
  });

  /* phones: start centred, drift slowly on its own, or follow the phone's tilt */
  var pan = $("#town-pan");
  function panRange() { return pan.scrollWidth - pan.clientWidth; }
  function centrePan() { if (panRange() > 0) pan.scrollLeft = panRange() / 2; }
  centrePan(); window.addEventListener("load", centrePan); window.addEventListener("pageshow", centrePan);
  var PD = { hold: performance.now() + 3000, ph: 0, t: performance.now(), tilt: 0, tiltAt: 0, base: null };
  function holdPan() { PD.hold = performance.now() + 5000; }
  ["pointerdown", "touchstart", "wheel"].forEach(function (ev) { pan.addEventListener(ev, holdPan, { passive: true }); });
  function onTilt(e) {
    var ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    var v = ang === 90 ? e.beta : (ang === -90 || ang === 270) ? -e.beta : e.gamma;
    if (v == null) return;
    if (PD.base === null) PD.base = v;
    PD.base += (v - PD.base) * 0.004;
    var d = v - PD.base;
    if (Math.abs(d) > 3) PD.tiltAt = performance.now();
    PD.tilt = d;
  }
  var tiltBtn = $("#tilt-btn");
  if (window.DeviceOrientationEvent && matchMedia("(pointer: coarse)").matches) {
    var tiltLive = false;
    window.addEventListener("deviceorientation", function (e) { if (e.gamma != null) { tiltLive = true; tiltBtn.hidden = true; } onTilt(e); });
    /* iPhones ask first; show the button only if no tilt data arrives on its own */
    if (typeof DeviceOrientationEvent.requestPermission === "function") setTimeout(function () {
      if (tiltLive) return;
      tiltBtn.hidden = false;
      tiltBtn.addEventListener("click", function () {
        DeviceOrientationEvent.requestPermission().then(function () { tiltBtn.hidden = true; }).catch(function () { tiltBtn.hidden = true; });
      });
    }, 1500);
  }
  onFrame.push(function () {
    var now = performance.now(), dt = Math.min(0.1, (now - PD.t) / 1000); PD.t = now;
    var R = panRange(); if (R <= 0 || !hero.active || now < PD.hold) return;
    var mid = R / 2, cur = pan.scrollLeft, target;
    if (now - PD.tiltAt < 2500) target = mid + Math.max(-1, Math.min(1, PD.tilt / 20)) * mid;
    else if (!reduce) {
      if (PD.resync) { PD.ph = Math.asin(Math.max(-1, Math.min(1, (cur - mid) / (mid * 0.92)))); PD.resync = false; }
      PD.ph += dt * Math.PI * 2 / 30; target = mid + Math.sin(PD.ph) * mid * 0.92;
    } else return;
    pan.scrollLeft = cur + (target - cur) * 0.12;
  });
  pan.addEventListener("pointerup", function () { PD.resync = true; });
  pan.addEventListener("touchend", function () { PD.resync = true; }, { passive: true });

  /* ambient life in town: fountain, smoke, radio, lighthouse, fireflies, butterflies */
  var fx = document.createElement("div"); fx.className = "fx"; fx.setAttribute("aria-hidden", "true");
  function puffs(cls, x, y, n, extra) { var h = ""; for (var i = 0; i < n; i++) h += '<i style="--dl:' + (-i * (cls === "smoke" ? 1.15 : 0.4)).toFixed(2) + "s" + (extra ? ";--dx:" + extra[i] + "cqw" : "") + '"></i>'; return '<span class="' + cls + '" style="--x:' + x + ";--y:" + y + '">' + h + "</span>"; }
  var ff = ""; for (var fi = 0; fi < 10; fi++) ff += '<span class="ffly" style="--x:' + Math.round(120 + Math.random() * 1300) + ";--y:" + Math.round(380 + Math.random() * 560) + ";--dl:" + (-Math.random() * 5).toFixed(2) + 's"></span>';
  fx.innerHTML = '<span class="hexglow" style="--x:763;--y:262"></span>' + puffs("spray", 763, 500, 3, [-0.7, 0.6, 0]) + puffs("smoke", 1452, 695, 3) + puffs("smoke", 528, 330, 3) + puffs("smoke", 210, 655, 3) +
    '<span class="blink" style="--x:888;--y:662"></span>' + puffs("rings", 888, 668, 2) + '<span class="beam" style="--x:1420;--y:342"></span>' + ff;
  stage.insertBefore(fx, packEl);
  var BF = [[300, 470, "blue"], [1180, 560, "orange"], [620, 960, "blue"]];
  BF.forEach(function (q, i) {
    var a = hero.add("bf", q[0], q[1], { html: '<img src="/d2c/v2town/x/bfly-' + q[2] + '.webp" alt="" width="51" height="41">', cls: "bfly", layer: hero.layer });
    a.speed = 34;
    (function wander() { hero.until().then(function () { return a.go([[q[0] + (Math.random() - 0.5) * 220, q[1] + (Math.random() - 0.5) * 120]]); }).then(function () { return sleep(400 + Math.random() * 1600); }).then(wander); })();
  });
  /* the Meta billboard cycles through ads */
  var bb = $(".bb", stage);
  bb.innerHTML = '<span class="bb-s on">' + logo("meta") + "<span>Meta Ads</span></span><span class=\"bb-s bb-a\">NEW DROP</span><span class=\"bb-s bb-b\">4.9★ REVIEWS</span><span class=\"bb-s bb-c\">FREE SHIPPING</span>";
  (async function billboard() { var sl = $$(".bb-s", bb), k = 0; for (;;) { await sleep(2600); await hero.until(); sl[k].classList.remove("on"); k = (k + 1) % sl.length; sl[k].classList.add("on"); } })();

  /* Dawnquill, the legendary bird, flies over now and then */
  var BIRDS = [];
  function makeBird(layer, opts) {
    var el = document.createElement(opts.tap ? "button" : "div");
    el.className = "dawn" + (opts.cls ? " " + opts.cls : "") + (opts.tap ? " tap" : "");
    if (opts.tap) { el.type = "button"; el.setAttribute("aria-label", opts.label || "Dawnquill, the legendary bird. Tap to talk."); el.tabIndex = -1; } else el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="trail"></span><span class="dq"></span>';
    layer.appendChild(el);
    var bd = { el: el, on: false, t0: 0, dur: opts.dur, y: opts.y, amp: opts.amp || 2, dir: opts.dir || 1 };
    BIRDS.push(bd); return bd;
  }
  function flyBird(bd, y) { bd.y = y == null ? bd.y : y; bd.t0 = performance.now(); bd.on = true; bd.el.classList.add("on"); return sleep(bd.dur); }
  onFrame.push(function () {
    var now = performance.now();
    BIRDS.forEach(function (bd) {
      if (!bd.on) return;
      var p = (now - bd.t0) / bd.dur;
      if (p >= 1) { bd.on = false; bd.el.classList.remove("on"); return; }
      bd.el.style.left = (bd.dir > 0 ? -14 + 128 * p : 114 - 128 * p) + "%";
      bd.el.style.top = (bd.y + Math.sin(p * Math.PI * 3) * bd.amp) + "%";
      bd.el.style.transform = "translate(-50%,-50%) rotate(" + (Math.cos(p * Math.PI * 3) * -4).toFixed(1) + "deg)";
    });
  });
  var heroBird = makeBird(stage, { tap: 1, dur: 11000, y: 12, amp: 2.2 });
  heroBird.el.style.setProperty("--bw", "7cqw");
  heroBird.el.addEventListener("click", function () {
    openTalk({ face: "/d2c/v2town/x/dawnquill-face.webp", name: "Dawnquill", role: "The legendary bird of Atlas Town", pages: ["Dawnquill! The legendary bird of Atlas Town.", "Locals say it only flies over when every number in town agrees: the store, the ads, the costs and the bank.", "Since Atlas HQ put one database behind every screen, it shows up most mornings."], acts: [{ label: "See the one database", fn: function () { $("#truth").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); } }] }, null, heroBird.el);
  });
  if (!reduce) (async function birdLoop() { await sleep(7000); for (;;) { await hero.until(); await flyBird(heroBird, 8 + Math.random() * 10); await sleep(32000 + Math.random() * 20000); } })();

  /* ---------------- inside the app: the real screens ---------------- */
  var SCR_STORE = document.body.dataset.store || "Sample Card Co";
  /* Every screen in the app (AI Blocks D2C Town), in its own order. g = its group in the app, c = who works it, d = its
     building. a: true = agency installs only (shown on the agency page). Shots: /d2c/shots/town (dark), town-light. */
  var SCR = [
    { id: "town", g: "Town", n: "Town", c: "atlas", d: "hq", t: "Your whole crew on one map. Click a building to open its screen, or a person to see their work.", p: ["Every agent walks to work and reports to HQ", "Town chat shows what each one did today", "Calls waiting, profit kept and data freshness up top"] },
    { id: "brand-overview", g: "Overall brand", n: "Brand overview", c: "penny", d: "store", t: "Sales, ad spend, store return and profit after all ads, on one screen, for any date range.", p: ["Revenue from real orders, not ad platform claims", "What worked and what leaked this week", "Every channel side by side in one table"] },
    { id: "actions", g: "Actions", n: "Action queue", c: "atlas", d: "home", t: "Every move the crew proposes, with the checks it passed and the money at stake.", p: ["Scale, pause, bid and test moves in one list", "How many safety checks each one passed", "Nothing runs until you approve it"] },
    { id: "approvals", g: "Actions", n: "Email approvals", c: "kit", d: "home", t: "Approve moves from your inbox or chat app, and see every approval message that went out.", p: ["Email, Slack, WhatsApp or Teams", "An outbox of every approval sent", "You choose who may approve"] },
    { id: "chat", g: "Atlas AI", n: "Ask Atlas AI", c: "atlas", d: "hq", t: "Ask about your numbers in plain words, or plan a move. Atlas reads the same data as every screen.", p: ["Ready-made questions to start from", "Runs on your own Claude plan", "Can schedule a check for later"] },
    { id: "today", g: "Meta Ads", n: "Meta overview", c: "remy", d: "meta", t: "Your Meta account today: return, profit after ads and every live campaign, with a setup check.", p: ["Return and profit for each $1 of ads", "Live campaigns with their next step", "The goal and budget rules in force"] },
    { id: "manager", g: "Meta Ads", n: "Ads manager", c: "remy", d: "meta", t: "Your Meta campaigns, ad sets and ads, with a clear next step beside each one.", p: ["Spend, purchases, ROAS and profit per $1", "Suggested moves, like “Raise budget 20%”", "Read-only until you say yes"] },
    { id: "launch", g: "Meta Ads", n: "Launch studio", c: "remy", d: "meta", t: "Build a new Meta campaign as a paused draft, with naming, exclusions and checks done for you.", p: ["Drop in creatives or pull them from Drive", "Copy and headlines from your playbooks", "Stays paused until you launch it"] },
    { id: "plan", g: "Meta Ads", n: "Plan next", c: "remy", d: "meta", t: "What to build next: ranked creative and campaign ideas, each with a brief you can hand off.", p: ["Ideas ranked by your own results", "The landing page that fits each ad", "Briefs ready for your designer"] },
    { id: "playbooks", g: "Meta Ads", n: "Playbooks", c: "remy", d: "meta", t: "The rules your account plays by, written from your own winners: copy, visuals, budgets and audiences.", p: ["Built from your past ads", "Copy, format and audience playbooks", "Every new ad starts from them"] },
    { id: "pacing", g: "Meta Ads", n: "Pacing", c: "penny", d: "meta", t: "Spend so far this month against your target, and where you will land if nothing changes.", p: ["Spend to date and month-end forecast", "Store sales against target", "Safe budget steps to get back on pace"] },
    { id: "budget", g: "Meta Ads", n: "Budget curves", c: "remy", d: "meta", t: "Where your next $1 of ads earns the most, campaign by campaign, with a plan that keeps the same total.", p: ["Today's spend next to the plan for each campaign", "How often the curves miss, next to a simple guess", "A step test when the curves aren't sure"] },
    { id: "goals", g: "Meta Ads", n: "Goals and floors", c: "remy", d: "meta", t: "Pick what the crew aims for, like profit first, and the floors it must never go under.", p: ["Profit, revenue, ROAS or orders first", "Floors for return and profit", "Test a goal on last year first"] },
    { id: "analysis", g: "Meta Ads", n: "Account analysis", c: "sable", d: "observatory", t: "What really drives results in your account, split by region, device, age, placement and creative.", p: ["Return on every $1 of ads", "Regions and devices ranked", "Plain-English findings for each split"] },
    { id: "ads", g: "Meta Ads", n: "Ad library", c: "remy", d: "meta", t: "Every Meta ad in one place, with where this week's money went and which ads pay back.", p: ["Spend by campaign", "How return is spread across ads", "Which ads are on and which are off"] },
    { id: "valuerules", g: "Meta Ads", n: "Value rules", c: "remy", d: "meta", t: "Tell Meta which buyers are worth more, so it bids up where the profit is and down where it isn't.", p: ["Rules proposed from your own data", "Placement, age, gender and region", "A confidence level for each rule"] },
    { id: "capi", g: "Meta Ads", n: "Profit to Meta", c: "penny", d: "bank", t: "Send each order's profit back to Meta, so it learns to find buyers who leave you money.", p: ["A profit value for each order", "Safety checks before anything is sent", "Off until you switch it on"] },
    { id: "signals", g: "Meta Ads", n: "Tracking check", c: "bram", d: "tower", t: "A score for your Meta tracking, with every check that passed and what to fix.", p: ["Tracking score out of 100", "Match quality, duplicates and freshness", "Browser and server events compared"] },
    { id: "history", g: "Meta Ads", n: "Account history", c: "sable", d: "observatory", t: "Your whole Meta history in one report: what you spent, what worked and the biggest thing to fix.", p: ["Twelve months of spend and profit", "Five things to know on day one", "Download it as a PDF"] },
    { id: "google-overview", g: "Google Ads", n: "Google overview", c: "juno", d: "google", t: "Search, Shopping, Performance Max and GA4 in one view, judged on profit, not clicks.", p: ["Spend, revenue and profit return", "The GA4 path from search to checkout", "Top search terms and landing pages"] },
    { id: "google-keywords", g: "Google Ads", n: "Keywords and negatives", c: "juno", d: "google", t: "The search terms that cost you money, sorted by intent, with negatives ready to add.", p: ["Every search term with its return", "Brand, product and competitor tiers", "Negative lists to export"] },
    { id: "google-audit", g: "Google Ads", n: "Feed and bidding audit", c: "juno", d: "google", t: "Five gates your Google account should pass before you scale, with the fix for each one.", p: ["Feed, tracking and brand checks", "A headline and ad copy audit", "Bidding guardrails"] },
    { id: "creative-static", g: "Creative Studio", n: "Static ads", c: "coco", d: "creative", t: "Static ad sprints, winner remakes and product page image sets, all checked against your brand.", p: ["5, 10, 20 or 50 images per sprint", "Built from your brand colours and voice", "Sent to Launch as drafts"] },
    { id: "creative-video", g: "Creative Studio", n: "Video ads", c: "coco", d: "creative", t: "A six-stage video pipeline: hooks, script, storyboard, avatar and final clips.", p: ["Hook packs for the first 3 seconds", "Scripts in your brand voice", "Pick the platform and the length"] },
    { id: "creative-influencers", g: "Creative Studio", n: "Influencers and UGC", c: "coco", d: "creative", t: "Find creators who fit your brand, score their past content and track each deal.", p: ["Search by niche and follower count", "A score for their past UGC", "Deals and contracts in one place"] },
    { id: "creative-google", g: "Creative Studio", n: "Google ad copy", c: "coco", d: "creative", t: "Search headlines and descriptions that fit Google's limits and pass your brand checks.", p: ["Headlines and descriptions to the character", "Performance Max asset copy", "Ready to export"] },
    { id: "seo-geo", g: "SEO and AI search", n: "AI search", c: "wren", d: "library", t: "Ask the questions buyers ask ChatGPT, Gemini and Claude, and see if your brand gets named.", p: ["Questions that don't name you", "Who gets named instead", "Fixes for facts AI gets wrong"] },
    { id: "seo-audit", g: "SEO and AI search", n: "Technical audit", c: "wren", d: "library", t: "Check that Google and AI bots can reach your pages and prices, then fix what blocks them.", p: ["A crawl of your store", "Schema and metadata checks", "An llms.txt file to download"] },
    { id: "seo-content", g: "SEO and AI search", n: "Content studio", c: "wren", d: "library", t: "Fact-checked blog posts, buying guides and collection copy in your brand voice.", p: ["Pick a format and a product", "Facts checked against your Brand Brain", "Ready to publish"] },
    { id: "lp-builder", g: "Landing pages", n: "Page builder", c: "coco", d: "lab", t: "Build or clone landing pages for your funnel and export them as Shopify sections.", p: ["Five page types to start from", "Grounded in your Brand Brain", "Export to Shopify"] },
    { id: "lp-cro", g: "Landing pages", n: "CRO audit", c: "coco", d: "lab", t: "A 10-point audit of your store page that finds where buyers drop off and what to test.", p: ["Above-the-fold checks", "Store copy changes, step by step", "Tests ranked by likely lift"] },
    { id: "lp-speed", g: "Landing pages", n: "Site speed", c: "coco", d: "lab", t: "Measure how fast your store loads, find what slows it down and undo any fix.", p: ["Core Web Vitals on mobile and desktop", "Heavy scripts and images found", "Every fix can be rolled back"] },
    { id: "ret-overview", g: "Retention", n: "Retention overview", c: "pip", d: "radio", t: "Your email, WhatsApp and push channels, which flows are live and what is missing.", p: ["Flows live and email's share of sales", "Every connection at a glance", "Your stage and what to build next"] },
    { id: "ret-email", g: "Retention", n: "Email studio", c: "pip", d: "radio", t: "Write a brand email from a short brief, preview it and check every fact before it goes out.", p: ["Campaign or flow emails", "Desktop, mobile and dark previews", "Export to your email tool"] },
    { id: "ret-flows", g: "Retention", n: "Automated flows", c: "pip", d: "radio", t: "The flows your store needs, in the order to build them, with every message drafted.", p: ["Welcome, cart, browse and reorder flows", "Which ones are live, drafted or missing", "Drafts only. Your team sends."] },
    { id: "ret-messages", g: "Retention", n: "SMS, WhatsApp and push", c: "pip", d: "radio", t: "Short messages with live counters and checks, so each one fits and follows the rules.", p: ["Character and segment counts", "A phone preview", "Compliance checks"] },
    { id: "mix", g: "Channels mix", n: "Channels mix", c: "penny", d: "bank", t: "Every channel's spend and return side by side, with blended MER and the store's real sales.", p: ["Blended MER over time", "Spend share by channel", "What Meta claims next to what the store saw"] },
    { id: "profit", g: "Profit", n: "Campaign profit", c: "penny", d: "bank", t: "Every campaign judged on the profit it really leaves you, against your own break-even.", p: ["Profit after ads for each campaign", "Return against break-even", "The last 7 days, day by day"] },
    { id: "founder", g: "Profit", n: "Founder P&L", c: "penny", d: "bank", t: "Your full P&L, cash flow and balance sheet, built from real orders and real costs.", p: ["Net revenue, gross profit and net income", "Cash in the bank", "What moves profit, tried live"] },
    { id: "costs", g: "Costs and stock", n: "Unit costs", c: "penny", d: "bank", t: "Where each $100 of sales goes, from product cost to shipping to ads.", p: ["The true cost of each product", "Fees, returns and chargebacks", "What you keep after ads"] },
    { id: "inputs", g: "Costs and stock", n: "Input costs", c: "otto", d: "warehouse", t: "Raw material prices that move your margins, and ways to hedge them.", p: ["Material costs over time", "Four ways to hedge", "The margin hit for each product"] },
    { id: "shipping", g: "Costs and stock", n: "Shipping and returns", c: "otto", d: "warehouse", t: "Courier costs, returns and chargebacks by state and by payment type.", p: ["Chargeback and return rates", "Money lost after the sale", "Prepaid next to cash on delivery"] },
    { id: "stock", g: "Costs and stock", n: "Catalog stock", c: "otto", d: "warehouse", t: "Sold-out and low items that still get ad money, caught before they waste it.", p: ["Spend on sold-out items", "Low and slow stock", "Spend by stock status"] },
    { id: "founder-stock", g: "Costs and stock", n: "Reorder planner", c: "otto", d: "warehouse", t: "What to order, by when and how much cash it needs, from each product's own sales.", p: ["Items to order now and items to order soon", "Order-by dates and suggested amounts", "Cash needed for the next order"] },
    { id: "brandbrain", g: "Brand Brain", n: "Brand Brain", c: "wren", d: "library", t: "Everything true about your brand, checked before any ad, email or page goes out.", p: ["Your products, voice and guardrails", "Who buys and your biggest chance", "Claims that aren't true get cut"] },
    { id: "coherence", g: "Brand Brain", n: "Coherence", c: "wren", d: "library", t: "Finds where your ads, pages, emails and SEO say different things about price, offer or voice.", p: ["One coherence score across channels", "Mismatches ranked by how bad they are", "Fix them in one place"] },
    { id: "memory", g: "Brand Brain", n: "Brand memory", c: "wren", d: "library", t: "What the agent remembers about your account, and how its past changes turned out.", p: ["Facts you confirm or reject", "What past changes did to return", "How often its calls were right"] },
    { id: "lessons", g: "Brand Brain", n: "Kill or scale", c: "remy", d: "meta", t: "Every ad on one chart, by spend and cost per sale, so the cut and grow calls are clear.", p: ["Ads over your target cost get flagged", "Spend by zone: scale, test or kill", "Budget steps learned from your history"] },
    { id: "learn", g: "Brand Brain", n: "Tests for the agent", c: "atlas", d: "hq", t: "Each new version of the agent is tested on past decisions before it runs your account.", p: ["A replay score for each version", "A fixed set of test cases", "Every version on record"] },
    { id: "simulator", g: "Forecasts", n: "Simulator", c: "sable", d: "observatory", t: "A map of every ad and audience, with what happened and what to try next.", p: ["What worked and what didn't", "Groups of similar ads", "Proposed campaigns to test"] },
    { id: "oracle", g: "Forecasts", n: "Oracle", c: "sable", d: "observatory", t: "A forecast for each live campaign, with a range, and a record of how right past forecasts were.", p: ["Forecast spend, revenue and profit", "A likely range, not one number", "Checks its own past misses"] },
    { id: "experiment-log", g: "Tests", n: "Experiment log", c: "sable", d: "lab", t: "Every test across ads, pages and email, with each result fed back into your Brand Brain.", p: ["Wins, losses and open tests", "What is working right now", "The next test in one click"] },
    { id: "experiments", g: "Tests", n: "Ad tests", c: "remy", d: "lab", t: "Suggested Meta tests, each with its setup, its budget and how long it needs.", p: ["Tests ranked by likely gain", "Days needed for a clear answer", "Running and finished tests"] },
    { id: "lift", g: "Tests", n: "Lift", c: "sable", d: "lab", t: "How many sales Meta really adds, measured against the sales that would have come anyway.", p: ["Meta's claim next to real lift", "Your break-even line", "Plan a lift test"] },
    { id: "control-center", g: "Control", n: "System", c: "bram", d: "tower", t: "The health of every connection, key and sync, with the next thing to fix.", p: ["Broken items and missing keys", "How data flows from sources to agents", "Run on this computer or in the cloud"] },
    { id: "sources", g: "Control", n: "Sources", c: "bram", d: "tower", t: "Connect your store, ads and couriers, or drop in a CSV and the app maps the columns.", p: ["Shopify, WooCommerce and more", "Checks run on every sync", "Quick upload"] },
    { id: "data", g: "Control", n: "Data", c: "atlas", d: "hq", t: "Every table in your private database, how fresh it is and how much is in it.", p: ["Freshness for the last 14 days", "Rows and tables by source", "Download clean CSV files"] },
    { id: "rules", g: "Control", n: "Safety rules", c: "bram", d: "tower", t: "The rules that guard your money, and every time one stopped a change.", p: ["Rules by section", "Changes stopped before they reach Meta", "Dry run on by default"] },
    { id: "log", g: "Control", n: "Activity log", c: "bram", d: "tower", t: "A record of every sync, proposal, approval and change that can't be edited later.", p: ["Moves by day", "Who did what", "Ads Manager changes too"] },
    { id: "traces", g: "Control", n: "AI traces", c: "bram", d: "tower", t: "Every AI run with its steps, time and result, so you can see how each call was made.", p: ["Runs per day", "Failures and median run time", "The cost of each run"] },
    { id: "brand-structure", g: "Agents", n: "Campaign structure", c: "remy", d: "meta", t: "Your account from brand to funnel to campaign to ad set, with formats and profit at each layer.", p: ["Spend and profit by format", "Prospecting next to retargeting", "Click any layer to drill down"] },
    { id: "agent-os", g: "Agents", n: "Agent command", c: "atlas", d: "hq", t: "Your specialist agents, the coordinator and the messenger, and how work flows between them.", p: ["Six specialists and one coordinator", "Findings ranked by money at stake", "One brief to you"] },
    { id: "agent", g: "Agents", n: "Always-on agent", c: "atlas", d: "hq", t: "The agent that wakes up on its own to pull data, check it and propose moves, with quiet hours you set.", p: ["The loop: pull, check, propose, you, act", "When it wakes next", "Dry run until you switch it off"] },
    { id: "agency-matrix", g: "Agency and CRM", a: true, n: "Brand portfolio", c: "atlas", d: "hq", t: "Every client brand on one board: spend, return, health and the moves waiting.", p: ["30-day spend and revenue per client", "Broken connections flagged", "Switch brands in one click"] },
    { id: "crm-today", g: "Agency and CRM", a: true, n: "Sales today", c: "kit", d: "home", t: "Today's calls, late follow-ups and new leads for your agency's sales team.", p: ["Open leads and pipeline value", "Calls today", "Follow-ups that are due"] },
    { id: "crm-pipeline", g: "Agency and CRM", a: true, n: "Pipeline", c: "kit", d: "home", t: "Every prospect by deal stage, with the next step and when it is due.", p: ["Board, table or calendar", "Filters for hot and overdue deals", "Monthly value for each deal"] },
    { id: "crm-calls", g: "Agency and CRM", a: true, n: "Sales calls", c: "kit", d: "home", t: "Every sales call scored against your own rubric, with the exact quote as proof.", p: ["Calls this month", "The average score", "Upload or sync recordings"] },
    { id: "crm-reps", g: "Agency and CRM", a: true, n: "Rep coaching", c: "kit", d: "home", t: "One thing each rep should practise next, taken from their own calls.", p: ["Scores by week", "Strengths and gaps", "Talk share and questions asked"] },
    { id: "crm-learning", g: "Agency and CRM", a: true, n: "Sales learning", c: "kit", d: "home", t: "What wins deals, pulled from closed calls into a playbook you approve.", p: ["Winning answers to objections", "Approve, edit or reject each one", "Built from your won deals"] },
    { id: "crm-contracts", g: "Agency and CRM", a: true, n: "Contracts", c: "kit", d: "home", t: "Proposals and contracts sent as signing links and tracked until they are signed.", p: ["Drafts, sent and signed", "Ready-made templates", "Expired links flagged"] },
    { id: "crm-onboarding", g: "Agency and CRM", a: true, n: "Client onboarding", c: "kit", d: "home", t: "From signed deal to live access: each new client's handoff, step by step.", p: ["Clients giving access", "Brands ready to create", "Brands created"] },
    { id: "access", g: "Agency and CRM", a: true, n: "Access checklist", c: "bram", d: "tower", t: "What the app can reach for each brand, and the one step left for anything missing.", p: ["Meta, store, costs, Google and GA4", "Done or missing for each", "Check again in one click"] },
    { id: "guide", g: "Workspace", n: "Guide", c: "wren", d: "library", t: "Short walkthroughs for every daily routine, plus a glossary in plain words.", p: ["A five-minute morning check", "Step-by-step routines", "Every term explained"] },
    { id: "people", g: "Workspace", n: "People", c: "atlas", d: "hq", t: "Who can see and change what, with roles from viewer to owner.", p: ["Add people with a link", "Viewer, editor, agent guide or owner", "Choose who sees costs and profit"] },
    { id: "settings", g: "Workspace", n: "Settings", c: "atlas", d: "hq", t: "How much the agent may do on its own, your Meta guardrails, and how the app talks to you.", p: ["View only, drafts or owner approves", "Meta guardrails", "Plain or expert words"] },
    { id: "setup", g: "Workspace", n: "Setup", c: "atlas", d: "hq", t: "Your setup path, step by step, and a guided interview about your brand.", p: ["Steps done and what comes next", "All your brands", "A guided setup interview"] },
    { id: "onboarding", g: "Workspace", n: "Add a brand", c: "atlas", d: "hq", t: "Add a new brand in four steps: identity, keys, first data pull and go.", p: ["Brand name and margin", "API keys and connectors", "Ready to run"] }
  ];
  /* the founder page shows the founder's screens; the agency page shows all of them, with the agency screens up front */
  SCR = AGENCY ? SCR.filter(function (x) { return x.a; }).concat(SCR.filter(function (x) { return !x.a; })) : SCR.filter(function (x) { return !x.a; });
  if (AGENCY) { var town0 = SCR.filter(function (x) { return x.id === "town"; }); SCR = town0.concat(SCR.filter(function (x) { return x.id !== "town"; })); }
  var scrImg = $("#scr-img"), scrCard = $("#scr-card"), scrProg = $("#scr-prog"), scrI = 0, scrAuto = true, scrT0 = 0;
  /* a menu of every screen, grouped the way the app groups them */
  function scrJump() {
    var out = "", g = null;
    SCR.forEach(function (x, i) { if (x.g !== g) { out += (g === null ? "" : "</optgroup>") + '<optgroup label="' + x.g + '">'; g = x.g; } out += '<option value="' + i + '">' + x.n + "</option>"; });
    return '<select class="scr-jump" aria-label="Jump to a screen">' + out + "</optgroup></select>";
  }
  function scrSrc(x, w) { return shotDir() + x.id + "-" + w + ".webp"; }
  function scrSet(x) { return scrSrc(x, 800) + " 800w, " + scrSrc(x, 1200) + " 1200w, " + scrSrc(x, 1600) + " 1600w"; }
  /* every card body sits in one grid cell, so the card is always as tall as the longest one and the arrows never move */
  scrCard.innerHTML = '<div class="scr-stack">' + SCR.map(function (x) {
    var c = CR[x.c];
    return '<div class="scr-body" aria-hidden="true"><div class="scr-who">' + sprHD(c.s, 1.1) + "<div><b>" + c.n + "</b><span>" + c.role + "</span></div></div><h3>" + x.n + "</h3><p>" + x.t + "</p><ul>" + x.p.map(function (q) { return "<li>" + q + "</li>"; }).join("") + '</ul><div class="scr-acts"><button type="button" class="btn btn-go scr-go" data-d="' + x.d + '" tabindex="-1">Visit the ' + BI[x.d].n + '</button><a class="lnk" href="' + scrSrc(x, 2296) + '" target="_blank" rel="noopener" tabindex="-1">Open full size</a></div></div>';
  }).join("") + '</div><div class="scr-nav"><button type="button" class="btn btn-ghost scr-p" aria-label="Previous screen">◀</button>' + scrJump() + '<span class="scr-count" aria-live="polite">1 of ' + SCR.length + '</span><button type="button" class="btn btn-ghost scr-n" aria-label="Next screen">▶</button></div>';
  var scrBodies = $$(".scr-body", scrCard), scrCount = $(".scr-count", scrCard), scrSel = $(".scr-jump", scrCard);
  scrSel.addEventListener("change", function () { showScr(+scrSel.value, true); });
  $$(".scr-go", scrCard).forEach(function (b) { b.addEventListener("click", function () { openDesk(b.dataset.d, true); }); });
  $(".scr-p", scrCard).addEventListener("click", function () { showScr(scrI - 1, true); });
  $(".scr-n", scrCard).addEventListener("click", function () { showScr(scrI + 1, true); });
  function showScr(i, user) {
    if (user) scrAuto = false;
    scrI = (i + SCR.length) % SCR.length; var x = SCR[scrI];
    $("#scr-url").textContent = "Atlas AI · " + SCR_STORE + " · " + (x.g === x.n ? x.n : x.g + " · " + x.n);
    scrImg.classList.add("out");
    var nim = new Image(); nim.srcset = scrSet(x); nim.sizes = scrImg.sizes; nim.src = scrSrc(x, 1200);
    var swap = function () { if (SCR[scrI] !== x) return; scrImg.srcset = scrSet(x); scrImg.src = scrSrc(x, 1200); scrImg.alt = "The " + x.n + " screen in Atlas AI"; scrImg.classList.remove("out"); };
    if (nim.decode) nim.decode().then(swap, swap); else nim.onload = swap;
    scrBodies.forEach(function (b, j) {
      var on = j === scrI; b.classList.toggle("on", on); b.setAttribute("aria-hidden", String(!on));
      $$("a,button", b).forEach(function (el) { el.tabIndex = on ? 0 : -1; });
    });
    scrCount.textContent = (scrI + 1) + " of " + SCR.length; scrSel.value = String(scrI);
    scrT0 = performance.now();
  }
  (function swipe(el) {
    var x0 = null;
    el.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    el.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 45) showScr(scrI + (dx < 0 ? 1 : -1), true); });
    el.addEventListener("pointercancel", function () { x0 = null; });
  })($("#scr-view"));
  $("#scr-view").addEventListener("keydown", function (e) { if (e.key === "ArrowRight") showScr(scrI + 1, true); if (e.key === "ArrowLeft") showScr(scrI - 1, true); });
  var scrVis = false;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { scrVis = es[0].isIntersecting; if (scrVis) scrT0 = performance.now(); }, { threshold: 0.4 }).observe($("#scr-mon"));
  onFrame.push(function () {
    if (!scrAuto || reduce) { scrProg.style.width = "0"; return; }
    if (!scrVis || document.hidden) { scrT0 = performance.now() - (parseFloat(scrProg.style.width) || 0) / 100 * 7000; return; }
    var p = (performance.now() - scrT0) / 7000;
    if (p >= 1) { showScr(scrI + 1); p = 0; }
    scrProg.style.width = (p * 100).toFixed(1) + "%";
  });
  $("#scr-mon").addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") scrAuto = false; });
  document.addEventListener("themechange", function () { showScr(scrI); });
  showScr(0);

  /* sky sections get drifting clouds; grass sections get butterflies and fireflies */
  var CLD = [[219, 98], [148, 73], [99, 55], [57, 35]];
  $$(".sec-sky").forEach(function (sec, k) {
    var d = document.createElement("div"); d.className = "sky"; d.setAttribute("aria-hidden", "true");
    var h = "";
    for (var i = 0; i < 4; i++) { var c = (i + k) % 4, sc = c < 2 ? 1 : 1.5; h += '<img class="cl" src="/d2c/v2town/x/cloud' + c + '.webp" alt="" loading="lazy" width="' + CLD[c][0] * sc + '" height="' + CLD[c][1] * sc + '" style="top:' + (2 + ((i * 37 + k * 13) % 22)) + "%;--d:" + (80 + i * 26 + k * 7) + "s;--dl:-" + ((i * 29 + k * 17) % 90) + 's">'; }
    d.innerHTML = h; sec.insertBefore(d, sec.firstChild);
  });
  $$(".sec-grass").forEach(function (sec, k) {
    var d = document.createElement("div"); d.className = "deco"; d.setAttribute("aria-hidden", "true");
    var h = "";
    for (var i = 0; i < 2; i++) h += '<span class="bf" style="left:' + (i ? 88 + (k % 3) * 2 : 2 + (k % 3) * 2) + "%;top:" + (18 + ((k * 23 + i * 41) % 60)) + "%;--dl:-" + (k * 2 + i * 3) + 's"><img class="bfw" src="/d2c/v2town/x/bfly-' + (i ? "orange" : "blue") + '.webp" alt="" width="51" height="41" loading="lazy"></span>';
    for (var j = 0; j < 6; j++) h += '<span class="ff" style="left:' + ((j * 17 + k * 11) % 96 + 2) + "%;top:" + ((j * 29 + k * 7) % 90 + 5) + "%;--dl:-" + (j * 0.9) + 's"></span>';
    d.innerHTML = h; sec.insertBefore(d, sec.firstChild);
  });

  /* ---------------- before / after ---------------- */
  var rStage = $("#route-stage");
  var route = new World(rStage, { scale: 3 });
  var STOPS = [
    { n: "Cost sheet", i: "sheets", p: [232, 778], sx: 232, sy: 702, a: "v7 or v8?", say: "costs_v7_FINAL.xlsx… or v8?" },
    { n: "Meta Ads", i: "meta", p: [108, 398], sx: 110, sy: 334, a: "ROAS 3.1", say: "ROAS 3.1. Looks great!" },
    { n: "Shopify", i: "shopify", p: [150, 104], sx: 172, sy: 52, a: "Sales −8%", say: "Sales down 8%. Wait, what?" },
    { n: "GA4", i: "ga4", p: [637, 440], sx: 640, sy: 398, a: "Sales +2%", say: "A different sales number again." },
    { n: "Google Ads", i: "gads", p: [908, 116], sx: 910, sy: 62, a: "ROAS 4.0", say: "Claims the same orders as Meta." },
    { n: "Klaviyo", i: "klaviyo", p: [1365, 432], sx: 1368, sy: 372, a: "30% of sales", say: "Email says it drove 30% too." },
    { n: "Shipping", i: "ship", p: [891, 748], sx: 893, sy: 698, a: "Cost +18%", say: "The shipping bill jumped." },
    { n: "Bank", i: "bank", p: [1381, 878], sx: 1383, sy: 826, a: "Cash −$2,140", say: "Cash is lower than all of them." }
  ];
  /* each leg follows the dirt roads, stairs and bridges painted on the map */
  var LEGS = [
    [[60, 995], [143, 992], [150, 935], [197, 922], [200, 885], [267, 872], [273, 819], [273, 785], [232, 778]],
    [[232, 778], [292, 752], [300, 672], [307, 625], [407, 599], [400, 535], [180, 519], [160, 480], [153, 405], [108, 398]],
    [[108, 398], [160, 368], [130, 300], [170, 230], [217, 172], [240, 128], [150, 104]],
    [[150, 104], [200, 123], [300, 130], [310, 213], [413, 200], [447, 202], [453, 280], [527, 300], [533, 350], [587, 363], [593, 400], [637, 440]],
    [[637, 440], [680, 462], [767, 452], [790, 402], [795, 375], [848, 360], [855, 287], [921, 267], [925, 187], [908, 116]],
    [[908, 116], [968, 127], [1061, 133], [1068, 160], [1168, 160], [1368, 160], [1435, 153], [1488, 200], [1488, 280], [1461, 300], [1468, 427], [1421, 440], [1365, 432]],
    [[1365, 432], [1295, 447], [1288, 512], [1180, 525], [1170, 560], [1100, 592], [1060, 668], [1012, 665], [1010, 750], [915, 765], [891, 748]],
    [[891, 748], [901, 768], [908, 845], [975, 859], [981, 912], [1075, 912], [1081, 872], [1141, 872], [1248, 872], [1355, 872], [1381, 878]]
  ];
  var rSigns = $(".signs-route", rStage);
  function ico(k) { return '<svg aria-hidden="true"><use href="#lg-' + k + '"/></svg>'; }
  rSigns.innerHTML = '<span class="sign sign-home" style="--x:56;--y:944">Home</span>' + STOPS.map(function (s, i) { return '<span class="sign" data-i="' + i + '" style="--x:' + s.sx + ";--y:" + s.sy + '">' + ico(s.i) + "<span>" + s.n + '</span><b class="ans">' + s.a + "</b></span>"; }).join("");
  var walker = route.add("founder", 60, 995);
  var walkerPet = route.add("sheep", 30, 995); walkerPet.follow(walker, 34, 4);
  var clock = $("#hud-clock"), label = $("#hud-label"), walkBtn = $("#walk-btn");
  var walking = false;
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60; return h + ":" + (mm < 10 ? "0" : "") + mm; }
  async function walkMorning() {
    if (walking) return; walking = true; walkBtn.disabled = true;
    $$(".sign", rSigns).forEach(function (s) { s.classList.remove("hit"); });
    walker.x = 60; walker.y = 995; walker.place();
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
  /* after: every building's buddy runs its report to HQ */
  var afterCast = [];
  var RUNNERS = [["store", "shop2"], ["meta", "parrot"], ["google", "mole"], ["warehouse", "boxcrab"], ["radio", "moth"], ["creative", "slime"], ["bank", "piggy"], ["observatory", "foxlet"], ["library", "bookworm"]];
  function startAfter() {
    if (afterCast.length) { afterCast.forEach(function (a) { a.el.style.display = ""; }); return; }
    RUNNERS.forEach(function (d, i) {
      var r = ROUTES[d[0]], a = route.add(d[1], r[0][0], r[0][1], { scale: 2.4, road: 1 });
      afterCast.push(a); a.el.style.transition = "opacity .3s";
      (async function loop() {
        await sleep(i * 450);
        for (;;) {
          await route.until();
          if (rStage.dataset.mode !== "after") { await sleep(500); continue; }
          a.x = r[0][0]; a.y = r[0][1]; a.place(); a.el.style.opacity = 1;
          await a.go(r.slice(1, -1).concat([[HQD[0] + (i - 4) * 14, HQD[1] + 6]]), 150 + i * 6);
          a.emote("+", 700);
          await sleep(700);
          a.el.style.opacity = 0;
          await sleep(500);
        }
      })();
    });
    var mayor = route.add("mayor", 765, 470, { scale: 2.4 });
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

  /* ---------------- one source of truth ---------------- */
  var truth = $(".truth"), pipesSvg = $("#pipes-svg"), srcLis = $$("#src-list li"), dbox = $(".dbox");
  function drawPipes() {
    var P = pipesSvg.parentNode.getBoundingClientRect();
    if (!P.width || getComputedStyle(pipesSvg).display === "none") return;
    var D = dbox.getBoundingClientRect(), yc = D.top + D.height / 2 - P.top;
    pipesSvg.setAttribute("viewBox", "0 0 " + P.width + " " + P.height);
    pipesSvg.innerHTML = srcLis.map(function (li) {
      var r = li.getBoundingClientRect(), y = r.top + r.height / 2 - P.top, w = P.width;
      var d = "M0 " + y + " C" + w * 0.55 + " " + y + " " + w * 0.45 + " " + yc + " " + w + " " + yc;
      return '<path d="' + d + '"/><path class="flow" d="' + d + '"/>';
    }).join("");
  }
  drawPipes(); window.addEventListener("resize", drawPipes); window.addEventListener("load", drawPipes);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawPipes);
  (async function lightSources() {
    var i = 0;
    for (;;) {
      await sleep(900);
      if (document.hidden) continue;
      srcLis.forEach(function (l, j) { l.classList.toggle("on", j === i % srcLis.length); });
      i++;
    }
  })();

  /* ---------------- crew party screen ---------------- */
  var plist = $("#party-list"), pcard = $("#party-card");
  plist.innerHTML = CREW.map(function (c, i) {
    return '<button class="pm" role="tab" id="pm-' + c.id + '" aria-selected="' + (i === 0) + '" aria-controls="party-card" tabindex="' + (i === 0 ? 0 : -1) + '">' + spr(c.s, 2) + "<span>" + c.n + "<small>" + c.role + "</small></span></button>";
  }).join("");
  function showCrew(i) {
    var c = CREW[i];
    $$(".pm", plist).forEach(function (b, j) { b.setAttribute("aria-selected", String(i === j)); b.tabIndex = i === j ? 0 : -1; });
    pcard.setAttribute("aria-labelledby", "pm-" + c.id);
    pcard.innerHTML = '<div class="pc-art">' + sprHD(c.s, 2.5).replace('class="px"', 'class="px pc-main"') + sprHD(c.pet, 1.5).replace('class="px"', 'class="px pc-pet"') + '<span class="pc-pet-name">Buddy: <b>' + c.petn + "</b><br><span class=pc-type>" + c.pt + "</span></span></div>" +
      '<div class="pc-head"><h3>' + c.n + '</h3><p class="pc-role">' + c.role + '</p><p class="pc-say">“' + c.say + "”</p></div>" +
      '<dl class="pc-rows"><dt>Works in</dt><dd>' + BI[c.desk].n + "</dd><dt>Watches</dt><dd>" + c.watch + "</dd><dt>Hands off to</dt><dd>" + c.hand + "</dd><dt>When</dt><dd>" + c.run + "</dd><dt>You get</dt><dd>" + c.get + "</dd><dt>Never breaks</dt><dd>" + c.rule + "</dd></dl>";
  }
  $$(".pm", plist).forEach(function (b, i) { b.addEventListener("click", function () { showCrew(i); }); });
  tabKeys($$(".pm", plist), function (i) { showCrew(i); }, true);
  showCrew(1);

  /* ---------------- a day in town ---------------- */
  var DAY = [
    { t: 0, s: "watch", n: "Night watch", x: "Bram checks spend, sales, stock and tracking every 15 minutes, all night long. Quiet hours run from 10pm to 8am, so only something urgent wakes you." },
    { t: 30, s: "clerk", n: "Yesterday closes", x: "At 00:30 Penny pulls the full day from your store, Meta, Google and cost sheets. Ten cross-checks run. Only then is yesterday marked final." },
    { t: 90, s: "oracle", n: "Overnight analysis", x: "The crew turns yesterday into proposals: Remy's budget moves, Juno's search waste, Otto's reorder dates. Sable adds a forecast range to each one." },
    { t: 480, s: "adbuyer", n: "First refresh", x: "Today's and yesterday's numbers refresh every 2 hours from 8am to 11pm. On Mondays, the last 7 days are re-read to catch late sales, and Coco's creative read lands." },
    { t: 540, s: "courier", n: "Your 9am brief", x: "Atlas ranks every finding P0 to P4. Kit brings you one short list by email, Slack, Teams or WhatsApp." },
    { t: 545, s: "founder", n: "Two minutes of yes or no", x: "Reply “YES 1 3” in your own words. Replies are picked up within 5 minutes. Each approved change is read back from Meta and can be undone in one click." },
    { t: 630, s: "mayor", n: "Late-morning look", x: "A second look at pacing and stock. Anything urgent comes as an alert, never more than two a day." },
    { t: 780, s: "painter", n: "Creative and page work", x: "Coco turns winning ads into fresh drafts and tests page changes in the lab. Wren checks every claim against your Brand Brain." },
    { t: 900, s: "postie", n: "Drafts for your team", x: "Pip drafts reorder, win-back and cart flows for email, SMS and WhatsApp. They wait for your team to send them." },
    { t: 1050, s: "keeper", n: "Evening look", x: "Stock and pacing are checked again. Otto flags anything that will sell out before the next order lands." },
    { t: 1170, s: "mayor", n: "Evening digest", x: "A short end-of-day note: what changed today, what you approved and what waits for tomorrow." },
    { t: 1320, s: "watch", n: "Quiet hours", x: "From 10pm nothing pings you unless it's urgent. The last 2-hour refresh runs at 11pm, and Bram keeps watching." }
  ];
  var dcR = $("#dc-range"), dcTime = $("#dc-time"), dcTitle = $("#dc-title"), dcText = $("#dc-text"), dcWho = $("#dc-who"), dcScene = $("#dc-scene"), dcMarks = $("#dc-marks");
  function ampm(m) { var h = Math.floor(m / 60) % 24, mm = m % 60, s = h >= 12 ? "pm" : "am", hh = h % 12 || 12; return hh + ":" + (mm < 10 ? "0" : "") + mm + " " + s; }
  dcMarks.innerHTML = DAY.map(function (e, i) { return '<button type="button" class="dc-mark" data-i="' + i + '" style="left:' + (e.t / 1439 * 100) + '%" aria-label="' + ampm(e.t) + ", " + e.n + '"><img src="' + S + e.s + '.png" alt=""></button>'; }).join("");
  function setDay(v) {
    var cur = DAY[0], ci = 0;
    DAY.forEach(function (e, i) { if (e.t <= v) { cur = e; ci = i; } });
    dcTime.textContent = ampm(v);
    dcTitle.textContent = cur.n; dcText.textContent = cur.x;
    var d = DIM[cur.s]; dcWho.src = S + cur.s + ".png"; dcWho.style.width = d[0] * 4 + "px"; dcWho.style.height = d[1] * 4 + "px";
    dcScene.classList.toggle("is-night", v < 360 || v >= 1200);
    $$(".dc-mark", dcMarks).forEach(function (m, i) { m.setAttribute("aria-current", String(i === ci)); });
    dcR.setAttribute("aria-valuetext", ampm(v) + ", " + cur.n);
  }
  var dayTour = true;
  dcR.addEventListener("input", function () { dayTour = false; setDay(+dcR.value); });
  $$(".dc-mark", dcMarks).forEach(function (m) { m.addEventListener("click", function () { dayTour = false; dcR.value = DAY[+m.dataset.i].t; setDay(+dcR.value); }); });
  setDay(540);
  onSeen($(".dayclock"), async function () {
    for (var i = 0; i < DAY.length && dayTour; i++) { dcR.value = DAY[i].t; setDay(DAY[i].t); await sleep(2600); }
    if (dayTour) { dcR.value = 540; setDay(540); }
  });

  /* ---------------- HQ meetings ---------------- */
  var hq = new World($("#hq-stage"), { scale: 5 });
  var SPOTS = [[640, 482], [770, 482], [900, 482], [1065, 615], [900, 775], [770, 775], [640, 775], [480, 615]];
  var HOME = {
    atlas: [770, 330], remy: [300, 610], juno: [1260, 610], penny: [300, 950], otto: [1260, 950], pip: [150, 760],
    coco: [1420, 760], wren: [560, 330], sable: [990, 330], bram: [470, 950], kit: [1100, 950]
  };
  var HA = {};
  Object.keys(HOME).forEach(function (k) { HA[k] = hq.add(CR[k].s, HOME[k][0], HOME[k][1]); });
  var QUESTS = {
    leak: { lines: [["bram", "My 15-minute check: one ad is spending with no sales."], ["otto", "Summer Sale size M sold out at 6:40am."], ["remy", "Its ad still spends $380 a day."], ["penny", "That's below your 2.7 break-even. Every order loses money."], ["wren", "The page is also missing the promo end date."], ["atlas", "P0. Saves about $1,150 a week. Needs a yes."], ["kit", "On your 9am list, with one-click undo."]], res: "<b>P0 · Pause the Summer Sale ad</b><br>Saves about $1,150 a week. Waiting for your yes." },
    scale: { lines: [["penny", "Hero Collection is at 3.6 ROAS. Break-even is 2.7."], ["sable", "Forecast holds up for 30 days at a higher budget."], ["otto", "Stock covers it. No reorder needed yet."], ["remy", "I propose +20%. That's the most we move in two days."], ["atlas", "P1. About +$410 a week in profit."], ["kit", "Filed for 9am. You say yes, Remy does it."]], res: "<b>P1 · Scale Hero Collection +20%</b><br>About +$410 a week. Waiting for your yes." },
    tired: { lines: [["sable", "The unboxing video is wearing out. Clicks have slipped for two weeks."], ["coco", "Three fresh hooks on the same idea, ready as drafts."], ["wren", "Checked every claim against your Brand Brain."], ["remy", "Set up as a paused campaign. Nothing spends yet."], ["atlas", "P2. Review when you have five minutes."], ["kit", "In Monday's creative read."]], res: "<b>P2 · Three creative moves</b><br>Paused drafts, ready for your review." },
    search: { lines: [["juno", "38 search terms spent money last month and sold nothing."], ["penny", "That's $640 gone, with zero orders."], ["wren", "Two of them are rival brand names. That one is your call."], ["juno", "A negative keyword list is ready to paste in."], ["atlas", "P2. Saves about $150 a week."], ["kit", "On Friday's list, with the full term list."]], res: "<b>P2 · Cut $640 of search waste</b><br>A ready negative list. You or your agency apply it." },
    repeat: { lines: [["penny", "First-time buyers tend to come back around day 40."], ["pip", "Reorder and win-back flows drafted for email, SMS and WhatsApp."], ["wren", "Voice checked. Offers match your rules."], ["coco", "Product images pulled from your catalogue."], ["atlas", "P2. Repeat sales from customers you already paid for."], ["kit", "Drafts wait for your team to send."]], res: "<b>P2 · Ten repeat-buyer flows</b><br>Ready-to-review drafts. Your team sends." }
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
      var l = Q.lines[i], c = CR[l[0]];
      var li = document.createElement("li");
      li.innerHTML = sprHD(c.s, 0.75) + "<span><b>" + c.n + ":</b> " + l[1] + "</span>";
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

  /* ---------------- every building, in detail: swipe between them ---------------- */
  var track = $("#car-track"), dotsEl = $("#car-dots"), carI = 0;
  var LOGO_N = { shopify: "Shopify", woo: "WooCommerce", meta: "Meta Ads", gads: "Google Ads", google: "Google search", ga4: "GA4", klaviyo: "Klaviyo", wa: "WhatsApp", mail: "Email", slack: "Slack", teams: "Teams", sheets: "Sheets", ship: "Shipping", db: "One database" };
  function shotDir() { return "/d2c/shots/" + (theme() === "night" ? "town" : "town-light") + "/"; }
  function deskHTML(b) {
    var crew = b.crew ? CR[b.crew] : null;
    return '<div class="dk-art"><div class="dk-bld">' + bImg(b.id, "b") + '<div class="dk-crew">' + b.who.map(function (s) { return spr(s, PET[s] ? 2 : 3); }).join("") + "</div>" + "</div>" +
      '<div class="dk-logos">' + (b.logos || []).map(function (l) { return "<span>" + logo(l) + LOGO_N[l] + "</span>"; }).join("") + "</div>" +
      (b.shot ? '<a class="dk-shot" data-shot="' + b.shot + '" href="' + shotDir() + b.shot + '-2296.webp" target="_blank" rel="noopener"><img src="' + shotDir() + b.shot + '-800.webp" alt="The ' + b.shotn + ' screen in the app" loading="lazy" width="800" height="425"><span>The real ' + b.shotn + " screen →</span></a>" : "") + "</div>" +
      '<div class="dk-main"><div class="dk-head"><h3>' + b.n + '</h3><p class="dk-role">' + b.role + (crew ? " · " + crew.n : "") + '</p><p class="dk-intro">' + b.intro + "</p></div>" +
      '<div class="dk-cols"><div><p class="dk-h">What happens inside</p><ul class="dk-does">' + b.does.map(function (d) { return "<li>" + d + "</li>"; }).join("") + "</ul></div>" +
      '<div><div class="dk-box get"><b>You get</b>' + b.get + '</div><div class="dk-box never"><b>Never without you</b>' + b.never + "</div></div></div>" +
      '<div class="dk-demo"><p class="dk-h"><span>A look inside</span><span class="tag">Example</span></p>' + b.demo + "</div></div>";
  }
  track.innerHTML = BLD.map(function (b, i) { return '<article class="desk dlg" id="desk-' + b.id + '" data-i="' + i + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " of " + BLD.length + ": " + b.n + '">' + deskHTML(b) + "</article>"; }).join("");
  dotsEl.innerHTML = BLD.map(function (b, i) { return '<button type="button" data-i="' + i + '" aria-label="' + b.n + '"></button>'; }).join("");
  var cards = $$(".desk", track), dots = $$("button", dotsEl);
  $$(".dk-shot img", track).forEach(function (im) { im.addEventListener("error", function () { var a = im.closest(".dk-shot"); if (a) a.remove(); }); });
  function fitTrack() { var h = 0; cards.forEach(function (c) { c.style.minHeight = ""; }); cards.forEach(function (c) { h = Math.max(h, c.offsetHeight); }); if (!h) return; cards.forEach(function (c) { c.style.minHeight = h + "px"; }); track.style.height = (h + 22) + "px"; }
  function setCur(i) {
    carI = i; var b = BLD[i];
    cards.forEach(function (c, j) { c.classList.toggle("cur", j === i); c.setAttribute("aria-hidden", String(j !== i)); c.inert = j !== i; });
    dots.forEach(function (d, j) { d.setAttribute("aria-current", String(j === i)); });
    $("#car-name").textContent = b.n; $("#car-count").textContent = (i + 1) + " of " + BLD.length + " · " + b.sub;
    $("#car-prev").disabled = i === 0; $("#car-next").disabled = i === BLD.length - 1;
    fitTrack();
  }
  function goCard(i, instant) {
    i = Math.max(0, Math.min(BLD.length - 1, i));
    var c = cards[i];
    track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: instant || reduce ? "auto" : "smooth" });
    setCur(i);
  }
  var carRaf = 0, carGo = null;
  track.addEventListener("scroll", function () {
    if (carRaf) return;
    carRaf = requestAnimationFrame(function () {
      carRaf = 0;
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
      cards.forEach(function (c, j) { var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = j; } });
      if (best !== carI) setCur(best);
    });
  }, { passive: true });
  $("#car-prev").addEventListener("click", function () { goCard(carI - 1); });
  $("#car-next").addEventListener("click", function () { goCard(carI + 1); });
  dots.forEach(function (d, i) { d.addEventListener("click", function () { goCard(i); }); });
  track.addEventListener("keydown", function (e) {
    if (e.target !== track) return;
    if (e.key === "ArrowRight") { e.preventDefault(); goCard(carI + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goCard(carI - 1); }
  });
  window.addEventListener("resize", function () { goCard(carI, true); });
  if (window.ResizeObserver) new ResizeObserver(function () { fitTrack(); }).observe(cards[0].parentNode);
  function openDesk(id, scroll) {
    var i = BLD.findIndex(function (b) { return b.id === id; }); if (i < 0) return;
    if (scroll) $("#desks").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    goCard(i, true);
  }
  document.addEventListener("themechange", function () {
    $$(".dk-shot", track).forEach(function (a) { var sh = a.dataset.shot; a.href = shotDir() + sh + "-2296.webp"; a.querySelector("img").src = shotDir() + sh + "-800.webp"; });
  });
  setCur(0);
  window.addEventListener("load", fitTrack);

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
  var view = "quad", rotY = 0.6, rotX = -0.32, drag = null, pick = null, pickG = null, focusG = null, hover = null, hoverTag = null, pts = [], tags = [];
  var minL = Math.log(150), maxL = Math.log(20000);
  var spends = ADS.map(function (a) { return a.spend; }).sort(function (a, b) { return a - b; }), med = spends[Math.floor(spends.length / 2)];
  var legend = $("#legend");
  legend.innerHTML = Object.keys(GROUPS).map(function (k) { return '<li><button type="button" data-g="' + k + '" aria-pressed="false"><i style="background:' + GROUPS[k].c + '"></i>' + GROUPS[k].n + "<small>" + ADS.filter(function (a) { return a.g === k; }).length + "</small></button></li>"; }).join("");
  $$("button", legend).forEach(function (b) {
    b.addEventListener("click", function () { var k = b.dataset.g; if (focusG === k) { focusG = null; syncLegend(); return; } chooseGroup(k); });
    b.addEventListener("pointerenter", function () { hoverTag = b.dataset.g; });
    b.addEventListener("pointerleave", function () { hoverTag = null; });
  });
  function syncLegend() { $$("button", legend).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.g === focusG)); }); }
  function sizeCanvas() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  }
  function pal() {
    return theme() === "night"
      ? { bg0: "#0b1222", bg1: "#111a33", star: "180,200,255", grid: "rgba(195,207,245,.16)", gridB: "rgba(195,207,245,.32)", txt: "#a9b8de", tagBg: "#141a2e", tagTx: "#f4f6ff", edge: "#050a16", shadow: "rgba(0,0,0,.45)", tipBg: "#f8f9ff", tipTx: "#141a2e", q: ["rgba(184,140,255,.09)", "rgba(63,207,110,.11)", "rgba(150,165,200,.05)", "rgba(227,86,74,.11)"], ql: ["#cdb6ff", "#7fe3a2", "#b8c3dc", "#ff9b8f"], ring: "#ffffff" }
      : { bg0: "#f4f8ff", bg1: "#e6eefc", star: "", grid: "rgba(52,72,130,.12)", gridB: "rgba(52,72,130,.28)", txt: "#4a5a78", tagBg: "#ffffff", tagTx: "#1f2b37", edge: "#1b2340", shadow: "rgba(30,40,80,.2)", tipBg: "#141a2e", tipTx: "#ffffff", q: ["rgba(124,92,255,.09)", "rgba(31,154,79,.10)", "rgba(90,100,130,.05)", "rgba(200,64,47,.09)"], ql: ["#5b3fd1", "#16804a", "#5a6478", "#b8382a"], ring: "#141a2e" };
  }
  function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function draw() {
    var W = cv.width, Hh = cv.height, u = W / 760, C = pal(), now = performance.now();
    var dprC = W / Math.max(1, cv.getBoundingClientRect().width), narrow = W / dprC < 480, uf = Math.max(u, 0.72 * dprC);
    var f = function (sz, wt) { return (wt || 600) + " " + Math.round(sz * uf) + "px " + mapFont(); };
    var bgG = cx.createLinearGradient(0, 0, 0, Hh); bgG.addColorStop(0, C.bg0); bgG.addColorStop(1, C.bg1);
    cx.fillStyle = bgG; cx.fillRect(0, 0, W, Hh);
    if (C.star) for (var s = 0; s < 70; s++) { var sx = (s * 97 % 760) * u, sy = (s * 53 % 520) * u, tw = 0.5 + 0.5 * Math.sin(now / 900 + s); cx.fillStyle = "rgba(" + C.star + "," + (0.06 + (s % 5) * 0.03 + tw * 0.08) + ")"; cx.fillRect(sx, sy, 2 * u, 2 * u); }
    pts = []; tags = [];
    if (view === "quad") {
      var L = 60 * u, R = W - 24 * u, T = Math.max(64 * u, 50 * dprC), B = Hh - 44 * u;
      var X = function (sp) { return L + (Math.log(sp) - minL) / (maxL - minL) * (R - L); };
      var Y = function (ro) { return B - (ro - 0.8) / (5.2 - 0.8) * (B - T); };
      var xm = X(med), yb = Y(2.7);
      cx.fillStyle = C.q[0]; cx.fillRect(L, T, xm - L, yb - T);
      cx.fillStyle = C.q[1]; cx.fillRect(xm, T, R - xm, yb - T);
      cx.fillStyle = C.q[2]; cx.fillRect(L, yb, xm - L, B - yb);
      cx.fillStyle = C.q[3]; cx.fillRect(xm, yb, R - xm, B - yb);
      cx.strokeStyle = C.gridB; cx.lineWidth = 2 * u; cx.setLineDash([6 * u, 6 * u]);
      cx.beginPath(); cx.moveTo(L, yb); cx.lineTo(R, yb); cx.moveTo(xm, T); cx.lineTo(xm, B); cx.stroke(); cx.setLineDash([]);
      cx.font = f(13); cx.fillStyle = C.txt; cx.textAlign = "left"; cx.fillText(narrow ? "Break-even 2.7" : "Break-even ROAS 2.7", L + 10 * u, yb - 8 * u);
      cx.font = f(16);
      cx.textAlign = "left"; cx.fillStyle = C.ql[0]; cx.fillText(narrow ? "Hidden gems" : "Hidden gems · scale up", L + 10 * u, T + 24 * uf);
      cx.textAlign = "right"; cx.fillStyle = C.ql[1]; cx.fillText(narrow ? "Scale" : "Scale & protect", R - 10 * u, T + 24 * uf);
      cx.textAlign = "left"; cx.fillStyle = C.ql[2]; cx.fillText("Small tests", L + 10 * u, B - 12 * u);
      cx.textAlign = "right"; cx.fillStyle = C.ql[3]; cx.fillText(narrow ? "Leaks" : "Money leaks · pause or fix", R - 10 * u, B - 12 * u);
      cx.font = f(13); cx.fillStyle = C.txt; cx.textAlign = "center"; cx.fillText("Spend →", (L + R) / 2, B + 28 * u);
      cx.save(); cx.translate(26 * u, (T + B) / 2); cx.rotate(-Math.PI / 2); cx.fillText("ROAS →", 0, 0); cx.restore(); cx.textAlign = "left";
      ADS.forEach(function (a) { pts.push({ a: a, x: X(a.spend), y: Y(a.roas), r: (5 + Math.sqrt(a.spend) / 22) * u, d: 0 }); });
    } else {
      if (!drag && !reduce && !hover) rotY += 0.003;
      var cy = Math.cos(rotY), sy2 = Math.sin(rotY), cxr = Math.cos(rotX), sxr = Math.sin(rotX), sc = Math.min(W, Hh) * 0.4;
      var P = function (x, y, z) { var x1 = x * cy - z * sy2, z1 = x * sy2 + z * cy, y1 = y * cxr - z1 * sxr, z2 = y * sxr + z1 * cxr; var k = 2.6 / (2.6 + z2); return [W / 2 + x1 * sc * k, Hh * 0.54 - y1 * sc * k, z2, k]; };
      var FL = -0.95, n = 8;
      /* a pixel floor grid gives the map depth */
      for (var gi = 0; gi <= n; gi++) {
        var t = -1 + 2 * gi / n, e = gi === 0 || gi === n;
        cx.strokeStyle = e ? C.gridB : C.grid; cx.lineWidth = (e ? 2 : 1.2) * u;
        var a0 = P(t, FL, -1), a1 = P(t, FL, 1), b0 = P(-1, FL, t), b1 = P(1, FL, t);
        cx.beginPath(); cx.moveTo(a0[0], a0[1]); cx.lineTo(a1[0], a1[1]); cx.moveTo(b0[0], b0[1]); cx.lineTo(b1[0], b1[1]); cx.stroke();
      }
      Object.keys(GROUPS).forEach(function (k) {
        var G = GROUPS[k], c0 = G.ctr, p = P(c0[0], c0[1], c0[2]), fl = P(c0[0], FL, c0[2]), dim = focusG && focusG !== k;
        cx.globalAlpha = dim ? 0.25 : 1;
        var hg = cx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 78 * u * p[3]); hg.addColorStop(0, G.c + "40"); hg.addColorStop(1, G.c + "00");
        cx.fillStyle = hg; cx.beginPath(); cx.arc(p[0], p[1], 78 * u * p[3], 0, 7); cx.fill();
        cx.fillStyle = G.c + "30"; cx.beginPath(); cx.ellipse(fl[0], fl[1], 58 * u * fl[3], 18 * u * fl[3], 0, 0, 7); cx.fill();
        cx.globalAlpha = 1;
      });
      ADS.forEach(function (a) { var p = P(a.x, a.y, a.z), fl = P(a.x, FL, a.z); pts.push({ a: a, x: p[0], y: p[1], r: (4 + Math.sqrt(a.spend) / 26) * u * p[3], d: p[2], fx: fl[0], fy: fl[1] }); });
      pts.sort(function (m, q) { return q.d - m.d; });
      /* each gem casts a stem and a shadow onto the floor */
      pts.forEach(function (p) {
        cx.globalAlpha = focusG && focusG !== p.a.g ? 0.2 : 1;
        cx.strokeStyle = C.grid; cx.lineWidth = 1.2 * u; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.fx, p.fy); cx.stroke();
        cx.fillStyle = C.shadow; cx.beginPath(); cx.ellipse(p.fx, p.fy, p.r * 0.9, p.r * 0.3, 0, 0, 7); cx.fill();
      });
      cx.globalAlpha = 1;
    }
    pts.forEach(function (p) {
      var s = Math.max(5, Math.round(p.r * 1.2)), g = GROUPS[p.a.g], o = 3 * u, dim = focusG && focusG !== p.a.g, hv = hover === p.a;
      if (hv) s = Math.round(s * 1.3);
      var dia = function (r) { cx.beginPath(); cx.moveTo(p.x, p.y - r); cx.lineTo(p.x + r, p.y); cx.lineTo(p.x, p.y + r); cx.lineTo(p.x - r, p.y); cx.closePath(); };
      cx.globalAlpha = dim ? 0.18 : 1;
      cx.fillStyle = C.edge; dia(s + o); cx.fill();
      cx.fillStyle = g.c; dia(s); cx.fill();
      cx.fillStyle = "rgba(0,0,0,.26)"; cx.beginPath(); cx.moveTo(p.x, p.y + s); cx.lineTo(p.x + s, p.y); cx.lineTo(p.x, p.y); cx.closePath(); cx.fill();
      cx.fillStyle = "rgba(255,255,255,.8)"; cx.fillRect(p.x - s * .45, p.y - s * .35, Math.max(2, s * .28), Math.max(2, s * .28));
      cx.globalAlpha = 1;
      if (pick === p.a) { cx.strokeStyle = C.ring; cx.lineWidth = 3 * u; dia(s + 8 * u + Math.sin(now / 220) * 1.5 * u); cx.stroke(); }
    });
    if (view === "3d") {
      /* group name tags float over each cluster; tap one to read the whole group */
      Object.keys(GROUPS).forEach(function (k) {
        var G = GROUPS[k], c0 = G.ctr, cy3 = Math.cos(rotY), sy3 = Math.sin(rotY), cxr3 = Math.cos(rotX), sxr3 = Math.sin(rotX), sc3 = Math.min(W, Hh) * 0.4;
        var x1 = c0[0] * cy3 - c0[2] * sy3, z1 = c0[0] * sy3 + c0[2] * cy3, yy = c0[1] + 0.34, y1 = yy * cxr3 - z1 * sxr3, z2 = yy * sxr3 + z1 * cxr3, kk = 2.6 / (2.6 + z2);
        var tx = W / 2 + x1 * sc3 * kk, ty = Hh * 0.54 - y1 * sc3 * kk;
        cx.font = f(12, 700); var label = narrow ? G.n.split(" ")[0] : G.n, tw2 = cx.measureText(label).width, pw = tw2 + 26 * uf, ph = 22 * uf, on = focusG === k || hoverTag === k;
        tx = Math.max(pw / 2 + 6 * u, Math.min(W - pw / 2 - 6 * u, tx)); ty = Math.max(ph + 56 * dprC, ty);
        cx.globalAlpha = focusG && focusG !== k ? 0.45 : 1;
        cx.fillStyle = "rgba(0,0,0,.25)"; rr(tx - pw / 2, ty - ph + 3 * uf, pw, ph, 6 * uf); cx.fill();
        cx.fillStyle = on ? G.c : C.tagBg; rr(tx - pw / 2, ty - ph, pw, ph, 6 * uf); cx.fill();
        cx.strokeStyle = G.c; cx.lineWidth = 2 * uf; cx.stroke();
        cx.fillStyle = on ? "#10131f" : G.c; cx.fillRect(tx - pw / 2 + 8 * uf, ty - ph / 2 - 3 * uf, 6 * uf, 6 * uf);
        cx.fillStyle = on ? "#10131f" : C.tagTx; cx.textAlign = "left"; cx.fillText(label, tx - pw / 2 + 18 * uf, ty - ph / 2 + 4.5 * uf);
        cx.globalAlpha = 1;
        tags.push({ k: k, x: tx - pw / 2, y: ty - ph, w: pw, h: ph });
      });
      cx.fillStyle = C.txt; cx.font = f(12, 500); cx.textAlign = "left"; cx.fillText(narrow ? "Drag to turn" : "Drag to turn · similar ads sit close together", 14 * u, Hh - 16 * u);
    }
    if (hover) {
      var hp = pts.filter(function (q) { return q.a === hover; })[0];
      if (hp) {
        cx.font = f(13, 700); var l1 = hover.name, l2 = "ROAS " + hover.roas.toFixed(1) + " · $" + hover.spend.toLocaleString("en-US");
        var bw = Math.max(cx.measureText(l1).width, (cx.font = f(12, 500), cx.measureText(l2).width)) + 22 * uf, bh = 44 * uf;
        var bx = Math.max(6 * u, Math.min(W - bw - 6 * u, hp.x - bw / 2)), by = hp.y - hp.r * 1.6 - bh - 8 * uf; if (by < 6 * u) by = hp.y + hp.r * 1.6 + 8 * uf;
        cx.fillStyle = C.tipBg; rr(bx, by, bw, bh, 7 * uf); cx.fill();
        cx.fillStyle = GROUPS[hover.g].c; cx.fillRect(bx, by + 8 * uf, 4 * uf, bh - 16 * uf);
        cx.fillStyle = C.tipTx; cx.textAlign = "left"; cx.font = f(13, 700); cx.fillText(l1, bx + 12 * uf, by + 18 * uf);
        cx.font = f(12, 500); cx.globalAlpha = 0.8; cx.fillText(l2, bx + 12 * uf, by + 35 * uf); cx.globalAlpha = 1;
      }
    }
  }
  function mapFont() { return (getComputedStyle(document.body).getPropertyValue("--ui") || "sans-serif").trim(); }
  var mapOn = false;
  function mapLoop() { if (mapOn) draw(); requestAnimationFrame(mapLoop); }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { mapOn = es[0].isIntersecting; if (mapOn) { sizeCanvas(); } }, { threshold: 0.05 }).observe(cv);
  else mapOn = true;
  window.addEventListener("resize", function () { if (mapOn) sizeCanvas(); });
  requestAnimationFrame(mapLoop);
  function evPt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
  function hitAt(p) {
    for (var i = 0; i < tags.length; i++) { var t = tags[i]; if (p[0] >= t.x && p[0] <= t.x + t.w && p[1] >= t.y && p[1] <= t.y + t.h) return { tag: t.k }; }
    var best = null, bd = 1e9;
    pts.forEach(function (q) { if (focusG && focusG !== q.a.g) return; var dd = Math.hypot(q.x - p[0], q.y - p[1]); if (dd < bd) { bd = dd; best = q; } });
    return best && bd < Math.max(18 * (cv.width / 760), best.r * 1.8) ? { ad: best.a } : null;
  }
  var mapCard = $("#map-card");
  function choose(a) {
    pick = a; pickG = null; var g = GROUPS[a.g];
    $(".map-title", mapCard).textContent = a.name;
    $(".map-body", mapCard).innerHTML = '<span style="color:' + g.c + ';font-weight:700">' + g.n + "</span> · " + g.v;
    $(".map-detail", mapCard).innerHTML = '<div class="map-stats"><span>30-day spend<b>$' + a.spend.toLocaleString("en-US") + "</b></span><span>ROAS<b>" + a.roas.toFixed(1) + '</b></span></div><p class="map-body"><b>Next:</b> ' + g.next + '</p><button type="button" class="lnk map-grp" data-g="' + a.g + '">See all ' + g.n.toLowerCase() + " ads →</button>";
    $(".map-grp", mapCard).addEventListener("click", function () { chooseGroup(a.g); });
  }
  function chooseGroup(k) {
    var g = GROUPS[k], list = ADS.filter(function (a) { return a.g === k; }), tot = 0, wr = 0;
    list.forEach(function (a) { tot += a.spend; wr += a.spend * a.roas; });
    focusG = k; pickG = k; pick = null; syncLegend();
    $(".map-title", mapCard).textContent = g.n;
    $(".map-body", mapCard).innerHTML = '<span style="color:' + g.c + ';font-weight:700">' + list.length + " ads</span> · " + g.v;
    var top3 = list.slice().sort(function (m, q) { return q.spend - m.spend; }).slice(0, 3);
    $(".map-detail", mapCard).innerHTML = '<div class="map-stats"><span>30-day spend<b>$' + tot.toLocaleString("en-US") + "</b></span><span>ROAS<b>" + (wr / tot).toFixed(1) + '</b></span></div><p class="map-body"><b>Next:</b> ' + g.next + '</p><div class="map-top">' + top3.map(function (a, i) { return '<button type="button" data-i="' + ADS.indexOf(a) + '"><span>' + a.name + "</span><b>" + a.roas.toFixed(1) + "</b></button>"; }).join("") + "</div>";
    $$(".map-top button", mapCard).forEach(function (b) { b.addEventListener("click", function () { choose(ADS[+b.dataset.i]); }); });
  }
  cv.addEventListener("pointerdown", function (e) { drag = { p: evPt(e), moved: 0 }; cv.setPointerCapture(e.pointerId); if (view === "3d") cv.style.cursor = "grabbing"; });
  cv.addEventListener("pointermove", function (e) {
    var p = evPt(e);
    if (!drag) {
      var h = e.pointerType === "mouse" ? hitAt(p) : null;
      hover = h && h.ad ? h.ad : null; hoverTag = h && h.tag ? h.tag : null;
      cv.style.cursor = h ? "pointer" : view === "3d" ? "grab" : "default";
      return;
    }
    var dx = p[0] - drag.p[0], dy = p[1] - drag.p[1];
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (view === "3d") { rotY += dx * 0.008; rotX = Math.max(-1.1, Math.min(0.15, rotX + dy * 0.006)); }
    drag.p = p;
  });
  cv.addEventListener("pointerleave", function () { hover = null; hoverTag = null; });
  cv.addEventListener("pointerup", function (e) {
    var moved = drag ? drag.moved : 0; drag = null; cv.style.cursor = view === "3d" ? "grab" : "default";
    if (moved > 8) return;
    var h = hitAt(evPt(e));
    if (!h) { if (focusG) { focusG = null; syncLegend(); } return; }
    if (h.tag) chooseGroup(h.tag); else choose(h.ad);
    $("#map-hint").textContent = view === "3d" ? "Tap a gem or a group name" : "Tap another gem";
  });
  $$(".map-tabs button").forEach(function (b) { b.addEventListener("click", function () { view = b.dataset.view; hover = null; $$(".map-tabs button").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); }); $("#map-hint").textContent = view === "3d" ? "Tap a gem or a group name" : "Tap any gem"; cv.style.cursor = view === "3d" ? "grab" : "default"; }); });
  tabKeys($$(".map-tabs button"), function (i) { $$(".map-tabs button")[i].click(); });
  choose(ADS[0]);

  /* ---------------- 9am encounter ---------------- */
  var bText = $("#bt-text"), foeHP = $("#foe-hp"), meHP = $("#me-hp"), foeImg = $("#foe-img"), approved = false;
  onSeen($("#battle"), function () { var bt = $("#battle"); bt.classList.add("enter"); setTimeout(function () { bt.classList.remove("enter"); }, 1200); });
  foeHP.style.width = "82%"; meHP.style.width = "58%";
  var typing = 0;
  /* Hexling, Atlas's crystal buddy, fights the leak for you */
  var petEl = $("#pet-img"), btFx = $(".bt2-fx"), attacking = false;
  function centreIn(el, box) { var r = el.getBoundingClientRect(), R = box.getBoundingClientRect(); return [r.left + r.width / 2 - R.left, r.top + r.height / 2 - R.top]; }
  async function hexAttack() {
    var stg = $(".bt2-stage");
    petEl.classList.add("atk");
    await sleep(reduce ? 0 : 240);
    var a = centreIn(petEl, stg), b = centreIn(foeImg, stg);
    var beam = document.createElement("span"); beam.className = "hexbeam"; btFx.appendChild(beam);
    if (!reduce && beam.animate) {
      await beam.animate([{ transform: "translate(" + a[0] + "px," + a[1] + "px) translate(-50%,-50%) scale(.5) rotate(0deg)" }, { transform: "translate(" + b[0] + "px," + b[1] + "px) translate(-50%,-50%) scale(1.5) rotate(240deg)" }], { duration: 460, easing: "cubic-bezier(.4,0,.6,1)" }).finished.catch(function () {});
    }
    beam.remove();
    var burst = document.createElement("span"); burst.className = "hexburst"; burst.style.left = b[0] + "px"; burst.style.top = b[1] + "px";
    burst.innerHTML = "<i></i><i></i><i></i><i></i><i></i><i></i>"; btFx.appendChild(burst);
    foeImg.classList.add("hit");
    setTimeout(function () { burst.remove(); }, 900);
    petEl.classList.remove("atk");
  }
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
        if (attacking) return;
        approved = true; attacking = true;
        await type("You said yes. Go, Hexling! Use Crystal Pause!");
        await hexAttack();
        foeHP.style.width = "0%"; meHP.style.width = "78%";
        await type("It's super effective! Remy paused the ad, then read it back from Meta to be sure.");
        await sleep(500); foeImg.classList.remove("hit"); foeImg.classList.add("down");
        $("#foe-sub").textContent = "Paused"; $("#me-sub").textContent = "+ about $1,150 a week";
        await sleep(500); attacking = false;
        type("The Leakling fainted! That saves about $1,150 a week (example). Changed your mind? Press Undo.");
      } else if (act === "proof") {
        type("Otto: size M sold out at 6:40am. Remy: $380 spent since, no sales. Penny: your break-even ROAS is 2.7.");
      } else if (act === "hold") {
        type(approved ? "Done. It stays paused. You can still undo it any time." : "Held. Bram keeps an eye on it, and it comes back in tomorrow's brief.");
      } else if (act === "undo") {
        if (!approved) { type("Nothing to undo yet. Every change you approve can be undone in one click."); return; }
        if (attacking) return;
        approved = false; foeImg.classList.remove("down", "hit"); foeHP.style.width = "82%"; meHP.style.width = "58%";
        $("#foe-sub").textContent = "−$380 a day"; $("#me-sub").textContent = "72-hour shield on new ads";
        type("Undone. The ad is back exactly as it was. What will you do?");
      }
    });
  });
  var CH = {
    email: ["Atlas AI · Your 9am brief", "Tue 9:00 · 3 calls today · yesterday is final", "Reply: <b>YES 1 2</b> · or tell us why not"],
    slack: [AGENCY ? "#buyer-standup · Atlas AI" : "#founder-brief · Atlas AI", "9:00 AM · approval card", "Tap Approve, or reply <b>YES 1 2</b> in the thread"],
    teams: ["Atlas AI in Microsoft Teams", AGENCY ? "9:00 AM · Buyers channel" : "9:00 AM · Founder channel", "Approve on the card, or reply <b>YES 1 2</b>"],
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

  /* ---------------- agency: the 7am client board ---------------- */
  (function roster() {
    var box = $(".roster"); if (!box) return;
    var tiles = $$(".roster-g li", box), head = $(".roster-h span", box), FOUNDERS = ["shop1", "shop2", "shop3", "shop4", "shop5", "shop6"];
    var HOT = {
      "Brand 04": { c: "remy", say: "Brand 04, the jewelry store. One ad shows a 2.3 ROAS in Ads Manager, but after product cost, shipping and returns it loses money on every order. Their break-even is 2.7. The pause is drafted for a buyer's yes.", act: ["See the profit maths", "#profit"] },
      "Brand 08": { c: "otto", say: "Brand 08, the haircare store. Size M sold out at 6:40am and the Summer Sale ad is still spending $380 a day on it. This one is today's 9am turn.", act: ["Fight the Leakling", "#battle"] },
      "Brand 12": { c: "bram", say: "Brand 12, the snacks store. Orders kept coming in, but Meta stopped counting them at 2am. The ads look broken when they aren't, so every budget rise is on hold until tracking is fixed." , act: ["See how the crew checks", "#truth"] }
    };
    /* a tiny profit line per client: calm climbs for quiet ones, a drop for the three that need a buyer */
    function spark(i, hot) {
      var p = [], v = 10;
      for (var k = 0; k < 9; k++) { v += hot && k > 5 ? -4 - (k % 2) * 2 : 1 + ((i * 7 + k * 3) % 5) * 0.6 - 1.2; p.push((k * 7.5).toFixed(1) + "," + Math.max(1, Math.min(19, 20 - v)).toFixed(1)); }
      return '<svg class="spark" viewBox="0 0 60 20" aria-hidden="true"><polyline points="' + p.join(" ") + '"/></svg>';
    }
    tiles.forEach(function (li, i) {
      var hot = li.classList.contains("hot"), b = $("b", li).textContent;
      li.insertAdjacentHTML("afterbegin", '<span class="r-who" aria-hidden="true"><img class="px" src="' + SH + FOUNDERS[i % 6] + '.png" alt="" width="' + HD[FOUNDERS[i % 6]][0] * 0.62 + '" height="' + HD[FOUNDERS[i % 6]][1] * 0.62 + '" loading="lazy"><i class="' + (hot ? "r-alert" : "r-zz") + '">' + (hot ? "!" : "z<i>z</i>") + "</i></span>");
      li.insertAdjacentHTML("beforeend", spark(i, hot));
      if (hot && HOT[b]) {
        li.tabIndex = 0; li.setAttribute("role", "button"); li.setAttribute("aria-label", b + ": " + $("em", li).textContent + ". Hear what the crew found.");
        li.insertAdjacentHTML("beforeend", '<img class="px r-leak" src="/d2c/v2town/x/leakling.webp" alt="" width="40" height="43" loading="lazy">');
        var go = function () { sayRoster(b); };
        li.addEventListener("click", go);
        li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      }
    });
    var sayBox = document.createElement("div"); sayBox.className = "roster-say"; sayBox.setAttribute("aria-live", "polite");
    $(".roster-f", box).before(sayBox);
    function sayRoster(b) {
      var h = HOT[b], c = CR[h.c];
      tiles.forEach(function (t) { t.classList.toggle("sel", $("b", t).textContent === b); });
      sayBox.innerHTML = '<img class="px" src="' + SH + c.s + '.png" alt="" width="' + HD[c.s][0] + '" height="' + HD[c.s][1] + '"><div><p><b>' + c.n + "</b> · " + c.role + "</p><p>" + h.say + '</p><a class="lnk" href="' + h.act[1] + '">' + h.act[0] + " →</a></div>";
      sayBox.classList.remove("pop"); void sayBox.offsetWidth; sayBox.classList.add("pop");
    }
    sayRoster("Brand 08");
    /* the 7am check sweeps every client in turn */
    if (reduce || !("IntersectionObserver" in window)) return;
    var final = head.textContent;
    tiles.forEach(function (t) { t.classList.add("wait"); });
    head.textContent = "Checking 0 of " + tiles.length + "…";
    onSeen(box, async function () {
      for (var i = 0; i < tiles.length; i++) { await sleep(150); tiles[i].classList.remove("wait"); tiles[i].classList.add("done"); head.textContent = "Checking " + (i + 1) + " of " + tiles.length + "…"; }
      await sleep(250); head.textContent = final;
    });
  })();

  /* agency hero: the same town runs for every client, so the sign over HQ flips through them */
  (function clientSign() {
    if (!AGENCY) return;
    var w = $(".world", $("#town")); if (!w) return;
    var NAMES = [["Brand 01", "Skincare"], ["Brand 02", "Coffee"], ["Brand 03", "Pet food"], ["Brand 04", "Jewelry", 1], ["Brand 05", "Sneakers"], ["Brand 06", "Tea"], ["Brand 07", "Home decor"], ["Brand 08", "Haircare", 1], ["Brand 09", "Supplements"], ["Brand 10", "Kidswear"], ["Brand 11", "Candles"], ["Brand 12", "Snacks", 1]];
    var el = document.createElement("div"); el.className = "client-sign"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="cs-k">Client</span><span class="cs-v"><i></i><b></b><small></small></span>';
    w.appendChild(el);
    var i = 0, v = $(".cs-v", el);
    function show() { var n = NAMES[i % NAMES.length]; $("b", el).textContent = n[0]; $("small", el).textContent = n[1]; el.classList.toggle("hot", !!n[2]); v.classList.remove("flip"); void v.offsetWidth; v.classList.add("flip"); i++; }
    show();
    if (!reduce) setInterval(function () { if (!document.hidden) show(); }, 2400);
  })();

  /* sections and cards ease in as they scroll into view */
  (function reveal() {
    if (reduce || !("IntersectionObserver" in window)) return;
    var SEL = ".sec-head,.scr,.ba,.ba-pane,.ba-copy,.src li,.dbox,.truths li,.hq-grid>*,.car,.profit-grid>*,.map-grid>*,.roster,.bt2,.deliver>*,.stat,.ql,.rules li,.faq details,.close .wrap>*";
    var els = $$(SEL).filter(function (el) { return !el.closest(".town-shell,.car-track,.talk") && el.getBoundingClientRect().top > window.innerHeight * 0.9; });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) {
      var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el.style.setProperty("--rvd", Math.min(sib, 6) * 0.07 + "s");
      el.classList.add("rv"); io.observe(el);
    });
  })();

  /* ---------------- closing scene ---------------- */
  var close = new World($("#close-stage"), { scale: 2.6 });
  var line = ["mayor", "adbuyer", "scout", "clerk", "keeper", "postie", "painter", "librarian", "oracle", "watch", "courier", "founder"];
  var CA = line.map(function (s, i) { return close.add(s, 500 + i * 49, 640); });
  /* Skyfin, the second legendary: a sky whale that glides over the town at the end of the page */
  var closeBird = makeBird($("#close-stage"), { tap: 1, dur: 12000, y: 80, amp: 2.4, cls: "skyfin", label: "Skyfin, the legendary sky whale. Tap to talk." });
  closeBird.el.addEventListener("click", function () {
    openTalk({ face: "/d2c/v2town/x/skyfin-face.webp", name: "Skyfin", role: "The legendary sky whale of Atlas Town", pages: ["Skyfin! The legendary sky whale of Atlas Town.", "It glides over at the end of a good day: every call made, nothing leaking, the brief ready for 9am.", "Want days like that? Book a call and we'll walk through your numbers."], acts: [{ label: "Meet the crew", fn: function () { $("#crew").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); } }] }, null, closeBird.el);
  });
  (async function () {
    for (;;) {
      await close.until();
      if (reduce) { await sleep(4000); } else await flyBird(closeBird, 76 + Math.random() * 8);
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
