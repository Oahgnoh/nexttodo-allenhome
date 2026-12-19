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
  /** The three row labels down the left of the week strip: Monday, Wednesday and Friday. */
  rowLabels: [string, string, string];
  /** The three stat tiles: total done, active days and the share of elapsed days that were active. */
  statTotal: string;
  statActive: string;
  statRate: string;
  rangeRolling: string;
  yearName: (year: number) => string;
  yearPick: string;
  /** Spoken summary of the whole board. */
  summary: (range: string, total: number, activeDays: number, rate: number, streak: number) => string;
  empty: string;
  /** What one square stands for, at the left of the footer. */
  note: string;
  /** The best streak, shown instead of the note once it is worth naming. */
  streak: (days: number) => string;
  less: string;
  more: string;
  today: string;
  completed: (n: number) => string;
  nothing: string;
  upcoming: string;
}

const fmt = (n: number): string => n.toLocaleString("en-US");
const dayWord = (n: number): string => (n === 1 ? "day" : "days");

export function heatText(lang: Lang): HeatText {
  if (lang === "en") {
    return {
      name: "Yearly heatmap",
      tagline: "Every square is a day you kept going",
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      monthWithYear: (year, month) => `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month]} '${String(year).slice(2)}`,
      weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      rowLabels: ["Mon", "Wed", "Fri"],
      statTotal: "done",
      statActive: "active days",
      statRate: "completion",
      rangeRolling: "Last 12 months",
      yearName: (year) => String(year),
      yearPick: "Choose a year",
      summary: (range, total, activeDays, rate, streak) =>
        `Yearly heatmap, ${range}: ${fmt(total)} done on ${fmt(activeDays)} ${dayWord(activeDays)}, ${rate}% completion${streak >= 2 ? `, best streak ${fmt(streak)} ${dayWord(streak)}` : ""}`,
      empty: "Finish your first task and this fills in",
      note: "One square, one day",
      streak: (days) => `Best streak ${fmt(days)} ${dayWord(days)}`,
      less: "Less",
      more: "More",
      today: "Today",
      completed: (n) => `${fmt(n)} done`,
      nothing: "nothing done",
      upcoming: "upcoming",
    };
  }
  return {
    name: "年度热力图",
    tagline: "每一格，都是你的坚持",
    months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    monthWithYear: (year, month) => `${String(year).slice(2)}年${month + 1}月`,
    weekdays: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    rowLabels: ["一", "三", "五"],
    statTotal: "项完成",
    statActive: "天活跃",
    statRate: "完成率",
    rangeRolling: "近 12 个月",
    yearName: (year) => `${year} 年`,
    yearPick: "选择年份",
    summary: (range, total, activeDays, rate, streak) =>
      `年度热力图，${range}：共完成 ${fmt(total)} 项，${fmt(activeDays)} 天有完成，完成率 ${rate}%${streak >= 2 ? `，最长连续 ${fmt(streak)} 天` : ""}`,
    empty: "完成第一项后，这里会亮起来",
    note: "一个方格是一天",
    streak: (days) => `最长连续 ${fmt(days)} 天`,
    less: "少",
    more: "多",
    today: "今天",
    completed: (n) => `完成 ${fmt(n)} 项`,
    nothing: "没有完成",
    upcoming: "还未到来",
  };
}
