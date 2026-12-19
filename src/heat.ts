// Completion history for the yearly heatmap: how many tasks were finished on each day, laid
// out for three boards — the classic week strip, the twelve months by day (a vertical year
// calendar on phones, turned on its side on computers) and twelve small month calendars — for
// the last twelve months or for a calendar year, with fixed intensity levels.

import { addDays, dayOf, daysBetween, mondayOf, parseDay } from "./dates";

export type Mode = "rolling" | "year";

/** In the order the settings page offers them. */
export const MODES: readonly Mode[] = ["rolling", "year"];

/** The layout shown until the user picks another: the last twelve months, ending this month. */
export const DEFAULT_MODE: Mode = "rolling";

export type HeatStyle = "auto" | "months" | "weeks";

/** In the order the settings page offers them. */
export const HEAT_STYLES: readonly HeatStyle[] = ["auto", "months", "weeks"];

/** Auto: the year calendar, down the phone and across the computer. */
export const DEFAULT_STYLE: HeatStyle = "auto";

export type HeatPalette = "amber" | "gold" | "ocean" | "mint" | "violet" | "rose";

/** In the order the settings page offers them. */
export const HEAT_PALETTES: readonly HeatPalette[] = ["amber", "gold", "ocean", "mint", "violet", "rose"];

export const DEFAULT_PALETTE: HeatPalette = "amber";

/* ---------- Years ---------- */

/** Years worth offering in the calendar-year layout: this year, plus any earlier year with a
 * completion on record, newest first. */
export function yearsOf(counts: Map<string, number>, today: string): number[] {
  const years = new Set<number>([Number(today.slice(0, 4))]);
  for (const [day, n] of counts) {
    if (n <= 0) continue;
    const year = Number(day.slice(0, 4));
    if (Number.isInteger(year)) years.add(year);
  }
  return [...years].sort((a, b) => b - a);
}

/* ---------- Intensity ---------- */

/** Fixed buckets: 1, 2–3, 4–5, 6+. Stable from day to day, unlike quantile scales. */
export function levelOf(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

/* ---------- The boards ---------- */

export interface HeatCell {
  /** Local day, `YYYY-MM-DD`. */
  date: string;
  count: number;
  /** 0–4 fixed intensity. */
  level: number;
  /** After today: drawn faint, never counted. */
  future: boolean;
  /** Outside the range: keeps its slot, drawn as nothing. */
  out: boolean;
  today: boolean;
}

export interface HeatMonth {
  year: number;
  /** 0–11. */
  month: number;
  /** The month's days, the 1st first. */
  days: HeatCell[];
  /** The month as Monday-first weeks; null fills the slots before the 1st and after the last day. */
  weeks: Array<Array<HeatCell | null>>;
}

export interface HeatData {
  mode: Mode;
  /** The twelve months drawn, in order. */
  months: HeatMonth[];
  /** The week strip: one column per week, Monday first down each column. */
  weeks: HeatCell[][];
  /** The column each month starts in, in order. */
  labels: Array<{ col: number; month: number }>;
  /** Completions from the first day of the range through today. */
  total: number;
  /** Days in the range with at least one completion. */
  activeDays: number;
  /** Longest run of consecutive days with a completion inside the range; 0 when none. */
  bestStreak: number;
  /** Days from the first day of the range through today (the whole year for a past year). */
  elapsedDays: number;
  /** Active days over elapsed days, 0–1. */
  rate: number;
}

const pad2 = (n: number): string => String(n).padStart(2, "0");

/** Monday = 0 … Sunday = 6. */
function mondayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/**
 * rolling: the twelve calendar months ending with the month of `today` — from the 1st of the
 *          month eleven months back through the end of this month, future days left faint.
 * year:    January to December of `year`, padded to whole weeks for the strip; days after today
 *          are faint and never counted.
 */
export function buildHeat(mode: Mode, year: number, counts: Map<string, number>, today: string): HeatData {
  const now = parseDay(today);
  let start: Date;
  const monthList: Array<{ year: number; month: number }> = [];

  if (mode === "rolling") {
    start = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    for (let i = 0; i < 12; i++) {
      const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
      monthList.push({ year: d.getFullYear(), month: d.getMonth() });
    }
  } else {
    start = new Date(year, 0, 1);
    for (let m = 0; m < 12; m++) monthList.push({ year, month: m });
  }

  const lastMonth = monthList[11];
  const displayEndDate = new Date(lastMonth.year, lastMonth.month + 1, 0);
  const displayStart = dayOf(start);
  const displayEnd = dayOf(displayEndDate);

  const months: HeatMonth[] = monthList.map(({ year: y, month: m }) => {
    const total = new Date(y, m + 1, 0).getDate();
    const days: HeatCell[] = [];
    for (let d = 1; d <= total; d++) {
      const date = `${y}-${pad2(m + 1)}-${pad2(d)}`;
      const future = date > today;
      const count = future ? 0 : (counts.get(date) ?? 0);
      days.push({ date, count, level: levelOf(count), future, out: false, today: date === today });
    }
    const lead = mondayIndex(new Date(y, m, 1));
    const slots: Array<HeatCell | null> = new Array<HeatCell | null>(lead).fill(null);
    for (const day of days) slots.push(day);
    while (slots.length % 7 !== 0) slots.push(null);
    // Six rows every month, so the twelve month calendars line up whatever day they begin on.
    while (slots.length < 42) slots.push(null);
    const weeks: Array<Array<HeatCell | null>> = [];
    for (let i = 0; i < slots.length; i += 7) weeks.push(slots.slice(i, i + 7));
    return { year: y, month: m, days, weeks };
  });

  // The week strip spanning the whole range, padded to whole Monday-first weeks.
  const stripStart = mondayOf(start);
  const stripEnd = addDays(displayEndDate, 6 - mondayIndex(displayEndDate));
  const cols = Math.round(daysBetween(dayOf(stripStart), dayOf(stripEnd)) / 7) + 1;
  const labels = monthList.map(({ year: y, month: m }) => ({
    col: Math.round(daysBetween(dayOf(stripStart), dayOf(new Date(y, m, 1))) / 7),
    month: m,
  }));
  const weeks: HeatCell[][] = [];
  const cursor = new Date(stripStart.getFullYear(), stripStart.getMonth(), stripStart.getDate());
  for (let c = 0; c < cols; c++) {
    const week: HeatCell[] = [];
    for (let r = 0; r < 7; r++) {
      const date = dayOf(cursor);
      const out = date < displayStart || date > displayEnd;
      const future = !out && date > today;
      const count = out || future ? 0 : (counts.get(date) ?? 0);
      week.push({
        date,
        count,
        level: levelOf(count),
        future,
        out,
        today: !out && date === today,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }

  // The range's totals, counting through today only (a past year counts whole).
  const countEnd = today < displayEnd ? today : displayEnd;
  let total = 0;
  let activeDays = 0;
  let bestStreak = 0;
  let run = 0;
  let elapsedDays = 0;
  const walk = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (dayOf(walk) <= countEnd) {
    const count = counts.get(dayOf(walk)) ?? 0;
    elapsedDays += 1;
    total += count;
    if (count > 0) {
      activeDays += 1;
      run += 1;
      if (run > bestStreak) bestStreak = run;
    } else {
      run = 0;
    }
    walk.setDate(walk.getDate() + 1);
  }

  return {
    mode,
    months,
    weeks,
    labels,
    total,
    activeDays,
    bestStreak,
    elapsedDays,
    rate: elapsedDays > 0 ? activeDays / elapsedDays : 0,
  };
}
