// Copy for the completion heatmap card, in Chinese and English.

import type { Lang } from "./strings";

export interface HeatText {
  name: string;
  months: string[];
  /** Monday first. */
  weekdays: string[];
  /** The three row labels down the left of the board: Monday, Wednesday and Friday. */
  rowLabels: [string, string, string];
  /** The unit after the big figure ("623 项完成" / "623 done"). */
  unit: string;
  rangeRolling: string;
  yearName: (year: number) => string;
  yearPick: string;
  /** Line under the big figure: days with a completion and the best streak. */
  cap: (activeDays: number, streak: number) => string;
  /** Spoken summary of the whole grid. */
  summary: (range: string, total: number, activeDays: number, streak: number) => string;
  empty: string;
  /** What one square stands for, at the left of the footer. */
  note: string;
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
      name: "Completion heatmap",
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      rowLabels: ["Mon", "Wed", "Fri"],
      unit: "done",
      rangeRolling: "Last 12 months",
      yearName: (year) => String(year),
      yearPick: "Choose a year",
      cap: (activeDays, streak) =>
        `${fmt(activeDays)} ${dayWord(activeDays)} with completions${streak >= 2 ? ` · best streak ${fmt(streak)} ${dayWord(streak)}` : ""}`,
      summary: (range, total, activeDays, streak) =>
        `Completion heatmap, ${range}: ${fmt(total)} done on ${fmt(activeDays)} ${dayWord(activeDays)}${streak >= 2 ? `, best streak ${fmt(streak)} ${dayWord(streak)}` : ""}`,
      empty: "Finish your first task and this fills in",
      note: "One square, one day",
      less: "Less",
      more: "More",
      today: "Today",
      completed: (n) => `${fmt(n)} done`,
      nothing: "nothing done",
      upcoming: "upcoming",
    };
  }
  return {
    name: "完成热力图",
    months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    weekdays: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    rowLabels: ["一", "三", "五"],
    unit: "项完成",
    rangeRolling: "近 12 个月",
    yearName: (year) => `${year} 年`,
    yearPick: "选择年份",
    cap: (activeDays, streak) =>
      `${fmt(activeDays)} 天有完成${streak >= 2 ? ` · 最长连续 ${fmt(streak)} 天` : ""}`,
    summary: (range, total, activeDays, streak) =>
      `完成热力图，${range}：共完成 ${fmt(total)} 项，${fmt(activeDays)} 天有完成${streak >= 2 ? `，最长连续 ${fmt(streak)} 天` : ""}`,
    empty: "完成第一项后，这里会亮起来",
    note: "一个方格是一天",
    less: "少",
    more: "多",
    today: "今天",
    completed: (n) => `完成 ${fmt(n)} 项`,
    nothing: "没有完成",
    upcoming: "还未到来",
  };
}
