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
    unit: (total: number) => string;
    /** The band's "共 N 项": text before and after the bold number. */
    totalBefore: string;
    totalAfter: (total: number) => string;
    overdue: string;
    today: string;
    waiting: string;
    order: string;
    scroll: string;
    scrollLabel: string;
    tap: string;
    empty: string;
    overdueDue: (days: number) => string;
    todayDue: string;
    waitingDue: string;
    unfiled: string;
    untitled: string;
    open: (title: string) => string;
  };
  next: {
    name: string;
    totalBefore: string;
    totalAfter: (total: number) => string;
    afterToday: string;
    busiest: (weekday: string, count: number) => string;
    empty: string;
    dayTip: (weekday: string, count: number) => string;
  };
  week: {
    name: string;
    unit: string;
    cap: string;
    prev: (prev: number) => string;
    deltaLabel: string;
    delta: (pct: number) => string;
    empty: string;
    dayTip: (weekday: string, count: number) => string;
    futureTip: (weekday: string) => string;
  };
  projects: {
    name: string;
    unit: string;
    item: (count: number) => string;
    other: string;
    unfiled: string;
    cap: string;
    empty: string;
  };
  month: {
    name: string;
    unit: string;
    cap: string;
    prev: (prev: number) => string;
    deltaLabel: string;
    delta: (pct: number) => string;
    active: string;
    activeUnit: (days: number) => string;
    avg: string;
    avgUnit: string;
    busy: string;
    busyUnit: (count: number) => string;
    empty: string;
  };
}

const fmt = (n: number): string => n.toLocaleString("en-US");

export function insightText(lang: Lang): InsightText {
  if (lang === "en") {
    const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return {
      weekdays,
      weekdaysNarrow: weekdays,
      care: {
        name: "Needs attention",
        unit: (total) => (total === 1 ? "item" : "items"),
        totalBefore: "",
        totalAfter: (total) => (total === 1 ? " item" : " items"),
        overdue: "Overdue",
        today: "Due today",
        waiting: "Blocked",
        order: "Sorted by urgency",
        scroll: "scroll for all",
        scrollLabel: "Items needing attention, scrollable",
        tap: "Tap to open",
        empty: "Nothing extra needs attention today",
        overdueDue: (days) => `${fmt(days)}d overdue`,
        todayDue: "Due today",
        waitingDue: "Blocked",
        unfiled: "No folder",
        untitled: "Untitled",
        open: (title) => `Open ${title}`,
      },
      next: {
        name: "Next 7 days",
        totalBefore: "",
        totalAfter: (total) => (total === 1 ? " item" : " items"),
        afterToday: "By due date · after today",
        busiest: (weekday, count) => `Busiest ${weekday} · ${fmt(count)} due`,
        empty: "Nothing due in the next 7 days",
        dayTip: (weekday, count) => (count > 0 ? `${weekday} · ${fmt(count)} due` : `${weekday} · none due`),
      },
      week: {
        name: "This week",
        unit: "done",
        cap: "This week so far",
        prev: (prev) => (prev > 0 ? `Last week by now: ${fmt(prev)} done` : "Nothing done by now last week"),
        deltaLabel: "vs. last week",
        delta: (pct) => `${pct > 0 ? "+" : ""}${pct}%`,
        empty: "No completions yet this week",
        dayTip: (weekday, count) => `${weekday} · ${fmt(count)} done`,
        futureTip: (weekday) => `${weekday} · still to come`,
      },
      projects: {
        name: "Project focus",
        unit: "done",
        item: (n) => `${fmt(n)} ${n === 1 ? "item" : "items"}`,
        other: "Other",
        unfiled: "No folder",
        cap: "Last 30 days done · by top-level folder, today included",
        empty: "No completions in the last 30 days",
      },
      month: {
        name: "This month",
        unit: "done",
        cap: "This month so far",
        prev: (prev) =>
          prev > 0 ? `Last month by now: ${fmt(prev)} done` : "Nothing done by now last month",
        deltaLabel: "vs. last month",
        delta: (pct) => `${pct > 0 ? "+" : ""}${pct}%`,
        active: "Active days",
        activeUnit: (days) => (days === 1 ? "day" : "days"),
        avg: "Per active day",
        avgUnit: "done",
        busy: "Busiest day",
        busyUnit: (n) => `${fmt(n)} done`,
        empty: "No completions yet this month",
      },
    };
  }
  return {
    weekdays: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    weekdaysNarrow: ["一", "二", "三", "四", "五", "六", "日"],
    care: {
      name: "需要照看",
      unit: () => "项",
      totalBefore: "共 ",
      totalAfter: () => " 项",
      overdue: "逾期",
      today: "今日到期",
      waiting: "等前置",
      order: "按紧急程度排序",
      scroll: "可滚动查看全部",
      scrollLabel: "需要照看的事项，可上下滚动",
      tap: "点按打开事项",
      empty: "今天没有需要额外照看的事项",
      overdueDue: (days) => `逾期 ${fmt(days)} 天`,
      todayDue: "今天到期",
      waitingDue: "等前置",
      unfiled: "未归入文件夹",
      untitled: "（无标题）",
      open: (title) => `打开事项：${title}`,
    },
    next: {
      name: "未来 7 天",
      totalBefore: "共 ",
      totalAfter: () => " 项",
      afterToday: "按到期日统计 · 不含今天",
      busiest: (weekday, count) => `最忙 ${weekday} · ${fmt(count)} 项`,
      empty: "未来 7 天没有安排",
      dayTip: (weekday, count) => (count > 0 ? `${weekday} · ${fmt(count)} 项到期` : `${weekday} · 没有到期`),
    },
    week: {
      name: "本周对比",
      unit: "项",
      cap: "本周至今完成",
      prev: (prev) => (prev > 0 ? `上周同期 ${fmt(prev)} 项` : "上周同期没有完成"),
      deltaLabel: "较上周同期",
      delta: (pct) => `${pct > 0 ? "+" : ""}${pct}%`,
      empty: "本周还没有完成记录",
      dayTip: (weekday, count) => `${weekday} · 完成 ${fmt(count)} 项`,
      futureTip: (weekday) => `${weekday} · 还未到来`,
    },
    projects: {
      name: "项目投入",
      unit: "项",
      item: (n) => `${fmt(n)} 项`,
      other: "其他",
      unfiled: "未归入文件夹",
      cap: "近 30 天完成 · 按顶层文件夹归并，含今天",
      empty: "近 30 天还没有完成记录",
    },
    month: {
      name: "本月小结",
      unit: "项",
      cap: "本月至今完成",
      prev: (prev) => (prev > 0 ? `上月同期 ${fmt(prev)} 项` : "上月同期没有完成"),
      deltaLabel: "较上月同期",
      delta: (pct) => `${pct > 0 ? "+" : ""}${pct}%`,
      active: "活跃天数",
      activeUnit: () => "天",
      avg: "日均完成",
      avgUnit: "项",
      busy: "最忙一天",
      busyUnit: (n) => `${fmt(n)} 项`,
      empty: "本月还没有完成记录",
    },
  };
}
