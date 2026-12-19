// What the user can choose for the plugin home page: which cards show, in what order, and the
// heatmap's range. Each choice is kept in `nt.storage` under its own key, so the settings page
// and the home page agree on every device. Keys carry a `home.` prefix so a device that also
// has the older "接下来" plugin keeps the two sets of choices apart.

import type { Json } from "@nexttodo/plugin";
import { DEFAULT_MODE, MODES, type Mode } from "./heat";

export { MODES };
export type { Mode };

/** The cards the home page can stack, in their default order. */
export type CardId = "care" | "next7" | "heat" | "week" | "projects" | "month";

export const CARD_IDS: readonly CardId[] = ["care", "next7", "heat", "week", "projects", "month"];

/** Until the user drags a card elsewhere: Needs attention first, the heatmap between Next 7 days
 * and This week, and the month review last. */
export const DEFAULT_ORDER: readonly CardId[] = ["care", "next7", "heat", "week", "projects", "month"];

export interface Prefs {
  /** Every card's place on the home page, top to bottom. */
  order: CardId[];
  showCare: boolean;
  showNext7: boolean;
  showHeatmap: boolean;
  showWeek: boolean;
  showProjects: boolean;
  showMonth: boolean;
  /** How the heatmap's twelve months are chosen: the last twelve months, or a calendar year. */
  mode: Mode;
}

export const DEFAULT_PREFS: Prefs = {
  order: [...DEFAULT_ORDER],
  showCare: true,
  showNext7: true,
  showHeatmap: true,
  showWeek: true,
  showProjects: true,
  showMonth: true,
  mode: DEFAULT_MODE,
};

const KEYS: Record<keyof Prefs, string> = {
  order: "home.order",
  showCare: "home.showCare",
  showNext7: "home.showNext7",
  showHeatmap: "home.showHeatmap",
  showWeek: "home.showWeek",
  showProjects: "home.showProjects",
  showMonth: "home.showMonth",
  mode: "home.heatMode",
};

export function asMode(value: unknown): Mode {
  return MODES.includes(value as Mode) ? (value as Mode) : DEFAULT_MODE;
}

/** A stored order narrowed to known cards, duplicates dropped, any card missing from it added
 * at its default place, so a new card or a damaged value always leaves every card reachable. */
export function asOrder(value: unknown): CardId[] {
  const seen = new Set<CardId>();
  const order: CardId[] = [];
  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item !== "string" || !CARD_IDS.includes(item as CardId)) continue;
      const id = item as CardId;
      if (seen.has(id)) continue;
      seen.add(id);
      order.push(id);
    }
  }
  if (order.length === 0) return [...DEFAULT_ORDER];
  for (const id of DEFAULT_ORDER) if (!seen.has(id)) order.push(id);
  return order;
}

function asShown(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

async function read(key: string): Promise<unknown> {
  try {
    return await nt.storage.get(key);
  } catch (error) {
    // Storage unavailable: that choice falls back to its default rather than failing the page.
    console.error(error);
    return undefined;
  }
}

/** Every choice for this user; defaults for those not kept yet or that cannot be read. */
export async function readPrefs(): Promise<Prefs> {
  const [order, showCare, showNext7, showHeatmap, showWeek, showProjects, showMonth, mode] =
    await Promise.all([
      read(KEYS.order),
      read(KEYS.showCare),
      read(KEYS.showNext7),
      read(KEYS.showHeatmap),
      read(KEYS.showWeek),
      read(KEYS.showProjects),
      read(KEYS.showMonth),
      read(KEYS.mode),
    ]);
  return {
    order: asOrder(order),
    showCare: asShown(showCare, DEFAULT_PREFS.showCare),
    showNext7: asShown(showNext7, DEFAULT_PREFS.showNext7),
    showHeatmap: asShown(showHeatmap, DEFAULT_PREFS.showHeatmap),
    showWeek: asShown(showWeek, DEFAULT_PREFS.showWeek),
    showProjects: asShown(showProjects, DEFAULT_PREFS.showProjects),
    showMonth: asShown(showMonth, DEFAULT_PREFS.showMonth),
    mode: asMode(mode),
  };
}

export async function writePref<K extends keyof Prefs>(key: K, value: Prefs[K]): Promise<void> {
  await nt.storage.set(KEYS[key], value as NonNullable<Json>);
}
