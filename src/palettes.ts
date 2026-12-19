// The six palettes of the yearly heatmap, as four hand-picked steps per theme — the same
// approach as the last version of the older overview component: each family keeps one hue and
// walks from pale to deep on a light page, and from deep to bright on a dark one. The steps are
// spaced wide in lightness so one, two, four and six-plus completions read as four clearly
// different colours at a glance instead of one block of orange. Written onto each card as inline
// `--heat-1`…`--heat-4` / `--heat-deep` variables (the settings swatches use the same), and read
// by the exported share card.

import type { HeatPalette } from "./heat";

export type PaletteSteps = readonly [string, string, string, string];

export const PALETTE_STEPS: Record<HeatPalette, { light: PaletteSteps; dark: PaletteSteps }> = {
  amber: {
    light: ["#fec7a3", "#f98e46", "#d75a07", "#963203"],
    dark: ["#673710", "#a25317", "#dd6e36", "#fea484"],
  },
  gold: {
    light: ["#f7d289", "#e3a924", "#b7800c", "#805306"],
    dark: ["#574111", "#8b681c", "#c28914", "#fcaf41"],
  },
  ocean: {
    light: ["#acd6fd", "#64b1f5", "#278bdb", "#045493"],
    dark: ["#1b486d", "#2a6da4", "#4598e0", "#8ac3fd"],
  },
  mint: {
    light: ["#a5e5c3", "#56c391", "#259d6f", "#076546"],
    dark: ["#205039", "#2b7a57", "#3da97b", "#5cd9a5"],
  },
  violet: {
    light: ["#d8ccfd", "#b69bf9", "#8f6ddd", "#6037b3"],
    dark: ["#4e3979", "#735aab", "#9980dc", "#c0b1fd"],
  },
  rose: {
    light: ["#fec0d6", "#f386b1", "#d44f88", "#9e0d58"],
    dark: ["#6e2f49", "#a4476e", "#d46a93", "#fe9bbd"],
  },
};

export function paletteSteps(palette: HeatPalette, dark: boolean): PaletteSteps {
  return PALETTE_STEPS[palette][dark ? "dark" : "light"];
}

/** Writes the four steps and the deep figure colour onto `el` as `--heat-1`…`--heat-4` and
 * `--heat-deep`, for the light or dark ramp. */
export function applyPalette(el: HTMLElement, palette: HeatPalette, dark: boolean): void {
  const steps = paletteSteps(palette, dark);
  el.style.setProperty("--heat-1", steps[0]);
  el.style.setProperty("--heat-2", steps[1]);
  el.style.setProperty("--heat-3", steps[2]);
  el.style.setProperty("--heat-4", steps[3]);
  el.style.setProperty("--heat-deep", steps[3]);
}
