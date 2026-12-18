// The five extra cards on the plugin home page: what needs attention now, what falls due over
// the next seven days, how this week compares with the same point last week, where the last 30
// days of completions went by top-level folder, and how this month is going. All five use the
// same card shell and 820 px column as the overview strip and the heatmap, the same type and
// spacing scale, and the overview strip's four tones so every colour keeps the same meaning.

import { parseDay } from "./dates";
import { count, h } from "./dom";
import type { CareTone, Insights } from "./insights";
import { insightText } from "./insight-text";
import type { Lang } from "./strings";
import { applyOverviewColors } from "./variants/parts";

export interface InsightCardOptions {
  insights: Insights;
  today: string;
  /** Wide pages show up to five rows of needs-attention; phones show three. */
  wide: boolean;
  dark: boolean;
  lang: Lang;
}

/** Monday = 0 … Sunday = 6. */
function mondayIndex(day: string): number {
  return (parseDay(day).getDay() + 6) % 7;
}

function chevron(): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "care-chev");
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
  return h(
    "div",
    "ex-foot",
    h("span", "l", left),
    h("span", "r", right),
  );
}

/** The change pill shared by the two comparison cards: up in done green, down in overdue red,
 * level in neutral. */
function deltaChip(delta: number, text: (pct: number) => string): HTMLElement {
  const tone = delta > 0 ? "is-up" : delta < 0 ? "is-down" : "is-flat";
  return h("div", `ex-chip ${tone}`, text(delta));
}

/** Needs attention: the first few open tasks that are overdue, due today, or waiting on a
 * prerequisite. Each row opens the task in NextTodo; nothing is ticked off here. */
