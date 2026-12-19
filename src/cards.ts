// The cards the plugin's home page shows, stacked in the order kept in the settings page, and
// the signature that says when what they show has changed.

import { renderHeat } from "./heatmap";
import { renderCare, renderMonth, renderNext, renderProjects, renderWeek } from "./insight-cards";
import type { Insights } from "./insights";
import type { CardId, Prefs } from "./prefs";
import type { Lang } from "./strings";

export interface CardInput {
  prefs: Prefs;
  counts: Map<string, number>;
  insights: Insights;
  today: string;
  year: number;
  years: number[];
  dark: boolean;
  lang: Lang;
  onPickYear: (anchor: HTMLElement) => Promise<number | null>;
  onYear: (year: number) => void;
}

/** Whether a card is switched on in the settings page. */
export function cardOn(prefs: Prefs, id: CardId): boolean {
  switch (id) {
    case "care":
      return prefs.showCare;
    case "next7":
      return prefs.showNext7;
    case "heat":
      return prefs.showHeatmap;
    case "week":
      return prefs.showWeek;
    case "projects":
      return prefs.showProjects;
    case "month":
      return prefs.showMonth;
  }
}

/** The enabled cards, top to bottom in the user's order. */
export function renderCards(o: CardInput): HTMLElement[] {
  const cards: HTMLElement[] = [];
  for (const id of o.prefs.order) {
    if (!cardOn(o.prefs, id)) continue;
    switch (id) {
      case "care":
        cards.push(renderCare(o));
        break;
      case "next7":
        cards.push(renderNext(o));
        break;
      case "heat":
        cards.push(
          renderHeat({
            mode: o.prefs.mode,
            year: o.year,
            counts: o.counts,
            today: o.today,
            years: o.years,
            lang: o.lang,
            dark: o.dark,
            onPickYear: o.onPickYear,
            onYear: o.onYear,
          }),
        );
        break;
      case "week":
        cards.push(renderWeek(o));
        break;
      case "projects":
        cards.push(renderProjects(o));
        break;
      case "month":
        cards.push(renderMonth(o));
        break;
    }
  }
  return cards;
}

export interface ViewKey {
  prefs: Prefs;
  insightsKey: string;
  today: string;
  year: number;
  years: number[];
  countsKey: string;
  dark: boolean;
  lang: Lang;
}

/** Everything the cards draw from; a redraw is skipped while this is unchanged. */
export function viewKey(v: ViewKey): string {
  return [
    v.prefs.order.join(","),
    v.prefs.showCare,
    v.prefs.showNext7,
    v.prefs.showHeatmap,
    v.prefs.showWeek,
    v.prefs.showProjects,
    v.prefs.showMonth,
    v.prefs.mode,
    v.year,
    v.lang,
    v.dark,
    v.today,
    v.countsKey,
    v.insightsKey,
    v.years.join(","),
  ].join("|");
}
