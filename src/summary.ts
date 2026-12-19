// Reading the user's own tasks: which of them count (own folders, editable shared folders',
// unassigned or assigned to the user, hidden plugin folders left out), the daily completion
// counts every history card draws from, and one analysis walk over the data.

import type { Data } from "@nexttodo/plugin";
import { dayOf, isDay } from "./dates";
import { analyzeInsights, insightsSignature, type Insights } from "./insights";

export type Task = Data["tasks"][number];

/** Tells whether a task is the user's own, as Next and Completed count them: own folders, and
 * shared folders the user can change and is free to do (or is assigned), without hidden plugin
 * folders. */
export type Mine = (task: Task) => boolean;

export function mineOf(data: Data): Mine {
  // Lists a host of another version might leave out are read as empty rather than failing the page.
  const me = data.user?.id ?? "";
  const folders = data.folders ?? [];
  const parents = new Map(folders.map((f) => [f.id, f.parent_id] as const));
  const byId = new Map(folders.map((f) => [f.id, f] as const));
  const shares = new Map((data.shares ?? []).map((s) => [s.folder_id, s] as const));
  // The root of a folder is walked once and remembered: every task in the same subtree reuses it.
  const roots = new Map<string, string | null>();
  const rootOf = (folderId: string): string | null => {
    let at: string | null = folderId;
    const path: string[] = [];
    const seen = new Set<string>();
    while (at !== null && parents.has(at) && !seen.has(at)) {
      if (roots.has(at)) {
        at = roots.get(at) ?? null;
        break;
      }
      seen.add(at);
      path.push(at);
      const parent: string | null = parents.get(at) ?? null;
      if (parent === null) break;
      at = parent;
    }
    for (const node of path) roots.set(node, at);
    return at;
  };

  return (task: Task): boolean => {
    if (task.folder_id === null) return true;
    const folder = byId.get(task.folder_id);
    if (!folder) return true;
    if (folder.plugin?.access === "hidden") return false;
    // A folder of a plugin the user can see counts like their own.
    if (folder.plugin) return true;
    const root = rootOf(folder.id);
    if (root === null) return true;
    const share = shares.get(root);
    if (!share) return true;
    if (share.owner === me) return true;
    if ((share.viewers ?? []).includes(me)) return false;
    if (!(share.members ?? []).includes(me)) return false;
    const assignees = task.assignees ?? [];
    return assignees.length === 0 || assignees.includes(me);
  };
}

/** Tasks finished on each local day, as `YYYY-MM-DD`: tasks done and not given up (`done_at`) plus
 * every recorded completion of a repeating task (`completions[].done`, deleted ones left out),
 * counting only the user's own tasks. Every history card counts the same. */
export function completionCounts(data: Data, mine: Mine = mineOf(data)): Map<string, number> {
  const tasks = data.tasks ?? [];
  const byId = new Map(tasks.map((t) => [t.id, t] as const));
  const counts = new Map<string, number>();
  const add = (day: string): void => {
    counts.set(day, (counts.get(day) ?? 0) + 1);
  };

  for (const task of tasks) {
    if (task.status !== "done" || typeof task.done_at !== "number" || !Number.isFinite(task.done_at)) continue;
    if (!mine(task)) continue;
    const date = new Date(task.done_at);
    if (Number.isNaN(date.getTime())) continue;
    add(dayOf(date));
  }

  for (const record of data.completions ?? []) {
    if (!record || record.deleted) continue;
    if (!isDay(record.done)) continue;
    const task = byId.get(record.task_id);
    if (!task || !mine(task)) continue;
    add(record.done);
  }

  return counts;
}

export interface Analysis {
  counts: Map<string, number>;
  /** What the home-page cards show. */
  insights: Insights;
  insightsKey: string;
}

/** Every card's numbers from one walk over the data: the daily counts and the cards' boards. */
export function analyze(data: Data, today: string = dayOf(new Date())): Analysis {
  const mine = mineOf(data);
  const counts = completionCounts(data, mine);
  const insights = analyzeInsights(data, today, counts, mine);
  return {
    counts,
    insights,
    insightsKey: insightsSignature(insights),
  };
}

/** A stable signature of the daily counts, so a data event that changed nothing redraws nothing. */
export function countsSignature(counts: Map<string, number>): string {
  const parts: string[] = [];
  for (const [day, n] of counts) if (n > 0) parts.push(`${day}:${n}`);
  parts.sort();
  return parts.join(",");
}
