// The detailed heatmap card: the standard card shell around a reading head (big total, a line of
// stats, the year switch), the full-width grid, and only a one-line foot with the legend. On a
// wide page the grid is the same 53-week strip as the standard card; on a phone (container under
// 480 px) it turns into a month calendar — one row per month, up to 31 day columns — so the
// whole year fits a narrow screen with larger squares and no sideways scrolling. Same shell,
// width, data, palette and tooltip language as the standard card.

import { h } from "./dom";
import { applyPalette, buildGrid, type DayCell, type Grid, type Mode, type PaletteId } from "./heat";
import { heatText, type HeatText } from "./heat-text";
import { tipFor } from "./heatmap";
import type { Lang } from "./strings";

export interface HeatDetailOptions {
  mode: Mode;
  year: number;
  palette: PaletteId;
  counts: Map<string, number>;
  today: string;
  lang: Lang;
  dark: boolean;
  /** Years offered in the calendar-year layout, newest first; the current year is always one. */
  years: number[];
  /** Opens the host's menu under `anchor` and gives the year picked, or null when it is closed. */
  onPickYear?: (anchor: HTMLElement) => Promise<number | null>;
  onYear?: (year: number) => void;
}

function chevron(): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", "m6 9 6 6 6-6");
  svg.append(p);
  return svg;
}

function legend(t: HeatText): HTMLElement {
  const box = h("div", "hm-legend");
  box.setAttribute("aria-hidden", "true");
  box.append(h("span", undefined, t.less));
  for (let i = 0; i <= 4; i++) {
    const sq = h("i");
    sq.dataset.level = String(i);
    box.append(sq);
  }
  box.append(h("span", undefined, t.more));
  return box;
}

/** The longest run of days with a completion on record inside the grid; days outside the range
 * (padding before the year, future padding in the rolling layout) are skipped, days after today
 * in a calendar year break the run. */
function longestStreak(grid: Grid): number {
  let best = 0;
  let run = 0;
  for (const week of grid.weeks) {
    for (const cell of week) {
      if (cell.out) continue;
      if (cell.future) {
        run = 0;
        continue;
      }
      if (cell.count > 0) {
        run += 1;
        if (run > best) best = run;
      } else {
        run = 0;
      }
    }
  }
  return best;
}

/** The month calendar: every day the grid covers, laid out under its month. Days the grid leaves
 * out (outside the year, after today in the rolling layout, past a month's end) stay invisible
 * placeholders so every row keeps the same 31 columns. */
function monthCalendar(grid: Grid, t: HeatText, lang: Lang): HTMLElement[] {
  const byDate = new Map<string, DayCell>();
  const months: Array<{ y: number; m: number }> = [];
  const seen = new Set<string>();
  for (const week of grid.weeks) {
    for (const cell of week) {
      if (cell.out) continue;
      byDate.set(cell.date, cell);
      const y = Number(cell.date.slice(0, 4));
      const m = Number(cell.date.slice(5, 7)) - 1;
      const key = `${y}-${m}`;
      if (!seen.has(key)) {
        seen.add(key);
        months.push({ y, m });
      }
    }
  }
  const rows: HTMLElement[] = [];
  for (const { y, m } of months) {
    const cells = h("div", "hd-mcells");
    const last = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= 31; d++) {
      const day = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const info = d <= last ? byDate.get(day) : undefined;
      if (!info) {
        cells.append(h("i", "hm-cell is-out"));
        continue;
      }
      const el = h("i", `hm-cell hd-mcell${info.future ? " is-future" : ""}${info.today ? " is-today" : ""}`);
      el.dataset.level = String(info.future ? 0 : info.level);
      el.dataset.tip = tipFor(info, t, lang);
      cells.append(el);
    }
    const label = h("span", "hd-mlabel", t.months[m]);
    label.setAttribute("aria-hidden", "true");
    rows.push(h("div", "hd-mrow", label, cells));
  }
  return rows;
}

