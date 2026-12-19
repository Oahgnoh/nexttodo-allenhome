// What the user can choose for the plugin's overview page: which cards show in the Cards tab and
// in what order, plus the yearly heatmap's range, layout and palette. Each choice is kept in
// `nt.storage` under its own key, so the settings page and the overview page agree on every
// device. Keys carry a `home.` prefix so a device that also has the older "接下来" plugin keeps
// the two sets of choices apart.

import type { Json } from "@nexttodo/plugin";
import {
  DEFAULT_MODE,
  DEFAULT_PALETTE,
  DEFAULT_STYLE,
  HEAT_PALETTES,
  HEAT_STYLES,
  MODES,
  type HeatPalette,
  type HeatStyle,
  type Mode,
} from "./heat";

export { HEAT_PALETTES, HEAT_STYLES, MODES };
export type { HeatPalette, HeatStyle, Mode };

/** The cards the Cards tab can stack, in their default order. */
export type CardId = "care" | "next7" | "week" | "projects" | "month";

export const CARD_IDS: readonly CardId[] = ["care", "next7", "week", "projects", "month"];

/** Until the user drags a card elsewhere: Needs attention first, then Next 7 days, This week,
 * Project focus and the month review last. */
export const DEFAULT_ORDER: readonly CardId[] = ["care", "next7", "week", "projects", "month"];

export interface Prefs {
  /** Every card's place in the Cards tab, top to bottom. */
  order: CardId[];
  showCare: boolean;
  showNext7: boolean;
  showWeek: boolean;
  showProjects: boolean;
  showMonth: boolean;
  /** How the heatmap's twelve months are chosen: the last twelve months, or a calendar year. */
  mode: Mode;
  /** Which board the yearly heatmap draws. */
  style: HeatStyle;
  /** Which colour ramp the yearly heatmap paints its squares in. */
  palette: HeatPalette;
}

export const DEFAULT_PREFS: Prefs = {
  order: [...DEFAULT_ORDER],
  showCare: true,
  showNext7: true,
  showWeek: true,
  showProjects: true,
  showMonth: true,
  mode: DEFAULT_MODE,
  style: DEFAULT_STYLE,
  palette: DEFAULT_PALETTE,
};

const KEYS: Record<keyof Prefs, string> = {
  order: "home.order",
  showCare: "home.showCare",
  showNext7: "home.showNext7",
  showWeek: "home.showWeek",
  showProjects: "home.showProjects",
  showMonth: "home.showMonth",
  mode: "home.heatMode",
  style: "home.heatStyle",
  palette: "home.heatPalette",
};

export function asMode(value: unknown): Mode {
  return MODES.includes(value as Mode) ? (value as Mode) : DEFAULT_MODE;
}

/** Older versions stored "auto" (the year calendar) and "weeks" (the retired week strip); both
 * fall back to the year calendar, while a stored "months" is kept. */
export function asStyle(value: unknown): HeatStyle {
  return HEAT_STYLES.includes(value as HeatStyle) ? (value as HeatStyle) : DEFAULT_STYLE;
}

export function asPalette(value: unknown): HeatPalette {
  return HEAT_PALETTES.includes(value as HeatPalette) ? (value as HeatPalette) : DEFAULT_PALETTE;
}

/** A stored order narrowed to known cards, duplicates dropped, any card missing from it added
 * at its default place, so a new card or a damaged value always leaves every card reachable.
 * An order saved by an older version (which also held the heatmap) keeps its card order and
 * simply drops the heatmap, now a tab of its own. */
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
  const [order, showCare, showNext7, showWeek, showProjects, showMonth, mode, style, palette] =
    await Promise.all([
      read(KEYS.order),
      read(KEYS.showCare),
      read(KEYS.showNext7),
      read(KEYS.showWeek),
      read(KEYS.showProjects),
      read(KEYS.showMonth),
      read(KEYS.mode),
      read(KEYS.style),
      read(KEYS.palette),
    ]);
  return {
    order: asOrder(order),
    showCare: asShown(showCare, DEFAULT_PREFS.showCare),
    showNext7: asShown(showNext7, DEFAULT_PREFS.showNext7),
    showWeek: asShown(showWeek, DEFAULT_PREFS.showWeek),
    showProjects: asShown(showProjects, DEFAULT_PREFS.showProjects),
    showMonth: asShown(showMonth, DEFAULT_PREFS.showMonth),
    mode: asMode(mode),
    style: asStyle(style),
    palette: asPalette(palette),
  };
}

export async function writePref<K extends keyof Prefs>(key: K, value: Prefs[K]): Promise<void> {
  await nt.storage.set(KEYS[key], value as NonNullable<Json>);
}
