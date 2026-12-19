// The five extra cards on the plugin overview page, worked out from the same read of the user's
// tasks and completion history: what needs attention now, what falls due over the next seven
// days, how this week compares with the same point last week, where the last 30 days of
// completions went by top-level folder, and how this month is going against the same point
// last month.

import type { Data } from "@nexttodo/plugin";
import { addDays, dayOf, daysBetween, isDay, mondayOf, parseDay } from "./dates";
import type { Mine } from "./summary";

export type CareTone = "overdue" | "today" | "plan";

export interface CareItem {
  id: string;
  title: string;
  folder: string;
  /** The folder's own colour (a preset name or `#rrggbb`) when it has one. */
  color: string | null;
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

export interface NextItem {
  id: string;
  title: string;
  folder: string;
  /** The folder's own colour (a preset name or `#rrggbb`) when it has one. */
  color: string | null;
  /** Waiting on a prerequisite. */
  waiting: boolean;
  /** Due time, "HH:MM"; empty when none. */
  time: string;
}

export interface NextDay {
  date: string;
  count: number;
  /** Every task that makes up the day's count, by due time, then title and id. */
  items: NextItem[];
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
  /** Completions on the same weekday last week, or null for a day still to come. */
  prev: number | null;
  today: boolean;
}

export interface WeekBoard {
  days: WeekDay[];
  done: number;
  prevDone: number;
  /** Percent change on the same point last week; null when there is no base to compare with. */
  delta: number | null;
}

export interface ProjectSlice {
  /** Root folder id, "" for completions with no (or a missing) folder, "other" for the tail. */
  id: string;
  name: string;
  /** The top-level folder's own colour (a preset name or `#rrggbb`) when it has one. */
  color: string | null;
  count: number;
  /** Count as a fraction of the 30-day total. */
  share: number;
  /** 0–2 for the three leading folders, 3 for the grouped tail. */
  rank: number;
}

export interface ProjectBoard {
  items: ProjectSlice[];
  /** Completions over the last 30 days, today included. */
  total: number;
}

export interface Busiest {
  date: string;
  count: number;
}

export interface MonthBoard {
  done: number;
  /** Days so far this month with at least one completion. */
  active: number;
  /** Completions per active day; null when nothing is done. */
  average: number | null;
  /** The day with the most completions (the earliest when tied); null when nothing is done. */
  busiest: Busiest | null;
  /** Completions from the 1st of last month through the same day of the month. */
  prevDone: number;
  /** Percent change against the same point last month; null when there is no base. */
  delta: number | null;
  /** 1–12 of the month read. */
  month: number;
}

export interface Insights {
  care: CareBoard;
  next: NextBoard;
  week: WeekBoard;
  projects: ProjectBoard;
  month: MonthBoard;
}

/**
 * `today` is the local day (`YYYY-MM-DD`), `counts` maps each day to completions on record.
 * Needs attention is capped later by the card; the board keeps the whole list so the card can
 * say how many are left out. Overdue and due today follow the same rule as Next: open ready or waiting tasks with a due date, of the user's own; a waiting task not already overdue or
 * due today is blocked by its prerequisite.
 */
export function analyzeInsights(
  data: Data,
  today: string,
  counts: Map<string, number>,
  mine: Mine,
): Insights {
  const folders = data.folders ?? [];
  const folderById = new Map(folders.map((f) => [f.id, f] as const));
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
      task.folder_id !== null && task.folder_id !== undefined ? folderById.get(task.folder_id) : undefined;
    const folderName = folder?.name ?? "";
    const folderColor = typeof folder?.color === "string" ? folder.color : null;
    const title = task.title ?? "";
    if (due !== null && due < today) {
      overdue += 1;
      items.push({
        id: task.id,
        title,
        folder: folderName,
        color: folderColor,
        tone: "overdue",
        days: Math.max(1, daysBetween(due, today)),
        time: "",
      });
    } else if (due === today) {
      dueToday += 1;
      items.push({
        id: task.id,
        title,
        folder: folderName,
        color: folderColor,
        tone: "today",
        days: 0,
        time: task.due?.time ?? "",
      });
    } else if (task.status === "waiting") {
      waiting += 1;
      items.push({ id: task.id, title, folder: folderName, color: folderColor, tone: "plan", days: 0, time: "" });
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
  for (let i = 1; i <= 7; i++) days.push({ date: dayOf(addDays(base, i)), count: 0, items: [] });
  const end = days[6].date;
  for (const task of tasks) {
    if (task.status !== "ready" && task.status !== "waiting") continue;
    if (!mine(task)) continue;
    const due = task.due?.date;
    if (typeof due !== "string" || due <= today || due > end) continue;
    const index = daysBetween(today, due) - 1;
    if (index < 0 || index >= 7) continue;
    const folder =
      task.folder_id !== null && task.folder_id !== undefined ? folderById.get(task.folder_id) : undefined;
    days[index].count += 1;
    days[index].items.push({
      id: task.id,
      title: task.title ?? "",
      folder: folder?.name ?? "",
      color: typeof folder?.color === "string" ? folder.color : null,
      waiting: task.status === "waiting",
      time: typeof task.due?.time === "string" ? task.due.time : "",
    });
  }
  for (const day of days) {
    day.items.sort((a, b) => {
      if (a.time !== b.time) {
        if (a.time === "") return 1;
        if (b.time === "") return -1;
        return a.time < b.time ? -1 : 1;
      }
      if (a.title !== b.title) return a.title < b.title ? -1 : 1;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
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
  const prevMonday = addDays(monday, -7);
  const offset = daysBetween(dayOf(monday), today);
  const weekDays: WeekDay[] = [];
  let done = 0;
  let prevDone = 0;
  for (let i = 0; i < 7; i++) {
    const date = dayOf(addDays(monday, i));
    if (i > offset) {
      weekDays.push({ date, count: null, prev: null, today: false });
      continue;
    }
    const count = counts.get(date) ?? 0;
    const prev = counts.get(dayOf(addDays(prevMonday, i))) ?? 0;
    done += count;
    prevDone += prev;
    weekDays.push({ date, count, prev, today: i === offset });
  }
  const delta = prevDone > 0 ? Math.round(((done - prevDone) / prevDone) * 100) : null;
  const week: WeekBoard = { days: weekDays, done, prevDone, delta };

  // ---------- Project focus (last 30 days by top-level folder) ----------
  // Same completion rules as `completionCounts`: a done task's `done_at` plus every recorded
  // completion of a repeating task; a task's completions sit under the top-level folder it is
  // in now. Completions with no folder (or a folder no longer present) form one unfiled group.
  const taskById = new Map(tasks.map((t) => [t.id, t] as const));
  const topOf = (folderId: string | null | undefined): { key: string; name: string; color: string | null } => {
    if (folderId === null || folderId === undefined) return { key: "", name: "", color: null };
    let folder = folderById.get(folderId);
    if (!folder) return { key: "", name: "", color: null };
    // Walk up to the root; a cycle (bad data) stops where it repeats.
    const seen = new Set<string>();
    while (folder.parent_id !== null && folder.parent_id !== undefined && !seen.has(folder.id)) {
      seen.add(folder.id);
      const parent = folderById.get(folder.parent_id);
      if (!parent) break;
      folder = parent;
    }
    return {
      key: folder.id,
      name: folder.name ?? "",
      color: typeof folder.color === "string" ? folder.color : null,
    };
  };
  const windowStart = dayOf(addDays(base, -29));
  const buckets = new Map<string, { name: string; color: string | null; count: number }>();
  const addBucket = (task: Data["tasks"][number]): void => {
    const top = topOf(task.folder_id);
    const current = buckets.get(top.key);
    if (current) current.count += 1;
    else buckets.set(top.key, { name: top.name, color: top.color, count: 1 });
  };
  for (const task of tasks) {
    if (task.status !== "done" || typeof task.done_at !== "number" || !Number.isFinite(task.done_at)) continue;
    if (!mine(task)) continue;
    const date = new Date(task.done_at);
    if (Number.isNaN(date.getTime())) continue;
    const day = dayOf(date);
    if (day >= windowStart && day <= today) addBucket(task);
  }
  for (const record of data.completions ?? []) {
    if (!record || record.deleted || !isDay(record.done)) continue;
    if (record.done < windowStart || record.done > today) continue;
    const task = taskById.get(record.task_id);
    if (!task || !mine(task)) continue;
    addBucket(task);
  }
  const ranked = [...buckets.entries()]
    .filter(([, bucket]) => bucket.count > 0)
    .sort((a, b) => {
      if (a[1].count !== b[1].count) return b[1].count - a[1].count;
      if (a[1].name !== b[1].name) return a[1].name < b[1].name ? -1 : 1;
      return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
    });
  const projectTotal = ranked.reduce((sum, [, bucket]) => sum + bucket.count, 0);
  const slices: ProjectSlice[] = [];
  if (projectTotal > 0) {
    ranked.slice(0, 3).forEach(([id, bucket], rank) => {
      slices.push({
        id,
        name: bucket.name,
        color: bucket.color,
        count: bucket.count,
        share: bucket.count / projectTotal,
        rank,
      });
    });
    const rest = ranked.slice(3);
    const restCount = rest.reduce((sum, [, bucket]) => sum + bucket.count, 0);
    if (restCount > 0) {
      slices.push({ id: "other", name: "", color: null, count: restCount, share: restCount / projectTotal, rank: 3 });
    }
  }
  const projects: ProjectBoard = { items: slices, total: projectTotal };

  // ---------- This month ----------
  const year = base.getFullYear();
  const monthIndex = base.getMonth();
  const dayOfMonth = base.getDate();
  const monthStart = new Date(year, monthIndex, 1);
  let monthDone = 0;
  let active = 0;
  let best = 0;
  let bestDate: string | null = null;
  for (let d = 1; d <= dayOfMonth; d++) {
    const day = dayOf(addDays(monthStart, d - 1));
    const c = counts.get(day) ?? 0;
    monthDone += c;
    if (c > 0) active += 1;
    if (c > best) {
      best = c;
      bestDate = day;
    }
  }
  const prevFirst = new Date(year, monthIndex - 1, 1);
  const prevDays = new Date(year, monthIndex, 0).getDate();
  let prevMonthDone = 0;
  for (let d = 1; d <= Math.min(dayOfMonth, prevDays); d++) {
    prevMonthDone += counts.get(dayOf(addDays(prevFirst, d - 1))) ?? 0;
  }
  const monthDelta = prevMonthDone > 0 ? Math.round(((monthDone - prevMonthDone) / prevMonthDone) * 100) : null;
  const month: MonthBoard = {
    done: monthDone,
    active,
    average: active > 0 ? monthDone / active : null,
    busiest: bestDate !== null && best > 0 ? { date: bestDate, count: best } : null,
    prevDone: prevMonthDone,
    delta: monthDelta,
    month: monthIndex + 1,
  };

  return { care, next, week, projects, month };
}

/** A stable signature of everything the cards draw, so an unchanged data event redraws nothing. */
export function insightsSignature(i: Insights): string {
  const care = i.care.items
    .map((x) => [x.id, x.tone, x.days, x.time, x.title, x.folder, x.color ?? ""].join("~"))
    .join("^");
  const next = i.next.days
    .map(
      (d) =>
        `${d.count}:${d.items
          .map((x) => [x.id, x.title, x.folder, x.color ?? "", x.waiting ? 1 : 0, x.time].join("~"))
          .join(";")}`,
    )
    .join(",");
  const week = i.week.days.map((d) => (d.count === null ? "x" : `${d.count}/${d.prev ?? 0}`)).join(",");
  const projects = i.projects.items.map((p) => [p.id, p.name, p.color ?? "", p.count].join("~")).join("^");
  const month = [
    i.month.done,
    i.month.active,
    i.month.busiest ? `${i.month.busiest.date}:${i.month.busiest.count}` : "",
    i.month.prevDone,
    i.month.month,
  ].join("~");
  return `${care}|${i.care.overdue},${i.care.today},${i.care.waiting}|${next}|${week}|${i.week.prevDone}|${projects}|${month}`;
}
