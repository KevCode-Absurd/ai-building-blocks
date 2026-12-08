// Atlas AI Cozy Pixel-RPG E-Commerce World (/d2c/founders-world)
// Original 16-bit pixel-art sprites, animated town & HQ canvases, interactive 3D creative vector map,
// RPG 9am encounter, Slack/Email/Teams previews, and Day/Night theme-synced real Console OS screens.
(() => {
  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let isDark = doc.dataset.theme === "dark";

  // =========================================================================
  // 1. ORIGINAL 16x16 PIXEL-ART COMPANION CREATURE SPRITES (100% ORIGINAL IP)
  // =========================================================================
  const PAL = {
    ".": null,
    k: "#1d2228", // dark outline
    w: "#ffffff", // bright highlight / white
    c: "#fff4d9", // warm cream
    o: "#f27a3a", // fox coral orange
    O: "#c44d1d", // fox deep rust
    y: "#ffd35c", // warm gold / amber
    Y: "#d4921e", // deep gold
    g: "#46c26e", // emerald green
    G: "#257a42", // deep forest green
    b: "#4ea8de", // azure sky blue
    B: "#255e96", // deep navy blue
    t: "#3bc4b5", // mint teal
    T: "#1d7a72", // deep teal
    p: "#9c72de", // soft violet
    P: "#5c3b99", // deep indigo
    r: "#eb5757", // coral red
    R: "#a82828", // crimson
    m: "#c7925c", // honey bear tan
    M: "#8a5a32", // warm brown
    s: "#d5dce6", // silver
    S: "#808c9e", // slate
  };

  // 16x16 pixel matrices for our 8 original companion creatures + leak gremlin + founder
  const SPRITES = {
    // 1. Sparkfox — Meta Ads Specialist (coral flame-tail fox)
    sparkfox: [
      "................",
      "..kk........kk..",
      ".kOok......kOok.",
      ".kOookkkkkkooOk.",
      "..kooooooooooo..",
      "..koowkookwook..",
      "..koookkkkoook..",
      "...kooccccoook..",
      "...kcccccccck...",
      "..kooccccccooyk.",
      "..kooccccccooyyk",
      "..kOkooooookyywk",
      "...kOk....kOkyk.",
      "...kk......kkk..",
      "................",
      "................",
    ],
    // 2. Lensowl — Google Ads Specialist (azure owl with brass goggles)
    lensowl: [
      "................",
      "....kk....kk....",
      "...kbbkkkkbbk...",
      "..kbbbbbbbbbbk..",
      "..kbkyykkkyybk..",
      "..kbywyyyywybk..",
      "..kbkyyYYyykbk..",
      "..kbbkcccckbbk..",
      ".kBbbccccccbbBk.",
      ".kBbbccssccbbBk.",
      "..kbbccccccbbk..",
      "..kBbbccccbbBk..",
      "...kBBkkkkBBk...",
      "....kyk..kyk....",
      "....kk....kk....",
      "................",
    ],
    // 3. Coinbear — Store & Profit Specialist (honey bear cub with emerald scarf & coin)
    coinbear: [
      "................",
      "..kkk......kkk..",
      ".kmmmk....kmmmk.",
      ".kmMmkmmmmkmMmk.",
      "..kmmmmmmmmmmk..",
      "..kmkmmmmmmkmk..",
      "..kmmwmmmmwmmk..",
      "..kmmmccccmmmk..",
      "..kggggggggggk..",
      ".kmmgGgyygGgmmk.",
      ".kmmmmkyykmmmmk.",
      "..kmmmmmmmmmmk..",
      "...kMMk..kMMk...",
      "...kkk....kkk...",
      "................",
      "................",
    ],
    // 4. Mailfinch — Retention & CRM Specialist (mint-teal courier bird with sealed letter)
    mailfinch: [
      "................",
      "......kkkk......",
      "....kkttttkk....",
      "...kttttttttk...",
      "..ktttkwtttttk..",
      "..kttttttttyyk..",
      ".kTtttccccktttk.",
      ".kTttcccccckttk.",
      "..kttccwwccctk..",
      "..kttcwrrwcttk..",
      "..kTTcwwwwcTTk..",
      "...kTtkkkkTTk...",
      ".....ky..ky.....",
      "....kk....kk....",
      "................",
      "................",
    ],
    // 5. Brushcat — Creative Studio Specialist (cream-violet tabby with glowing brush tail)
    brushcat: [
      "................",
      "..kk......kk....",
      ".kppk....kppk...",
      ".kpckkkkkkcpk...",
      "..kcccccccck....",
      "..kckwcckwck....",
      "..kccccrcccck...",
      "..kcppppppppk...",
      "..kcpccccccpk.kk",
      "..kccccccccpkkyk",
      "..kcpccccccpkywk",
      "...kpk....kpkk..",
      "...kk......kk...",
      "................",
      "................",
      "................",
    ],
    // 6. Starlynx — Simulator Forecast Specialist (indigo-gold stargazer lynx)
    starlynx: [
      "................",
      "..ky........yk..",
      "..kpk......kpk..",
      "..kPpkppppkpPk..",
      "..kppppppppppk..",
      "..kppkyppykppk..",
      "..kppppyyppppk..",
      "...kppccccppk...",
      "..kPppcyycppPk..",
      "..kPppccccppPk..",
      "..kPppppppppPk..",
      "...kPk....kPk...",
      "...kk......kk...",
      "................",
      "................",
      "................",
    ],
    // 7. Atlas — Central Orchestrator (luminous white & gold celestial stag guardian)
    atlas: [
      "....ky....yk....",
      "...kyk....kyk...",
      "....kkyykk......",
      "....kwwwwkk.....",
      "...kwwgkwgwk....",
      "...kwwwwwwwk....",
      "..kyywwwwwyyk...",
      ".kyYwwwwwwwYyk..",
      "..kkywwwwwwykk..",
      "...kwwwwwwwwk...",
      "...kwwswwswwk...",
      "...kwwk..kwwk...",
      "...kyyk..kyyk...",
      "....kk....kk....",
      "................",
      "................",
    ],
    // 8. Pipwing — Comms Agent (sky-blue messenger sprite with crisp letter wings)
    pipwing: [
      "................",
      ".kkkk......kkkk.",
      "kbbbbk....kbbbbk",
      "kbwwbbk..kbbwwbk",
      "kbbbbbbkkbbbbbbk",
      ".kBbbbkbbkbbbBk.",
      "..kkkbbkwbbkkk..",
      "....kbbbbbbk....",
      "...kbbwwwwbbk...",
      "...kbbwrrwbbk...",
      "...kbbwwwwbbk...",
      "....kkbbbbkk....",
      "......kkkk......",
      "................",
      "................",
      "................",
    ],
    // Glitch Gremlin — Wild Ad Leak foe for 9am RPG Encounter
    leak: [
      "................",
      "....kk....kk....",
      "...krrk..krrk...",
      "..krrrrkkrrrrk..",
      ".kRrrrrrrrrrrRk.",
      ".kRryykrryykrRk.",
      ".kRrrrrrrrrrrRk.",
      "..kRrkwwwwkrRk..",
      "..kRrrkrrkrRRk..",
      ".kRRrrrrrrrrRRk.",
      "..kRRkrrrrkRRk..",
      "...kRk....kRk...",
      "...kk......kk...",
      "................",
      "................",
      "................",
    ],
    // Cozy Pixel Founder
    founder: [
      "................",
      ".....kkkkkk.....",
      "....kMMMMMMk....",
      "....kMccccMk....",
      "....kckcckck....",
      "....kcccccck....",
      ".....kggggk.....",
      "...kkggggggkk...",
      "...kcggggggck...",
      "...kkgGGGGgkk...",
      "....kBBkkBBk....",
      "....kBB..BBk....",
      "....kMM..MMk....",
      "....kk....kk....",
      "................",
      "................",
    ],
  };

  function renderSpriteToCanvas(canvas, key, scale, flipX = false) {
    const mat = SPRITES[key] || SPRITES.atlas;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const ox = Math.floor((canvas.width - 16 * scale) / 2);
    const oy = Math.floor((canvas.height - 16 * scale) / 2);
    for (let y = 0; y < 16; y++) {
      const row = mat[y];
      for (let x = 0; x < 16; x++) {
        const col = PAL[row[x]];
        if (!col) continue;
        ctx.fillStyle = col;
        const dx = flipX ? (15 - x) : x;
        ctx.fillRect(ox + dx * scale, oy + y * scale, scale, scale);
      }
    }
  }

  function drawSprite(ctx, key, cx, cy, scale, flipX = false) {
    const mat = SPRITES[key] || SPRITES.atlas;
    const ox = Math.round(cx - 8 * scale);
    const oy = Math.round(cy - 8 * scale);
    for (let y = 0; y < 16; y++) {
      const row = mat[y];
      for (let x = 0; x < 16; x++) {
        const col = PAL[row[x]];
        if (!col) continue;
        ctx.fillStyle = col;
        const dx = flipX ? (15 - x) : x;
        ctx.fillRect(ox + dx * scale, oy + y * scale, scale, scale);
      }
    }
  }

  // =========================================================================
  // 2. REAL MULTI-AGENT ROSTER (FROM ai-blocks-ecom-os agent_os.py)
  // =========================================================================
  const AGENTS = [
    {
      id: "meta_ads",
      creature: "Sparkfox",
      sprite: "sparkfox",
      role: "Meta Ads Specialist",
      short: "Meta Ads",
      schedule: "DAILY 07:00 + 2H",
      guard: "72h Shield · Max +20%",
      shop: "META",
      color: "#f27a3a",
      stats: [
        { k: "Profit Impact", v: 96, cls: "" },
        { k: "Leak Catch", v: 98, cls: "gold" },
        { k: "Time Saved", v: 90, cls: "sky" },
        { k: "Safety Guard", v: 99, cls: "" },
        { k: "Speed", v: 94, cls: "plum" },
      ],
      ability: "72h Shield & Leak Sweep",
      desc: "Audits every Meta campaign and ad set against break-even ROAS. Catches broken URLs, sold-out SKU spend, and missing promo end-dates while shielding fresh ads for 72 hours.",
      chatter: "SKU #14 cold ad spent $240 with zero size M stock. Queuing pause to save $1,680/wk.",
    },
    {
      id: "store_commerce",
      creature: "Coinbear",
      sprite: "coinbear",
      role: "Store & Profit Specialist",
      short: "Store & Stock",
      schedule: "DAILY 07:05",
      guard: "Deterministic Math",
      shop: "SHOPIFY",
      color: "#c7925c",
      stats: [
        { k: "Profit Impact", v: 99, cls: "" },
        { k: "Leak Catch", v: 94, cls: "gold" },
        { k: "Time Saved", v: 95, cls: "sky" },
        { k: "Safety Guard", v: 100, cls: "" },
        { k: "Speed", v: 92, cls: "plum" },
      ],
      ability: "True Bank Profit Truth",
      desc: "Reconciles Shopify orders, COGS, shipping, returns, payment fees, and live inventory so paid media never scales out-of-stock or negative-margin products.",
      chatter: "Tied out 3,714 orders to the penny: $153K sales, 5.14x MER, +$45,567 bankable profit.",
    },
    {
      id: "google_ads",
      creature: "Lensowl",
      sprite: "lensowl",
      role: "Google Ads Specialist",
      short: "Google Ads",
      schedule: "DAILY 07:05",
      guard: "Max +15% Step",
      shop: "GOOGLE",
      color: "#4ea8de",
      stats: [
        { k: "Profit Impact", v: 91, cls: "" },
        { k: "Leak Catch", v: 95, cls: "gold" },
        { k: "Time Saved", v: 88, cls: "sky" },
        { k: "Safety Guard", v: 97, cls: "" },
        { k: "Speed", v: 90, cls: "plum" },
      ],
      ability: "Wasted Term Isolation",
      desc: "Audits Google Search, Shopping, and PMax spend every morning, blocking bleeding search terms and defending high-intent brand ROAS.",
      chatter: "Found 14 non-converting search terms eating $410/wk. Negative keyword list ready.",
    },
    {
      id: "retention_crm",
      creature: "Mailfinch",
      sprite: "mailfinch",
      role: "Retention & CRM Specialist",
      short: "Retention",
      schedule: "DAILY 07:10",
      guard: "Draft-Only Sends",
      shop: "KLAVIYO",
      color: "#3bc4b5",
      stats: [
        { k: "Profit Impact", v: 93, cls: "" },
        { k: "Leak Catch", v: 86, cls: "gold" },
        { k: "Time Saved", v: 92, cls: "sky" },
        { k: "Safety Guard", v: 100, cls: "" },
        { k: "Speed", v: 89, cls: "plum" },
      ],
      ability: "Free Repeat-Order Flows",
      desc: "Monitors welcome, abandoned checkout, replenishment, and win-back flows so you earn repeat purchases without paying Meta twice for the same buyer.",
      chatter: "Drafted 3 replenishment emails in your brand voice for 45-day repeat buyers.",
    },
    {
      id: "creative_lab",
      creature: "Brushcat",
      sprite: "brushcat",
      role: "Creative Studio Specialist",
      short: "Creative Lab",
      schedule: "DAILY 07:10",
      guard: "Brand Voice Grounded",
      shop: "CREATIVE",
      color: "#9c72de",
      stats: [
        { k: "Profit Impact", v: 95, cls: "" },
        { k: "Leak Catch", v: 88, cls: "gold" },
        { k: "Time Saved", v: 96, cls: "sky" },
        { k: "Safety Guard", v: 98, cls: "" },
        { k: "Speed", v: 91, cls: "plum" },
      ],
      ability: "Vector DNA Cloning",
      desc: "Spots fatiguing creatives early and drafts fresh hooks, scripts, and PAUSED test concepts cloned from your highest-margin winning formats.",
      chatter: "Dynamic catalog hit 2.59x POAS. Drafting 3 new social-proof angles as PAUSED ads.",
    },
    {
      id: "simulator_oracle",
      creature: "Starlynx",
      sprite: "starlynx",
      role: "Simulator Forecast Specialist",
      short: "3D Simulator",
      schedule: "INLINE EVERY MOVE",
      guard: "30d / 90d Forecast",
      shop: "GA4",
      color: "#6d78e8",
      stats: [
        { k: "Profit Impact", v: 97, cls: "" },
        { k: "Leak Catch", v: 92, cls: "gold" },
        { k: "Time Saved", v: 91, cls: "sky" },
        { k: "Safety Guard", v: 99, cls: "" },
        { k: "Speed", v: 97, cls: "plum" },
      ],
      ability: "3D Vector Curve Forecast",
      desc: "Runs every proposed pause, scale, or new ad through the Dual-Space 3D Creative Vector Map and attaches expected 30-day and 90-day profit curves.",
      chatter: "Simulated +14% scale on Evergreen Prospecting: +$1,030/wk net profit, holds up 30d.",
    },
    {
      id: "orchestrator",
      creature: "Atlas",
      sprite: "atlas",
      role: "Central Orchestrator",
      short: "Orchestrator",
      schedule: "DAILY 07:15 + 21:00",
      guard: "Your Yes Required",
      shop: "ATLAS",
      color: "#d99726",
      stats: [
        { k: "Profit Impact", v: 100, cls: "" },
        { k: "Leak Catch", v: 99, cls: "gold" },
        { k: "Time Saved", v: 99, cls: "sky" },
        { k: "Safety Guard", v: 100, cls: "" },
        { k: "Speed", v: 96, cls: "plum" },
      ],
      ability: "Single Source Synthesis",
      desc: "Unites all 6 specialists inside one center, resolves cross-channel conflicts, ranks moves strictly by bankable profit, and hands the top 3 to Comms.",
      chatter: "All 6 specialists reconciled in 1 DB. Ranked top 3 moves totaling +$2,710/wk.",
    },
    {
      id: "comms_agent",
      creature: "Pipwing",
      sprite: "pipwing",
      role: "Comms & Briefings Agent",
      short: "Comms Brief",
      schedule: "DAILY 07:30 + 09:00",
      guard: "Role-Scoped Routing",
      shop: "COMMS",
      color: "#38a3db",
      stats: [
        { k: "Profit Impact", v: 90, cls: "" },
        { k: "Leak Catch", v: 89, cls: "gold" },
        { k: "Time Saved", v: 100, cls: "sky" },
        { k: "Safety Guard", v: 100, cls: "" },
        { k: "Speed", v: 99, cls: "plum" },
      ],
      ability: "Slack · Email · Teams Dispatch",
      desc: "Delivers crisp, zero-fluff morning briefs straight to Slack, Email, or Microsoft Teams so the Founder, Meta Buyer, and Creative Ops see only what matters to them.",
      chatter: "Dispatched 9am Founder brief to #founder-daily on Slack + backup email with 1-click approve.",
    },
  ];

  // =========================================================================
  // 3. THEME TOGGLE (DAYLIGHT VILLAGE <-> STARLIT NIGHT VILLAGE)
  // =========================================================================
  const themeBtn = $("#theme-toggle");
  const themeMeta = $('meta[name="theme-color"]');
  function setTheme(next, save) {
    isDark = next === "dark";
    doc.dataset.theme = next;
    if (themeMeta) themeMeta.setAttribute("content", isDark ? "#111622" : "#f6f3e8");
    if (save) try { localStorage.setItem("aib-world-theme", next); } catch {}
    syncScreenLightboxSrc();
  }
  setTheme(isDark ? "dark" : "light", false);
  if (themeBtn) themeBtn.addEventListener("click", () => setTheme(isDark ? "light" : "dark", true));

  // Brand icon + closing creature parade
  const brandCv = $("#brand-sprite");
  if (brandCv) renderSpriteToCanvas(brandCv, "atlas", 2);
  const paradeRow = $("#parade-row");
  if (paradeRow) {
    AGENTS.forEach((ag) => {
      const c = document.createElement("canvas");
      c.className = "px";
      c.width = 48;
      c.height = 48;
      c.title = `${ag.creature} (${ag.role})`;
      renderSpriteToCanvas(c, ag.sprite, 3);
      paradeRow.appendChild(c);
    });
  }

  // =========================================================================
  // 4. INTERACTIVE LIVING PIXEL-ART E-COMMERCE TOWN (#town-canvas)
  // =========================================================================
  const townCv = $("#town-canvas");
  const tCtx = townCv.getContext("2d");
  tCtx.imageSmoothingEnabled = false;

  const SHOPS = [
    { id: "SHOPIFY", label: "Shopify Mart", x: 145, y: 125, roof: "#2f9e5b", roofD: "#1e6e3e", wall: "#fff8ea", agentIdx: 1,
      info: "Orders, discounts, refunds & SKU stock sync automatically into the central Atlas Sanctuary.", kpi1: ["Orders", "3,714"], kpi2: ["Sales", "$153K"] },
    { id: "META", label: "Meta Tower", x: 355, y: 112, roof: "#2f6fd6", roofD: "#1e4a96", wall: "#f2f6ff", agentIdx: 0,
      info: "Sparkfox checks every campaign, protects new ads for 72h, and flags broken links or sold-out spend.", kpi1: ["Meta Spend", "$20.9K"], kpi2: ["POAS", "1.78x"] },
    { id: "GOOGLE", label: "Google Hall", x: 605, y: 112, roof: "#d9534f", roofD: "#9e322f", wall: "#fff5f2", agentIdx: 2,
      info: "Lensowl catches wasted search terms on Search & Shopping and protects high-intent brand clicks.", kpi1: ["Google Spend", "$8.8K"], kpi2: ["ROAS", "5.84x"] },
    { id: "KLAVIYO", label: "Klaviyo Post", x: 815, y: 128, roof: "#28a095", roofD: "#196b63", wall: "#f0fbf9", agentIdx: 3,
      info: "Mailfinch keeps welcome, cart recovery, and replenishment drafts ready so repeat orders grow margin.", kpi1: ["Ready Flows", "10"], kpi2: ["Channels", "Email+SMS"] },
    { id: "STOCK", label: "Stock Barn", x: 140, y: 388, roof: "#d68a24", roofD: "#945c11", wall: "#fff8eb", agentIdx: 1,
      info: "Tracks days of stock left, next PO cash needed, and tells Meta to pause ads before sizes sell out.", kpi1: ["Order Now", "14 SKUs"], kpi2: ["Cash Plan", "$174K"] },
    { id: "CREATIVE", label: "Creative Studio", x: 340, y: 412, roof: "#8558c7", roofD: "#58358f", wall: "#f7f3ff", agentIdx: 4,
      info: "Brushcat reads 3D Vector DNA and drafts fresh winning hooks grounded in your brand voice.", kpi1: ["Top Format", "2.59x"], kpi2: ["Drafts", "PAUSED"] },
    { id: "GA4", label: "3D Vector Lab", x: 620, y: 412, roof: "#4a5fd1", roofD: "#2e3d94", wall: "#f2f4ff", agentIdx: 5,
      info: "Starlynx forecasts 30d/90d ROAS & fatigue curves for every proposed budget move before you decide.", kpi1: ["Horizon", "30d / 90d"], kpi2: ["Confidence", "90%"] },
    { id: "COMMS", label: "Slack / Teams", x: 825, y: 388, roof: "#2d8bc9", roofD: "#1c5b87", wall: "#f0f8ff", agentIdx: 7,
      info: "Pipwing delivers your calm 9am brief to Slack, Email, or Microsoft Teams with 1-click approval.", kpi1: ["Delivery", "09:00 AM"], kpi2: ["Control", "1-Click Undo"] },
  ];

  const CENTER = { id: "ATLAS", label: "ATLAS SANCTUARY", x: 480, y: 262 };

  const TOWN_DIALOGS = [
    { from: 1, to: 0, text: "Coinbear -> Sparkfox: SKU #14 is out of Size M! Pause cold ad?" },
    { from: 0, to: 5, text: "Sparkfox -> Starlynx: Check 30d impact if we shift +14% to Prospecting." },
    { from: 5, to: 6, text: "Starlynx -> Atlas: Shift adds +$1,030/wk profit with low fatigue risk." },
    { from: 4, to: 6, text: "Brushcat -> Atlas: 3 fresh social-proof drafts saved PAUSED in Meta." },
    { from: 6, to: 7, text: "Atlas -> Pipwing: Top 3 moves ranked. Send 9am brief to Slack & Teams!" },
  ];

  let townMode = "after"; // "after" | "before"
  let selectedId = "ATLAS";
  let townWaveBoost = 0;
  let townTime = 0;

  // Town walking agents (walk between their shop and Atlas Sanctuary)
  const walkers = AGENTS.map((ag, idx) => {
    const shop = SHOPS.find((s) => s.id === ag.shop) || SHOPS[idx % SHOPS.length];
    return {
      idx,
      ag,
      shop,
      t: (idx * 0.17) % 1,
      dir: idx % 2 === 0 ? 1 : -1,
      speed: 0.11 + (idx % 3) * 0.025,
      x: shop.x,
      y: shop.y + 38,
    };
  });

  // Tired founder in "Before" mode sprinting across scattered shops
  const beforeRunner = { shopIdx: 0, t: 0, x: SHOPS[0].x, y: SHOPS[0].y + 40 };
  const BEFORE_BUBBLES = [
    "Meta says 4.2x ROAS...",
    "Wait, Shopify says flat?!",
    "Where is cost_v7.xlsx?!",
    "SKU #14 sold out yesterday!",
    "Google burned $410 on junk!",
    "Which creative is fatiguing?",
  ];

  // Data packets gliding into Atlas Sanctuary in "After" mode
  const packets = SHOPS.map((shop, i) => ({
    shop,
    t: (i * 0.13) % 1,
    speed: 0.24 + (i % 3) * 0.04,
  }));

  // Cozy fireflies for Night Mode
  const fireflies = Array.from({ length: 24 }, (_, i) => ({
    x: 60 + ((i * 137) % 840),
    y: 50 + ((i * 89) % 440),
    ph: i * 0.9,
  }));

  // Pine tree coordinates around village edges
  const TREES = [
    [34, 48], [72, 42], [244, 42], [480, 38], [715, 42], [895, 46], [930, 82],
    [36, 195], [32, 260], [42, 325], [36, 486], [82, 504], [245, 502],
    [475, 506], [718, 500], [898, 496], [928, 305], [924, 215], [478, 128],
    [255, 255], [705, 255], [225, 310], [740, 310],
  ];

  function updateTownDialog(spriteKey, title, tag, msg, kpis) {
    renderSpriteToCanvas($("#td-sprite"), spriteKey, 2);
    $("#td-who").innerHTML = `${title} <span>${tag}</span>`;
    $("#td-msg").textContent = msg;
    $("#td-kpis").innerHTML = kpis.map(([k, v]) => `<span class="td-kpi"><b>${k}</b> ${v}</span>`).join("");
  }

  function selectTownEntity(id) {
    selectedId = id;
    if (id === "ATLAS") {
      updateTownDialog(
        "atlas",
        "Atlas · Central Sanctuary",
        "SINGLE SOURCE OF TRUTH",
        "All 8 shops stream into one unified database overnight. Specialist agents talk directly here, catch leaks early, and send your top 3 profit moves at 9am.",
        [["Profit", "+$45,567"], ["Saved", "2.4 hrs/day"]]
      );
      return;
    }
    const shop = SHOPS.find((s) => s.id === id);
    if (shop) {
      const ag = AGENTS[shop.agentIdx];
      updateTownDialog(ag.sprite, `${shop.label} · ${ag.creature}`, ag.role.toUpperCase(), shop.info, [shop.kpi1, shop.kpi2]);
    }
  }

  function drawTree(ctx, x, y, dark) {
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(x - 14, y + 10, 28, 6);
    ctx.fillStyle = dark ? "#4a3525" : "#7c5332";
    ctx.fillRect(x - 4, y + 4, 8, 10);
    const c1 = dark ? "#163d2d" : "#2e7d47";
    const c2 = dark ? "#1f573f" : "#44a85d";
    const c3 = dark ? "#2c7352" : "#68c776";
    ctx.fillStyle = c1;
    ctx.fillRect(x - 16, y - 6, 32, 12);
    ctx.fillRect(x - 12, y - 16, 24, 12);
    ctx.fillStyle = c2;
    ctx.fillRect(x - 12, y - 12, 24, 10);
    ctx.fillRect(x - 8, y - 22, 16, 10);
    ctx.fillStyle = c3;
    ctx.fillRect(x - 6, y - 20, 10, 6);
  }

  function drawBuilding(ctx, x, y, w, h, roof, roofD, wall, label, selected, dark, isSanctuary = false) {
    const left = Math.round(x - w / 2);
    const top = Math.round(y - h / 2);

    // Selection glow ring
    if (selected) {
      ctx.strokeStyle = dark ? "#ffd35c" : "#d99726";
      ctx.lineWidth = 3;
      ctx.strokeRect(left - 6, top - 6, w + 12, h + 14);
    }

    // Drop shadow
    ctx.fillStyle = "rgba(15, 22, 14, 0.24)";
    ctx.fillRect(left + 4, top + h - 4, w, 10);

    // Roof
    ctx.fillStyle = roofD;
    ctx.fillRect(left - 4, top, w + 8, Math.round(h * 0.44));
    ctx.fillStyle = roof;
    ctx.fillRect(left - 2, top + 2, w + 4, Math.round(h * 0.36));
    // Roof pixel ridge highlights
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(left + 4, top + 5, w - 8, 4);

    // Walls
    ctx.fillStyle = "#262d24";
    ctx.fillRect(left - 1, top + Math.round(h * 0.42), w + 2, Math.round(h * 0.58) + 1);
    ctx.fillStyle = dark ? "#2a3347" : wall;
    ctx.fillRect(left + 1, top + Math.round(h * 0.44), w - 2, Math.round(h * 0.54));

    // Door
    const dw = isSanctuary ? 22 : 14;
    const dh = isSanctuary ? 24 : 18;
    ctx.fillStyle = isSanctuary ? "#3bc4b5" : (dark ? "#546380" : "#8a5a32");
    ctx.fillRect(Math.round(x - dw / 2), top + h - dh, dw, dh);
    ctx.fillStyle = isSanctuary ? "#bffaf3" : (dark ? "#ffd35c" : "#ffd88a");
    ctx.fillRect(Math.round(x - dw / 2) + 3, top + h - dh + 3, dw - 6, 8);

    // Windows (warm golden glow at night!)
    const winCol = dark ? "#ffd35c" : "#8fd1f2";
    const winFrame = dark ? "#1d2228" : "#5e6e63";
    ctx.fillStyle = winFrame;
    ctx.fillRect(left + 9, top + Math.round(h * 0.55), 14, 12);
    ctx.fillRect(left + w - 23, top + Math.round(h * 0.55), 14, 12);
    ctx.fillStyle = winCol;
    ctx.fillRect(left + 11, top + Math.round(h * 0.55) + 2, 10, 8);
    ctx.fillRect(left + w - 21, top + Math.round(h * 0.55) + 2, 10, 8);

    // Sanctuary glowing crystal emblem on roof
    if (isSanctuary) {
      const pulse = 0.7 + 0.3 * Math.sin(townTime * 4);
      ctx.fillStyle = `rgba(255, 211, 92, ${0.35 * pulse})`;
      ctx.beginPath();
      ctx.arc(x, top + 16, 20 + 4 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd35c";
      ctx.fillRect(x - 6, top + 10, 12, 12);
      ctx.fillStyle = "#fffdf7";
      ctx.fillRect(x - 3, top + 13, 6, 6);
    }

    // Crisp pixel sign badge
    ctx.font = '700 11px "Pixelify Sans", sans-serif';
    const tw = Math.ceil(ctx.measureText(label).width) + 14;
    const bx = Math.round(x - tw / 2);
    const by = top + h + 4;
    ctx.fillStyle = dark ? "#141a29" : "#1e241b";
    ctx.fillRect(bx, by, tw, 18);
    ctx.fillStyle = isSanctuary ? "#ffd35c" : "#fffdf7";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, by + 9);
  }

  function drawSpeechBubble(ctx, x, y, text, accent, dark) {
    ctx.font = '600 11.5px "IBM Plex Sans", sans-serif';
    const padX = 9;
    const w = Math.min(280, Math.ceil(ctx.measureText(text).width) + padX * 2);
    const h = 24;
    const bx = Math.max(12, Math.min(960 - w - 12, Math.round(x - w / 2)));
    const by = Math.max(10, Math.round(y - h - 18));
    ctx.fillStyle = dark ? "#151d2e" : "#fffdf7";
    ctx.strokeStyle = accent || (dark ? "#ffd35c" : "#1e241b");
    ctx.lineWidth = 2;
    ctx.fillRect(bx, by, w, h);
    ctx.strokeRect(bx, by, w, h);
    // Tail
    ctx.fillStyle = dark ? "#151d2e" : "#fffdf7";
    ctx.fillRect(Math.round(x - 3), by + h - 1, 6, 5);
    ctx.fillStyle = dark ? "#f3f0e6" : "#1e241b";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, bx + padX, by + h / 2, w - padX * 2);
  }

  function drawTown(dt) {
    townTime += dt;
    if (townWaveBoost > 0) townWaveBoost = Math.max(0, townWaveBoost - dt * 0.45);
    const dark = isDark;

    // 1. Grass background with subtle 16-bit checkerboard tiles
    const g1 = dark ? "#182834" : "#89cc72";
    const g2 = dark ? "#1c2e3b" : "#80c469";
    for (let gy = 0; gy < 540; gy += 24) {
      for (let gx = 0; gx < 960; gx += 24) {
        tCtx.fillStyle = ((gx + gy) / 24) % 2 === 0 ? g1 : g2;
        tCtx.fillRect(gx, gy, 24, 24);
      }
    }

    // Decorative pond (bottom-right nook)
    tCtx.fillStyle = dark ? "#1c4063" : "#4ea8de";
    tCtx.fillRect(686, 206, 152, 82);
    tCtx.fillStyle = dark ? "#275782" : "#6ec1f0";
    const wave = Math.round(Math.sin(townTime * 2.5) * 3);
    tCtx.fillRect(706 + wave, 224, 34, 4);
    tCtx.fillRect(764 - wave, 248, 42, 4);
    tCtx.fillRect(722 + wave, 268, 28, 4);
    // Wooden bridge across pond inlet
    tCtx.fillStyle = dark ? "#59412b" : "#b8844c";
    tCtx.fillRect(684, 236, 22, 24);
    tCtx.fillStyle = dark ? "#3d2c1c" : "#8a5a32";
    for (let by = 238; by < 260; by += 6) tCtx.fillRect(684, by, 22, 2);

    // 2. Cobblestone road network connecting all 8 shops to Central Courtyard
    const road = dark ? "#313c52" : "#e7d8b1";
    const roadEdge = dark ? "#242c3d" : "#cbb889";
    tCtx.lineCap = "round";
    // Road borders then fill
    [
      { col: roadEdge, w: 28 },
      { col: road, w: 22 },
    ].forEach((pass) => {
      tCtx.strokeStyle = pass.col;
      tCtx.lineWidth = pass.w;
      tCtx.beginPath();
      // Perimeter loop
      tCtx.moveTo(145, 165); tCtx.lineTo(815, 165);
      tCtx.moveTo(145, 360); tCtx.lineTo(815, 360);
      tCtx.moveTo(145, 165); tCtx.lineTo(145, 360);
      tCtx.moveTo(815, 165); tCtx.lineTo(815, 360);
      // Spokes into Atlas Sanctuary courtyard
      tCtx.moveTo(480, 165); tCtx.lineTo(480, 360);
      tCtx.moveTo(145, 265); tCtx.lineTo(682, 265);
      tCtx.stroke();
    });

    // Central Sanctuary Stone Plaza
    tCtx.fillStyle = dark ? "#2a354a" : "#efe3c4";
    tCtx.fillRect(390, 200, 180, 134);
    tCtx.strokeStyle = dark ? "#435370" : "#c7b284";
    tCtx.lineWidth = 3;
    tCtx.strokeRect(390, 200, 180, 134);

    // Wildflowers
    const flCols = dark ? ["#52c972", "#f0b849", "#5cb3f5"] : ["#fff4b8", "#ff8fa3", "#ffffff"];
    for (let i = 0; i < 22; i++) {
      const fx = 86 + ((i * 173) % 780);
      const fy = 78 + ((i * 107) % 390);
      if (fx > 380 && fx < 580 && fy > 190 && fy < 345) continue;
      tCtx.fillStyle = flCols[i % flCols.length];
      tCtx.fillRect(fx, fy, 4, 4);
    }

    // 3. Glow aura & animated data streams in "After" mode
    if (townMode === "after") {
      const auraR = 96 + Math.sin(townTime * 3) * 6 + townWaveBoost * 18;
      const grad = tCtx.createRadialGradient(CENTER.x, CENTER.y, 18, CENTER.x, CENTER.y, auraR);
      grad.addColorStop(0, dark ? "rgba(82, 201, 114, 0.34)" : "rgba(69, 163, 88, 0.28)");
      grad.addColorStop(1, "rgba(69, 163, 88, 0)");
      tCtx.fillStyle = grad;
      tCtx.beginPath();
      tCtx.arc(CENTER.x, CENTER.y, auraR, 0, Math.PI * 2);
      tCtx.fill();

      // Animated data packets flowing from each shop into Atlas Sanctuary
      packets.forEach((p) => {
        if (!reduce) p.t = (p.t + dt * p.speed * (1 + townWaveBoost * 2.2)) % 1;
        const px = p.shop.x + (CENTER.x - p.shop.x) * p.t;
        const py = (p.shop.y + 20) + (CENTER.y - (p.shop.y + 20)) * p.t;
        tCtx.fillStyle = dark ? "rgba(240, 184, 73, 0.35)" : "rgba(69, 163, 88, 0.32)";
        tCtx.beginPath();
        tCtx.arc(px, py, 7, 0, Math.PI * 2);
        tCtx.fill();
        tCtx.fillStyle = p.shop.roof;
        tCtx.fillRect(Math.round(px - 3), Math.round(py - 3), 6, 6);
      });
    }

    // 4. Pine trees behind buildings
    TREES.forEach(([tx, ty]) => drawTree(tCtx, tx, ty, dark));

    // 5. All 8 E-Commerce Shops
    SHOPS.forEach((s) => {
      drawBuilding(tCtx, s.x, s.y, 82, 62, s.roof, s.roofD, s.wall, s.label, selectedId === s.id, dark, false);
    });

    // 6. Central Atlas Sanctuary (or dimmed disconnected lot in "Before" mode)
    if (townMode === "after") {
      drawBuilding(tCtx, CENTER.x, CENTER.y, 126, 86, "#d99726", "#9c6611", "#fffdf5", "ATLAS SANCTUARY", selectedId === "ATLAS", dark, true);
    } else {
      tCtx.fillStyle = dark ? "rgba(255,255,255,0.06)" : "rgba(30,36,27,0.08)";
      tCtx.fillRect(422, 224, 116, 76);
      tCtx.strokeStyle = dark ? "#8a95ad" : "#8c7d5c";
      tCtx.setLineDash([5, 5]);
      tCtx.lineWidth = 2;
      tCtx.strokeRect(422, 224, 116, 76);
      tCtx.setLineDash([]);
      tCtx.fillStyle = dark ? "#b9c2d6" : "#5a5240";
      tCtx.font = '700 12px "Pixelify Sans", sans-serif';
      tCtx.textAlign = "center";
      tCtx.fillText("NO SHARED", 480, 254);
      tCtx.fillText("SOURCE OF TRUTH", 480, 272);
    }

    // 7. Characters & Companion Creatures
    if (townMode === "after") {
      walkers.forEach((w) => {
        if (!reduce) {
          w.t += dt * w.speed * w.dir * (1 + townWaveBoost * 1.4);
          if (w.t > 0.88) { w.t = 0.88; w.dir = -1; }
          if (w.t < 0.14) { w.t = 0.14; w.dir = 1; }
        }
        const sx = w.shop.x;
        const sy = w.shop.y + 44;
        const tx = CENTER.x + Math.cos(w.idx * 0.9) * 62;
        const ty = CENTER.y + 52 + Math.sin(w.idx * 0.9) * 14;
        w.x = sx + (tx - sx) * w.t;
        w.y = sy + (ty - sy) * w.t;
        const bob = Math.round(Math.sin(townTime * 8 + w.idx) * 2);
        // Shadow + Sprite
        tCtx.fillStyle = "rgba(0,0,0,0.22)";
        tCtx.fillRect(Math.round(w.x - 10), Math.round(w.y + 10), 20, 5);
        drawSprite(tCtx, w.ag.sprite, w.x, w.y + bob, 2, w.dir < 0);
      });

      // Atlas standing proudly in front of Sanctuary
      const aBob = Math.round(Math.sin(townTime * 3.5) * 2);
      tCtx.fillStyle = "rgba(0,0,0,0.24)";
      tCtx.fillRect(CENTER.x - 14, CENTER.y + 58, 28, 6);
      drawSprite(tCtx, "atlas", CENTER.x, CENTER.y + 46 + aBob, 2.5, false);

      // Rotating live inter-agent speech bubble
      const dIdx = Math.floor(townTime / 4.2) % TOWN_DIALOGS.length;
      const activeD = TOWN_DIALOGS[dIdx];
      const speaker = walkers[activeD.from] || walkers[0];
      drawSpeechBubble(tCtx, speaker.x, speaker.y - 6, activeD.text, speaker.ag.color, dark);
    } else {
      // Before mode: exhausted founder running frantically between disconnected shops
      const curShop = SHOPS[beforeRunner.shopIdx];
      const nextShop = SHOPS[(beforeRunner.shopIdx + 1) % SHOPS.length];
      if (!reduce) {
        beforeRunner.t += dt * 0.55;
        if (beforeRunner.t >= 1) {
          beforeRunner.t = 0;
          beforeRunner.shopIdx = (beforeRunner.shopIdx + 1) % SHOPS.length;
        }
      }
      beforeRunner.x = curShop.x + (nextShop.x - curShop.x) * beforeRunner.t;
      beforeRunner.y = (curShop.y + 46) + ((nextShop.y + 46) - (curShop.y + 46)) * beforeRunner.t;
      const bob = Math.round(Math.sin(townTime * 16) * 3);
      drawSprite(tCtx, "founder", beforeRunner.x, beforeRunner.y + bob, 2.5, nextShop.x < curShop.x);
      drawSpeechBubble(
        tCtx,
        beforeRunner.x,
        beforeRunner.y - 10,
        BEFORE_BUBBLES[beforeRunner.shopIdx % BEFORE_BUBBLES.length],
        "#d9534f",
        dark
      );
    }

    // 8. Night-mode drifting fireflies
    if (dark) {
      fireflies.forEach((f) => {
        const fx = f.x + Math.sin(townTime * 0.9 + f.ph) * 14;
        const fy = f.y + Math.cos(townTime * 0.7 + f.ph) * 10;
        const a = 0.35 + 0.65 * Math.abs(Math.sin(townTime * 1.8 + f.ph));
        tCtx.fillStyle = `rgba(255, 224, 102, ${a.toFixed(2)})`;
        tCtx.fillRect(Math.round(fx), Math.round(fy), 3, 3);
      });
    }
  }

  // Click handling on Town Canvas
  townCv.addEventListener("click", (e) => {
    const r = townCv.getBoundingClientRect();
    const cx = ((e.clientX - r.left) / r.width) * 960;
    const cy = ((e.clientY - r.top) / r.height) * 540;
    // Check Atlas Sanctuary first
    if (Math.abs(cx - CENTER.x) < 70 && Math.abs(cy - CENTER.y) < 58) {
      selectTownEntity("ATLAS");
      return;
    }
    // Check shops
    for (const s of SHOPS) {
      if (Math.abs(cx - s.x) < 52 && Math.abs(cy - s.y) < 46) {
        selectTownEntity(s.id);
        return;
      }
    }
    // Check walking agents
    for (const w of walkers) {
      if (Math.hypot(cx - w.x, cy - w.y) < 28) {
        selectTownEntity(w.shop.id);
        return;
      }
    }
  });

  const btnAfter = $("#mode-after");
  const btnBefore = $("#mode-before");
  btnAfter.addEventListener("click", () => {
    townMode = "after";
    btnAfter.classList.add("on"); btnAfter.setAttribute("aria-selected", "true");
    btnBefore.classList.remove("on"); btnBefore.setAttribute("aria-selected", "false");
    selectTownEntity("ATLAS");
  });
  btnBefore.addEventListener("click", () => {
    townMode = "before";
    btnBefore.classList.add("on"); btnBefore.setAttribute("aria-selected", "true");
    btnAfter.classList.remove("on"); btnAfter.setAttribute("aria-selected", "false");
    updateTownDialog(
      "founder",
      "Before Atlas · 8 Disconnected Shops",
      "2+ HRS LOST DAILY",
      "Every morning starts with walking across Shopify, Meta, Google, stock sheets, and Klaviyo. Numbers disagree, leaks hide between tabs, and decisions stall.",
      [["Open Tabs", "8+"], ["Shared Truth", "None"]]
    );
  });
  $("#btn-run-sync").addEventListener("click", () => {
    if (townMode !== "after") btnAfter.click();
    townWaveBoost = 1.6;
    updateTownDialog(
      "atlas",
      "7:00 AM Agent Wave Running!",
      "ALL 8 SPECIALISTS SYNCED",
      "Every shop is streaming live orders, ad spend, stock, and creatives into one Atlas database right now. Your ranked 9am brief will be ready in seconds.",
      [["Sync Status", "Live"], ["Conflicts", "0"]]
    );
  });
  selectTownEntity("ATLAS");

  // =========================================================================
  // 5. MULTI-AGENT HQ HOUSE CANVAS + GBA RPG SKILLS INSPECTOR
  // =========================================================================
  const partyStrip = $("#party-strip");
  const gbaCanvas = $("#gba-canvas");
  let activeAgentIdx = 0;

  function renderGbaCard(idx) {
    activeAgentIdx = idx;
    const ag = AGENTS[idx];
    $$(".party-btn", partyStrip).forEach((b, i) => {
      b.classList.toggle("on", i === idx);
      b.setAttribute("aria-selected", String(i === idx));
    });
    renderSpriteToCanvas(gbaCanvas, ag.sprite, 4);
    $("#gba-sched").textContent = ag.schedule;
    $("#gba-name").textContent = ag.creature;
    $("#gba-role").textContent = ag.role;
    $("#gba-meta").innerHTML = `<span class="gba-chip">LV.99</span><span class="gba-chip">${ag.guard}</span>`;
    $("#gba-stats").innerHTML = ag.stats.map((s) =>
      `<div class="gba-stat"><label>${s.k}</label><div class="gba-track"><div class="gba-fill ${s.cls}" style="width:${s.v}%"></div></div><b>${s.v}</b></div>`
    ).join("");
    $("#gba-ab-name").textContent = ag.ability;
    $("#gba-ab-desc").textContent = ag.desc;
  }

  AGENTS.forEach((ag, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "party-btn" + (idx === 0 ? " on" : "");
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(idx === 0));
    const cv = document.createElement("canvas");
    cv.className = "px";
    cv.width = 42;
    cv.height = 42;
    renderSpriteToCanvas(cv, ag.sprite, 2);
    btn.appendChild(cv);
    btn.insertAdjacentHTML("beforeend", `<span>${ag.creature}</span><small>${ag.short}</small>`);
    btn.addEventListener("click", () => renderGbaCard(idx));
    partyStrip.appendChild(btn);
  });
  renderGbaCard(0);

  // Animated Cozy HQ Interior Canvas (#hq-canvas)
  const hqCv = $("#hq-canvas");
  const hCtx = hqCv.getContext("2d");
  hCtx.imageSmoothingEnabled = false;

  const HQ_DESKS = [
    { x: 105, y: 112, label: "META" },
    { x: 105, y: 292, label: "STORE" },
    { x: 245, y: 98,  label: "GOOGLE" },
    { x: 245, y: 312, label: "EMAIL" },
    { x: 405, y: 98,  label: "STUDIO" },
    { x: 405, y: 312, label: "3D SIM" },
    { x: 320, y: 204, label: "ATLAS DB" },
    { x: 545, y: 204, label: "COMMS" },
  ];

  const HQ_HANDOFFS = [
    { from: 1, to: 0, msg: "Coinbear -> Sparkfox: SKU #14 has 0 size M left in Shopify! Flag cold ad?" },
    { from: 0, to: 5, msg: "Sparkfox -> Starlynx: Simulate pausing SKU #14 and shifting +14% to Prospecting." },
    { from: 5, to: 6, msg: "Starlynx -> Atlas: Forecast confirmed! +$1,030/wk profit, holds up 30 days." },
    { from: 4, to: 6, msg: "Brushcat -> Atlas: Cloned winning angle from 3D Vector Map as 2 PAUSED drafts." },
    { from: 2, to: 6, msg: "Lensowl -> Atlas: Isolated 14 wasteful search terms saving $410/wk on Google." },
    { from: 6, to: 7, msg: "Atlas -> Pipwing: All math reconciled! Dispatch 9am brief to Slack, Email & Teams." },
  ];

  let hqStep = 0;
  let hqPacketT = 0;
  function updateHqFeed() {
    const h = HQ_HANDOFFS[hqStep];
    const next = HQ_HANDOFFS[(hqStep + 1) % HQ_HANDOFFS.length];
    $("#hq-feed").innerHTML = `
      <div class="hq-line"><b>NOW</b><span>${h.msg}</span></div>
      <div class="hq-line"><b>NEXT</b><span>${next.msg}</span></div>
    `;
  }
  updateHqFeed();
  $("#btn-next-chat").addEventListener("click", () => {
    hqStep = (hqStep + 1) % HQ_HANDOFFS.length;
    hqPacketT = 0;
    updateHqFeed();
    renderGbaCard(HQ_HANDOFFS[hqStep].from);
  });

  hqCv.addEventListener("click", (e) => {
    const r = hqCv.getBoundingClientRect();
    const cx = ((e.clientX - r.left) / r.width) * 640;
    const cy = ((e.clientY - r.top) / r.height) * 400;
    HQ_DESKS.forEach((d, i) => {
      if (Math.hypot(cx - d.x, cy - d.y) < 42) renderGbaCard(i);
    });
  });

  function drawHq(dt) {
    const dark = isDark;
    if (!reduce) {
      hqPacketT += dt * 0.34;
      if (hqPacketT >= 1) {
        hqPacketT = 0;
        hqStep = (hqStep + 1) % HQ_HANDOFFS.length;
        updateHqFeed();
      }
    }

    // Warm wood floor planks
    const f1 = dark ? "#232a3c" : "#e8d5b3";
    const f2 = dark ? "#1f2636" : "#dfc9a2";
    for (let y = 0; y < 400; y += 20) {
      hCtx.fillStyle = (y / 20) % 2 === 0 ? f1 : f2;
      hCtx.fillRect(0, y, 640, 20);
    }
    // Top sanctuary wall + cozy windows
    hCtx.fillStyle = dark ? "#161c2b" : "#d1c5a8";
    hCtx.fillRect(0, 0, 640, 44);
    hCtx.fillStyle = dark ? "#2a354d" : "#b8ab8c";
    hCtx.fillRect(0, 40, 640, 4);
    [90, 240, 390, 540].forEach((wx) => {
      hCtx.fillStyle = "#2b3036";
      hCtx.fillRect(wx - 22, 8, 44, 24);
      hCtx.fillStyle = dark ? "#293d66" : "#9bd8f7";
      hCtx.fillRect(wx - 19, 11, 38, 18);
      if (dark) {
        hCtx.fillStyle = "#ffd35c";
        hCtx.fillRect(wx - 8, 16, 3, 3);
        hCtx.fillRect(wx + 7, 21, 2, 2);
      }
    });

    // Woven central emerald rug under Unified DB Table
    hCtx.fillStyle = dark ? "#1b362b" : "#b8deb8";
    hCtx.fillRect(216, 134, 208, 140);
    hCtx.strokeStyle = dark ? "#3f875e" : "#4a995d";
    hCtx.lineWidth = 3;
    hCtx.strokeRect(222, 140, 196, 128);

    // Central Unified Database Table
    hCtx.fillStyle = dark ? "#2d3b54" : "#fffdf7";
    hCtx.fillRect(276, 174, 88, 60);
    hCtx.strokeStyle = dark ? "#69d187" : "#2f5c3f";
    hCtx.lineWidth = 3;
    hCtx.strokeRect(276, 174, 88, 60);

    // Desks + agent sprites
    HQ_DESKS.forEach((d, i) => {
      const isSelected = i === activeAgentIdx;
      if (i !== 6) {
        hCtx.fillStyle = dark ? "#354059" : "#b58552";
        hCtx.fillRect(d.x - 28, d.y + 8, 56, 20);
        hCtx.fillStyle = dark ? "#4a597a" : "#cfa16d";
        hCtx.fillRect(d.x - 26, d.y + 10, 52, 12);
      }
      if (isSelected) {
        hCtx.strokeStyle = dark ? "#ffd35c" : "#2b7a3e";
        hCtx.lineWidth = 2.5;
        hCtx.strokeRect(d.x - 32, d.y - 28, 64, 62);
      }
      const bob = Math.round(Math.sin(townTime * 5 + i) * 2);
      drawSprite(hCtx, AGENTS[i].sprite, d.x, d.y - 4 + bob, 2.2, i >= 4);
      hCtx.font = '700 10.5px "Pixelify Sans", sans-serif';
      hCtx.fillStyle = dark ? "#f3f0e6" : "#1e241b";
      hCtx.textAlign = "center";
      hCtx.fillText(d.label, d.x, d.y + 39);
    });

    // Active flying message scroll between communicating agents!
    const h = HQ_HANDOFFS[hqStep];
    const a = HQ_DESKS[h.from];
    const b = HQ_DESKS[h.to];
    hCtx.strokeStyle = dark ? "rgba(240,184,73,0.45)" : "rgba(43,122,62,0.38)";
    hCtx.setLineDash([5, 4]);
    hCtx.lineWidth = 2;
    hCtx.beginPath();
    hCtx.moveTo(a.x, a.y - 4);
    hCtx.lineTo(b.x, b.y - 4);
    hCtx.stroke();
    hCtx.setLineDash([]);

    const px = a.x + (b.x - a.x) * hqPacketT;
    const py = (a.y - 4) + ((b.y - 4) - (a.y - 4)) * hqPacketT - Math.sin(hqPacketT * Math.PI) * 18;
    hCtx.fillStyle = "#ffd35c";
    hCtx.fillRect(Math.round(px - 7), Math.round(py - 5), 14, 10);
    hCtx.fillStyle = "#d9534f";
    hCtx.fillRect(Math.round(px - 2), Math.round(py - 2), 4, 4);

    // Mini crisp speech bubble above active speaker
    const shortMsg = h.msg.split(": ")[1] || h.msg;
    drawSpeechBubble(hCtx, a.x, a.y - 16, shortMsg.slice(0, 44) + (shortMsg.length > 44 ? "..." : ""), AGENTS[h.from].color, dark);
  }

  // =========================================================================
  // 6. INTERACTIVE 3D CREATIVE VECTOR SPACE OBSERVATORY (#vec-canvas)
  // =========================================================================
  const vecCv = $("#vec-canvas");
  const vCtx = vecCv.getContext("2d");

  const CREATIVES = [
    { id: 0, title: "Founder Demo + Social Proof Hook", bucket: "Evergreen Scaler", cls: "", color: "#3ecf7a", spend: "$12,855", poas: "2.59x", fc: "+$8,384", verd: "Holds up",
      desc: "High-margin video angle holding 3.41x ROAS across 30 days with minimal frequency decay.",
      rec: "Clone this angle into 2 fresh hooks for warm retargeting and save as PAUSED drafts.",
      pos: { joint: [0.62, 0.54, 0.45], sem: [0.55, 0.42, 0.52], perf: [0.78, 0.65, 0.30] }, r: 16, links: [1, 2] },
    { id: 1, title: "Dynamic Catalog · Best Sellers", bucket: "Evergreen Scaler", cls: "", color: "#3ecf7a", spend: "$8,420", poas: "2.48x", fc: "+$5,103", verd: "Holds up",
      desc: "Catalog carousel automatically excludes low-stock SKUs via Coinbear's live stock link.",
      rec: "Safe to raise budget +14% while SKU #04 and #09 hold 35+ days of inventory.",
      pos: { joint: [0.46, 0.48, 0.25], sem: [0.35, 0.56, 0.22], perf: [0.68, 0.58, 0.14] }, r: 14, links: [0, 3] },
    { id: 2, title: "UGC Unboxing · 15s Problem/Solve", bucket: "Evergreen Scaler", cls: "", color: "#3ecf7a", spend: "$6,190", poas: "2.18x", fc: "+$3,940", verd: "Holds up",
      desc: "Fast 3-second visual hook converts cold mobile traffic below target CPA.",
      rec: "Keep scaling steadily; test 2 new opening shots without changing the core script.",
      pos: { joint: [0.70, 0.30, 0.60], sem: [0.64, 0.32, 0.64], perf: [0.56, 0.42, 0.44] }, r: 12, links: [0] },
    { id: 3, title: "Bundle Offer Static · Clean Studio", bucket: "Steady Core", cls: "", color: "#7a7fff", spend: "$4,910", poas: "1.94x", fc: "+$2,410", verd: "Holds up",
      desc: "Reliable AOV lifter on warm audiences and broad Advantage+ Shopping.",
      rec: "Keep live as margin anchor; refresh border offer text before month-end promo.",
      pos: { joint: [0.18, 0.34, -0.18], sem: [0.12, 0.44, -0.24], perf: [0.30, 0.26, -0.10] }, r: 12, links: [1, 4] },
    { id: 4, title: "Comparison Chart · Us vs Generic", bucket: "Steady Core", cls: "", color: "#7a7fff", spend: "$3,210", poas: "1.82x", fc: "+$1,520", verd: "Gradual taper",
      desc: "Strong click-through on cold prospects; slight CPM rise over last 10 days.",
      rec: "Pair with customer quote overlay and queue as a fresh PAUSED test variant.",
      pos: { joint: [-0.05, 0.28, -0.35], sem: [-0.14, 0.35, -0.45], perf: [0.18, 0.14, -0.28] }, r: 11, links: [3] },
    { id: 5, title: "Flash Promo Countdown Reel", bucket: "Fast Burner", cls: "warn", color: "#f0a83a", spend: "$2,769", poas: "1.44x", fc: "+$410", verd: "Fast taper",
      desc: "Spiked fast in days 1-4, then frequency jumped to 3.8x and CPA drifted up.",
      rec: "Ensure promo end-date is locked so this ad stops automatically at midnight.",
      pos: { joint: [-0.34, -0.10, 0.48], sem: [-0.28, -0.18, 0.56], perf: [-0.25, -0.22, 0.42] }, r: 11, links: [6] },
    { id: 6, title: "Trend Audio Montage · 30s", bucket: "Fast Burner", cls: "warn", color: "#f0a83a", spend: "$1,840", poas: "1.28x", fc: "-$120", verd: "Fast taper",
      desc: "High thumbstop rate but weak purchase intent on landing page.",
      rec: "Swap generic ending for direct product demo + social proof block.",
      pos: { joint: [-0.48, -0.20, 0.32], sem: [-0.40, -0.25, 0.44], perf: [-0.42, -0.30, 0.22] }, r: 10, links: [5] },
    { id: 7, title: "Cold Static · Sold-Out SKU #14", bucket: "Below Break-Even", cls: "bad", color: "#ef6461", spend: "$2,075", poas: "0.92x", fc: "-$1,680", verd: "Below break-even",
      desc: "Losing cash on every click because Size M & L sold out on Shopify.",
      rec: "Sparkfox queued an immediate PAUSE recommendation in your 9am brief.",
      pos: { joint: [-0.68, -0.58, -0.42], sem: [-0.55, -0.50, -0.54], perf: [-0.78, -0.68, -0.38] }, r: 12, links: [8] },
    { id: 8, title: "Generic Lifestyle Photo · Old Copy", bucket: "Below Break-Even", cls: "bad", color: "#ef6461", spend: "$1,120", poas: "0.84x", fc: "-$816", verd: "Below break-even",
      desc: "Zero product clarity in first 2 seconds and outdated seasonal copy.",
      rec: "Pause and recycle spend into top Evergreen Scaler cluster.",
      pos: { joint: [-0.56, -0.64, -0.20], sem: [-0.66, -0.54, -0.28], perf: [-0.64, -0.72, -0.15] }, r: 10, links: [7] },
    { id: 9, title: "WHITE-SPACE GAP: 20s Founder FAQ + Proof", bucket: "White-Space Opportunity", cls: "gap", color: "#e8c547", spend: "$0 (Untested)", poas: "Est. 2.45x", fc: "+$4,200", verd: "High upside",
      desc: "Empty high-profit neighborhood adjacent to your top scalers where zero ads are running yet.",
      rec: "Brushcat drafted a ready script + shot list grounded in your verified Brand Brain reviews.",
      pos: { joint: [0.58, 0.68, -0.34], sem: [0.52, 0.64, -0.30], perf: [0.74, 0.72, -0.24] }, r: 15, links: [0, 1], isGap: true },
  ];

  let vecSpace = "joint";
  let vecYaw = 0.55;
  let vecPitch = 0.28;
  let vecDragging = false;
  let vecLast = { x: 0, y: 0 };
  let selectedCreative = 0;
  let projectedNodes = [];

  function selectCreative(idx) {
    selectedCreative = idx;
    const c = CREATIVES[idx];
    const badge = $("#vi-badge");
    badge.textContent = c.bucket;
    badge.className = "vec-badge" + (c.cls ? " " + c.cls : "");
    $("#vi-title").textContent = c.title;
    $("#vi-desc").textContent = c.desc;
    $("#vi-spend").textContent = c.spend;
    $("#vi-poas").textContent = c.poas;
    $("#vi-fc").textContent = c.fc;
    $("#vi-verd").textContent = c.verd;
    $("#vi-rec").textContent = c.rec;
  }
  selectCreative(0);

  $$("[data-space]").forEach((btn) => {
    btn.addEventListener("click", () => {
      vecSpace = btn.dataset.space;
      $$("[data-space]").forEach((b) => b.classList.toggle("on", b === btn));
    });
  });

  vecCv.addEventListener("pointerdown", (e) => {
    vecDragging = true;
    vecLast = { x: e.clientX, y: e.clientY };
    vecCv.setPointerCapture(e.pointerId);
  });
  vecCv.addEventListener("pointermove", (e) => {
    if (!vecDragging) return;
    vecYaw += (e.clientX - vecLast.x) * 0.008;
    vecPitch = Math.max(-1.0, Math.min(1.0, vecPitch + (e.clientY - vecLast.y) * 0.008));
    vecLast = { x: e.clientX, y: e.clientY };
  });
  vecCv.addEventListener("pointerup", () => { vecDragging = false; });
  vecCv.addEventListener("click", (e) => {
    const r = vecCv.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * vecCv.width;
    const my = ((e.clientY - r.top) / r.height) * vecCv.height;
    let best = -1, bestD = 26;
    projectedNodes.forEach((n) => {
      const d = Math.hypot(mx - n.sx, my - n.sy);
      if (d < bestD) { bestD = d; best = n.id; }
    });
    if (best >= 0) selectCreative(best);
  });

  function proj3D(x, y, z) {
    const cy = Math.cos(vecYaw), sy = Math.sin(vecYaw);
    const cp = Math.cos(vecPitch), sp = Math.sin(vecPitch);
    const rx = x * cy - z * sy;
    const rz1 = x * sy + z * cy;
    const ry = y * cp - rz1 * sp;
    const rz = y * sp + rz1 * cp;
    const scale = 300 / (3.1 - rz);
    return { sx: vecCv.width / 2 + rx * scale * 1.45, sy: vecCv.height / 2 - ry * scale * 1.15, z: rz, scale };
  }

  function drawVectorMap(dt) {
    if (!vecDragging && !reduce) vecYaw += dt * 0.18;
    const dark = isDark;
    vCtx.clearRect(0, 0, vecCv.width, vecCv.height);

    // Subtle observatory grid backdrop
    vCtx.fillStyle = dark ? "#0f1524" : "#f7f4ea";
    vCtx.fillRect(0, 0, vecCv.width, vecCv.height);

    // 3D wireframe bounding cube
    const corners = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1],  [1, -1, 1],  [1, 1, 1],  [-1, 1, 1],
    ].map(([x, y, z]) => proj3D(x * 0.85, y * 0.85, z * 0.85));
    const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    vCtx.strokeStyle = dark ? "rgba(140, 165, 210, 0.22)" : "rgba(45, 59, 41, 0.16)";
    vCtx.lineWidth = 1.25;
    edges.forEach(([a, b]) => {
      vCtx.beginPath();
      vCtx.moveTo(corners[a].sx, corners[a].sy);
      vCtx.lineTo(corners[b].sx, corners[b].sy);
      vCtx.stroke();
    });

    // Axis labels
    const axX = proj3D(1.02, -0.85, -0.85);
    const axY = proj3D(-0.85, 1.02, -0.85);
    const axZ = proj3D(-0.85, -0.85, 1.02);
    vCtx.font = '600 11px "JetBrains Mono", monospace';
    vCtx.fillStyle = dark ? "#8fa2c4" : "#5e6a58";
    vCtx.textAlign = "center";
    vCtx.fillText(vecSpace === "sem" ? "HOOK SIMILARITY" : "PROFIT / POAS", axX.sx, axX.sy);
    vCtx.fillText(vecSpace === "perf" ? "SCALE DURABILITY" : "VISUAL DNA", axY.sx, axY.sy);
    vCtx.fillText("FATIGUE CURVE", axZ.sx, axZ.sy);

    // Project all creative nodes
    projectedNodes = CREATIVES.map((c) => {
      const [x, y, z] = c.pos[vecSpace] || c.pos.joint;
      const p = proj3D(x, y, z);
      return { ...c, ...p };
    });

    // Draw similarity arcs
    vCtx.lineWidth = 1.4;
    projectedNodes.forEach((n) => {
      (n.links || []).forEach((tid) => {
        const t = projectedNodes.find((x) => x.id === tid);
        if (!t || tid < n.id) return;
        vCtx.strokeStyle = n.isGap || t.isGap
          ? "rgba(232, 197, 71, 0.45)"
          : (dark ? "rgba(140, 170, 220, 0.25)" : "rgba(45, 59, 41, 0.18)");
        vCtx.beginPath();
        vCtx.moveTo(n.sx, n.sy);
        vCtx.lineTo(t.sx, t.sy);
        vCtx.stroke();
      });
    });

    // Depth-sort back to front & draw glowing orbs
    const sorted = [...projectedNodes].sort((a, b) => a.z - b.z);
    sorted.forEach((n) => {
      const rad = Math.max(7, n.r * (0.78 + (n.z + 1) * 0.22));
      const sel = n.id === selectedCreative;
      if (n.isGap) {
        const pulse = rad + 6 + Math.sin(townTime * 4) * 4;
        vCtx.strokeStyle = "rgba(232, 197, 71, 0.65)";
        vCtx.lineWidth = 2;
        vCtx.beginPath();
        vCtx.arc(n.sx, n.sy, pulse, 0, Math.PI * 2);
        vCtx.stroke();
      }
      if (sel) {
        vCtx.strokeStyle = dark ? "#ffffff" : "#1e241b";
        vCtx.lineWidth = 3;
        vCtx.beginPath();
        vCtx.arc(n.sx, n.sy, rad + 5, 0, Math.PI * 2);
        vCtx.stroke();
      }
      vCtx.fillStyle = n.color;
      vCtx.beginPath();
      vCtx.arc(n.sx, n.sy, rad, 0, Math.PI * 2);
      vCtx.fill();
      // Specular pixel dot
      vCtx.fillStyle = "rgba(255,255,255,0.65)";
      vCtx.fillRect(Math.round(n.sx - rad * 0.35), Math.round(n.sy - rad * 0.35), 4, 4);

      if (sel || n.isGap) {
        vCtx.font = '700 11px "IBM Plex Sans", sans-serif';
        vCtx.fillStyle = dark ? "#f3f0e6" : "#1e241b";
        vCtx.textAlign = "center";
        vCtx.fillText(n.isGap ? "White-Space Gap" : n.title.split("·")[0].trim(), n.sx, n.sy - rad - 9);
      }
    });
  }

  // =========================================================================
  // 7. 9AM FOUNDER TURN RPG ENCOUNTER + SLACK / EMAIL / MS TEAMS
  // =========================================================================
  renderSpriteToCanvas($("#enc-foe-canvas"), "leak", 4);
  renderSpriteToCanvas($("#enc-hero-canvas"), "atlas", 4, true);

  const COMMS_DATA = {
    slack: {
      to: "#founder-daily · Pipwing Comms Agent",
      html: `<strong>Morning Profit Brief · Yesterday +$1,520 net after ads</strong>
        Store sales $5,140 &middot; Blended MER 5.14x &middot; 2 moves waiting for your yes:
        <ul>
          <li><b>Pause</b> Cold Ad on SKU #14 (sold out) &rarr; saves <b>$1,680/wk</b></li>
          <li><b>Scale +14%</b> Evergreen Prospecting (3.41x vs 1.80x b/e) &rarr; <b>+$1,030/wk</b></li>
        </ul>
        Reply <code>approve 1, 2</code> or tap Yes in Console. 1-click undo anytime.`,
    },
    email: {
      to: "To: founder@yourbrand.com · Subject: 9am Profit Brief (+$2,710/wk)",
      html: `<strong>Good morning! Here are today's 2 highest-profit moves.</strong>
        All 8 sources reconciled cleanly at 7:05am (0 stockout leaks missed):
        <ul>
          <li><b>1. Pause Sold-Out Ad</b> &mdash; Size M/L hit 0 units on Shopify. Stops $240/day bleed.</li>
          <li><b>2. Scale Winner +14%</b> &mdash; Simulator forecasts 30d stability with zero fatigue spike.</li>
        </ul>
        Tap <b>Approve</b> or reply directly to this email. Nothing goes live without your yes.`,
    },
    teams: {
      to: "MS Teams · Growth Command Channel",
      html: `<strong>Atlas AI Adaptive Card · Role-Routed Morning Actions</strong>
        Founder sees P&amp;L &amp; Top 2 &middot; Meta Buyer receives leak details &middot; Creative Ops receives 3D hooks:
        <ul>
          <li><b>Meta Guardrail:</b> 72h New-Ad Shield active on 4 newly launched ads</li>
          <li><b>Drafts Ready:</b> 2 new PAUSED campaign drafts awaiting team review</li>
        </ul>
        One-tap <b>Approve</b> or <b>1-Click Undo</b> right inside Microsoft Teams.`,
    },
  };

  function setCommsTab(ch) {
    const d = COMMS_DATA[ch] || COMMS_DATA.slack;
    $$("[data-ch]").forEach((b) => b.classList.toggle("on", b.dataset.ch === ch));
    $("#cm-to").textContent = d.to;
    $("#cm-msg").innerHTML = d.html;
  }
  $$("[data-ch]").forEach((b) => b.addEventListener("click", () => setCommsTab(b.dataset.ch)));

  $$("[data-act]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.dataset.act;
      const leakBar = $("#enc-leak-bar");
      const leakSub = $("#enc-leak-sub");
      const profBar = $("#enc-profit-bar");
      const profSub = $("#enc-profit-sub");
      const prompt = $("#enc-prompt");

      if (act === "approve") {
        leakBar.style.width = "0%";
        leakSub.textContent = "PAUSED safely! $0/day wasted spend";
        profBar.style.width = "100%";
        profSub.textContent = "+$47,247 / mo · +$1,680/wk restored!";
        prompt.innerHTML = "<b>Super effective! Leak paused cleanly.</b>Sparkfox paused the sold-out SKU ad and logged a 1-click undo receipt. Your bank profit just jumped +$1,680/wk.";
      } else if (act === "proof") {
        prompt.innerHTML = "<b>Verified Proof (2 Sources Tied Out):</b>Shopify reports 0 units in Size M/L for SKU #14. Meta spent $240 yesterday at 0.92x POAS. Starlynx forecasts zero profit loss from pausing.";
      } else if (act === "comms") {
        const order = ["slack", "email", "teams"];
        const cur = $("[data-ch].on")?.dataset.ch || "slack";
        const next = order[(order.indexOf(cur) + 1) % order.length];
        setCommsTab(next);
        prompt.innerHTML = `<b>Pipwing delivered to ${next.toUpperCase()}!</b>Your Founder, Meta Buyer, and Creative Ops each received their role-scoped brief with zero spreadsheet clutter.`;
      } else if (act === "undo") {
        leakBar.style.width = "100%";
        leakSub.textContent = "Restored to previous state (1-Click Undo)";
        profBar.style.width = "82%";
        profSub.textContent = "+$45,567 / mo · 72h Shield Active";
        prompt.innerHTML = "<b>1-Click Undo confirmed!</b>Every approved move is logged and reversible in one tap. Atlas never changes live ads without your explicit yes.";
      }
    });
  });

  // =========================================================================
  // 8. REAL CONSOLE OS SCREEN SWITCHER (AUTO DAY / NIGHT) + LIGHTBOX
  // =========================================================================
  const SCREENS = [
    {
      slug: "brand-overview",
      title: "Know if your brand made money in 5 seconds",
      desc: "Total store sales, all ad spend, blended MER, gross profit, and bankable profit after every ad in one clean screen.",
      facts: [["Store Sales", "$153K"], ["Blended MER", "5.14x"], ["Profit After Ads", "+$45,567"]],
      alt: "Overall Brand screen showing store sales, ad spend, MER, and profit after ads",
    },
    {
      slug: "actions",
      title: "Approve the day's best moves in two minutes",
      desc: "Ranked pause, scale, and leak-guard moves with exact dollars at stake, 72-hour new-ad protection, and one-click undo.",
      facts: [["Top Move", "+$1,030"], ["Protection", "72h new-ad shield"], ["Control", "1-click undo"]],
      alt: "Morning approval queue with ranked scale and pause calls",
    },
    {
      slug: "profit",
      title: "Spot which campaigns grow profit and which bleed cash",
      desc: "See every campaign's real profit after costs, diagnose sudden drops in seconds, and shut down ads losing money on every order.",
      facts: [["Net Ad Profit", "+$16,247"], ["Break-Even", "1.80x"], ["Clarity", "Drop diagnosis"]],
      alt: "Campaign profitability screen showing net profit after ads",
    },
    {
      slug: "stock",
      title: "Reorder best-sellers on time and protect cash",
      desc: "Clear order-by dates, cash needed for your next PO, and automatic flags whenever ads still spend on sold-out sizes.",
      facts: [["Order Now", "14 items"], ["Cash Planned", "$174K"], ["Savings", "Zero dead spend"]],
      alt: "Stock and reorder screen with order-by dates and cash needed",
    },
    {
      slug: "flows",
      title: "Turn first-time buyers into high-margin repeat orders",
      desc: "Ten welcome, cart-recovery, reorder, and win-back flows written in your voice as ready drafts so you never pay twice for the same customer.",
      facts: [["Flows", "10 ready"], ["Channels", "Email · SMS · WhatsApp"], ["Outcome", "Free repeat sales"]],
      alt: "Retention flows builder showing welcome and repeat-order timing",
    },
    {
      slug: "brandbrain",
      title: "Keep every ad, email, and page unmistakably on-brand",
      desc: "Your brand story, tone, concept spend map, and verified product facts live together so your team ships creative twice as fast.",
      facts: [["Voice", "Always yours"], ["Clarity", "Concept spend"], ["Outcome", "Zero generic copy"]],
      alt: "Brand Brain screen showing tone, colors, and verified claim rules",
    },
  ];

  let curScreenIdx = 0;
  function updatePicture(picEl, folder, slug, altText) {
    const srcEl = $("source", picEl);
    const imgEl = $("img", picEl);
    srcEl.srcset = `/d2c/shots/${folder}/${slug}-800.avif 800w, /d2c/shots/${folder}/${slug}-1200.avif 1200w, /d2c/shots/${folder}/${slug}-1600.avif 1600w`;
    imgEl.src = `/d2c/shots/${folder}/${slug}-1200.webp`;
    imgEl.srcset = `/d2c/shots/${folder}/${slug}-800.webp 800w, /d2c/shots/${folder}/${slug}-1200.webp 1200w, /d2c/shots/${folder}/${slug}-1600.webp 1600w`;
    if (altText !== null) imgEl.alt = altText;
  }

  function setScreen(idx) {
    curScreenIdx = idx;
    const s = SCREENS[idx];
    $$("#scr-pills .w-pill-btn").forEach((b, i) => b.classList.toggle("on", i === idx));
    $("#scr-title").textContent = s.title;
    $("#scr-desc").textContent = s.desc;
    $("#scr-facts").innerHTML = s.facts.map(([k, v]) => `<span class="scr-fact"><b>${k}</b> ${v}</span>`).join("");
    updatePicture($("#scr-pic-light"), "v2-light", s.slug, s.alt);
    updatePicture($("#scr-pic-dark"), "v2", s.slug, "");
  }

  $$("#scr-pills .w-pill-btn").forEach((b) => {
    b.addEventListener("click", () => setScreen(Number(b.dataset.idx)));
  });

  const lbx = $("#w-lbx");
  const lbxImg = $("#w-lbx-img");
  function syncScreenLightboxSrc() {
    const lbxEl = $("#w-lbx");
    const imgEl = $("#w-lbx-img");
    if (!lbxEl || !lbxEl.open || !imgEl) return;
    const s = SCREENS[curScreenIdx];
    const folder = isDark ? "v2" : "v2-light";
    imgEl.src = `/d2c/shots/${folder}/${s.slug}-2296.webp`;
    imgEl.alt = s.alt;
  }
  $("#scr-shot-btn").addEventListener("click", () => {
    const s = SCREENS[curScreenIdx];
    const folder = isDark ? "v2" : "v2-light";
    lbxImg.src = `/d2c/shots/${folder}/${s.slug}-2296.webp`;
    lbxImg.alt = s.alt;
    lbx.showModal();
  });
  $("#w-lbx-x").addEventListener("click", () => lbx.close());
  lbx.addEventListener("click", (e) => { if (e.target === lbx) lbx.close(); });

  // =========================================================================
  // 9. SINGLE UNIFIED ANIMATION LOOP (PAUSES CLEANLY WHEN TAB HIDDEN)
  // =========================================================================
  let lastTs = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (!document.hidden) {
      drawTown(dt);
      drawHq(dt);
      drawVectorMap(dt);
    }
    requestAnimationFrame(tick);
  }
  drawTown(0);
  drawHq(0);
  drawVectorMap(0);
  requestAnimationFrame(tick);
})();
