// Copy of the plugin's settings page: the switches and order of the cards shown on the plugin's
// home page, and the heatmap's range.

import type { Mode, CardId } from "./prefs";
import type { Lang } from "./strings";

export interface SettingsText {
  cardsSection: string;
  cards: Record<CardId, { name: string; sub: string }>;
  cardsHint: string;
  /** Spoken label of a card's drag handle ("adjust the order of …"). */
  moveCard: (name: string) => string;
  heatSection: string;
  modeRow: string;
  modeSub: Record<Mode, string>;
  modeNames: Record<Mode, string>;
  modeHints: Record<Mode, string>;
}

export function settingsText(lang: Lang): SettingsText {
  if (lang === "en") {
    return {
      cardsSection: "Cards",
      cards: {
        care: { name: "Needs attention", sub: "Overdue, due today and blocked by a prerequisite" },
        next7: { name: "Next 7 days", sub: "How many are due each day from tomorrow" },
        heat: { name: "Completion heatmap", sub: "What you finished, day by day" },
        week: { name: "This week", sub: "Done this week so far vs. the same point last week" },
        projects: { name: "Project focus", sub: "Last 30 days of completions by top-level folder" },
        month: { name: "This month", sub: "Done, active days and busiest day vs. the same point last month" },
      },
      cardsHint:
        "Drag the handle on the left to reorder the cards, or focus it and press ↑ ↓. Cards switched off do not show on the plugin's home page.",
      moveCard: (name) => `Reorder ${name}`,
      heatSection: "Completion heatmap",
      modeRow: "Range",
      modeSub: { rolling: "Last 12 months", year: "Calendar year" },
      modeNames: { rolling: "Rolling", year: "Calendar year" },
      modeHints: {
        rolling: "The twelve months ending with this month — always full, no gaps.",
        year: "January to December; the future stays faint, and past years can be picked on the card.",
      },
    };
  }
  return {
    cardsSection: "卡片",
    cards: {
      care: { name: "需要照看", sub: "逾期、今日到期和等前置的事项" },
      next7: { name: "未来 7 天", sub: "从明天起 7 天里每天到期多少" },
      heat: { name: "完成热力图", sub: "每天的完成记录" },
      week: { name: "本周对比", sub: "本周至今完成数与上周同期" },
      projects: { name: "项目投入", sub: "近 30 天完成按顶层文件夹分布" },
      month: { name: "本月小结", sub: "本月完成、活跃天数、最忙一天与上月同期" },
    },
    cardsHint: "拖动左侧手柄调整卡片顺序，聚焦手柄后也可按 ↑ ↓ 移动；关掉的卡片不会显示在插件主页。",
    moveCard: (name) => `调整「${name}」的顺序`,
    heatSection: "完成热力图",
    modeRow: "显示范围",
    modeSub: { rolling: "近 12 个月", year: "自然年" },
    modeNames: { rolling: "滚动一年", year: "自然年" },
    modeHints: {
      rolling: "以本月为最后一个月，向前 12 个月，没有空白。",
      year: "按 1–12 月显示，未来淡描，可在卡片上切换往年。",
    },
  };
}
