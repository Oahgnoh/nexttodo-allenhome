// The plugin's overview page: two sections behind a switcher at the top — Cards (Needs attention,
// Next 7 days, This week, Project focus and This month, in the order chosen in settings) and the
// Yearly heatmap (its own range, layout and palette). It reads the user's own tasks only.
import "./styles/base.css";
import "./styles/insights.css";
import "./styles/heatmap.css";
import type { Data } from "@nexttodo/plugin";
import { renderCards, viewKey } from "./cards";
import { dayOf } from "./dates";
import { h } from "./dom";
import { yearsOf } from "./heat";
import { bindHeatTooltip, chooseYear, renderHeat } from "./heatmap";
import type { Insights } from "./insights";
import { DEFAULT_PREFS, readPrefs, type Prefs } from "./prefs";
import { emptyPage, tabText, type Lang } from "./strings";
import { analyze, countsSignature } from "./summary";
import { within } from "./within";

/** How long the host gets to answer `nt.data()` before the page asks again. */
const ANSWER_MS = 10000;

/** Which section the page opens on: remembered per account, Cards until one is picked. */
const TAB_KEY = "home.tab";
type Tab = "cards" | "heat";
let tab: Tab = "cards";
let tabRead = false;

const mount = document.querySelector<HTMLElement>("#home")!;
let counts: Map<string, number> = new Map();
let countsKey = "";
let insights: Insights | null = null;
let insightsKey = "";
let years: number[] = [];
let prefs: Prefs = DEFAULT_PREFS;
let year = new Date().getFullYear();
let drawnDay = "";
let drawnKey = "";

interface Shell {
  tabs: HTMLElement & { value: string };
  cardsPanel: HTMLElement;
  heatPanel: HTMLElement;
}
let shell: Shell | null = null;

/** NextTodo's own narrow / wide reading of the window, mirrored onto the page so the stylesheet
 * can follow it (the host emits `context` when it changes). */
function applyLayout(): void {
  const root = document.documentElement;
  const layout = nt.context.layout === "narrow" ? "narrow" : "wide";
  if (root.dataset.layout !== layout) root.dataset.layout = layout;
}

function setTab(next: Tab, persist: boolean): void {
  const moved = next !== tab;
  tab = next;
  if (shell) {
    if (shell.tabs.value !== next) shell.tabs.value = next;
    shell.cardsPanel.hidden = next !== "cards";
    shell.heatPanel.hidden = next !== "heat";
  }
  if (persist && moved) void nt.storage.set(TAB_KEY, next).catch(console.error);
}

/** The two-section shell, built once; each draw only replaces the panels' contents. */
function buildShell(): Shell {
  const t = tabText(nt.context.language);
  const tabs = document.createElement("nt-segmented") as HTMLElement & { value: string };
  tabs.id = "home-tabs";
  tabs.setAttribute("aria-label", t.label);
  for (const id of ["cards", "heat"] as const) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = id === "cards" ? t.cards : t.heat;
    tabs.append(option);
  }
  tabs.addEventListener("change", () => setTab(tabs.value === "heat" ? "heat" : "cards", true));
  const cardsPanel = h("div", "home-panel");
  cardsPanel.id = "panel-cards";
  const heatPanel = h("div", "home-panel");
  heatPanel.id = "panel-heat";
  mount.append(h("div", "home-tabs", tabs), cardsPanel, heatPanel);
  shell = { tabs, cardsPanel, heatPanel };
  setTab(tab, false);
  return shell;
}

function relabelTabs(lang: Lang, s: Shell): void {
  const t = tabText(lang);
  s.tabs.setAttribute("aria-label", t.label);
  for (const option of Array.from(s.tabs.querySelectorAll("option"))) {
    const text = option.value === "heat" ? t.heat : t.cards;
    if (option.textContent !== text) option.textContent = text;
  }
}

