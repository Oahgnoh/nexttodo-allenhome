// Completion history for the heatmap: how many tasks were finished on each day, and the
// standard board — a column per week, Monday to Sunday down the rows — for the last twelve
// months or for a calendar year, with fixed intensity levels.

import { addDays, dayOf, daysBetween, mondayOf, parseDay } from "./dates";

export type Mode = "rolling" | "year";

/** In the order the settings page offers them. */
export const MODES: readonly Mode[] = ["rolling", "year"];

/** The layout shown until the user picks another: the last twelve months, ending this month. */
export const DEFAULT_MODE: Mode = "rolling";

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

/* ---------- The standard board ---------- */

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

export interface HeatGrid {
  /** One column per week, Monday first down each column. */
  weeks: HeatCell[][];
  /** The column each month starts in, in order. */
  labels: Array<{ col: number; month: number }>;
  /** Completions from the first day of the range through today. */
  total: number;
  /** Days in the range with at least one completion. */
  activeDays: number;
  /** Longest run of consecutive days with a completion inside the range; 0 when none. */
  bestStreak: number;
}

/**
 * rolling: 53 columns ending with the week of `today`; days after today are left out.
 * year:    the calendar year `year`, padded to whole weeks; days outside the year are left out
 *          and days after today are drawn faintly (future).
 */
export function buildHeatGrid(
  mode: Mode,
  year: number,
  counts: Map<string, number>,
  today: string,
): HeatGrid {
  const end = parseDay(today);
  let start: Date;
  let cols: number;

  if (mode === "rolling") {
    start = addDays(mondayOf(end), -52 * 7);
    cols = 53;
  } else {
    const first = new Date(year, 0, 1);
    const last = new Date(year, 11, 31);
    start = mondayOf(first);
    cols = Math.round(daysBetween(dayOf(start), dayOf(mondayOf(last))) / 7) + 1;
  }

  const weeks: HeatCell[][] = [];
  const labels: Array<{ col: number; month: number }> = [];
  let total = 0;
  let activeDays = 0;
  let bestStreak = 0;
  let run = 0;
  // One cursor day stepped forward, rather than a fresh Date for every cell.
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());

  for (let c = 0; c < cols; c++) {
    const week: HeatCell[] = [];
    for (let r = 0; r < 7; r++) {
      const day = dayOf(cursor);
      let out = false;
      let future = false;
      if (mode === "year") {
        if (cursor.getFullYear() !== year) out = true;
        else if (day > today) future = true;
      } else if (day > today) {
        out = true;
      }
      const count = out || future ? 0 : (counts.get(day) ?? 0);
      if (!out && !future) {
        total += count;
        if (count > 0) {
          activeDays += 1;
          run += 1;
          if (run > bestStreak) bestStreak = run;
        } else {
          run = 0;
        }
      } else if (!out) {
        run = 0;
      }
      week.push({ date: day, count, level: levelOf(count), future, out, today: day === today });
      if (!out && cursor.getDate() === 1) labels.push({ col: c, month: cursor.getMonth() });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }

  return { weeks, labels, total, activeDays, bestStreak };
}
