// The cards the plugin's home page shows, drawn the same way by the page and the settings
// preview, and the signature that says when what they show has changed.

import { renderHeatmap } from "./heatmap";
import { renderHeatDetail } from "./heatmap-detail";
import type { Prefs } from "./prefs";
import { copy, type Lang } from "./strings";
import type { Summary } from "./summary";
import { renderStyle } from "./variants";

export interface CardInput {
  prefs: Prefs;
  summary: Summary;
  counts: Map<string, number>;
  today: string;
  year: number;
  years: number[];
  wide: boolean;
  dark: boolean;
  lang: Lang;
  onPickYear: (anchor: HTMLElement) => Promise<number | null>;
  onYear: (year: number) => void;
}

/** The enabled cards, in the order they stack on the home page. */
export function renderCards(o: CardInput): HTMLElement[] {
  const cards: HTMLElement[] = [];
  if (o.prefs.showOverview) {
    cards.push(renderStyle(o.prefs.style, o.summary, copy(o.lang), o.wide, o.dark, o.prefs.overviewSimple));
  }
  if (o.prefs.showHeatmap) {
    const common = {
      mode: o.prefs.mode,
      year: o.year,
      palette: o.prefs.palette,
      counts: o.counts,
      today: o.today,
      lang: o.lang,
      dark: o.dark,
      years: o.years,
      onPickYear: o.onPickYear,
      onYear: o.onYear,
    };
    if (o.prefs.heatStyle === "detail") {
      cards.push(renderHeatDetail(common));
    } else {
      cards.push(renderHeatmap({ ...common, simple: o.prefs.heatStyle === "simple" }));
    }
  }
  return cards;
}

export interface ViewKey {
  prefs: Prefs;
  summary: Summary;
  today: string;
  year: number;
  years: number[];
  countsKey: string;
  wide: boolean;
  dark: boolean;
  lang: Lang;
}

/** Everything the cards draw from; a redraw is skipped while this is unchanged. */
export function viewKey(v: ViewKey): string {
  return [
    v.prefs.style,
    v.prefs.showOverview,
    v.prefs.showHeatmap,
    v.prefs.overviewSimple,
    v.prefs.heatStyle,
    v.prefs.mode,
    v.prefs.palette,
    v.year,
    v.lang,
    v.dark,
    v.wide,
    v.summary.overdue,
    v.summary.today,
    v.summary.doneToday,
    v.summary.plan,
    v.summary.pct,
    v.today,
    v.countsKey,
    v.years.join(","),
  ].join("|");
}
