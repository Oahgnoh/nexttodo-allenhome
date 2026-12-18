// The five extra cards on the plugin home page: what needs attention now, what falls due over
// the next seven days, how this week compares with the same point last week, where the last 30
// days of completions went by top-level folder, and how this month is going. All five use the
// same card shell and 820 px column as the overview strip and the heatmap, the same split
// layout — a narrow left rail with the hero figure and key notes, the chart or list on the
// right — and the overview strip's four tones so every colour keeps the same meaning. Colours
// that belong to a folder come from the folder's own colour (a preset variable from the host, or
// its `#rrggbb`) wherever the data names a folder.

import { parseDay } from "./dates";
import { count, h } from "./dom";
import type { CareTone, Insights, ProjectSlice } from "./insights";
import { insightText } from "./insight-text";
import type { Lang } from "./strings";
import { applyOverviewColors } from "./variants/parts";

export interface InsightCardOptions {
  insights: Insights;
  today: string;
  dark: boolean;
  lang: Lang;
}

/** The preset names a folder colour can name, matching the host's `--nt-color-*` variables. */
const FOLDER_PRESETS = new Set([
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "teal",
  "cyan",
  "blue",
  "indigo",
  "purple",
  "pink",
  "brown",
  "gray",
]);

/** A folder's own colour as a CSS colour: a preset by its host variable (so it follows the theme
 * and dark mode), or the user's `#rrggbb` as it is. Anything else is none, and the card's own
 * colour role is kept. */
function folderInk(color: string | null): string | null {
  if (typeof color !== "string") return null;
  if (/^#[0-9a-fA-F]{6}$/.test(color)) return color;
  return FOLDER_PRESETS.has(color) ? `var(--nt-color-${color})` : null;
}

/** Writes a folder's colour onto an element as `--seg`; without one the class's own `--seg`
 * fallback stands. */
function setInk(el: HTMLElement | SVGElement, color: string | null): void {
  const ink = folderInk(color);
  if (ink) el.style.setProperty("--seg", ink);
}

/** Monday = 0 … Sunday = 6. */
function mondayIndex(day: string): number {
  return (parseDay(day).getDay() + 6) % 7;
}

function chevron(): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "b-chev");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", "M6 3.5 10.5 8 6 12.5");
  svg.append(p);
  return svg;
}

/** One card in the common home-page shell; its overview tones are written inline for the theme. */
function cardHost(name: string, toneClass: string, dark: boolean): { host: HTMLElement; card: HTMLElement } {
  const card = h("section", `ex ${toneClass}`);
  card.setAttribute("role", "group");
  card.setAttribute("aria-label", name);
  applyOverviewColors(card, dark);
  const host = h("div", "ex-host");
  host.append(card);
  return { host, card };
}

function head(name: string, chip: HTMLElement | null): HTMLElement {
  return h("header", "ex-head", h("div", "ex-eyebrow", h("i"), h("span", undefined, name)), chip);
}

function foot(left: string, right: string): HTMLElement {
  return h("div", "ex-foot", h("span", "l", left), h("span", "r", right));
}

/** The change pill shared by the two comparison cards: up in done green, down in overdue red,
 * level in neutral. */
function deltaChip(delta: number, text: (pct: number) => string): HTMLElement {
  const tone = delta > 0 ? "is-up" : delta < 0 ? "is-down" : "is-flat";
  return h("div", `ex-chip ${tone}`, text(delta));
}

/** The hero figure of a left rail: the large number with its small unit. */
function hero(value: string, unit: string): HTMLElement {
  return h("div", "b-hero", h("b", undefined, value), h("span", undefined, unit));
}

/** The five cards' shared split: a narrow rail on the left, content on the right (stacked on
 * narrow containers). */
function split(rail: HTMLElement, main: HTMLElement): HTMLElement {
  return h("div", "b-split", rail, main);
}

/** Needs attention: every open task that is overdue, due today, or waiting on a prerequisite, in
 * urgency order in a scrollable list. Each row opens the task in NextTodo; nothing is ticked off
 * here. The rail carries the total and the three-way breakdown. */
