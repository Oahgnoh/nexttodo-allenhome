// The yearly heatmap: the same card shell as the other home-page cards, with a title and range,
// a quiet line, three stat tiles (done, active days, completion rate) and one of two boards —
// the year calendar (twelve month columns by day, turned on its side on computers) or twelve
// small month calendars. The four intensity steps come from the chosen palette; today wears an
// ink ring, future days a faint outline, and hovering or tapping a square tells its day and
// count. The last twelve months or a calendar year; a past year is picked through NextTodo's
// own menu.

import { parseDay } from "./dates";
import { count, h } from "./dom";
import { buildHeat, type HeatCell, type HeatData, type HeatMonth, type HeatPalette, type HeatStyle, type Mode } from "./heat";
import { showHeatCard } from "./heat-card";
import { heatText, type HeatText } from "./heat-text";
import { cardHost } from "./insight-cards";
import { applyPalette } from "./palettes";
import type { Lang } from "./strings";

export interface HeatOptions {
  mode: Mode;
  style: HeatStyle;
  palette: HeatPalette;
  year: number;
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

/** A little picture frame: the make-a-card button's mark. */
function pictureIcon(): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.9");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const frame = document.createElementNS(ns, "rect");
  frame.setAttribute("x", "3");
  frame.setAttribute("y", "4.5");
  frame.setAttribute("width", "18");
  frame.setAttribute("height", "15");
  frame.setAttribute("rx", "3.2");
  const dot = document.createElementNS(ns, "circle");
  dot.setAttribute("cx", "8.4");
  dot.setAttribute("cy", "9.6");
  dot.setAttribute("r", "1.4");
  dot.setAttribute("fill", "currentColor");
  dot.setAttribute("stroke", "none");
  const hills = document.createElementNS(ns, "path");
  hills.setAttribute("d", "m4.2 17 4.6-4.4 3.6 3.4 2.6-2.5 4.8 4.2");
  svg.append(frame, dot, hills);
  return svg;
}

