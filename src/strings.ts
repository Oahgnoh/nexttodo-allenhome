// The interface language and the one line the home page says when every card is switched off.

export type Lang = "zh" | "en";

export function emptyPage(lang: Lang): string {
  return lang === "en"
    ? "Nothing on this page yet — open Settings (top right) and turn a card on."
    : "主页还没有要显示的内容，点右上角“设置”打开卡片。";
}