export function renderCare(o: InsightCardOptions): HTMLElement {
  const t = insightText(o.lang).care;
  const b = o.insights.care;
  const { host, card } = cardHost(t.name, "ex-care", o.dark);
  card.append(head(t.name, null));

  const rail = h("div", "b-rail", hero(count(b.total), t.unit(b.total)), h("div", "b-cap", t.cap));
  const sum = h("div", "b-break");
  const addSum = (tone: CareTone, label: string, n: number): void => {
    if (n <= 0) return;
    sum.append(h("div", `b-brow t-${tone}`, h("i", "b-dot"), h("span", undefined, label), h("b", undefined, count(n))));
  };
  addSum("overdue", t.overdue, b.overdue);
  addSum("today", t.today, b.today);
  addSum("plan", t.waiting, b.waiting);
  if (sum.childElementCount > 0) rail.append(sum);

  if (b.total === 0) {
    const main = h("div", "b-main", h("p", "ex-empty", t.empty));
    card.append(split(rail, main));
    return host;
  }

  const list = h("div", "b-list");
  for (const item of b.items) {
    const pillText =
      item.tone === "overdue"
        ? t.overduePill(item.days)
        : item.tone === "today"
          ? t.todayPill
          : t.waitingPill;
    const title = item.title || t.untitled;
    const folder = item.folder || t.unfiled;
    const row = h("button", `b-row t-${item.tone}`);
    row.type = "button";
    row.title = t.open(title);
    row.setAttribute("aria-label", `${t.open(title)} · ${folder} · ${pillText}`);
    const dot = h("i", "b-fdot");
    dot.setAttribute("aria-hidden", "true");
    setInk(dot, item.color);
    row.append(
      h("span", "b-row-title", title),
      h("span", "b-row-meta", dot, h("span", "b-folder", folder)),
      h("span", "b-row-sp"),
      h("span", "b-pill", pillText),
      chevron(),
    );
    row.addEventListener("click", () => {
      void nt.ui.open(item.id).catch(console.error);
    });
    list.append(row);
  }

  // Every item is in the list; the bounded height keeps the card compact and scrolls for the
  // rest. Four rows fill the window, a fifth peeks under the fade, and the scrollbar stays
  // visible even where the host hides page scrollbars.
  const scrollable = b.items.length > 3;
  const scroller = h("div", "b-care-scroll", list);
  scroller.tabIndex = 0;
  scroller.setAttribute("role", "region");
  scroller.setAttribute("aria-label", t.scrollLabel);
  const wrap = h("div", `b-care-wrap${scrollable ? " is-scrollable" : ""}`, scroller);
  if (scrollable) {
    const fade = h("div", "b-fade");
    fade.setAttribute("aria-hidden", "true");
    // A slender rail with a moving thumb stays visible on its own, because the host hides
    // native scrollbars and overlay ones do not show until a scroll starts.
    const rail = h("div", "b-sbar");
    rail.setAttribute("aria-hidden", "true");
    const thumb = h("span", "b-sbar-thumb");
    rail.append(thumb);
    wrap.append(fade, rail);
    const sync = (): void => {
      const max = scroller.scrollHeight - scroller.clientHeight;
      const end = max <= 0 || scroller.scrollTop >= max - 1;
      wrap.classList.toggle("is-end", end);
      if (max <= 0) return;
      const track = scroller.clientHeight;
      const height = Math.max(18, Math.round((scroller.clientHeight / scroller.scrollHeight) * track));
      const top = Math.round((scroller.scrollTop / max) * Math.max(0, track - height));
      thumb.style.height = `${height}px`;
      thumb.style.transform = `translateY(${top}px)`;
    };
    scroller.addEventListener("scroll", sync, { passive: true });
    requestAnimationFrame(sync);
  }

  const main = h("div", "b-main", wrap, foot(scrollable ? `${t.order} · ${t.scroll}` : t.order, t.tap));
  card.append(split(rail, main));
  return host;
}

/** Next 7 days: due counts from tomorrow through day seven, bars scaled to the busiest day. The
 * rail carries the total and the busiest day. */