export function renderCare(o: InsightCardOptions): HTMLElement {
  const t = insightText(o.lang).care;
  const b = o.insights.care;
  const { host, card } = cardHost(t.name, "ex-care", o.dark);
  card.append(head(t.name, h("div", "ex-chip", t.chip(b.total))));
  if (b.total === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const sum = h("div", "care-sum");
  const addSum = (tone: CareTone, label: string, n: number): void => {
    if (n <= 0) return;
    sum.append(h("span", `t-${tone}`, h("i", "care-dot"), `${label} `, h("b", undefined, count(n))));
  };
  addSum("overdue", t.overdue, b.overdue);
  addSum("today", t.today, b.today);
  addSum("plan", t.waiting, b.waiting);

  const limit = o.wide ? 5 : 3;
  const shown = b.items.slice(0, limit);
  const list = h("div", "care-list");
  for (const item of shown) {
    const pillText =
      item.tone === "overdue"
        ? t.overduePill(item.days)
        : item.tone === "today"
          ? t.todayPill
          : t.waitingPill;
    const title = item.title || t.untitled;
    const folder = item.folder || t.unfiled;
    const row = h("button", `care-row t-${item.tone}`);
    row.type = "button";
    row.title = t.open(title);
    row.setAttribute("aria-label", `${t.open(title)} · ${pillText}`);
    const main = h(
      "span",
      "care-main",
      h("span", "care-title", title),
      h("span", "care-meta", h("i", "care-dot"), h("span", undefined, folder)),
    );
    const end = h("span", "care-end", h("span", "care-pill", pillText), chevron());
    row.append(main, end);
    row.addEventListener("click", () => {
      void nt.ui.open(item.id).catch(console.error);
    });
    list.append(row);
  }

  const hidden = b.total - shown.length;
  card.append(sum, list, foot(hidden > 0 ? t.more(hidden) : t.order, t.tap));
  return host;
}

/** Next 7 days: due counts from tomorrow through day seven, bars scaled to the busiest day. */
export function renderNext(o: InsightCardOptions): HTMLElement {
  const all = insightText(o.lang);
  const t = all.next;
  const b = o.insights.next;
  const { host, card } = cardHost(t.name, "ex-next", o.dark);
  card.append(head(t.name, b.total > 0 ? h("div", "ex-chip", t.chip(b.total)) : null));
  if (b.total === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const max = b.peak >= 0 ? b.days[b.peak].count : 1;
  const week = h("div", "next-week");
  week.setAttribute("role", "list");
  for (let i = 0; i < b.days.length; i++) {
    const day = b.days[i];
    const date = parseDay(day.date);
    const dow = all.weekdays[(date.getDay() + 6) % 7];
    const zero = day.count === 0;
    const peak = i === b.peak;
    const tip = t.dayTip(dow, day.count);
    const col = h("div", `next-day${peak ? " is-peak" : ""}${zero ? " is-zero" : ""}`);
    col.title = tip;
    col.setAttribute("role", "listitem");
    col.setAttribute("aria-label", tip);
    // The slot is a quiet track filled up from the bottom by the day's bar; an empty day keeps
    // its track alone so all seven columns share one outline.
    const track = h("span", "next-track");
    if (!zero) {
      const bar = h("span", "next-bar");
      bar.style.height = `${Math.max(10, Math.round((day.count / max) * 100))}%`;
      track.append(bar);
    }
    const area = h("div", "next-area", track);
    const dowEl = h("div", "next-dow", dow);
    const dateEl = h("div", "next-date", String(date.getDate()));
    const cntEl = h("div", "next-cnt", count(day.count));
    for (const part of [dowEl, dateEl, area, cntEl]) part.setAttribute("aria-hidden", "true");
    col.append(dowEl, dateEl, area, cntEl);
    week.append(col);
  }
  const peakDow = b.peak >= 0 ? all.weekdays[mondayIndex(b.days[b.peak].date)] : "";
  card.append(week, foot(t.busiest(peakDow, b.peak >= 0 ? b.days[b.peak].count : 0), t.afterToday));
  return host;
}

/** This week: completions so far against the same point last week, with a seven-day tile strip. */
export function renderWeek(o: InsightCardOptions): HTMLElement {
  const all = insightText(o.lang);
  const t = all.week;
  const b = o.insights.week;
  const { host, card } = cardHost(t.name, "ex-week", o.dark);
  const chip = b.done > 0 && b.delta !== null ? deltaChip(b.delta, t.delta) : null;
  card.append(head(t.name, chip));
  if (b.done === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const lead = h("div", "ex-lead", h("span", "ex-big", count(b.done)), h("span", "ex-unit", t.unit));
  const sub = h("div", "ex-sub", t.sub(b.prevDone));
  const strip = h("div", "week-strip");
  strip.setAttribute("role", "list");
  for (const day of b.days) {
    const date = parseDay(day.date);
    const dow = all.weekdaysNarrow[(date.getDay() + 6) % 7];
    const future = day.count === null;
    const zero = day.count === 0;
    const tip = future ? t.futureTip(dow) : t.dayTip(dow, day.count ?? 0);
    const cls = `week-day${day.today ? " is-today" : ""}${future ? " is-future" : ""}${zero ? " is-zero" : ""}`;
    const dowEl = h("div", "week-dow", dow);
    const tileEl = h("div", "week-tile", future ? "·" : count(day.count ?? 0));
    dowEl.setAttribute("aria-hidden", "true");
    tileEl.setAttribute("aria-hidden", "true");
    const col = h("div", cls, dowEl, tileEl);
    col.title = tip;
    col.setAttribute("role", "listitem");
    col.setAttribute("aria-label", tip);
    strip.append(col);
  }
  card.append(lead, sub, strip, foot(t.start, t.ring));
  return host;
}

/** Project focus: the last 30 days of completions by top-level folder — the three busiest
 * folders and everything else grouped — as one proportion bar with a ranked list under it. */
export function renderProjects(o: InsightCardOptions): HTMLElement {
  const t = insightText(o.lang).projects;
  const b = o.insights.projects;
  const { host, card } = cardHost(t.name, "ex-projects", o.dark);
  card.append(head(t.name, b.total > 0 ? h("div", "ex-chip", t.chip(b.total)) : null));
  if (b.total === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  // The bar repeats the list for the eye only; the list below carries the same shares as text.
  const bar = h("div", "dist-bar");
  bar.setAttribute("aria-hidden", "true");
  const list = h("div", "dist-list");
  for (const item of b.items) {
    const tone = `dist-s${item.rank}`;
    const seg = h("span", `dist-seg ${tone}`);
    seg.style.flexGrow = String(item.count);
    bar.append(seg);
    const dot = h("i", `dist-dot ${tone}`);
    dot.setAttribute("aria-hidden", "true");
    const name = item.id === "other" ? t.other : item.name || t.unfiled;
    list.append(
      h(
        "div",
        "dist-row",
        dot,
        h("span", "dist-name", name),
        h(
          "span",
          "dist-end",
          h("span", "dist-count", t.item(item.count)),
          h("span", "dist-pct", `${Math.round(item.share * 100)}%`),
        ),
      ),
    );
  }
  card.append(bar, list, foot(t.note, t.period));
  return host;
}

/** This month: the month's completions so far against the same point last month, with active
 * days and the busiest day as two quiet stat tiles. */
export function renderMonth(o: InsightCardOptions): HTMLElement {
  const t = insightText(o.lang).month;
  const b = o.insights.month;
  const { host, card } = cardHost(t.name, "ex-month", o.dark);
  const chip = b.done > 0 && b.delta !== null ? deltaChip(b.delta, t.delta) : null;
  card.append(head(t.name, chip));
  if (b.done === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const lead = h("div", "ex-lead", h("span", "ex-big", count(b.done)), h("span", "ex-unit", t.unit));
  const sub = h("div", "ex-sub", t.sub(b.month, b.prevDone));
  let busy: HTMLElement;
  if (b.busiest) {
    const [, month, day] = b.busiest.date.split("-");
    busy = h(
      "div",
      "month-val",
      h("b", undefined, `${Number(month)}/${Number(day)}`),
      h("span", undefined, t.busyUnit(b.busiest.count)),
    );
  } else {
    busy = h("div", "month-val", h("b", undefined, "—"));
  }
  const stats = h(
    "div",
    "month-stats",
    h(
      "div",
      "month-stat",
      h("div", "month-label", t.active),
      h("div", "month-val", h("b", undefined, count(b.active)), h("span", undefined, t.activeUnit(b.active))),
    ),
    h("div", "month-stat", h("div", "month-label", t.busy), busy),
  );
  card.append(lead, sub, stats, foot(t.note, t.calendar));
  return host;
}
