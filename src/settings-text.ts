// Copy of the plugin's settings page: the two sections (Cards and Yearly heatmap), the cards'
// switches and order, and the heatmap's layout, palette and range.

import type { CardId, HeatPalette, HeatStyle, Mode } from "./prefs";
import type { Lang } from "./strings";

export interface SettingsText {
  tabsLabel: string;
  tabCards: string;
  tabHeat: string;
  cardsSection: string;
  cards: Record<CardId, { name: string; sub: string }>;
  cardsHint: string;
  /** Spoken label of a card's drag handle ("adjust the order of …"). */
  moveCard: (name: string) => string;
  styleRow: string;
  styleSub: Record<HeatStyle, string>;
  styleNames: Record<HeatStyle, string>;
  modeRow: string;
  modeNames: Record<Mode, string>;
  modeHints: Record<Mode, string>;
  palTitle: string;
  palSub: string;
  paletteNames: Record<HeatPalette, string>;
  heatHint: string;
}

export function settingsText(lang: Lang): SettingsText {
  if (lang === "en") {
    return {
      tabsLabel: "Home sections",
      tabCards: "Cards",
      tabHeat: "Yearly heatmap",
      cardsSection: "Cards",
      cards: {
        care: { name: "Needs attention", sub: "Overdue, due today and blocked by a prerequisite" },
        next7: { name: "Next 7 days", sub: "How many are due each day from tomorrow" },
        week: { name: "This week", sub: "Each day this week against the same weekday last week" },
        projects: { name: "Project focus", sub: "Last 30 days of completions by top-level folder" },
        month: { name: "This month", sub: "Done, active days and busiest day vs. the same point last month" },
      },
      cardsHint:
        "Drag the handle on the left to reorder the cards, or focus it and press ↑ ↓. Cards switched off do not show in the Cards section of the plugin's home page.",
      moveCard: (name) => `Reorder ${name}`,
      styleRow: "Layout",
      styleNames: { auto: "Auto", months: "Months", weeks: "Weeks" },
      styleSub: {
        auto: "Year calendar down the phone, across the computer",
        months: "Twelve small month calendars, laid out by week",
        weeks: "Horizontal strip: a column per week, seven rows",
      },
      modeRow: "Range",
      modeNames: { rolling: "Rolling", year: "Calendar year" },
      modeHints: {
        rolling: "The twelve months ending with this month — always full, no gaps.",
        year: "January to December; the future stays faint, and past years can be picked on the card.",
      },
      palTitle: "Palette",
      palSub: "Four steps of colour for the squares",
      paletteNames: { amber: "Amber", gold: "Gold", ocean: "Ocean", mint: "Mint", violet: "Violet", rose: "Rose" },
      heatHint: "Layout, palette and range apply to the Yearly heatmap section of the home page.",
    };
  }
  return {
    tabsLabel: "主页分栏",
    tabCards: "卡片",
    tabHeat: "年度热力图",
    cardsSection: "卡片",
    cards: {
      care: { name: "需要照看", sub: "逾期、今日到期和等前置的事项" },
      next7: { name: "未来 7 天", sub: "从明天起 7 天里每天到期多少" },
      week: { name: "本周对比", sub: "本周每天与上周同一星期几对比" },
      projects: { name: "项目投入", sub: "近 30 天完成按顶层文件夹分布" },
      month: { name: "本月小结", sub: "本月完成、活跃天数、最忙一天与上月同期" },
    },
    cardsHint: "拖动左侧手柄调整卡片顺序，聚焦手柄后也可按 ↑ ↓ 移动；关掉的卡片不会显示在插件主页的「卡片」栏。",
    moveCard: (name) => `调整「${name}」的顺序`,
    styleRow: "展示样式",
    styleNames: { auto: "自动", months: "月历", weeks: "周历" },
    styleSub: {
      auto: "手机竖排年历，电脑横版年历",
      months: "12 个小月历，每月按周排布",
      weeks: "横排周历，一列一周、周一至周日七行",
    },
    modeRow: "显示范围",
    modeNames: { rolling: "滚动一年", year: "自然年" },
    modeHints: {
      rolling: "以本月为最后一个月，向前 12 个月，没有空白。",
      year: "按 1–12 月显示，未来淡描，可在卡片上切换往年。",
    },
    palTitle: "配色",
    palSub: "热力图方格的深浅四档",
    paletteNames: { amber: "琥珀橙", gold: "金盏黄", ocean: "湖蓝", mint: "薄荷绿", violet: "紫罗兰", rose: "玫瑰红" },
    heatHint: "展示样式、配色和显示范围只作用于主页的「年度热力图」栏。",
  };
}