export function renderNext(o: InsightCardOptions): HTMLElement {
  const all = insightText(o.lang);
  const t = all.next;
  const b = o.insights.next;
  const { host, card } = cardHost(t.name, "ex-next", o.dark);
  card.append(head(t.name, null));

  const rail = h("div", "b-rail", hero(count(b.total), t.unit(b.total)), h("div", "b-cap", t.cap));
  const peakDow = b.peak >= 0 ? all.weekdays[mondayIndex(b.days[b.peak].date)] : "";
  const peakNote = b.peak >= 0 ? t.busiest(peakDow, b.days[b.peak].count) : "";
  if (peakNote) rail.append(h("div", "b-note", peakNote));

  if (b.total === 0) {
    const main = h("div", "b-main", h("p", "ex-empty", t.empty));
    card.append(split(rail, main));
    return host;
  }

  const max = b.peak >= 0 ? b.days[b.peak].count : 1;
  const week = h("div", "b-chart");
  week.setAttribute("role", "list");
  for (let i = 0; i < b.days.length; i++) {
    const day = b.days[i];
    const date = parseDay(day.date);
    const dow = all.weekdays[(date.getDay() + 6) % 7];
    const zero = day.count === 0;
    const peak = i === b.peak;
    const tip = t.dayTip(dow, day.count);
    const col = h("div", `b-day${peak ? " is-peak" : ""}${zero ? " is-zero" : ""}`);
    col.title = tip;
    col.setAttribute("role", "listitem");
    col.setAttribute("aria-label", tip);
    const track = h("span", "b-track");
    if (!zero) {
      const bar = h("span", "b-bar");
      bar.style.height = `${Math.max(10, Math.round((day.count / max) * 100))}%`;
      track.append(bar);
    }
    const area = h("div", "b-area", track);
    const dowEl = h("div", "b-dow", dow);
    const dateEl = h("div", "b-date", String(date.getDate()));
    const cntEl = h("div", "b-cnt", count(day.count));
    for (const part of [dowEl, dateEl, area, cntEl]) part.setAttribute("aria-hidden", "true");
    col.append(dowEl, dateEl, area, cntEl);
    week.append(col);
  }
  const main = h("div", "b-main", week, foot(t.busiest(peakDow, b.days[b.peak].count), t.afterToday));
  card.append(split(rail, main));
  return host;
}

/** This week: completions so far against the same point last week, with a seven-day tile strip.
 * The rail carries the hero figure and last week's point of comparison. */
export function renderWeek(o: InsightCardOptions): HTMLElement {
  const all = insightText(o.lang);
  const t = all.week;
  const b = o.insights.week;
  const { host, card } = cardHost(t.name, "ex-week", o.dark);
  const chip = b.done > 0 && b.delta !== null ? deltaChip(b.delta, t.delta) : null;
  card.append(head(t.name, chip));

  const rail = h("div", "b-rail", hero(count(b.done), t.unit), h("div", "b-cap", t.cap));
  if (b.done > 0) rail.append(h("div", "b-note", t.prev(b.prevDone)));

  if (b.done === 0) {
    const main = h("div", "b-main", h("p", "ex-empty", t.empty));
    card.append(split(rail, main));
    return host;
  }

  const strip = h("div", "b-strip");
  strip.setAttribute("role", "list");
  for (const day of b.days) {
    const date = parseDay(day.date);
    const dow = all.weekdaysNarrow[(date.getDay() + 6) % 7];
    const future = day.count === null;
    const zero = day.count === 0;
    const tip = future ? t.futureTip(dow) : t.dayTip(dow, day.count ?? 0);
    const cls = `b-wday${day.today ? " is-today" : ""}${future ? " is-future" : ""}${zero ? " is-zero" : ""}`;
    const dowEl = h("div", "b-wdow", dow);
    const tileEl = h("div", "b-tile", future ? "·" : count(day.count ?? 0));
    dowEl.setAttribute("aria-hidden", "true");
    tileEl.setAttribute("aria-hidden", "true");
    const col = h("div", cls, dowEl, tileEl);
    col.title = tip;
    col.setAttribute("role", "listitem");
    col.setAttribute("aria-label", tip);
    strip.append(col);
  }
  const main = h("div", "b-main", strip, foot(t.start, t.ring));
  card.append(split(rail, main));
  return host;
}

/** The donut in Project focus's rail: the three leading folders and the grouped tail around one
 * ring, each slice in its folder's own colour or the rank's fallback green step. The centre
 * carries the total; the list beside it carries every figure as text. */
function donut(items: ProjectSlice[], total: number, unit: string): HTMLElement {
  const SVG = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 120 120");
  svg.setAttribute("aria-hidden", "true");
  const track = document.createElementNS(SVG, "circle");
  track.setAttribute("class", "b-donut-track");
  track.setAttribute("cx", "60");
  track.setAttribute("cy", "60");
  track.setAttribute("r", "48");
  svg.append(track);
  const circumference = 2 * Math.PI * 48;
  const gap = 2.6;
  let start = 0;
  for (const item of total > 0 ? items : []) {
    const seg = document.createElementNS(SVG, "circle");
    seg.setAttribute("class", `b-donut-seg dist-s${item.rank}`);
    seg.setAttribute("cx", "60");
    seg.setAttribute("cy", "60");
    seg.setAttribute("r", "48");
    seg.setAttribute("transform", "rotate(-90 60 60)");
    const len = Math.min(circumference, Math.max(0.4, item.share * circumference - gap));
    seg.setAttribute("stroke-dasharray", `${len.toFixed(2)} ${(circumference - len).toFixed(2)}`);
    seg.setAttribute("stroke-dashoffset", `${(-start * circumference).toFixed(2)}`);
    setInk(seg, item.color);
    start += item.share;
    svg.append(seg);
  }
  return h("div", "b-donut", svg, h("div", "b-donut-c", h("b", undefined, count(total)), h("span", undefined, unit)));
}

