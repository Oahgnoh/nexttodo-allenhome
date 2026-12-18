// Copy for the five extra home-page cards — needs attention, the next seven days, this week,
// project focus and this month — in Chinese and English.

import type { Lang } from "./strings";

export interface InsightText {
  /** Short weekday names, Monday first. */
  weekdays: string[];
  /** Single-character weekdays for the seven day tiles, Monday first (English keeps short names). */
  weekdaysNarrow: string[];
  care: {
    name: string;
    chip: (total: number) => string;
    overdue: string;
    today: string;
    waiting: string;
    more: (n: number) => string;
    order: string;
    tap: string;
    empty: string;
    overduePill: (days: number) => string;
    todayPill: string;
    waitingPill: string;
    unfiled: string;
    untitled: string;
    open: (title: string) => string;
  };
  next: {
    name: string;
    chip: (total: number) => string;
    busiest: (weekday: string, count: number) => string;
    afterToday: string;
    empty: string;
    dayTip: (weekday: string, count: number) => string;
  };
  week: {
    name: string;
    unit: string;
    sub: (prev: number) => string;
    delta: (pct: number) => string;
    start: string;
    ring: string;
    empty: string;
    dayTip: (weekday: string, count: number) => string;
    futureTip: (weekday: string) => string;
  };
  projects: {
    name: string;
    chip: (total: number) => string;
    item: (count: number) => string;
    other: string;
    unfiled: string;
    empty: string;
    note: string;
    period: string;
  };
  month: {
    name: string;
    unit: string;
    sub: (month: number, prev: number) => string;
    delta: (pct: number) => string;
    active: string;
    activeUnit: (days: number) => string;
    busy: string;
    busyUnit: (count: number) => string;
    empty: string;
    note: string;
    calendar: string;
  };
}

const fmt = (n: number): string => n.toLocaleString("en-US");
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function insightText(lang: Lang): InsightText {
  if (lang === "en") {
    const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return {
      weekdays,
      weekdaysNarrow: weekdays,
      care: {
        name: "Needs attention",
        chip: (total) => `${fmt(total)} ${total === 1 ? "item" : "items"}`,
        overdue: "Overdue",
        today: "Due today",
        waiting: "Blocked",
        more: (n) => `${fmt(n)} more not shown`,
        order: "Sorted by urgency",
        tap: "Tap to open task",
        empty: "Nothing extra needs attention today",
        overduePill: (days) => `${fmt(days)}d overdue`,
        todayPill: "Due today",
        waitingPill: "Blocked",
        unfiled: "No folder",
        untitled: "Untitled",
        open: (title) => `Open ${title}`,
      },
      next: {
        name: "Next 7 days",
        chip: (total) => `${fmt(total)} due`,
        busiest: (weekday, count) => `Busiest: ${weekday} · ${fmt(count)} due`,
        afterToday: "After today",
        empty: "Nothing due in the next 7 days",
        dayTip: (weekday, count) => (count > 0 ? `${weekday} · ${fmt(count)} due` : `${weekday} · none due`),
      },
      week: {
        name: "This week",
        unit: "done",
        sub: (prev) =>
          prev > 0
            ? `This week so far, vs ${fmt(prev)} by the same point last week`
            : "This week so far, none by this point last week",
        delta: (pct) => `${pct > 0 ? "+" : ""}${pct}%`,
        start: "Weeks start on Monday",
        ring: "Ring marks today",
        empty: "No completions yet this week",
        dayTip: (weekday, count) => `${weekday} · ${fmt(count)} done`,
        futureTip: (weekday) => `${weekday} · still to come`,
      },
      projects: {
        name: "Project focus",
        chip: (total) => `${fmt(total)} done`,
        item: (n) => `${fmt(n)} ${n === 1 ? "item" : "items"}`,
        other: "Other",
        unfiled: "No folder",
        empty: "No completions in the last 30 days",
        note: "By top-level folder",
        period: "Last 30 days · today in",
      },
      month: {
        name: "This month",
        unit: "done",
        sub: (month, prev) =>
          prev > 0
            ? `Since ${MONTHS_EN[month - 1]} 1, vs ${fmt(prev)} by the same point last month`
            : `Since ${MONTHS_EN[month - 1]} 1, none by the same point last month`,
        delta: (pct) => `${pct > 0 ? "+" : ""}${pct}%`,
        active: "Active days",
        activeUnit: (days) => (days === 1 ? "day" : "days"),
        busy: "Busiest day",
        busyUnit: (n) => `${fmt(n)} done`,
        empty: "No completions yet this month",
        note: "Includes today",
        calendar: "Local calendar",
      },
    };
  }
  return {
    weekdays: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    weekdaysNarrow: ["一", "二", "三", "四", "五", "六", "日"],
    care: {
      name: "需要照看",
      chip: (total) => `${fmt(total)} 项`,
      overdue: "逾期",
      today: "今日到期",
      waiting: "等前置",
      more: (n) => `另有 ${fmt(n)} 项未列出`,
      order: "按紧急程度排序",
      tap: "点按打开事项",
      empty: "今天没有需要额外照看的事项",
      overduePill: (days) => `逾期 ${fmt(days)} 天`,
      todayPill: "今日到期",
      waitingPill: "等前置",
      unfiled: "未归入文件夹",
      untitled: "（无标题）",
      open: (title) => `打开事项：${title}`,
    },
    next: {
      name: "未来 7 天",
      chip: (total) => `共 ${fmt(total)} 项`,
      busiest: (weekday, count) => `最忙是${weekday} · ${fmt(count)} 项到期`,
      afterToday: "不含今天",
      empty: "未来 7 天没有安排",
      dayTip: (weekday, count) => (count > 0 ? `${weekday} · ${fmt(count)} 项到期` : `${weekday} · 没有到期`),
    },
    week: {
      name: "本周对比",
      unit: "项完成",
      sub: (prev) =>
        prev > 0 ? `本周至今，上周同期 ${fmt(prev)} 项` : "本周至今，上周同期没有完成",
      delta: (pct) => `${pct > 0 ? "+" : ""}${pct}%`,
      start: "周一为一周开始",
      ring: "细环是今天",
      empty: "本周还没有完成记录",
      dayTip: (weekday, count) => `${weekday} · 完成 ${fmt(count)} 项`,
      futureTip: (weekday) => `${weekday} · 还未到来`,
    },
    projects: {
      name: "项目投入",
      chip: (total) => `${fmt(total)} 项`,
      item: (n) => `${fmt(n)} 项`,
      other: "其他",
      unfiled: "未归入文件夹",
      empty: "近 30 天还没有完成记录",
      note: "按顶层文件夹归并",
      period: "近 30 天 · 含今天",
    },
    month: {
      name: "本月小结",
      unit: "项完成",
      sub: (month, prev) =>
        prev > 0 ? `${month} 月 1 日至今，上月同期 ${fmt(prev)} 项` : `${month} 月 1 日至今，上月同期没有完成`,
      delta: (pct) => `${pct > 0 ? "+" : ""}${pct}%`,
      active: "活跃天数",
      activeUnit: () => "天",
      busy: "最忙一天",
      busyUnit: (n) => `${fmt(n)} 项`,
      empty: "本月还没有完成记录",
      note: "含今天",
      calendar: "按本地日历",
    },
  };
}
