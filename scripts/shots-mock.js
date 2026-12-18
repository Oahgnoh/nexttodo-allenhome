// The mock host `nt` injected in front of the built pages for screenshots: the global the app
// provides — theme variables, `nt.data()`, `nt.storage`, the row/switch/segmented controls — plus
// a deterministic year of completions (about 220 active days, an 18-day streak ending today, 6
// done today, 2 overdue, 2 due today) so every shot draws the same numbers.
// Query: style, heatStyle, ov (0/1), heat (0/1), osimple, dark, glass, lang, w, mode, pal, page.
(function () {
  var q = new URLSearchParams(location.search);
  var W = Number(q.get("w")) || 900;
  var dark = q.get("dark") === "1";
  var glass = q.get("glass") === "1";
  var pageBg = glass
    ? dark
      ? "linear-gradient(135deg,#16211c,#1c1a28 50%,#101a22)"
      : "linear-gradient(135deg,#e8f3ec,#f7e9ef 50%,#e6eef7)"
    : "var(--nt-surface)";
  var vars = glass
    ? dark
      ? "--nt-surface:transparent;--nt-group:rgba(30,36,40,.56);--nt-surface-high:rgba(40,44,50,.82);" +
        "--nt-text:#dee4df;--nt-text-variant:#bfc9c2;--nt-radius:24px;" +
        "--nt-card-backdrop:blur(20px) saturate(1.8);" +
        "--nt-card-edge:inset 0 1px 0 rgba(255,255,255,.18), inset 0 0 0 .5px rgba(255,255,255,.1);"
      : "--nt-surface:transparent;--nt-group:rgba(255,255,255,.56);--nt-surface-high:rgba(255,255,255,.82);" +
        "--nt-text:#171d1a;--nt-text-variant:#404944;--nt-radius:24px;" +
        "--nt-card-backdrop:blur(20px) saturate(1.8);" +
        "--nt-card-edge:inset 0 1px 0 rgba(255,255,255,.95), inset 0 0 0 .5px rgba(255,255,255,.7);"
    : "--nt-surface:" + (dark ? "#0f1512" : "#f5fbf6") + ";" +
      "--nt-group:" + (dark ? "#1b211e" : "#ffffff") + ";" +
      "--nt-surface-high:" + (dark ? "#2a302d" : "#e4eae5") + ";" +
      "--nt-text:" + (dark ? "#dee4df" : "#171d1a") + ";" +
      "--nt-text-variant:" + (dark ? "#bfc9c2" : "#404944") + ";" +
      "--nt-radius:14px;--nt-card-backdrop:none;--nt-card-edge:none;";

  var st = document.createElement("style");
  st.textContent = [
    ":root{",
    vars,
    "--nt-space:16px;",
    "--nt-primary:#1f8a5f;",
    '--nt-font:"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif;',
    "}",
    "html,body{margin:0;padding:0;width:" + W + "px;background:" + pageBg + ";}",
    "main .group{background:var(--nt-group);border-radius:var(--nt-radius,14px);overflow:hidden;}",
    "main .group > nt-row + nt-row{border-top:1px solid rgba(0,0,0,.07);}",
    "nt-segmented option.is-on{background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.12);}",
  ].join("");
  document.head.appendChild(st);

  function ymd(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function shift(n) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + n);
    return d;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var today = ymd(new Date());
  var tasks = [];
  var n = 0;
  function id() { n += 1; return "t" + n; }

  // Two overdue, two due today, six finished today.
  tasks.push({ id: id(), folder_id: "f1", status: "ready", due: { date: ymd(shift(-7)) } });
  tasks.push({ id: id(), folder_id: "f1", status: "ready", due: { date: ymd(shift(-2)) } });
  tasks.push({ id: id(), folder_id: "f1", status: "ready", due: { date: today } });
  tasks.push({ id: id(), folder_id: "f1", status: "ready", due: { date: today } });
  for (var i = 0; i < 6; i++) {
    var done = shift(0);
    done.setHours(10 + i, 15, 0, 0);
    tasks.push({ id: id(), folder_id: "f1", status: "done", done_at: done.getTime(), due: { date: today } });
  }
  // The repeating task the heatmap records belong to; never due, never ready.
  tasks.push({ id: "rep", folder_id: "f1", status: "dropped" });

  var rng = mulberry32(20261218);
  var completions = [];
  // Today: 6.
  for (var k = 0; k < 6; k++) completions.push({ task_id: "rep", done: today });
  // The year before: about 55% of days active, 1–9 per active day; the 17 days before today are
  // always active (an 18-day streak with today).
  for (var off = -364; off <= -1; off++) {
    var streakDay = off >= -17;
    if (!streakDay && rng() >= 0.56) continue;
    var x = rng();
    var c = x < 0.3 ? 1 : x < 0.56 ? 2 : x < 0.76 ? 3 : x < 0.88 ? 5 : 7 + Math.floor(rng() * 3);
    if (streakDay && c < 2) c = 2;
    for (var j = 0; j < c; j++) completions.push({ task_id: "rep", done: ymd(shift(off)) });
  }

  var data = {
    user: { id: "me" },
    folders: [{ id: "f1", parent_id: null, owner_id: "me" }],
    tasks: tasks,
    completions: completions,
    dependencies: [],
    shares: [],
    people: [],
    attachments: [],
  };

  var store = {
    "home.style": q.get("style") || "tiles",
    "home.showOverview": q.get("ov") !== "0",
    "home.showHeatmap": q.get("heat") !== "0",
    "home.overviewSimple": q.get("osimple") === "1",
    "home.heatStyle": q.get("heatStyle") || "detail",
    "home.heatMode": q.get("mode") || "year",
    "home.heatPalette": q.get("pal") || "pine",
  };

  window.nt = {
    context: {
      plugin: "oahgnoh/nexttodo-home-overview",
      place: q.get("page") === "settings" ? "settings" : "page",
      id: "home",
      user: "me",
      language: q.get("lang") === "en" ? "en" : "zh",
      theme: { base: dark ? "dark" : "light", controls: dark ? "dark" : "light", dark: dark },
      layout: W >= 700 ? "wide" : "narrow",
      can: {
        notify: false, notifyActions: false, notifyWindow: false,
        paste: false, share: false, vibrate: false, keepAwake: false,
      },
    },
    on: function () { return function () {}; },
    data: function () { return Promise.resolve(data); },
    apply: function () { return Promise.resolve(); },
    undo: function () { return Promise.resolve(null); },
    id: function () { return "00000000-0000-0000-0000-000000000001"; },
    storage: {
      get: function (key) { return Promise.resolve(store[key]); },
      set: function (key, value) { store[key] = value; return Promise.resolve(); },
      remove: function (key) { delete store[key]; return Promise.resolve(); },
      keys: function () { return Promise.resolve(Object.keys(store)); },
    },
    badges: { set: function () { return Promise.resolve(); }, list: function () { return Promise.resolve([]); } },
    marks: {
      set: function () { return Promise.resolve(); },
      list: function () { return Promise.resolve([]); },
      remove: function () { return Promise.resolve(); },
    },
    ui: {
      choose: function () { return Promise.resolve(undefined); },
      dialog: function () { return Promise.resolve(undefined); },
      notify: function () { return Promise.resolve(); },
      toast: function () { return Promise.resolve(); },
    },
  };

  // Report the drawn height in the title so the shooter can crop exactly.
  function measure() {
    var b = document.body;
    var h = b ? Math.max(b.scrollHeight || 0, b.getBoundingClientRect().height || 0) : 0;
    document.title = "H" + Math.ceil(h);
  }
  window.addEventListener("load", function () {
    requestAnimationFrame(function () { requestAnimationFrame(measure); });
    setTimeout(measure, 250);
    setTimeout(measure, 900);
  });

  // The host controls the settings page builds its rows from (same look as the old harness).
  function shadow(host, html) {
    var sr = host.attachShadow({ mode: "open" });
    sr.innerHTML = html;
    return sr;
  }
  if (!customElements.get("nt-row")) {
    customElements.define("nt-row", class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return;
        shadow(this, [
          "<style>",
          ":host{display:block;font-family:var(--nt-font);color:var(--nt-text);}",
          ".row{display:flex;align-items:center;gap:12px;min-height:52px;padding:11px 16px;}",
          ".main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:15px;line-height:1.35;}",
          "::slotted([slot=sub]){font-size:13px;line-height:1.5;color:var(--nt-text-variant);font-weight:400;}",
          ".end{flex:none;display:flex;align-items:center;gap:12px;}",
          "</style>",
          '<div class="row"><div class="main"><slot></slot><slot name="sub"></slot></div>',
          '<div class="end"><slot name="end"></slot></div></div>',
        ].join(""));
      }
    });
  }
  if (!customElements.get("nt-switch")) {
    customElements.define("nt-switch", class extends HTMLElement {
      static get observedAttributes() { return ["checked"]; }
      get checked() { return this.hasAttribute("checked"); }
      set checked(v) { this.toggleAttribute("checked", !!v); }
      connectedCallback() {
        if (this.shadowRoot) return;
        var sr = shadow(this, [
          "<style>",
          ":host{display:inline-block;cursor:pointer;}",
          ".track{width:51px;height:31px;border-radius:999px;background:#d7dcd8;position:relative;transition:background .15s;}",
          ":host([checked]) .track{background:var(--nt-primary, #1f8a5f);}",
          ".knob{position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:left .15s;}",
          ":host([checked]) .knob{left:22px;}",
          "</style>",
          '<div class="track"><div class="knob"></div></div>',
        ].join(""));
        sr.querySelector(".track").addEventListener("click", () => {
          this.checked = !this.checked;
          this.dispatchEvent(new Event("change"));
        });
      }
    });
  }
  if (!customElements.get("nt-segmented")) {
    customElements.define("nt-segmented", class extends HTMLElement {
      get value() {
        var on = this.querySelector("option.is-on") || this.querySelector("option");
        return on ? on.value : "";
      }
      set value(v) {
        for (const o of this.querySelectorAll("option")) o.classList.toggle("is-on", o.value === v);
      }
      connectedCallback() {
        if (this.dataset.ready) return;
        this.dataset.ready = "1";
        this.style.cssText = "display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:9px;background:#e7ebe8;font-family:var(--nt-font);font-size:14px;";
        for (const o of this.querySelectorAll("option")) {
          o.style.cssText = "padding:6px 13px;border-radius:7px;cursor:pointer;list-style:none;color:var(--nt-text);line-height:1.3;";
          o.addEventListener("click", () => {
            this.value = o.value;
            this.dispatchEvent(new Event("change"));
          });
        }
        this.value = this.value;
      }
    });
  }
})();
