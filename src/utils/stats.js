// NEXORA — statistics computed live from task data

import { todayISO, addDaysISO, parseISO, startOfWeek, toISO } from "./dates.js";

export function statsOf(tasks) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const overdue = tasks.filter((t) => t.status !== "done" && t.due && t.due < todayISO()).length;
  const pending = total - done - overdue;
  const doing = tasks.filter((t) => t.status === "doing").length;
  const todo = tasks.filter((t) => t.status === "todo").length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const dueToday = tasks.filter((t) => t.status !== "done" && t.due === todayISO()).length;
  return { total, done, pending, overdue, doing, todo, pct, dueToday };
}

/** last 7 days: added vs completed */
export function weeklySeries(tasks) {
  const today = todayISO();
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const iso = addDaysISO(today, -i);
    out.push({
      iso,
      completed: tasks.filter((t) => t.completedAt === iso).length,
      added: tasks.filter((t) => t.createdAt === iso).length,
    });
  }
  return out;
}

/** last 30 days: completions per day */
export function monthlySeries(tasks) {
  const today = todayISO();
  const out = [];
  for (let i = 29; i >= 0; i--) {
    const iso = addDaysISO(today, -i);
    out.push({ iso, completed: tasks.filter((t) => t.completedAt === iso).length });
  }
  return out;
}

export function priorityDist(tasks) {
  const base = { high: 0, medium: 0, low: 0 };
  tasks.forEach((t) => {
    if (base[t.priority] !== undefined) base[t.priority] += 1;
  });
  return [
    { name: "high", key: "p_high", value: base.high, fill: "#EF4444" },
    { name: "medium", key: "p_medium", value: base.medium, fill: "#F59E0B" },
    { name: "low", key: "p_low", value: base.low, fill: "#10B981" },
  ];
}

export function categoryDist(tasks) {
  const map = new Map();
  tasks.forEach((t) => {
    const c = t.category || "Other";
    map.set(c, (map.get(c) || 0) + 1);
  });
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

/** this week's completions (Mon → Sun) */
export function weekCompleted(tasks) {
  const start = startOfWeek(new Date());
  const endISO = toISO(new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6));
  return tasks.filter((t) => t.completedAt && t.completedAt >= toISO(start) && t.completedAt <= endISO)
    .length;
}

export function bestDay(tasks) {
  const s = weeklySeries(tasks).slice().sort((a, b) => b.completed - a.completed)[0];
  return s && s.completed > 0 ? s : null;
}

/** upcoming deadlines, soonest first, pending only */
export function upcoming(tasks, days = 14) {
  const today = todayISO();
  const limit = addDaysISO(today, days);
  return tasks
    .filter((t) => t.status !== "done" && t.due && t.due >= today && t.due <= limit)
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
}

export function overdueTasks(tasks) {
  const today = todayISO();
  return tasks
    .filter((t) => t.status !== "done" && t.due && t.due < today)
    .sort((a, b) => (a.due > b.due ? -1 : 1));
}

export function sortTasks(tasks, mode) {
  const prio = { high: 0, medium: 1, low: 2 };
  const arr = [...tasks];
  if (mode === "due") {
    arr.sort((a, b) => {
      if (!a.due && !b.due) return 0;
      if (!a.due) return 1;
      if (!b.due) return -1;
      return a.due < b.due ? -1 : 1;
    });
  } else if (mode === "priority") {
    arr.sort((a, b) => (prio[a.priority] ?? 3) - (prio[b.priority] ?? 3));
  } else if (mode === "title") {
    arr.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    arr.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  }
  return arr;
}

export function storageSize() {
  try {
    let bytes = 0;
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith("nexora.")) bytes += (localStorage.getItem(k) || "").length;
    }
    return bytes;
  } catch {
    return 0;
  }
}

export const PRIORITY_COLOR = { high: "#EF4444", medium: "#F59E0B", low: "#10B981" };
export const STATUS_COLOR = { todo: "#94A3B8", doing: "#22D3EE", done: "#10B981" };

export { parseISO };
