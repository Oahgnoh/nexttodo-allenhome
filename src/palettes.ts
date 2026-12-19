// The six palettes of the yearly heatmap, as four hand-picked steps per theme — the same
// approach as the last version of the older overview component: each family keeps one hue and
// walks from pale to deep on a light page, and from deep to bright on a dark one, so every step
// reads as its own clear colour instead of a thin wash over the card. The stylesheet in
// `styles/palette.css` carries the same values for the squares and the settings swatches; the
// exported share card reads them from here.

import type { HeatPalette } from "./heat";

export type PaletteSteps = readonly [string, string, string, string];

export const PALETTE_STEPS: Record<HeatPalette, { light: PaletteSteps; dark: PaletteSteps }> = {
  amber: {
    light: ["#ffc396", "#ff8e40", "#f45f08", "#c64f16"],
    dark: ["#6f4020", "#995726", "#c97430", "#f79c58"],
  },
  gold: {
    light: ["#f5d38e", "#e5b147", "#c98a0e", "#9f6202"],
    dark: ["#60491b", "#86661f", "#b3871d", "#ddb13a"],
  },
  ocean: {
    light: ["#b3d3f1", "#73b1e7", "#4594d7", "#2a72b8"],
    dark: ["#254f73", "#2f6b9b", "#408dc5", "#70b7ec"],
  },
  mint: {
    light: ["#acd9c0", "#5ebd90", "#469f78", "#1f7a58"],
    dark: ["#295342", "#35725a", "#4d9f7b", "#78d1a5"],
  },
  violet: {
    light: ["#d3c8f5", "#b5a0ed", "#927ade", "#6247bd"],
    dark: ["#4f408b", "#6e5aad", "#8e7cc6", "#ad97ea"],
  },
  rose: {
    light: ["#f8c0d3", "#f08db0", "#e16592", "#c03c6d"],
    dark: ["#773552", "#a4486c", "#c26c91", "#ea8eb0"],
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
