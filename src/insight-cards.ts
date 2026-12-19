// The five action, structure and review cards on the plugin overview page: what needs attention
// now, what falls due over the next seven days, how this week compares with the same point last
// week, where the last 30 days of completions went by top-level folder, and how this month is
// going. Each takes the shape of its own data — a solid alert band over a scrollable list, an
// ink card with cream bars, large hero figures beside their comparison, full-width
// folder-coloured blocks and a solid done-green month — all on the same card shell and 820 px
// column as the heatmap card. Colours that belong to a folder come from the folder itself: a
// preset by its host variable (so it follows the theme and dark mode), or the user's `#rrggbb`.

import { parseDay } from "./dates";
import { count, h } from "./dom";
import type { Insights, NextDay, NextItem } from "./insights";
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

/** Gives a bounded scroll window a quiet fade and a slender custom rail with a moving thumb that
 * stays visible where the host hides native scrollbars (and overlay ones show only while
 * scrolling). The scroller must already sit inside `wrap` with the `is-scrollable` layout room. */
function wireRail(wrap: HTMLElement, scroller: HTMLElement): void {
  wrap.classList.add("is-scrollable");
  const fadeTop = h("div", "b-fade is-top");
  fadeTop.setAttribute("aria-hidden", "true");
  const fade = h("div", "b-fade is-bot");
  fade.setAttribute("aria-hidden", "true");
  const rail = h("div", "b-sbar");
  rail.setAttribute("aria-hidden", "true");
  const thumb = h("span", "b-sbar-thumb");
  rail.append(thumb);
  wrap.append(fadeTop, fade, rail);
  const sync = (): void => {
    const max = scroller.scrollHeight - scroller.clientHeight;
    const end = max <= 0 || scroller.scrollTop >= max - 1;
    wrap.classList.toggle("is-end", end);
    wrap.classList.toggle("is-scrolled", max > 0 && scroller.scrollTop > 1);
    if (max <= 0) return;
    const track = scroller.clientHeight;
    const height = Math.max(18, Math.round((scroller.clientHeight / scroller.scrollHeight) * track));
    const top = Math.round((scroller.scrollTop / max) * Math.max(0, track - height));
    thumb.style.height = `${height}px`;
    thumb.style.transform = `translateY(${top}px)`;
  };
  scroller.addEventListener("scroll", sync, { passive: true });
  if (typeof ResizeObserver === "function") new ResizeObserver(sync).observe(scroller);
  requestAnimationFrame(sync);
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
  const wrap = h("div", "b-care-wrap", scroller);
  if (scrollable) wireRail(wrap, scroller);

  const main = h(
    "div",
    "b-care-body",
    wrap,
    foot(scrollable ? `${t.order} · ${t.scroll}` : t.order, t.tap),
  );
  card.append(main);
  return host;
}

/** The day whose task list is open on the Next 7 days card, kept while the page redraws. */
let openNextDay: string | null = null;
const NEXT_PANEL_ID = "next-day-panel";

/** The upward chevron that closes an open list. */
function collapseIcon(): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.4");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", "m6 15 6-6 6 6");
  svg.append(p);
  return svg;
}

/** Next 7 days: an ink card, the inverse of the paper ones (in dark mode it turns into a paper
 * card). Seven columns carry each day's due count above a cream bar scaled to the busiest day;
 * the peak takes a solid bar and a larger figure, an empty day a short dash, and the footer
 * names the busiest day. Every day with tasks is a button: tapping it opens that day's tasks
 * right under the chart, each row opening the task in NextTodo. */
