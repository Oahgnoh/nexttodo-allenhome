// What the user can choose for the plugin home page: whether each card shows there, which
// overview style it uses, and how the heatmap is drawn and coloured. Each choice is kept in
// `nt.storage` under its own key, so the settings page and the home page agree on every device.
// Keys carry a `home.` prefix so a device that also has the older "接下来" plugin keeps the two
// sets of choices apart.

import {
  DEFAULT_MODE,
  DEFAULT_PALETTE,
  MODES,
  PALETTE_IDS,
  type Mode,
  type PaletteId,
} from "./heat";

export type { Mode, PaletteId };

export type Style = "tiles" | "ring" | "masthead";

/** In the order the settings page offers them. */
export const STYLES: readonly Style[] = ["tiles", "ring", "masthead"];

/** The strip shown until the user picks another: the tinted tiles (A). */
export const DEFAULT_STYLE: Style = "tiles";

/** How the completion heatmap is drawn: the original card, the cells-only card, or the detailed
 * full-page poster (week strip on a wide page, month calendar on a phone). */
export type HeatStyle = "standard" | "simple" | "detail";

/** In the order the settings page offers them. */
export const HEAT_STYLES: readonly HeatStyle[] = ["standard", "simple", "detail"];

/** The home page opens on the detailed poster: it is the one made for a page of its own. */
export const DEFAULT_HEAT_STYLE: HeatStyle = "detail";

export interface Prefs {
  style: Style;
  showOverview: boolean;
  showHeatmap: boolean;
  /** The five extra cards: needs attention, the next seven days, this week, project focus and
   * this month. */
  showCare: boolean;
  showNext7: boolean;
  showWeek: boolean;
  showProjects: boolean;
  showMonth: boolean;
  /** Overview's compact mode: the four numbers only, no completion-rate chrome. */
  overviewSimple: boolean;
  /** How the heatmap is drawn: standard card, cells only, or the detailed poster. */
  heatStyle: HeatStyle;
  mode: Mode;
  palette: PaletteId;
}

export const DEFAULT_PREFS: Prefs = {
  style: DEFAULT_STYLE,
  showOverview: true,
  showHeatmap: true,
  showCare: true,
  showNext7: true,
  showWeek: true,
  showProjects: true,
  showMonth: true,
  overviewSimple: false,
  heatStyle: DEFAULT_HEAT_STYLE,
  mode: DEFAULT_MODE,
  palette: DEFAULT_PALETTE,
};

const KEYS: Record<keyof Prefs, string> = {
  style: "home.style",
  showOverview: "home.showOverview",
  showHeatmap: "home.showHeatmap",
  showCare: "home.showCare",
  showNext7: "home.showNext7",
  showWeek: "home.showWeek",
  showProjects: "home.showProjects",
  showMonth: "home.showMonth",
  overviewSimple: "home.overviewSimple",
  heatStyle: "home.heatStyle",
  mode: "home.heatMode",
  palette: "home.heatPalette",
};

/** A value read back from storage, or anything else, narrowed to a style we know. */
export function asStyle(value: unknown): Style {
  return STYLES.includes(value as Style) ? (value as Style) : DEFAULT_STYLE;
}

export function asMode(value: unknown): Mode {
  return MODES.includes(value as Mode) ? (value as Mode) : DEFAULT_MODE;
}

export function asPalette(value: unknown): PaletteId {
  return PALETTE_IDS.includes(value as PaletteId) ? (value as PaletteId) : DEFAULT_PALETTE;
}

export function asHeatStyle(value: unknown): HeatStyle {
  return HEAT_STYLES.includes(value as HeatStyle) ? (value as HeatStyle) : DEFAULT_HEAT_STYLE;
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
  const [
    style,
    showOverview,
    showHeatmap,
    showCare,
    showNext7,
    showWeek,
    showProjects,
    showMonth,
    overviewSimple,
    heatStyle,
    mode,
    palette,
  ] = await Promise.all([
    read(KEYS.style),
    read(KEYS.showOverview),
    read(KEYS.showHeatmap),
    read(KEYS.showCare),
    read(KEYS.showNext7),
    read(KEYS.showWeek),
    read(KEYS.showProjects),
    read(KEYS.showMonth),
    read(KEYS.overviewSimple),
    read(KEYS.heatStyle),
    read(KEYS.mode),
    read(KEYS.palette),
  ]);
  return {
    style: asStyle(style),
    showOverview: asShown(showOverview, DEFAULT_PREFS.showOverview),
    showHeatmap: asShown(showHeatmap, DEFAULT_PREFS.showHeatmap),
    showCare: asShown(showCare, DEFAULT_PREFS.showCare),
    showNext7: asShown(showNext7, DEFAULT_PREFS.showNext7),
    showWeek: asShown(showWeek, DEFAULT_PREFS.showWeek),
    showProjects: asShown(showProjects, DEFAULT_PREFS.showProjects),
    showMonth: asShown(showMonth, DEFAULT_PREFS.showMonth),
    overviewSimple: asShown(overviewSimple, DEFAULT_PREFS.overviewSimple),
    heatStyle: asHeatStyle(heatStyle),
    mode: asMode(mode),
    palette: asPalette(palette),
  };
}

export async function writePref<K extends keyof Prefs>(key: K, value: Prefs[K]): Promise<void> {
  await nt.storage.set(KEYS[key], value as string | boolean);
}
