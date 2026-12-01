// NEXORA — seed data (relative to the real current date)

import { todayISO, addDaysISO, toISO, addDays } from "./dates.js";

export const CATEGORIES = ["Work", "Study", "Personal", "Health", "Finance"];
export const CATEGORY_COLOR = {
  Work: "#8B5CF6",
  Study: "#22D3EE",
  Personal: "#6366F1",
  Health: "#10B981",
  Finance: "#F59E0B",
};
export const PRIORITIES = ["low", "medium", "high"];
export const STATUSES = ["todo", "doing", "done"];

const daysAgo = (n) => toISO(addDays(new Date(), -n));

export function seedTasks() {
  const t = todayISO();
  const mk = (i, o) => {
    const { created, completed, ...rest } = o;
    return {
      id: `seed-${i}`,
      description: "",
      createdAt: daysAgo(created),
      completedAt: rest.status === "done" ? daysAgo(completed ?? 1) : null,
      ...rest,
    };
  };

  return [
    mk(1, {
      title: "Draft HCI lab report — heuristic evaluation",
      description:
        "Write the severity-rating section and export the 10 heuristics table as PNG for the appendix.",
      due: t,
      priority: "high",
      status: "doing",
      category: "Study",
      created: 3,
      completed: 2,
    }),
    mk(2, {
      title: "Submit NEXORA wireframes to studio",
      description: "Low-fi flows for dashboard, tasks and calendar.",
      due: addDaysISO(t, 1),
      priority: "high",
      status: "todo",
      category: "Work",
      created: 2,
    }),
    mk(3, {
      title: "Review accessibility audit findings",
      description: "Contrast ratios, focus order, ARIA labels on the task modal.",
      due: addDaysISO(t, -1),
      priority: "high",
      status: "todo",
      category: "Work",
      created: 6,
    }),
    mk(4, {
      title: "Read chapter 4 — interaction styles",
      description: "Notes on direct manipulation vs. menu selection.",
      due: addDaysISO(t, 3),
      priority: "medium",
      status: "doing",
      category: "Study",
      created: 4,
    }),
    mk(5, {
      title: "Morning run — 5 km",
      due: t,
      priority: "medium",
      status: "done",
      category: "Health",
      created: 5,
      completed: 0,
    }),
    mk(6, {
      title: "Pay electricity bill",
      due: addDaysISO(t, 5),
      priority: "low",
      status: "todo",
      category: "Finance",
      created: 7,
    }),
    mk(7, {
      title: "Prototype Pomodoro timer interactions",
      description: "Progress arc, session counter, mode tabs.",
      due: addDaysISO(t, 2),
      priority: "medium",
      status: "done",
      category: "Work",
      created: 5,
      completed: 1,
    }),
    mk(8, {
      title: "Call advisor about semester registration",
      due: addDaysISO(t, -2),
      priority: "medium",
      status: "todo",
      category: "Personal",
      created: 8,
    }),
    mk(9, {
      title: "Prepare 8-slide presentation on visual design",
      description: "Type scale, palette rationale, before/after screenshots.",
      due: addDaysISO(t, 6),
      priority: "medium",
      status: "todo",
      category: "Study",
      created: 1,
    }),
    mk(10, {
      title: "Book dentist appointment",
      due: addDaysISO(t, 9),
      priority: "low",
      status: "todo",
      category: "Health",
      created: 9,
    }),
    mk(11, {
      title: "Refactor task store into context provider",
      due: addDaysISO(t, -4),
      priority: "high",
      status: "done",
      category: "Work",
      created: 10,
      completed: 4,
    }),
    mk(12, {
      title: "Weekly budget review",
      due: addDaysISO(t, 4),
      priority: "low",
      status: "todo",
      category: "Finance",
      created: 2,
    }),
    mk(13, {
      title: "Grocery run + meal prep",
      due: addDaysISO(t, 0),
      priority: "low",
      status: "done",
      category: "Personal",
      created: 2,
      completed: 0,
    }),
    mk(14, {
      title: "Sketch onboarding flow on paper",
      due: addDaysISO(t, 7),
      priority: "medium",
      status: "todo",
      category: "Work",
      created: 0,
    }),
  ];
}

export const defaultPrefs = {
  theme: "dark",
  accent: "purple",
  lang: "en",
  clock24: true,
  sound: true,
};

export const defaultFocus = { focus: 25, short: 5, long: 15, sessions: 0 };

export const ACCENTS = {
  purple: { a: "#8B5CF6", b: "#6366F1", soft: "rgba(139,92,246,0.16)", glow: "rgba(139,92,246,0.42)" },
  blue: { a: "#6366F1", b: "#38BDF8", soft: "rgba(99,102,241,0.16)", glow: "rgba(99,102,241,0.42)" },
  cyan: { a: "#22D3EE", b: "#6366F1", soft: "rgba(34,211,238,0.15)", glow: "rgba(34,211,238,0.38)" },
};