export function renderNext(o: InsightCardOptions): HTMLElement {
  const all = insightText(o.lang);
  const t = all.next;
  const b = o.insights.next;
  const { host, card } = cardHost(t.name, "ex-next", o.dark);
  card.append(head(t.name, totalSide(t.totalBefore, b.total, t.totalAfter)));

  if (b.total === 0) {
    openNextDay = null;
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const peakDow = b.peak >= 0 ? all.weekdays[mondayIndex(b.days[b.peak].date)] : "";
  const max = b.peak >= 0 ? b.days[b.peak].count : 1;
  const week = h("div", "b-chart");
  week.setAttribute("role", "group");
  week.setAttribute("aria-label", t.name);
  const cols: HTMLElement[] = [];
  for (let i = 0; i < b.days.length; i++) {
    const day = b.days[i];
    const date = parseDay(day.date);
    const dow = all.weekdays[(date.getDay() + 6) % 7];
    const zero = day.count === 0;
    const peak = i === b.peak;
    const tip = t.dayTip(dow, day.count);
    const col = h(
      zero ? "div" : "button",
      `b-day${peak ? " is-peak" : ""}${zero ? " is-zero" : " b-day-btn"}`,
    );
    col.title = tip;
    if (zero) {
      col.setAttribute("role", "img");
      col.setAttribute("aria-label", tip);
    } else {
      (col as HTMLButtonElement).type = "button";
      col.dataset.date = day.date;
      col.setAttribute("aria-expanded", "false");
      col.setAttribute("aria-controls", NEXT_PANEL_ID);
      col.setAttribute("aria-label", `${tip} · ${t.view}`);
    }
    const cntEl = h("div", "b-cnt", count(day.count));
    const bar = h("span", "b-bar");
    if (!zero) bar.style.height = `${Math.max(10, Math.round((day.count / max) * 100))}%`;
    const area = h("div", "b-bar-area", bar);
    const dowEl = h("div", "b-dow", dow);
    const dateEl = h("div", "b-date", String(date.getDate()));
    for (const part of [cntEl, area, dowEl, dateEl]) part.setAttribute("aria-hidden", "true");
    col.append(cntEl, area, dowEl, dateEl);
    if (!zero) col.addEventListener("click", () => openDay(openNextDay === day.date ? null : day.date));
    cols.push(col);
    week.append(col);
  }

  // The day list: one panel under the chart, filled with the chosen day's tasks and collapsed
  // away again (inert while closed, so its rows stay out of the tab order).
  const panel = h("div", "b-next-panel");
  panel.id = NEXT_PANEL_ID;
  panel.setAttribute("role", "region");
  panel.setAttribute("aria-label", t.listRegion);
  const body = h("div", "b-next-body");
  panel.append(h("div", "b-next-clip", body));

  const rowOf = (item: NextItem): HTMLElement => {
    const title = item.title || t.untitled;
    const folder = item.folder || t.unfiled;
    const row = h("button", "b-next-row");
    row.type = "button";
    row.title = t.open(title);
    row.setAttribute("aria-label", `${t.open(title)} · ${folder}${item.waiting ? ` · ${t.waitingTag}` : ""}`);
    const dot = h("i", "b-fdot");
    dot.setAttribute("aria-hidden", "true");
    setInk(dot, item.color);
    row.append(
      h(
        "span",
        "b-row-main",
        h("span", "b-row-title", title),
        h("span", "b-row-meta", dot, h("span", "b-row-folder", item.waiting ? `${folder} · ${t.waitingTag}` : folder)),
      ),
    );
    if (item.time) row.append(h("span", "b-ntime", item.time));
    row.append(chevron());
    row.addEventListener("click", () => {
      void nt.ui.open(item.id).catch(console.error);
    });
    return row;
  };

  const paint = (day: NextDay): void => {
    const date = parseDay(day.date);
    const wdLong = all.weekdays[(date.getDay() + 6) % 7];
    const dateLabel =
      o.lang === "zh"
        ? `${date.getMonth() + 1}月${date.getDate()}日 ${wdLong}`
        : `${wdLong}, ${all.months[date.getMonth()]} ${date.getDate()}`;
    const close = h("button", "b-next-close");
    close.type = "button";
    close.setAttribute("aria-label", t.collapse);
    close.title = t.collapse;
    close.append(collapseIcon());
    close.addEventListener("click", () => openDay(null));
    const rows = h("div", "b-rows");
    for (const item of day.items) rows.append(rowOf(item));
    let list: HTMLElement = rows;
    if (day.items.length > 4) {
      const scroller = h("div", "b-next-scroll", rows);
      scroller.tabIndex = 0;
      scroller.setAttribute("aria-label", t.listRegion);
      const wrap = h("div", "b-next-wrap", scroller);
      wireRail(wrap, scroller);
      list = wrap;
    }
    body.replaceChildren(
      h("div", "b-next-head", h("span", "b-next-title", t.listLabel(dateLabel, day.count)), close),
      list,
    );
  };

  function openDay(date: string | null): void {
    const day = date !== null ? b.days.find((d) => d.date === date && d.count > 0) : undefined;
    const next = day ? day.date : null;
    openNextDay = next;
    for (const col of cols) {
      const on = next !== null && col.dataset.date === next;
      col.classList.toggle("is-open", on);
      if (col.dataset.date) col.setAttribute("aria-expanded", on ? "true" : "false");
    }
    if (day) {
      paint(day);
      panel.classList.add("is-open");
      panel.inert = false;
      panel.removeAttribute("aria-hidden");
    } else {
      panel.classList.remove("is-open");
      panel.inert = true;
      panel.setAttribute("aria-hidden", "true");
    }
  }

  card.append(week, panel, foot(t.afterToday, b.peak >= 0 ? t.busiest(peakDow, b.days[b.peak].count) : ""));

  // A day opened before the data changed stays open while it still has tasks.
  const was = openNextDay;
  openNextDay = null;
  if (was) openDay(was);
  else {
    panel.inert = true;
    panel.setAttribute("aria-hidden", "true");
  }
  return host;
}

/** This week: a quiet paper card with no oversized figure — a small chip beside the title names
 * the change against last week by the same point, a line under it gives both totals, and the
 * week is drawn as seven paired bars: solid done-green for this week, a quiet wash for the
 * same weekday last week, with today's column set on a soft tile. */
export function renderWeek(o: InsightCardOptions): HTMLElement {
  const all = insightText(o.lang);
  const t = all.week;
  const b = o.insights.week;
  const { host, card } = cardHost(t.name, "ex-week", o.dark);
  const delta =
    b.done > 0 && b.delta !== null
      ? h(
          "span",
          `b-wchip ${b.delta > 0 ? "is-up" : b.delta < 0 ? "is-down" : "is-flat"}`,
          `${t.deltaLabel} ${t.delta(b.delta)}`,
        )
      : null;
  card.append(head(t.name, delta));

  if (b.done === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  card.append(h("p", "b-wsub", t.summary(b.done, b.prevDone)));

  const max = Math.max(1, ...b.days.map((d) => Math.max(d.count ?? 0, d.prev ?? 0)));
  const chart = h("div", "b-wchart");
  chart.setAttribute("role", "list");
  for (const day of b.days) {
    const date = parseDay(day.date);
    const idx = (date.getDay() + 6) % 7;
    const dow = all.weekdays[idx];
    const future = day.count === null;
    const cur = day.count ?? 0;
    const prev = day.prev ?? 0;
    const tip = future ? t.futureTip(dow) : t.dayTip(dow, cur, prev);
    const col = h("div", `b-wday${day.today ? " is-today" : ""}${future ? " is-off" : ""}`);
    col.setAttribute("role", "listitem");
    col.setAttribute("aria-label", tip);
    col.title = tip;
    const num = h("span", "b-wnum", future ? "–" : count(cur));
    const bars = h("div", "b-wbars");
    if (!future) {
      const barCur = h("i", "b-wbar is-cur");
      if (cur > 0) barCur.style.height = `${Math.round((cur / max) * 100)}%`;
      const barPrev = h("i", "b-wbar is-prev");
      if (prev > 0) barPrev.style.height = `${Math.round((prev / max) * 100)}%`;
      bars.append(barCur, barPrev);
    }
    const lab = h("span", "b-wlab", all.weekdaysNarrow[idx]);
    col.append(num, bars, lab);
    chart.append(col);
  }

  const legend = h(
    "span",
    "b-wlegend",
    h("span", "b-wkey is-cur", h("i"), t.legendCur),
    h("span", "b-wkey is-prev", h("i"), t.legendPrev),
  );
  card.append(chart, h("div", "b-foot", legend, h("span", "r", t.compare)));
  return host;
}

/** Project focus: a quiet paper card — the 30-day total as a small side figure beside the title,
 * then a slender share bar stacked in folder colours (the top three folders' own colour or a
 * done-green step, and the grouped tail in neutral) over a clean list of the same shares with
 * colour dot, name, count and percentage. */
export function renderProjects(o: InsightCardOptions): HTMLElement {
  const t = insightText(o.lang).projects;
  const b = o.insights.projects;
  const { host, card } = cardHost(t.name, "ex-projects", o.dark);
  card.append(head(t.name, b.total > 0 ? totalSide(t.totalBefore, b.total, t.totalAfter) : null));

  if (b.total === 0) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  card.append(h("p", "b-psub", t.cap));

  const bar = h("div", "b-pshare");
  bar.setAttribute("aria-hidden", "true");
  const list = h("div", "b-plist");
  list.setAttribute("role", "list");
  for (const item of b.items) {
    const isOther = item.id === "other";
    // Completions with no folder carry no folder colour: they take the neutral segment like the
    // grouped tail rather than a green step.
    const neutral = isOther || item.id === "";
    const name = isOther ? t.other : item.name || t.unfiled;
    const pct = `${Math.round(item.share * 100)}%`;

    const seg = h("span", `b-pseg${neutral ? " is-neutral" : ` dist-s${item.rank}`}`);
    seg.style.flex = `${(item.share * 100).toFixed(2)} 1 0`;
    if (!neutral) setInk(seg, item.color);
    bar.append(seg);

    const row = h("div", `b-prow${neutral ? " is-neutral" : ` dist-s${item.rank}`}`);
    row.setAttribute("role", "listitem");
    row.title = `${name} · ${t.item(item.count)} · ${pct}`;
    const dot = h("i", "b-pdot");
    dot.setAttribute("aria-hidden", "true");
    if (!neutral) setInk(row, item.color);
    row.append(dot, h("span", "b-pname", name), h("span", "b-pcount", t.item(item.count)), h("span", "b-ppct", pct));
    list.append(row);
  }
  card.append(bar, list);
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
