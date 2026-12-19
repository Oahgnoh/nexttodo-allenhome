// The mock host `nt` injected in front of the built pages for screenshots: the global the app
// provides — theme variables, `nt.data()`, `nt.storage`, the row/switch/segmented controls — plus
// a deterministic year of completions (about 220 active days, an 18-day streak ending today, 6
// done today, 3 overdue, 1 due today, 1 blocked, 16 due over the next 7 days, 18 done this week
// against 12 by the same point last week on a Friday; the last 30 days spread over four
// top-level folders, the busiest being 工作 through its 汇报 subfolder) so every shot draws the
// same numbers. Folders carry preset colours (工作 blue, 生活 orange, 项目 purple, 财务 green; set
// fcol=0 for uncoloured fallbacks), and `empty=1` clears tasks and completions for empty states.
// Query: care/next/week/projects/month (0/1), dark, glass, lang, w, mode (rolling/year),
// style (year/months), palette (amber/gold/ocean/mint/violet/rose), tab (cards/heat),
// order (comma-separated card ids), fcol (0/1), empty (0/1), canShare (1), openCard (1),
// page, stab (heat).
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

  // Folder presets, as the host exposes them: --nt-color-<name>, taken from NextTodo's own presets and
  // kept readable on the page (light ones darkened, dark ones lightened a touch) as the app does.
  var PRESET_LIGHT = { red: "#f52027", orange: "#fb7c05", amber: "#ec9e00", yellow: "#beb10d", lime: "#86bf05", green: "#05b047", teal: "#0eb09e", cyan: "#03b5e4", blue: "#2071f3", indigo: "#5e44e6", purple: "#a23de4", pink: "#f43d99", brown: "#8c5c3a", gray: "#868686" };
  var PRESET_DARK = { red: "#f52027", orange: "#fb7c05", amber: "#f1a201", yellow: "#e5d513", lime: "#96d507", green: "#05b047", teal: "#0eb09e", cyan: "#03b5e4", blue: "#2071f3", indigo: "#6750e7", purple: "#a23de4", pink: "#f43d99", brown: "#8e6040", gray: "#868686" };
  var presets = dark ? PRESET_DARK : PRESET_LIGHT;
  var colorVars = Object.keys(presets).map(function (k) { return "--nt-color-" + k + ":" + presets[k] + ";"; }).join("");

  // Section switcher colours for the mock's own segmented control, matching light, dark and glass.
  var segVars = glass
    ? dark
      ? "--mock-seg-track:rgba(255,255,255,.12);--mock-seg-on:rgba(255,255,255,.24);"
      : "--mock-seg-track:rgba(0,0,0,.06);--mock-seg-on:rgba(255,255,255,.85);"
    : dark
      ? "--mock-seg-track:rgba(255,255,255,.1);--mock-seg-on:#333b37;"
      : "--mock-seg-track:rgba(23,29,26,.08);--mock-seg-on:#ffffff;";

  var st = document.createElement("style");
  st.textContent = [
    ":root{",
    vars,
    colorVars,
    segVars,
    "--nt-space:16px;",
    "--nt-primary:#1f8a5f;",
    '--nt-font:"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif;',
    "}",
    "html,body{margin:0;padding:0;width:" + W + "px;background:" + pageBg + ";}",
    "main .group{background:var(--nt-group);border-radius:var(--nt-radius,14px);overflow:hidden;}",
    "main .group > nt-row + nt-row{border-top:1px solid rgba(0,0,0,.07);}",
    "nt-segmented{color:var(--nt-text);}",
    "nt-segmented option{color:var(--nt-text-variant);list-style:none;}",
    "nt-segmented option.is-on{background:var(--mock-seg-on);color:var(--nt-text);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.14);}",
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

  // Needs attention: three overdue, one due today, one waiting on a prerequisite.
  tasks.push({ id: id(), folder_id: "f4", title: "提交季度报销单", status: "ready", due: { date: ymd(shift(-12)) } });
  tasks.push({ id: id(), folder_id: "f1", title: "回复供应商报价邮件", status: "ready", due: { date: ymd(shift(-3)) } });
  tasks.push({ id: id(), folder_id: "f2", title: "续签房租合同", status: "ready", due: { date: ymd(shift(-1)) } });
  tasks.push({ id: id(), folder_id: "f2", title: "完成体检预约", status: "ready", due: { date: today } });
  tasks.push({ id: id(), folder_id: "f3", title: "发布 v1.4 版本说明", status: "waiting" });
  // Future 7 days (from tomorrow): 3, 1, 5, 0, 2, 4, 1 — 16 in all; the fifth day has none.
  var FUTURE = [3, 1, 5, 0, 2, 4, 1];
  for (var d = 1; d <= 7; d++) {
    for (var k = 0; k < FUTURE[d - 1]; k++) {
      tasks.push({ id: id(), folder_id: "f1", title: "未来待办 " + d + "-" + (k + 1), status: "ready", due: { date: ymd(shift(d)) } });
    }
  }
  // Six finished today (their done_at is what every card counts today),
  // across the four top-level folders.
  var TODAY_FOLDERS = ["f1", "f2", "f1a", "f3", "f4", "f2"];
  for (var i = 0; i < 6; i++) {
    var done = shift(0);
    done.setHours(10 + i, 15, 0, 0);
    tasks.push({ id: id(), folder_id: TODAY_FOLDERS[i], title: "今日完成 " + (i + 1), status: "done", done_at: done.getTime(), due: { date: today } });
  }
  // The repeating tasks the heatmap records belong to; never due, never ready. `rep` sits in
  // the 汇报 subfolder so project focus can be seen rolling it up into 工作.
  tasks.push({ id: "rep", folder_id: "f1a", status: "dropped" });
  tasks.push({ id: "rep2", folder_id: "f2", status: "dropped" });
  tasks.push({ id: "rep3", folder_id: "f3", status: "dropped" });
  tasks.push({ id: "rep4", folder_id: "f4", status: "dropped" });

  var rng = mulberry32(20261218);
  // A second stream picks which folder each recorded completion belongs to — about 48% 工作,
  // 26% 生活, 16% 项目 and 10% 财务 — so the last 30 days have a clear top three and an "other".
  var rngFolder = mulberry32(20261219);
  function pickTask() {
    var x = rngFolder();
    return x < 0.48 ? "rep" : x < 0.74 ? "rep2" : x < 0.9 ? "rep3" : "rep4";
  }
  var completions = [];
  // Monday = 0 .. Sunday = 6 for today; this week and last week are set exactly below so the
  // "This week" card shows a steady comparison (on a Friday: 18 this week vs. 12 last week, +50%).
  var dowMon = (new Date().getDay() + 6) % 7;
  var thisWeekStart = -dowMon;
  var lastWeekStart = thisWeekStart - 7;
  // Today's six completions come from the six tasks finished today, not from extra records.
  // The year before: about 55% of days active, 1–9 per active day; the 17 days before today are
  // always active (an 18-day streak with today).
  for (var off = -364; off <= -1; off++) {
    if (off >= lastWeekStart) continue;
    var streakDay = off >= -17;
    if (!streakDay && rng() >= 0.56) continue;
    var x = rng();
    var c = x < 0.3 ? 1 : x < 0.56 ? 2 : x < 0.76 ? 3 : x < 0.88 ? 5 : 7 + Math.floor(rng() * 3);
    if (streakDay && c < 2) c = 2;
    for (var j = 0; j < c; j++) completions.push({ task_id: pickTask(), done: ymd(shift(off)) });
  }
  // This week before today: 4, 2, 5, 1 … (Monday first), so a Friday reads 18 done.
  var CUR = [4, 2, 5, 1, 3, 2, 1];
  for (var i = 0; i < dowMon; i++) {
    for (var k = 0; k < CUR[i]; k++) completions.push({ task_id: pickTask(), done: ymd(shift(thisWeekStart + i)) });
  }
  // All of last week: 3, 2, 1, 4, 2 by Friday (12 by the same point), then 1 and 2 at the weekend.
  var LAST = [3, 2, 1, 4, 2, 1, 2];
  for (var i = 0; i < 7; i++) {
    for (var k = 0; k < LAST[i]; k++) completions.push({ task_id: pickTask(), done: ymd(shift(lastWeekStart + i)) });
  }

  var colored = q.get("fcol") !== "0";
  var data = {
    user: { id: "me" },
    folders: [
      { id: "f1", parent_id: null, name: "工作", owner_id: "me", color: colored ? "blue" : null },
      { id: "f2", parent_id: null, name: "生活", owner_id: "me", color: colored ? "orange" : null },
      { id: "f3", parent_id: null, name: "项目", owner_id: "me", color: colored ? "purple" : null },
      { id: "f4", parent_id: null, name: "财务", owner_id: "me", color: colored ? "green" : null },
      { id: "f1a", parent_id: "f1", name: "汇报", owner_id: "me", color: null },
    ],
    tasks: tasks,
    completions: completions,
    dependencies: [],
    shares: [],
    people: [],
    attachments: [],
  };
  if (q.get("empty") === "1") {
    data.tasks = [];
    data.completions = [];
  }

  var store = {
    "home.order": q.get("order") ? q.get("order").split(",") : ["month", "care", "next7", "week", "projects"],
    "home.showCare": q.get("care") !== "0",
    "home.showNext7": q.get("next") !== "0",
    "home.showWeek": q.get("week") !== "0",
    "home.showProjects": q.get("projects") !== "0",
    "home.showMonth": q.get("month") !== "0",
    "home.heatMode": q.get("mode") || "rolling",
    "home.heatStyle": q.get("style") || "year",
    "home.heatPalette": q.get("palette") || "amber",
    "home.tab": q.get("tab") || "cards",
    "home.settingsTab": q.get("stab") === "heat" ? "heat" : "cards",
  };

  window.nt = {
    context: {
      plugin: "oahgnoh/nexttodo-allenhome",
      place: q.get("page") === "settings" ? "settings" : "page",
      id: "home",
      user: "me",
      language: q.get("lang") === "en" ? "en" : "zh",
      theme: { base: dark ? "dark" : "light", controls: dark ? "dark" : "light", dark: dark },
      layout: W >= 700 ? "wide" : "narrow",
      can: {
        notify: false, notifyActions: false, notifyWindow: false,
        paste: false, share: q.get("canShare") === "1", vibrate: false, keepAwake: false,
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
      open: function () { return Promise.resolve(); },
      choose: function () { return Promise.resolve(undefined); },
      dialog: function () { return Promise.resolve(undefined); },
      notify: function () { return Promise.resolve(); },
      toast: function (text) { window.__toasts.push(text); return Promise.resolve(); },
    },
    files: {
      save: function (file, name) { window.__saved = { name: name, size: file.size, type: file.type, blob: file }; return Promise.resolve(); },
      open: function () { return Promise.resolve([]); },
      read: function () { return Promise.resolve(new Blob()); },
      attach: function () { return Promise.resolve("att"); },
    },
    device: {
      copy: function () { return Promise.resolve(); },
      share: function (data) { window.__shared = data; return Promise.resolve(); },
      storage: {
        get: function (key) { return Promise.resolve(store["dev:" + key]); },
        set: function (key, value) { store["dev:" + key] = value; return Promise.resolve(); },
        remove: function (key) { delete store["dev:" + key]; return Promise.resolve(); },
        keys: function () { return Promise.resolve(Object.keys(store)); },
      },
    },
  };
  window.__toasts = [];
  window.__saved = null;
  window.__shared = null;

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
    // The heat card dialog, for its intro screenshot: open it once the heatmap has drawn.
    if (q.get("openCard") === "1") {
      setTimeout(function () {
        var make = document.querySelector(".h-make");
        if (make) make.click();
      }, 600);
      setTimeout(measure, 1600);
    }
    // Settings screenshots of the heatmap section: click its tab once it is wired up.
    if (q.get("page") === "settings" && q.get("stab") === "heat") {
      setTimeout(function () {
        var opt = document.querySelector('#settings-tabs option[value="heat"]');
        if (opt) opt.click();
        setTimeout(measure, 120);
      }, 350);
      setTimeout(measure, 1000);
    }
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
        this.style.cssText = "display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:11px;background:var(--mock-seg-track);font-family:var(--nt-font);font-size:13.5px;";
        for (const o of this.querySelectorAll("option")) {
          o.style.cssText = "padding:6px 13px;border-radius:8px;cursor:pointer;list-style:none;line-height:1.3;";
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