/** Project focus: the last 30 days of completions by top-level folder — the three busiest
 * folders and everything else grouped. The rail holds the donut; the right lists each folder
 * with its count, share and a progress bar, in the folder's own colour when it has one. */
export function renderProjects(o: InsightCardOptions): HTMLElement {
  const t = insightText(o.lang).projects;
  const b = o.insights.projects;
  const { host, card } = cardHost(t.name, "ex-projects", o.dark);
  card.append(head(t.name, null));

  const rail = h("div", "b-rail", donut(b.items, b.total, t.unit), h("div", "b-donut-cap", t.cap));
  if (b.total === 0) {
    const main = h("div", "b-main", h("p", "ex-empty", t.empty));
    card.append(split(rail, main));
    return host;
  }

  const list = h("div", "b-plist");
  for (const item of b.items) {
    const fallback = `dist-s${item.rank}`;
    const pitem = h("div", `b-pitem ${fallback}`);
    setInk(pitem, item.color);
    const dot = h("i", "b-pdot");
    dot.setAttribute("aria-hidden", "true");
    const track = h("div", "b-ptrack");
    track.setAttribute("aria-hidden", "true");
    const fill = h("span", "b-pfill");
    fill.style.width = `${(item.share * 100).toFixed(1)}%`;
    track.append(fill);
    const name = item.id === "other" ? t.other : item.name || t.unfiled;
    pitem.append(
      h(
        "div",
        "b-ptop",
        dot,
        h("span", "b-pname", name),
        h("span", "b-pcount", t.item(item.count)),
        h("span", "b-ppct", `${Math.round(item.share * 100)}%`),
      ),
      track,
    );
    list.append(pitem);
  }
  const main = h("div", "b-main", list, foot(t.note, t.period));
  card.append(split(rail, main));
  return host;
}

/** This month: the month's completions so far against the same point last month. The rail
 * carries the hero figure and last month's point of comparison; three quiet stat tiles hold
 * active days, the daily average and the busiest day. */
export function renderMonth(o: InsightCardOptions): HTMLElement {
  const t = insightText(o.lang).month;
  const b = o.insights.month;
  const { host, card } = cardHost(t.name, "ex-month", o.dark);
  const chip = b.done > 0 && b.delta !== null ? deltaChip(b.delta, t.delta) : null;
  card.append(head(t.name, chip));

  const rail = h("div", "b-rail", hero(count(b.done), t.unit), h("div", "b-cap", t.cap));
  if (b.done > 0) rail.append(h("div", "b-note", t.prev(b.prevDone)));

  if (b.done === 0) {
    const main = h("div", "b-main", h("p", "ex-empty", t.empty));
    card.append(split(rail, main));
    return host;
  }

  const active = h(
    "div",
    "b-stat",
    h("div", "b-stat-lab", t.active),
    h("div", "b-stat-val", h("b", undefined, count(b.active)), h("span", undefined, t.activeUnit(b.active))),
  );
  const avg = h(
    "div",
    "b-stat",
    h("div", "b-stat-lab", t.avg),
    h(
      "div",
      "b-stat-val",
      h("b", undefined, b.average !== null ? b.average.toFixed(1) : "—"),
      b.average !== null ? h("span", undefined, t.avgUnit) : null,
    ),
  );
  let busy: HTMLElement;
  if (b.busiest) {
    const [, month, day] = b.busiest.date.split("-");
    busy = h(
      "div",
      "b-stat",
      h("div", "b-stat-lab", t.busy),
      h(
        "div",
        "b-stat-val",
        h("b", undefined, `${Number(month)}/${Number(day)}`),
        h("span", undefined, t.busyUnit(b.busiest.count)),
      ),
    );
  } else {
    busy = h("div", "b-stat", h("div", "b-stat-lab", t.busy), h("div", "b-stat-val", h("b", undefined, "—")));
  }
  const tiles = h("div", "b-tiles", active, avg, busy);
  const main = h("div", "b-main", tiles, foot(t.note, t.calendar));
  card.append(split(rail, main));
  return host;
}