function draw() {
  if (!insights) return;
  const lang = nt.context.language;
  const dark = nt.context.theme?.dark === true;
  // Data arrives often (every sync, every ticked task) and the choices can change in settings;
  // redraw only when what is shown would change.
  const key = viewKey({ prefs, insightsKey, today: drawnDay, year, years, countsKey, dark, lang });
  if (key === drawnKey) return;
  drawnKey = key;

  const s = shell ?? buildShell();
  relabelTabs(lang, s);

  const cards = renderCards({ prefs, insights, dark, lang });
  // Nothing switched on in the Cards section: one calm line pointing at the settings.
  s.cardsPanel.replaceChildren(...(cards.length > 0 ? cards : [h("p", "home-empty", emptyPage(lang))]));
  s.heatPanel.replaceChildren(
    renderHeat({
      mode: prefs.mode,
      style: prefs.style,
      palette: prefs.palette,
      year,
      counts,
      today: drawnDay,
      years,
      lang,
      dark,
      onPickYear: (anchor) => chooseYear(years, year, anchor),
      onYear: (next) => {
        year = next;
        draw();
      },
    }),
  );
  setTab(tab, false);
}

function apply(data: Data, next: Prefs) {
  drawnDay = dayOf(new Date());
  const result = analyze(data, drawnDay);
  counts = result.counts;
  countsKey = countsSignature(counts);
  insights = result.insights;
  insightsKey = result.insightsKey;
  years = yearsOf(counts, drawnDay);
  // The selected year may have lost its last record, or this may be the first load: go back to this year.
  if (!years.includes(year)) year = Number(drawnDay.slice(0, 4));
  prefs = next;
  draw();
}

async function readTab(): Promise<Tab | null> {
  try {
    const value = await nt.storage.get(TAB_KEY);
    return value === "heat" || value === "cards" ? value : null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

/** Only the latest request counts: an answer overtaken by a newer one is dropped. */
let latest = 0;
/** Which settings read is the latest, so a slower earlier read cannot overwrite a newer one. */
let prefsSeq = 0;
let retry = 0;
async function load() {
  const ticket = ++latest;
  const prefsTicket = ++prefsSeq;
  clearTimeout(retry);
  try {
    const [data, nextPrefs, storedTab] = await Promise.all([
      within(nt.data(), ANSWER_MS),
      readPrefs(),
      tabRead ? Promise.resolve(null) : readTab(),
    ]);
    if (ticket !== latest) return;
    if (!tabRead) {
      tabRead = true;
      if (storedTab) tab = storedTab;
    }
    apply(data, prefsTicket === prefsSeq ? nextPrefs : prefs);
  } catch (error) {
    if (ticket !== latest) return;
    const code = (error as { code?: string }).code;
    // Without read there is nothing to show; leave the page empty rather than break it.
    if (code !== "forbidden" && code !== "timeout") console.error(error);
    // Nothing drawn yet: a call that timed out or failed would leave the page blank until the data
    // changes, so ask again a little later.
    if (!insights && code !== "forbidden") retry = window.setTimeout(() => void load(), ANSWER_MS);
  }
  scheduleMidnight();
}

function samePrefs(a: Prefs, b: Prefs): boolean {
  return (
    a.order.join(",") === b.order.join(",") &&
    a.showCare === b.showCare &&
    a.showNext7 === b.showNext7 &&
    a.showWeek === b.showWeek &&
    a.showProjects === b.showProjects &&
    a.showMonth === b.showMonth &&
    a.mode === b.mode &&
    a.style === b.style &&
    a.palette === b.palette
  );
}

/** The choices may have been changed in settings while this page stayed open: pick them up
 * whenever the page is looked at again. */
async function syncPrefs() {
  const ticket = ++prefsSeq;
  const next = await readPrefs();
  if (ticket !== prefsSeq || samePrefs(next, prefs)) return;
  prefs = next;
  draw();
}

/** Today moves on with no data changing, so `data` never comes: draw again at midnight. */
let midnight = 0;
function scheduleMidnight() {
  clearTimeout(midnight);
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  midnight = window.setTimeout(() => void load(), Math.max(1000, next - now.getTime()));
}

/** Works the numbers out again if the calendar day moved on while the page slept or was hidden. */
function refresh() {
  if (!insights || !drawnDay || drawnDay !== dayOf(new Date())) {
    void load();
    return;
  }
  syncPrefs().catch(console.error);
}

nt.on("data", () => {
  // The day may have turned while the app slept, so a change always works the numbers out again;
  // this also re-reads the choices, in case the settings page wrote one.
  void load();
});
nt.on("context", () => {
  applyLayout();
  refresh();
  // A language, light/dark or text-size change redraws the cards even when the day and the
  // numbers have not moved.
  if (insights) draw();
});
// Timers can be throttled or missed across sleep: catch up as soon as the page is seen or focused again.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
window.addEventListener("focus", refresh);

bindHeatTooltip();
applyLayout();
void load();