export function renderHeatDetail(o: HeatDetailOptions): HTMLElement {
  const t = heatText(o.lang);
  const grid = buildGrid(o.mode, o.year, o.counts, o.today);
  const range = o.mode === "rolling" ? t.last12 : t.yearName(o.year);
  const best = longestStreak(grid);
  const empty = grid.total === 0;
  const summary = t.summary(range, grid.total, grid.activeDays, best);

  const card = h("section", `hd hm-mode-${o.mode}`);
  card.dataset.pal = o.palette;
  applyPalette(card, o.palette, o.dark);
  card.setAttribute("role", "group");
  card.setAttribute("aria-label", t.name);
  if (o.lang === "en") {
    // "Mon" / "Wed" / "Fri" need a wider weekday gutter than 一 / 三 / 五; the card keeps the same
    // 820 px width as the others and the cells yield that gutter instead.
    card.style.setProperty("--hm-gutter", "30px");
  }

  // Reading head: eyebrow, the big total with its line of stats, and the year switch (calendar
  // year only — the rolling layout always ends today).
  const eyebrow = h("div", "hd-eyebrow", h("i"), t.name);
  const lead = h(
    "div",
    "hd-lead",
    h(
      "div",
      "hd-display",
      h("span", "hd-num", grid.total.toLocaleString("en-US")),
      h("span", "hd-unit", t.bigUnit),
    ),
    h("div", "hd-sub", empty ? t.emptyHint : t.posterLine(range, grid.activeDays, best)),
  );
  const head = h("header", "hd-head", eyebrow, lead);
  if (o.mode === "year") {
    const label = t.yearName(o.year);
    if (o.years.length > 1 && o.onPickYear) {
      const btn = h("button", "hd-chip");
      btn.type = "button";
      btn.setAttribute("aria-haspopup", "menu");
      btn.setAttribute("aria-label", `${t.yearPick}: ${o.year}`);
      btn.append(document.createTextNode(label), chevron());
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const pick = o.onPickYear;
        if (!pick) return;
        void pick(btn)
          .then((picked) => {
            if (picked !== null && picked !== o.year) o.onYear?.(picked);
          })
          .catch(console.error);
      });
      head.append(btn);
    } else {
      head.append(h("span", "hd-chip is-static", label));
    }
  }
  card.append(head);

  // Phone layout: month rows.
  const months = h("div", "hd-months");
  months.setAttribute("role", "img");
  months.setAttribute("aria-label", summary);
  months.append(...monthCalendar(grid, t, o.lang));
  card.append(months);

  // Wide layout: the 53-week strip, in the same markup language as the standard card.
  const strip = h("div", "hd-strip");
  const plot = h("div", "hm-plot hd-plot");
  const monthRow = h("div", "hm-months");
  monthRow.setAttribute("aria-hidden", "true");
  const labelAt = new Map(grid.labels.map((l) => [l.col, l.month] as const));
  for (let c = 0; c < grid.weeks.length; c++) {
    const col = h("div", "hm-mcol");
    const month = labelAt.get(c);
    if (month !== undefined) {
      const label = h("span", undefined, t.months[month]);
      if (month % 2 === 0) label.classList.add("is-alt");
      col.append(label);
    }
    monthRow.append(col);
  }
  const dayRow = h("div", "hm-days");
  dayRow.setAttribute("aria-hidden", "true");
  for (let r = 0; r < 7; r++) dayRow.append(h("span", undefined, r % 2 === 0 && r < 6 ? t.weekdays[r / 2] : ""));
  const weeks = h("div", "hm-weeks");
  weeks.setAttribute("role", "img");
  weeks.setAttribute("aria-label", summary);
  for (const week of grid.weeks) {
    const col = h("div", "hm-week");
    for (const cell of week) {
      const el = h(
        "i",
        `hm-cell${cell.out ? " is-out" : cell.future ? " is-future" : ""}${cell.today ? " is-today" : ""}`,
      );
      el.dataset.level = String(cell.level);
      if (!cell.out) el.dataset.tip = tipFor(cell, t, o.lang);
      col.append(el);
    }
    weeks.append(col);
  }
  plot.append(monthRow, dayRow, weeks);
  strip.append(plot);
  card.append(strip);

  // Foot: one short note at the left, the legend at the right (hidden while nothing is done yet).
  const foot = h("div", "hd-foot", h("span", "hd-note", t.oneDay));
  if (!empty) foot.append(legend(t));
  card.append(foot);

  const host = h("div", "hd-host");
  host.append(card);
  return host;
}