/** The tooltip and spoken line for one square. */
export function tipFor(cell: HeatCell, t: HeatText, lang: Lang): string {
  const d = parseDay(cell.date);
  const wd = t.weekdays[(d.getDay() + 6) % 7];
  const date =
    lang === "zh"
      ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${wd}`
      : `${wd}, ${t.months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  const done = cell.count > 0 ? t.completed(cell.count) : t.nothing;
  if (cell.future) return `${date} · ${t.upcoming}`;
  if (cell.today) return `${date} · ${t.today} · ${done}`;
  return `${date} · ${done}`;
}

/** The name of a month block, with its year at the start of a rolling range and at each new year. */
function monthTitle(m: HeatMonth, index: number, mode: Mode, t: HeatText): string {
  if (mode === "rolling" && (index === 0 || m.month === 0)) return t.monthWithYear(m.year, m.month);
  return t.months[m.month];
}

/** One day's square: its intensity, today's ring and the tooltip; future squares stay faint. */
function cellEl(cell: HeatCell, t: HeatText, lang: Lang): HTMLElement {
  const el = h("i", `h-cell${cell.out ? " is-out" : cell.future ? " is-future" : ""}${cell.today ? " is-today" : ""}`);
  el.dataset.level = String(cell.out || cell.future ? 0 : cell.level);
  if (!cell.out) el.dataset.tip = tipFor(cell, t, lang);
  return el;
}

function blankCell(): HTMLElement {
  const el = h("i", "h-cell is-blank");
  el.setAttribute("aria-hidden", "true");
  return el;
}

/** The year calendar standing upright: twelve month columns across the top, days 1–31 down the
 * left — the board the phone screenshots show. */
function yearPortrait(data: HeatData, t: HeatText, lang: Lang, summary: string): HTMLElement {
  const grid = h("div", "h-ycal h-year-p");
  grid.setAttribute("role", "img");
  grid.setAttribute("aria-label", summary);

  const head = h("div", "h-yline h-yhead");
  head.setAttribute("aria-hidden", "true");
  head.append(h("span", "h-ycorner"));
  // Twelve columns leave ~20 px a label: month names only, so none is ever cut off.
  data.months.forEach((m) => head.append(h("span", "h-mlab", t.months[m.month])));
  grid.append(head);

  for (let d = 0; d < 31; d++) {
    const row = h("div", "h-yline h-yrow");
    const num = h("span", "h-dnum", String(d + 1));
    num.setAttribute("aria-hidden", "true");
    row.append(num);
    for (const m of data.months) {
      const cell = m.days[d];
      row.append(cell ? cellEl(cell, t, lang) : blankCell());
    }
    grid.append(row);
  }
  return grid;
}

/** The year calendar on its side for computers: twelve month rows down the left, days 1–31
 * across the top. */
function yearLandscape(data: HeatData, t: HeatText, lang: Lang, summary: string): HTMLElement {
  const grid = h("div", "h-ycal h-year-l");
  grid.setAttribute("role", "img");
  grid.setAttribute("aria-label", summary);

  const head = h("div", "h-yline h-ylhead");
  head.setAttribute("aria-hidden", "true");
  head.append(h("span", "h-ylcorner"));
  for (let d = 0; d < 31; d++) head.append(h("span", "h-dnum", String(d + 1)));
  grid.append(head);

  data.months.forEach((m) => {
    const row = h("div", "h-yline");
    // The month gutter is 30 px wide, so the short month name is the one that always fits.
    const label = h("span", "h-mlab h-ymlab", t.months[m.month]);
    label.setAttribute("aria-hidden", "true");
    row.append(label);
    for (let d = 0; d < 31; d++) {
      const cell = m.days[d];
      row.append(cell ? cellEl(cell, t, lang) : blankCell());
    }
    grid.append(row);
  });
  return grid;
}

/** Twelve small month calendars, Monday-first weeks, sized to sit three to six across. */
function monthsBoard(data: HeatData, t: HeatText, lang: Lang, summary: string): HTMLElement {
  const grid = h("div", "h-mgrid");
  grid.setAttribute("role", "img");
  grid.setAttribute("aria-label", summary);
  data.months.forEach((m, i) => {
    const block = h("div", "h-month");
    const total = m.days.reduce((sum, cell) => sum + cell.count, 0);
    const title = h(
      "div",
      "h-mtitle",
      h("span", "h-mname", monthTitle(m, i, data.mode, t)),
      h("span", "h-mcount", t.monthTotal(total)),
    );
    title.setAttribute("aria-hidden", "true");
    const days = h("div", "h-mdays");
    for (const week of m.weeks) {
      for (const slot of week) days.append(slot ? cellEl(slot, t, lang) : blankCell());
    }
    block.append(title, days);
    grid.append(block);
  });
  return grid;
}

/** The yearly heatmap card. */
export function renderHeat(o: HeatOptions): HTMLElement {
  const t = heatText(o.lang);
  const data = buildHeat(o.mode, o.year, o.counts, o.today);
  const range = o.mode === "rolling" ? t.rangeRolling : t.yearName(o.year);
  const rate = Math.round(data.rate * 100);
  const empty = data.total === 0;
  const { host, card } = cardHost(t.name, "ex-heat", o.dark);
  card.dataset.style = o.style;
  card.dataset.palette = o.palette;
  applyPalette(card, o.palette, o.dark);

  // Head: the card's name, the range — a menu button in calendar-year mode when past years have
  // completions to switch to — and, once there is a year to show, the quiet make-a-card control.
  let rangeEl: HTMLElement;
  if (o.mode === "year" && o.years.length > 1 && o.onPickYear) {
    const btn = h("button", "b-range");
    btn.type = "button";
    btn.setAttribute("aria-haspopup", "menu");
    btn.setAttribute("aria-label", `${t.yearPick}: ${o.year}`);
    btn.append(document.createTextNode(range), chevron());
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
    rangeEl = btn;
  } else {
    rangeEl = h("span", "b-range is-static", range);
  }

  // Make a share card of this year, as the current layout, palette and range show it. The quiet
  // control sits beside the range in the head, in the same ghost style, rather than as a pill of
  // its own under the title.
  let makeBtn: HTMLButtonElement | null = null;
  if (!empty) {
    makeBtn = h("button", "h-make");
    makeBtn.type = "button";
    makeBtn.title = t.makeCard;
    makeBtn.setAttribute("aria-label", t.makeCardAria);
    makeBtn.append(pictureIcon(), h("span", "h-make-t", t.makeCard));
    makeBtn.addEventListener("click", () => {
      showHeatCard({
        data,
        mode: o.mode,
        style: o.style,
        palette: o.palette,
        today: o.today,
        range,
        lang: o.lang,
        dark: o.dark,
      });
    });
  }
  const tools = h("div", "h-tools", rangeEl);
  if (makeBtn) tools.append(makeBtn);
  card.append(h("div", "b-head", h("span", "b-title", t.name), tools));
  card.append(h("p", "h-tag", t.tagline));

  const stat = (value: string, label: string, hint: string): HTMLElement => {
    const tile = h("div", "h-stat", h("b", undefined, value), h("span", undefined, label));
    tile.title = hint;
    return tile;
  };
  card.append(
    h(
      "div",
      "h-stats",
      stat(count(data.total), t.statTotal, t.statTotalHint),
      stat(count(data.activeDays), t.statActive, t.statActiveHint),
      stat(`${rate}%`, t.statRate, t.statRateHint),
      stat(count(data.bestStreak), t.statStreak, t.statStreakHint),
    ),
  );

  if (empty) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const summary = t.summary(range, data.total, data.activeDays, rate, data.bestStreak);
  if (o.style === "months") {
    card.append(monthsBoard(data, t, o.lang, summary));
  } else {
    card.append(yearPortrait(data, t, o.lang, summary), yearLandscape(data, t, o.lang, summary));
  }

  const legend = h("span", "h-legend");
  legend.setAttribute("aria-hidden", "true");
  legend.append(h("span", undefined, t.less));
  for (let i = 0; i <= 4; i++) {
    const sq = h("i");
    sq.dataset.level = String(i);
    legend.append(sq);
  }
  legend.append(h("span", undefined, t.more));

  card.append(h("div", "b-foot", h("span", "l", t.note), legend));
  return host;
}

/** Opens NextTodo's own menu under `anchor` and gives the year picked, or null when it is closed. */
export async function chooseYear(years: number[], current: number, anchor: HTMLElement): Promise<number | null> {
  try {
    if (!nt.ui?.choose) return null;
    const chosen = await nt.ui.choose(
      years.map((y) => ({ value: String(y), label: String(y) })),
      { at: anchor, value: String(current) },
    );
    if (chosen === null) return null;
    const value = Number(chosen);
    return Number.isFinite(value) ? value : null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

let tipBound = false;

/** One shared tooltip for every heatmap on the page, shown beside the square under the pointer.
 * A square near the top of the frame opens it below instead, so it is never cut off by the frame. */
export function bindHeatTooltip(): void {
  if (tipBound) return;
  tipBound = true;
  const tip = h("div", "h-tip");
  tip.setAttribute("aria-hidden", "true");
  document.body.append(tip);

  // The text and the square's box are only read when the pointer enters another square: moving
  // inside one square then costs a style write, not a text rewrite and a layout read per event.
  let active: HTMLElement | null = null;
  let box: DOMRect | null = null;
  let below = false;

  const hide = () => {
    if (active === null) return;
    active = null;
    box = null;
    tip.classList.remove("is-on");
  };
  const show = (event: PointerEvent) => {
    const cell = (event.target as Element | null)?.closest?.<HTMLElement>(".h-cell");
    const text = cell?.dataset.tip;
    if (!cell || !text) {
      hide();
      return;
    }
    if (cell !== active) {
      active = cell;
      box = cell.getBoundingClientRect();
      below = box.top < 54;
      tip.textContent = text;
      tip.classList.toggle("is-below", below);
    }
    const rect = box as DOMRect;
    const half = 104;
    const x = Math.min(Math.max(event.clientX, half), Math.max(half, window.innerWidth - half));
    tip.style.left = `${x}px`;
    tip.style.top = `${below ? rect.bottom : rect.top}px`;
    tip.classList.add("is-on");
  };

  document.addEventListener("pointermove", show);
  document.addEventListener("pointerdown", show);
  window.addEventListener("scroll", hide, true);
  window.addEventListener("blur", hide);
}
