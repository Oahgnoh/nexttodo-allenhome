// Copy of the plugin's settings page: the switches for the cards shown on the plugin's home page
// (the two original cards and the five extra ones), the overview style, the heatmap's layout,
// colour and drawing style.

import type { HeatStyle, Mode, PaletteId, Style } from "./prefs";
import type { Lang } from "./strings";

export interface SettingsText {
  cardsSection: string;
  cards: {
    overview: { name: string; sub: string };
    heat: { name: string; sub: string };
  };
  cardsHint: string;
  extraSection: string;
  extras: {
    care: { name: string; sub: string };
    next7: { name: string; sub: string };
    week: { name: string; sub: string };
    projects: { name: string; sub: string };
    month: { name: string; sub: string };
  };
  overviewSection: string;
  styleRow: string;
  styleNames: Record<Style, string>;
  styleHints: Record<Style, string>;
  overviewSimpleRow: string;
  overviewSimpleSub: string;
  heatSection: string;
  modeRow: string;
  modeSub: Record<Mode, string>;
  modeNames: Record<Mode, string>;
  modeHints: Record<Mode, string>;
  paletteRow: string;
  paletteHints: Record<PaletteId, string>;
  heatStyleRow: string;
  heatStyleNames: Record<HeatStyle, string>;
  heatStyleHints: Record<HeatStyle, string>;
}

export function settingsText(lang: Lang): SettingsText {
  if (lang === "en") {
    return {
      cardsSection: "Cards",
      cards: {
        overview: { name: "Overview strip", sub: "Overdue, to do, done and today's total" },
        heat: { name: "Completion heatmap", sub: "What you finished, day by day" },
      },
      cardsHint: "Cards switched off do not show on the plugin's home page.",
      extraSection: "More cards",
      extras: {
        care: { name: "Needs attention", sub: "Overdue, due today and blocked by a prerequisite" },
        next7: { name: "Next 7 days", sub: "How many are due each day from tomorrow" },
        week: { name: "This week", sub: "Done this week so far vs. the same point last week" },
        projects: { name: "Project focus", sub: "Last 30 days of completions by top-level folder" },
        month: { name: "This month", sub: "Done, active days and busiest day vs. the same point last month" },
      },
      overviewSection: "Overview strip",
      styleRow: "Style",
      styleNames: { tiles: "Blocks", ring: "Quad", masthead: "Columns" },
      styleHints: {
        tiles: "Four tinted tiles with coloured numerals; a bar for today.",
        ring: "The four numbers sit 2 × 2; a ring shows today's rate.",
        masthead: "Four numbers in a row; a big rate sits above them.",
      },
      overviewSimpleRow: "Simple",
      overviewSimpleSub: "Just the four numbers, no rate",
      heatSection: "Completion heatmap",
      modeRow: "Layout",
      modeSub: { rolling: "Last 12 months · no gaps", year: "Jan–Dec · future faint" },
      modeNames: { rolling: "Rolling year", year: "Calendar year" },
      modeHints: {
        rolling: "53 weeks ending today, no gaps.",
        year: "January–December, the future faint, past years switchable.",
      },
      paletteRow: "Color",
      paletteHints: {
        pine: "Matches NextTodo's own green, quiet and familiar.",
        amber: "The warm orange of the reference, eye-catching.",
        lake: "Cool and clear on a busy screen.",
        iris: "A little character, clear in light and dark.",
        rose: "Lively — a small reward for a finished day.",
        graphite: "No extra hue, just depth.",
      },
      heatStyleRow: "Style",
      heatStyleNames: { standard: "Standard", simple: "Simple", detail: "Detailed" },
      heatStyleHints: {
        standard: "A card: months, weekday gutter, totals and legend all inside it.",
        simple: "The grid only — no months, note or legend.",
        detail: "A card too: a reading head (total, days done, best streak) over the grid; on a phone a month calendar with larger squares and no sideways scrolling.",
      },
    };
  }
  return {
    cardsSection: "卡片",
    cards: {
      overview: { name: "概览数字条", sub: "已逾期、今日待办、今日完成、今日合计" },
      heat: { name: "完成热力图", sub: "每天的完成记录" },
    },
    cardsHint: "关掉的卡片不会显示在插件主页。",
    extraSection: "更多卡片",
    extras: {
      care: { name: "需要照看", sub: "逾期、今日到期和等前置的事项" },
      next7: { name: "未来 7 天", sub: "从明天起 7 天里每天到期多少" },
      week: { name: "本周对比", sub: "本周至今完成数与上周同期" },
      projects: { name: "项目投入", sub: "近 30 天完成按顶层文件夹分布" },
      month: { name: "本月小结", sub: "本月完成、活跃天数、最忙一天与上月同期" },
    },
    overviewSection: "概览数字条",
    styleRow: "样式",
    styleNames: { tiles: "色块", ring: "四宫格", masthead: "分栏" },
    styleHints: {
      tiles: "四块浅底格配同色数字，底条是今日完成进度。",
      ring: "四个数字 2×2 排布，进度环突出今日完成率。",
      masthead: "一排四栏数字，大号完成率在上方。",
    },
    overviewSimpleRow: "简洁版",
    overviewSimpleSub: "去掉完成率，只看四个数字",
    heatSection: "完成热力图",
    modeRow: "显示方式",
    modeSub: { rolling: "最近 12 个月 · 没有空白", year: "1–12 月 · 未来留白" },
    modeNames: { rolling: "滚动一年", year: "自然年" },
    modeHints: {
      rolling: "以今天为最后一列，向前 53 周，没有空白。",
      year: "按 1–12 月显示，未来留白，可切换往年。",
    },
    paletteRow: "配色",
    paletteHints: {
      pine: "与 NextTodo 主色一致，安静耐看。",
      amber: "参考图的暖橙，温暖醒目。",
      lake: "清爽冷静，适合信息密集的界面。",
      iris: "带一点个性，深浅色下都清晰。",
      rose: "更有活力，把完成感当作奖励。",
      graphite: "不引入额外颜色，只表达深浅。",
    },
    heatStyleRow: "样式",
    heatStyleNames: { standard: "标准版", simple: "简洁版", detail: "详细版" },
    heatStyleHints: {
      standard: "卡片样式：月份、星期槽、完成统计与图例都在卡片里。",
      simple: "只留格子，去掉月份、说明与色条。",
      detail: "卡片样式：大数字读数头（完成总数、有完成天数、最长连续）加格阵；手机改为月历热力图，格子更大、不用横滑。",
    },
  };
}
