// The three extra cards on the plugin home page, worked out from the same read of the user's
// tasks and completion history: what needs attention now, what falls due over the next seven
// days, and how this week compares with the same point last week.

import type { Data } from "@nexttodo/plugin";
import { addDays, dayOf, daysBetween, mondayOf, parseDay } from "./dates";
import type { Mine } from "./summary";

export type CareTone = "overdue" | "today" | "plan";

export interface CareItem {
  id: string;
  title: string;
  folder: string;
  tone: CareTone;
  /** Whole days past due (0 for today's and blocked tasks). */
  days: number;
  /** Due time on today's tasks, "HH:MM", for ordering; empty when none. */
  time: string;
}

export interface CareBoard {
  items: CareItem[];
  overdue: number;
  today: number;
  waiting: number;
  total: number;
}

export interface NextDay {
  date: string;
  count: number;
}

export interface NextBoard {
  days: NextDay[];
  total: number;
  /** Index in `days` of the first busiest day; -1 when nothing is due. */
  peak: number;
}

export interface WeekDay {
  date: string;
  /** Completed count, or null for a day still to come this week. */
  count: number | null;
  today: boolean;
}

export interface WeekBoard {
  days: WeekDay[];
  done: number;
  prevDone: number;
  /** Percent change on the same point last week; null when there is no base to compare with. */
  delta: number | null;
}

export interface Insights {
  care: CareBoard;
  next: NextBoard;
  week: WeekBoard;
}

/**
 * `today` is the local day (`YYYY-MM-DD`), `counts` maps each day to completions on record.
 * Needs attention is capped later by the card; the board keeps the whole list so the card can
 * say how many are left out. Overdue and due today follow the overview strip's rule (open ready
 * or waiting tasks with a due date, of the user's own); a waiting task not already overdue or
 * due today is blocked by its prerequisite.
 */
export function analyzeInsights(
  data: Data,
  today: string,
  counts: Map<string, number>,
  mine: Mine,
): Insights {
  const folders = data.folders ?? [];
  const folderNames = new Map(folders.map((f) => [f.id, f.name] as const));
  const tasks = data.tasks ?? [];

  // ---------- Needs attention ----------
  const items: CareItem[] = [];
  let overdue = 0;
  let dueToday = 0;
  let waiting = 0;
  for (const task of tasks) {
    if (task.status !== "ready" && task.status !== "waiting") continue;
    if (!mine(task)) continue;
    const due = typeof task.due?.date === "string" ? task.due.date : null;
    const folder =
      task.folder_id !== null && task.folder_id !== undefined
        ? (folderNames.get(task.folder_id) ?? "")
        : "";
    const title = task.title ?? "";
    if (due !== null && due < today) {
      overdue += 1;
      items.push({
        id: task.id,
        title,
        folder,
        tone: "overdue",
        days: Math.max(1, daysBetween(due, today)),
        time: "",
      });
    } else if (due === today) {
      dueToday += 1;
      items.push({
        id: task.id,
        title,
        folder,
        tone: "today",
        days: 0,
        time: task.due?.time ?? "",
      });
    } else if (task.status === "waiting") {
      waiting += 1;
      items.push({ id: task.id, title, folder, tone: "plan", days: 0, time: "" });
    }
  }
  const rank: Record<CareTone, number> = { overdue: 0, today: 1, plan: 2 };
  items.sort((a, b) => {
    if (a.tone !== b.tone) return rank[a.tone] - rank[b.tone];
    if (a.tone === "overdue" && a.days !== b.days) return b.days - a.days;
    if (a.tone === "today" && a.time !== b.time) return a.time < b.time ? -1 : 1;
    if (a.title !== b.title) return a.title < b.title ? -1 : 1;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
  const care: CareBoard = { items, overdue, today: dueToday, waiting, total: items.length };

  // ---------- Next 7 days ----------
  const base = parseDay(today);
  const days: NextDay[] = [];
  for (let i = 1; i <= 7; i++) days.push({ date: dayOf(addDays(base, i)), count: 0 });
  const end = days[6].date;
  for (const task of tasks) {
    if (task.status !== "ready" && task.status !== "waiting") continue;
    if (!mine(task)) continue;
    const due = task.due?.date;
    if (typeof due !== "string" || due <= today || due > end) continue;
    const index = daysBetween(today, due) - 1;
    if (index >= 0 && index < 7) days[index].count += 1;
  }
  let nextTotal = 0;
  let peak = -1;
  for (let i = 0; i < 7; i++) {
    nextTotal += days[i].count;
    if (days[i].count > 0 && (peak < 0 || days[i].count > days[peak].count)) peak = i;
  }
  const next: NextBoard = { days, total: nextTotal, peak };

  // ---------- This week ----------
  const monday = mondayOf(base);
  const offset = daysBetween(dayOf(monday), today);
  const weekDays: WeekDay[] = [];
  let done = 0;
  for (let i = 0; i < 7; i++) {
    const date = dayOf(addDays(monday, i));
    if (i > offset) {
      weekDays.push({ date, count: null, today: false });
      continue;
    }
    const count = counts.get(date) ?? 0;
    done += count;
    weekDays.push({ date, count, today: i === offset });
  }
  const prevMonday = addDays(monday, -7);
  let prevDone = 0;
  for (let i = 0; i <= offset; i++) prevDone += counts.get(dayOf(addDays(prevMonday, i))) ?? 0;
  const delta = prevDone > 0 ? Math.round(((done - prevDone) / prevDone) * 100) : null;
  const week: WeekBoard = { days: weekDays, done, prevDone, delta };

  return { care, next, week };
}

/** A stable signature of everything the three cards draw, so an unchanged data event redraws nothing. */
export function insightsSignature(i: Insights): string {
  const care = i.care.items
    .map((x) => [x.id, x.tone, x.days, x.time, x.title, x.folder].join("~"))
    .join("^");
  const next = i.next.days.map((d) => d.count).join(",");
  const week = i.week.days.map((d) => (d.count === null ? "x" : String(d.count))).join(",");
  return `${care}|${i.care.overdue},${i.care.today},${i.care.waiting}|${next}|${week}|${i.week.prevDone}`;
}
