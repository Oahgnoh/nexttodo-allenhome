// The interface language, the two section names shared by the overview page and its settings, and
// the one line the Cards section says when every card is switched off.

export type Lang = "zh" | "en";

export interface TabText {
  /** Spoken name of the two-option switcher. */
  label: string;
  cards: string;
  heat: string;
}

export function tabText(lang: Lang): TabText {
  return lang === "en"
    ? { label: "Page sections", cards: "Cards", heat: "Yearly heatmap" }
    : { label: "页面分区", cards: "卡片", heat: "年度热力图" };
}

export function emptyPage(lang: Lang): string {
  return lang === "en"
    ? "No cards are on — open Settings (top right) and turn one on."
    : "这一栏还没有开启的卡片，点右上角“设置”打开卡片。";
}
