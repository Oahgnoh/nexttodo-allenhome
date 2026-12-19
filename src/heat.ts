// Completion history for the heatmap: how many tasks were finished on each day, and the
// twelve-month board (the last twelve months, or a calendar year) with fixed intensity levels.

import { parseDay } from "./dates";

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

/* ---------- The twelve-month board ---------- */

export interface HeatCell {
  /** Local day, `YYYY-MM-DD`. */
  date: string;
  /** Day of the month, 1–31. */
  day: number;
  count: number;
  /** 0–4 fixed intensity. */
  level: number;
  today: boolean;
  /** After today: drawn faint, never counted. */
  future: boolean;
}

export interface HeatRow {
  year: number;
  /** 0–11. */
  month: number;
  /** One slot per day of the month, 1–31; null where the month has no such day. */
  cells: Array<HeatCell | null>;
}

export interface HeatBoard {
  rows: HeatRow[];
  /** Completions from the first day of the range through today. */
  total: number;
  /** Days in the range with at least one completion. */
  activeDays: number;
  /** Longest run of consecutive days with a completion inside the range; 0 when none. */
  bestStreak: number;
}

/**
 * rolling: the twelve calendar months ending with the month of `today`.
 * year:    January to December of `year`.
 * Days after today in the current month or year are marked `future`.
 */
export function buildHeatBoard(
  mode: Mode,
  year: number,
  counts: Map<string, number>,
  today: string,
): HeatBoard {
  const now = parseDay(today);
  let startYear: number;
  let startMonth: number;
  if (mode === "rolling") {
    startYear = now.getFullYear();
    startMonth = now.getMonth() - 11;
    while (startMonth < 0) {
      startMonth += 12;
      startYear -= 1;
    }
  } else {
    startYear = year;
    startMonth = 0;
  }

  const rows: HeatRow[] = [];
  let total = 0;
  let activeDays = 0;
  let bestStreak = 0;
  let run = 0;

  for (let i = 0; i < 12; i++) {
    const monthIndex = startMonth + i;
    const y = startYear + Math.floor(monthIndex / 12);
    const month = ((monthIndex % 12) + 12) % 12;
    const last = new Date(y, month + 1, 0).getDate();
    const cells: Array<HeatCell | null> = [];
    for (let day = 1; day <= 31; day++) {
      if (day > last) {
        cells.push(null);
        continue;
      }
      const date = `${y}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const future = date > today;
      const count = future ? 0 : (counts.get(date) ?? 0);
      if (future) {
        run = 0;
      } else {
        total += count;
        if (count > 0) {
          activeDays += 1;
          run += 1;
          if (run > bestStreak) bestStreak = run;
        } else {
          run = 0;
        }
      }
      cells.push({ date, day, count, level: levelOf(count), today: date === today, future });
    }
    rows.push({ year: y, month, cells });
  }

  return { rows, total, activeDays, bestStreak };
}
