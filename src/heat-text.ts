// Copy for the completion heatmap, in Chinese and English.

import type { Lang } from "./strings";

export interface HeatText {
  name: string;
  months: string[];
  /** Labels for the Monday, Wednesday and Friday rows. */
  weekdays: [string, string, string];
  weekdayNames: string[];
  less: string;
  more: string;
  done: (n: number) => string;
  days: (n: number) => string;
  streak: (n: number) => string;
  last12: string;
  today: string;
  completed: (n: number) => string;
  nothing: string;
  upcoming: string;
  yearPick: string;
  yearName: (year: number) => string;
  /** Shown in the footer instead of the stats while no day has a completion yet. */
  emptyHint: string;
  summary: (range: string, total: number, activeDays: number, streak: number) => string;
  /** Detailed poster: the unit after the big number ("718 项完成" / "718 done"). */
  bigUnit: string;
  /** Detailed poster: the line under the big number. */
  posterLine: (range: string, activeDays: number, bestStreak: number) => string;
  /** Detailed poster: what one square stands for, at the foot of the grid. */
  oneDay: string;
}

const fmt = (n: number) => n.toLocaleString("en-US");
const dayWord = (n: number) => (n === 1 ? "day" : "days");

export function heatText(lang: Lang): HeatText {
  if (lang === "zh") {
    return {
      name: "完成热力图",
      months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
      weekdays: ["一", "三", "五"],
      weekdayNames: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
      less: "少",
      more: "多",
      done: (n) => `${fmt(n)} 项`,
      days: (n) => `${fmt(n)} 天`,
      streak: (n) => `连续 ${fmt(n)} 天`,
      last12: "近 12 个月",
      today: "今天",
      completed: (n) => `完成 ${fmt(n)} 项`,
      nothing: "没有完成",
      upcoming: "还未到来",
      yearPick: "选择年份",
      yearName: (year) => `${year} 年`,
      emptyHint: "完成第一项后，这里会亮起来",
      summary: (range, total, activeDays, streak) =>
        `完成热力图，${range}，共完成 ${fmt(total)} 项，${fmt(activeDays)} 天有完成${streak >= 2 ? `，连续 ${fmt(streak)} 天` : ""}`,
      bigUnit: "项完成",
      posterLine: (range, activeDays, bestStreak) =>
        `${range} · ${fmt(activeDays)} 天有完成${bestStreak >= 2 ? ` · 最长连续 ${fmt(bestStreak)} 天` : ""}`,
      oneDay: "一个方格是一天",
    };
  }
  return {
    name: "Completion heatmap",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    weekdays: ["Mon", "Wed", "Fri"],
    weekdayNames: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    less: "Less",
    more: "More",
    done: (n) => `${fmt(n)} done`,
    days: (n) => `${fmt(n)} ${dayWord(n)}`,
    streak: (n) => `${fmt(n)}-day streak`,
    last12: "12 months",
    today: "Today",
    completed: (n) => `${fmt(n)} done`,
    nothing: "nothing done",
    upcoming: "upcoming",
    yearPick: "Choose a year",
    yearName: (year) => String(year),
    emptyHint: "Finish your first task and this fills in",
    summary: (range, total, activeDays, streak) =>
      `Completion heatmap, ${range}: ${fmt(total)} done on ${fmt(activeDays)} ${dayWord(activeDays)}${streak >= 2 ? `, ${fmt(streak)}-day streak` : ""}`,
    bigUnit: "done",
    posterLine: (range, activeDays, bestStreak) =>
      `${range} · ${fmt(activeDays)} ${dayWord(activeDays)} with completions${bestStreak >= 2 ? ` · best streak ${fmt(bestStreak)} ${dayWord(bestStreak)}` : ""}`,
    oneDay: "One square, one day",
  };
}
