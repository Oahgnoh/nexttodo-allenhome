// The five action, structure and review cards on the plugin home page: what needs attention
// now, what falls due over the next seven days, how this week compares with the same point last
// week, where the last 30 days of completions went by top-level folder, and how this month is
// going. Each takes the shape of its own data — a solid alert band over a scrollable list, an
// ink card with cream bars, large hero figures beside their comparison, full-width
// folder-coloured blocks and a solid done-green month — all on the same card shell and 820 px
// column as the heatmap card. Colours that belong to a folder come from the folder itself: a
// preset by its host variable (so it follows the theme and dark mode), or the user's `#rrggbb`.

import { parseDay } from "./dates";
import { count, h } from "./dom";
import type { Insights } from "./insights";
import { insightText } from "./insight-text";
import type { Lang } from "./strings";
import { applyTones } from "./tones";

export interface InsightCardOptions {
  insights: Insights;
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

/** The small right-pointing chevron a row ends with. */
export function chevron(className = "b-chev"): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("viewBox", "0 0 12 12");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.5");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", "M4.6 2.4 8.2 6l-3.6 3.6");
  svg.append(p);
  return svg;
}

/** One card in the common home-page shell; its semantic tones are written inline for the theme. */
export function cardHost(
  name: string,
  toneClass: string,
  dark: boolean,
): { host: HTMLElement; card: HTMLElement } {
  const card = h("section", `ex ${toneClass}`);
  card.setAttribute("role", "group");
  card.setAttribute("aria-label", name);
  applyTones(card, dark);
  const host = h("div", "ex-host");
  host.append(card);
  return { host, card };
}

/** The card's first line: its name on the left, a quiet figure or comparison on the right. */
function head(name: string, side: HTMLElement | null): HTMLElement {
  return h("div", "b-head", h("span", "b-title", name), side);
}

/** The right side of a head: the total in words with its number in a heavier weight. */
function totalSide(before: string, total: number, after: (total: number) => string): HTMLElement {
  return h("span", "b-side", before, h("b", undefined, count(total)), after(total));
}

/** The large figure and its small unit. */
function hero(value: string, unit: string): HTMLElement {
  return h("div", "b-hero", h("b", undefined, value), h("span", undefined, unit));
}

/** The quiet caption line under the figure or the head. */
function cap(text: string): HTMLElement {
  return h("div", "b-cap", text);
}

/** A caption row under the content: a note on the left, a short hint on the right. */
function foot(left: string, right: string): HTMLElement {
  return h("div", "b-foot", h("span", "l", left), h("span", "r", right));
}

/** The change beside the week's hero figure: its label above, the percentage in a large green
 * (or red when down, neutral when level). */
function deltaBlock(delta: number, label: string, text: (pct: number) => string): HTMLElement {
  const tone = delta > 0 ? "is-up" : delta < 0 ? "is-down" : "is-flat";
  return h("div", `b-delta ${tone}`, h("span", undefined, label), h("b", undefined, text(delta)));
}

/** Needs attention: a solid band carrying the total and the three-way count, over a scrollable
 * list of every item in urgency order. Each row opens the task in NextTodo; nothing is ticked
 * off here. */
