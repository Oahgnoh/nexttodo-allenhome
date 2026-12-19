// The completion heatmap card: the same poster shell as the other home-page cards, with a big
// total over a twelve-row calendar of squares — one row per month, one column per day of the
// month — painted in the done tone's ramp. The last twelve months or a calendar year; a past
// year is picked through NextTodo's own menu.

import { parseDay } from "./dates";
import { count, h } from "./dom";
import { buildHeatBoard, type HeatCell, type Mode } from "./heat";
import { heatText, type HeatText } from "./heat-text";
import { cardHost } from "./insight-cards";
import type { Lang } from "./strings";

export interface HeatOptions {
  mode: Mode;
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

/** The tooltip and spoken line for one square. */
export function tipFor(cell: HeatCell, t: HeatText, lang: Lang): string {
  const d = parseDay(cell.date);
  const wd = t.weekdays[(d.getDay() + 6) % 7];
  const date =
    lang === "zh"
      ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${wd}`
      : `${wd}, ${t.months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  if (cell.today) return `${t.today} · ${cell.count > 0 ? t.completed(cell.count) : t.nothing}`;
  return `${date} · ${cell.count > 0 ? t.completed(cell.count) : t.nothing}`;
}

/** The heatmap card. */
export function renderHeat(o: HeatOptions): HTMLElement {
  const t = heatText(o.lang);
  const board = buildHeatBoard(o.mode, o.year, o.counts, o.today);
  const range = o.mode === "rolling" ? t.rangeRolling : t.yearName(o.year);
  const empty = board.total === 0;
  const { host, card } = cardHost(t.name, "ex-heat", o.dark);

  // Head: the card's name, and the range — a menu button in calendar-year mode when past years
  // have completions to switch to.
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
  card.append(h("div", "b-head", h("span", "b-title", t.name), rangeEl));

  card.append(
    h("div", "b-hero", h("b", undefined, count(board.total)), h("span", undefined, t.unit)),
    h("div", "b-cap", t.cap(board.activeDays, board.bestStreak)),
  );

  if (empty) {
    card.append(h("p", "ex-empty", t.empty));
    return host;
  }

  const grid = h("div", "h-grid");
  grid.setAttribute("role", "img");
  grid.setAttribute("aria-label", t.summary(range, board.total, board.activeDays, board.bestStreak));
  for (const row of board.rows) {
    const line = h("div", "h-row");
    const label = h("span", "h-mon", t.months[row.month]);
    label.setAttribute("aria-hidden", "true");
    line.append(label);
    for (const cell of row.cells) {
      if (!cell) {
        const out = h("i", "h-cell is-out");
        out.setAttribute("aria-hidden", "true");
        line.append(out);
        continue;
      }
      const el = h("i", `h-cell${cell.future ? " is-future" : ""}${cell.today ? " is-today" : ""}`);
      el.dataset.level = String(cell.future ? 0 : cell.level);
      if (cell.future) {
        el.dataset.future = "";
      } else {
        el.dataset.tip = tipFor(cell, t, o.lang);
      }
      line.append(el);
    }
    grid.append(line);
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

  card.append(grid, h("div", "b-foot", h("span", "l", t.note), legend));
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
