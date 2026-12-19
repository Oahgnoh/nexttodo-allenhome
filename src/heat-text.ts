// Copy for the yearly heatmap, in Chinese and English.

import type { Lang } from "./strings";

export interface HeatText {
  name: string;
  /** The quiet line under the title. */
  tagline: string;
  months: string[];
  /** A month in a range that crosses a year boundary ("25年12月" / "Dec '25"). */
  monthWithYear: (year: number, month: number) => string;
  /** Monday first, full enough for a tooltip date. */
  weekdays: string[];
  /** The four stat tiles: total done, active days, the share of elapsed days that were active and
   * the longest run of active days, each with a hover definition. */
  statTotal: string;
  statActive: string;
  statRate: string;
  statStreak: string;
  statTotalHint: string;
  statActiveHint: string;
  statRateHint: string;
  statStreakHint: string;
  /** A month block's total, beside its name on the month-calendar board. */
  monthTotal: (n: number) => string;
  rangeRolling: string;
  yearName: (year: number) => string;
  yearPick: string;
  /** Spoken summary of the whole board. */
  summary: (range: string, total: number, activeDays: number, rate: number, streak: number) => string;
  empty: string;
  /** What one square stands for, at the left of the footer. */
  note: string;
  less: string;
  more: string;
  today: string;
  completed: (n: number) => string;
  nothing: string;
  upcoming: string;
  /** The plugin's name, on the share card. */
  brand: string;
  /** The button on the heatmap card that makes the share card. */
  makeCard: string;
  makeCardAria: string;
  /** The share-card dialog and its buttons. */
  cardTitle: string;
  cardHint: string;
  cardClose: string;
  cardSave: string;
  cardShare: string;
  cardPreview: string;
  cardSaved: string;
  cardFailed: string;
  cardShareFailed: string;
  /** Copy on the share card itself. */
  posterKicker: string;
  posterEyebrow: string;
  posterActive: string;
  posterRate: string;
  posterStreak: string;
  posterDay: string;
  posterAsOf: (today: string) => string;
}

const fmt = (n: number): string => n.toLocaleString("en-US");
const dayWord = (n: number): string => (n === 1 ? "day" : "days");
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function ymd(today: string): [number, number, number] {
  const [y, m, d] = today.split("-").map(Number);
  return [y, (m || 1) - 1, d || 1];
}

export function heatText(lang: Lang): HeatText {
  if (lang === "en") {
    return {
      name: "Yearly heatmap",
      tagline: "Every square is a day you kept going",
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      monthWithYear: (year, month) => `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month]} '${String(year).slice(2)}`,
      weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      statTotal: "done",
      statActive: "active days",
      statRate: "completion",
      statStreak: "best streak",
      statTotalHint: "All completions in this range",
      statActiveHint: "Days with at least one completion",
      statRateHint: "Active days ÷ days elapsed so far",
      statStreakHint: "Longest run of consecutive active days",
      monthTotal: (n) => `${fmt(n)} done`,
      rangeRolling: "Last 12 months",
      yearName: (year) => String(year),
      yearPick: "Choose a year",
      summary: (range, total, activeDays, rate, streak) =>
        `Yearly heatmap, ${range}: ${fmt(total)} done on ${fmt(activeDays)} ${dayWord(activeDays)}, ${rate}% completion${streak >= 2 ? `, best streak ${fmt(streak)} ${dayWord(streak)}` : ""}`,
      empty: "Finish your first task and this fills in",
      note: "One square, one day",
      less: "Less",
      more: "More",
      today: "Today",
      completed: (n) => `${fmt(n)} done`,
      nothing: "nothing done",
      upcoming: "upcoming",
      brand: "Overview",
      makeCard: "Share card",
      makeCardAria: "Make a yearly heatmap card to share",
      cardTitle: "Yearly heat card",
      cardHint: "Made in your current layout and palette — save it to share",
      cardClose: "Close",
      cardSave: "Save image",
      cardShare: "Share",
      cardPreview: "Yearly heat card preview",
      cardSaved: "Image saved",
      cardFailed: "Could not save the image — please try again",
      cardShareFailed: "Could not open sharing — please try again",
      posterKicker: "Yearly heat",
      posterEyebrow: "Total completed",
      posterActive: "Active days",
      posterRate: "Completion rate",
      posterStreak: "Best streak",
      posterDay: "days",
      posterAsOf: (today) => {
        const [y, m, d] = ymd(today);
        return `As of ${MONTHS_EN[m]} ${d}, ${y}`;
      },
    };
  }
  return {
    name: "年度热力图",
    tagline: "每一格，都是你的坚持",
    months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    monthWithYear: (year, month) => `${String(year).slice(2)}年${month + 1}月`,
    weekdays: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    statTotal: "项完成",
    statActive: "天活跃",
    statRate: "完成率",
    statStreak: "最长连续",
    statTotalHint: "区间内完成的事项总数",
    statActiveHint: "至少完成 1 项的天数",
    statRateHint: "活跃天数 ÷ 已过天数",
    statStreakHint: "连续有完成的最长天数",
    monthTotal: (n) => `${fmt(n)} 项`,
    rangeRolling: "近 12 个月",
    yearName: (year) => `${year} 年`,
    yearPick: "选择年份",
    summary: (range, total, activeDays, rate, streak) =>
      `年度热力图，${range}：共完成 ${fmt(total)} 项，${fmt(activeDays)} 天有完成，完成率 ${rate}%${streak >= 2 ? `，最长连续 ${fmt(streak)} 天` : ""}`,
    empty: "完成第一项后，这里会亮起来",
    note: "一个方格是一天",
    less: "少",
    more: "多",
    today: "今天",
    completed: (n) => `完成 ${fmt(n)} 项`,
    nothing: "没有完成",
    upcoming: "还未到来",
    brand: "一览",
    makeCard: "生成卡片",
    makeCardAria: "生成年度热力卡片分享",
    cardTitle: "年度热力卡片",
    cardHint: "已按当前样式与配色生成，保存即可分享",
    cardClose: "关闭",
    cardSave: "保存图片",
    cardShare: "分享",
    cardPreview: "年度热力卡片预览",
    cardSaved: "图片已保存",
    cardFailed: "保存失败，请重试",
    cardShareFailed: "分享失败，请重试",
    posterKicker: "年度热力",
    posterEyebrow: "年度累计完成",
    posterActive: "活跃天数",
    posterRate: "完成率",
    posterStreak: "最长连续",
    posterDay: "天",
    posterAsOf: (today) => {
      const [y, m, d] = ymd(today);
      return `截至 ${y}年${m + 1}月${d}日`;
    },
  };
}