export function renderCare(o: InsightCardOptions): HTMLElement {
  const t = insightText(o.lang).care;
  const b = o.insights.care;
  const { host, card } = cardHost(t.name, "ex-care", o.dark);

  const band = h("div", "b-care-band", head(t.name, totalSide(t.totalBefore, b.total, t.totalAfter)));
  if (b.total > 0) {
    const stat = (label: string, n: number): HTMLElement =>
      h(
        "div",
        "b-cstat",
        h("span", "b-clab", label),
        h("span", "b-cval", h("b", undefined, count(n)), h("i", undefined, t.unit(n))),
      );
    band.append(
      h(
        "div",
        "b-care-stats",
        stat(t.overdue, b.overdue),
        stat(t.today, b.today),
        stat(t.waiting, b.waiting),
      ),
    );
  }
  card.append(band);

  if (b.total === 0) {
    card.append(h("div", "b-care-body", h("p", "ex-empty", t.empty)));
    return host;
  }

  const list = h("div", "b-list");
  for (const item of b.items) {
    const dueText =
      item.tone === "overdue" ? t.overdueDue(item.days) : item.tone === "today" ? t.todayDue : t.waitingDue;
    const title = item.title || t.untitled;
    const folder = item.folder || t.unfiled;
    const row = h("button", `b-care-row t-${item.tone}`);
    row.type = "button";
    row.title = t.open(title);
    row.setAttribute("aria-label", `${t.open(title)} · ${folder} · ${dueText}`);
    const tick = h("span", "b-tick");
    tick.setAttribute("aria-hidden", "true");
    const dot = h("i", "b-fdot");
    dot.setAttribute("aria-hidden", "true");
    setInk(dot, item.color);
    row.append(
      tick,
      h(
        "span",
        "b-row-main",
        h("span", "b-row-title", title),
        h("span", "b-row-meta", dot, h("span", "b-row-folder", folder)),
      ),
      h("span", "b-due", dueText),
      chevron(),
    );
    row.addEventListener("click", () => {
      void nt.ui.open(item.id).catch(console.error);
    });
    list.append(row);
  }

  // Every item is in the list; the bounded window shows four whole rows and scrolls for the
  // rest, with a slender custom rail and thumb that stays visible where the host hides native
  // scrollbars (and overlay ones show only while scrolling).
  const scrollable = b.items.length > 4;
  const scroller = h("div", "b-care-scroll", list);
  scroller.tabIndex = 0;
  scroller.setAttribute("role", "region");
  scroller.setAttribute("aria-label", t.scrollLabel);
  const wrap = h("div", `b-care-wrap${scrollable ? " is-scrollable" : ""}`, scroller);
  if (scrollable) {
    const fade = h("div", "b-fade");
    fade.setAttribute("aria-hidden", "true");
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

  const main = h(
    "div",
    "b-care-body",
    wrap,
    foot(scrollable ? `${t.order} · ${t.scroll}` : t.order, t.tap),
  );
  card.append(main);
  return host;
}

/** Next 7 days: an ink card, the inverse of the paper ones (in dark mode it turns into a paper
 * card). Seven columns carry each day's due count above a cream bar scaled to the busiest day;
 * the peak takes a solid bar and a larger figure, an empty day a short dash, and the footer
 * names the busiest day. */
export function renderNext(o: InsightCardOptions): HTMLElement {
  const all = insightText(o.lang);
  const t = all.next;
  const b = o.insights.next;
  const { host, card } = cardHost(t.name, "ex-next", o.dark);
  card.append(head(t.name, totalSide(t.totalBefore, b.total, t.totalAfter)));

  if (b.total === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const peakDow = b.peak >= 0 ? all.weekdays[mondayIndex(b.days[b.peak].date)] : "";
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
    const cntEl = h("div", "b-cnt", count(day.count));
    const bar = h("span", "b-bar");
    if (!zero) bar.style.height = `${Math.max(10, Math.round((day.count / max) * 100))}%`;
    const area = h("div", "b-bar-area", bar);
    const dowEl = h("div", "b-dow", dow);
    const dateEl = h("div", "b-date", String(date.getDate()));
    for (const part of [cntEl, area, dowEl, dateEl]) part.setAttribute("aria-hidden", "true");
    col.append(cntEl, area, dowEl, dateEl);
    week.append(col);
  }
  card.append(week, foot(t.afterToday, b.peak >= 0 ? t.busiest(peakDow, b.days[b.peak].count) : ""));
  return host;
}

/** This week: a large hero figure beside the change against the same point last week, over
 * seven day tiles from Monday to Sunday. Today is the one solid done-green tile; future days
 * are outlined dashes. */
export function renderWeek(o: InsightCardOptions): HTMLElement {
  const all = insightText(o.lang);
  const t = all.week;
  const b = o.insights.week;
  const { host, card } = cardHost(t.name, "ex-week", o.dark);
  card.append(head(t.name, null));

  const capText = b.done > 0 ? `${t.cap} · ${t.prev(b.prevDone)}` : t.cap;
  const delta = b.done > 0 && b.delta !== null ? deltaBlock(b.delta, t.deltaLabel, t.delta) : null;
  card.append(
    h("div", "b-week-hero", h("div", "b-week-main", hero(count(b.done), t.unit), cap(capText)), delta),
  );

  if (b.done === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const strip = h("div", "b-days");
  strip.setAttribute("role", "list");
  for (const day of b.days) {
    const date = parseDay(day.date);
    const dow = all.weekdaysNarrow[(date.getDay() + 6) % 7];
    const future = day.count === null;
    const tip = future ? t.futureTip(dow) : t.dayTip(dow, day.count ?? 0);
    const cls = `b-dcell${day.today ? " is-today" : ""}${future ? " is-off" : ""}`;
    const col = h(
      "div",
      cls,
      h("span", "d", dow),
      h("span", "n", future ? "–" : count(day.count ?? 0)),
    );
    col.title = tip;
    col.setAttribute("role", "listitem");
    col.setAttribute("aria-label", tip);
    strip.append(col);
  }
  card.append(strip);
  return host;
}

/** Project focus: the last 30 days of completions by top-level folder — the three busiest
 * folders and everything else grouped. On a wide card, full-height blocks sized by share carry
 * their percentage, name and count in the folder's own colour (or the done-green step when it
 * has none; the tail is neutral). On a narrow card the blocks become a slender bar and a 2×2
 * legend keeps every figure. */
export function renderProjects(o: InsightCardOptions): HTMLElement {
  const t = insightText(o.lang).projects;
  const b = o.insights.projects;
  const { host, card } = cardHost(t.name, "ex-projects", o.dark);
  card.append(head(t.name, null), hero(count(b.total), t.unit), cap(t.cap));

  if (b.total === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const blocks = h("div", "b-pblocks");
  const legend = h("div", "b-plegend");
  for (const item of b.items) {
    const isOther = item.id === "other";
    // Completions with no folder carry no folder colour: they take the neutral block like the
    // grouped tail rather than a green step.
    const neutral = isOther || item.id === "";
    const name = isOther ? t.other : item.name || t.unfiled;
    const share = `${Math.round(item.share * 100)}%`;
    const block = h(
      "div",
      `b-pblock${neutral ? " is-neutral" : ` dist-s${item.rank}`}`,
      h("span", "pp", share),
      h("span", "pn", name),
      h("span", "pc", t.item(item.count)),
    );
    if (!neutral) setInk(block, item.color);
    block.style.flex = `${(item.share * 100).toFixed(2)} 1 0`;
    blocks.append(block);

    const row = h(
      "div",
      `b-pl${neutral ? " is-neutral" : ` dist-s${item.rank}`}`,
      h("i", "b-fdot"),
      h("span", "b-pl-name", name),
      h("span", "b-pl-count", t.item(item.count)),
      h("span", "b-pl-pct", share),
    );
    if (!neutral) setInk(row, item.color);
    row.firstElementChild?.setAttribute("aria-hidden", "true");
    legend.append(row);
  }
  card.append(blocks, legend);
  return host;
}

/** This month: a solid done-green card with the month's completions in a large hero figure
 * beside the change against the same point last month, over three divided statistics: active
 * days, the daily average and the busiest day. */
export function renderMonth(o: InsightCardOptions): HTMLElement {
  const t = insightText(o.lang).month;
  const b = o.insights.month;
  const { host, card } = cardHost(t.name, "ex-month", o.dark);
  const delta =
    b.done > 0 && b.delta !== null
      ? h("span", "b-mdelta", `${t.deltaLabel} `, h("b", undefined, t.delta(b.delta)))
      : null;
  card.append(head(t.name, delta));

  const capText = b.done > 0 ? `${t.cap} · ${t.prev(b.prevDone)}` : t.cap;
  card.append(hero(count(b.done), t.unit), cap(capText));

  if (b.done === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const stat = (label: string, value: string, unit: string | null): HTMLElement =>
    h(
      "div",
      "b-ms",
      h("div", "b-ms-lab", label),
      h("div", "b-ms-val", h("b", undefined, value), unit === null ? null : h("i", undefined, unit)),
    );
  let busyValue = "—";
  let busyUnit: string | null = null;
  if (b.busiest) {
    const [, month, day] = b.busiest.date.split("-");
    busyValue = `${Number(month)}/${Number(day)}`;
    busyUnit = t.busyUnit(b.busiest.count);
  }
  const stats = h(
    "div",
    "b-mstats",
    stat(t.active, count(b.active), t.activeUnit(b.active)),
    stat(
      t.avg,
      b.average !== null ? b.average.toFixed(1) : "—",
      b.average !== null ? t.avgUnit : null,
    ),
    stat(t.busy, busyValue, busyUnit),
  );
  card.append(stats);
  return host;
}
