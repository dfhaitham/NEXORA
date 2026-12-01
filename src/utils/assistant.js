// NEXORA — local, deterministic assistant.
// It reads the real task store and answers with rule-based templates.
// No network calls, no model, no accounts — honest by design.

import { statsOf, upcoming, overdueTasks, priorityDist, categoryDist, weeklySeries } from "./stats.js";
import { todayISO, dayDiff } from "./dates.js";

const has = (s, words) => words.some((w) => s.includes(w));

function topPick(tasks) {
  const prio = { high: 0, medium: 1, low: 2 };
  const today = todayISO();
  return [...tasks]
    .filter((t) => t.status !== "done")
    .sort((a, b) => {
      const ao = a.due && a.due < today ? 0 : 1;
      const bo = b.due && b.due < today ? 0 : 1;
      if (ao !== bo) return ao - bo;
      const ap = (prio[a.priority] ?? 3) - (prio[b.priority] ?? 3);
      if (ap !== 0) return ap;
      return (a.due || "9999") < (b.due || "9999") ? -1 : 1;
    });
}

function bullet(list) {
  return list.map((l) => `• ${l}`).join("\n");
}

function taskLine(t, lang) {
  const p = t.priority === "high" ? (lang === "ar" ? "عالية" : "HIGH") : t.priority === "medium" ? (lang === "ar" ? "متوسطة" : "MED") : (lang === "ar" ? "منخفضة" : "LOW");
  const due = t.due ? (lang === "ar" ? `— ينتهي ${t.due}` : `— due ${t.due}`) : "";
  return `${t.title} [${p}] ${due}`;
}

export function reply(input, tasks, lang = "en") {
  const s = (input || "").toLowerCase().trim();
  const ar = lang === "ar";
  const st = statsOf(tasks);
  const pending = tasks.filter((t) => t.status !== "done");
  const ranked = topPick(tasks);
  const over = overdueTasks(tasks);
  const soon = upcoming(tasks, 7);

  if (!s) return ar ? asstEmptyAr : asstEmptyEn;

  if (has(s, ["مرحبا", "السلام", "أهلا", "hi", "hello", "hey", "yo"])) {
    return ar ? helloAr : helloEn;
  }

  if (has(s, ["organize", "organise", "plan", "schedule", "routine", "أرتب", "نظم", "خطة", "جدول"])) {
    const todayList = ranked.filter((t) => t.due && dayDiff(todayISO(), t.due) <= 0).slice(0, 3);
    const next = ranked.filter((t) => !todayList.includes(t)).slice(0, 3);
    if (ar) {
      return [
        `خطة يومك (${st.dueToday} مستحقة اليوم، ${st.overdue} متأخرة):`,
        "",
        todayList.length ? "الخطوة 1 — أنهِ المستحق فورًا:\n" + bullet(todayList.map((t) => taskLine(t, lang))) : "لا يوجد مستحق اليوم — ابدأ بمهامك الأعلى أولوية.",
        "",
        next.length ? "الخطوة 2 — التالي:\n" + bullet(next.map((t) => taskLine(t, lang))) : "",
        "",
        `اقترح: 3 جلسات تركيز ${25} دقيقة مع استراحات قصيرة بينها.`,
      ].filter(Boolean).join("\n");
    }
    return [
      `Your day, organised — ${st.dueToday} due today, ${st.overdue} overdue, ${st.done} already done.`,
      "",
      todayList.length
        ? "Step 1 — clear these now:\n" + bullet(todayList.map((t) => taskLine(t, lang)))
        : "Nothing is due right now — start with your highest-priority open task.",
      "",
      next.length ? "Step 2 — then these:\n" + bullet(next.map((t) => taskLine(t, lang))) : "",
      "",
      `Suggested rhythm: 3 × ${25}-minute focus sessions with short breaks.`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (has(s, ["priorit", "first", "important", "urgent", "what should i do", "أولوية", "أهم", "عاجل", "ابدأ"])) {
    const top = ranked.slice(0, 3);
    if (!top.length) return ar ? "لا توجد مهام مفتوحة — أضف مهمة أولًا." : "No open tasks — add one first and I'll rank it for you.";
    return (ar
      ? [
          `أرشّح هذه ${top.length} مهام حسب الأولوية والموعد:`,
          "",
          bullet(top.map((t, i) => `${i + 1}. ${taskLine(t, lang)}`)),
          "",
          over.length ? `${over.length} مهمة متأخرة — عالجها قبل أي شيء آخر.` : "لا توجد مهام متأخرة، أحسنت.",
        ]
      : [
          `Rank these ${top.length} by priority and deadline:`,
          "",
          bullet(top.map((t, i) => `${i + 1}. ${taskLine(t, lang)}`)),
          "",
          over.length
            ? `${over.length} task${over.length > 1 ? "s are" : " is"} overdue — clear those before anything else.`
            : "Nothing overdue — you're clear.",
        ]
    ).join("\n");
  }

  if (has(s, ["advice", "tip", "improve", "productivity", "focus better", "نصيحة", "حسّن", "تطوير", "إنتاجية"])) {
    const tips = [];
    if (over.length) tips.push(ar ? `ابدأ بـ ${over.length} مهمة متأخرة: التأخير يراكم تكلفة نفسية.` : `Start with the ${over.length} overdue task${over.length > 1 ? "s" : ""} — delay compounds.`);
    if (st.dueToday) tips.push(ar ? `لديك ${st.dueToday} مستحقة اليوم: خصص لها جلستي تركيز صباحية ومسائية.` : `You have ${st.dueToday} due today — block two focus sessions for them.`);
    const w = weeklySeries(tasks);
    const thisWeek = w.reduce((a, d) => a + d.completed, 0);
    tips.push(
      ar
        ? `أنجزت ${thisWeek} مهمة هذا الأسبوع. حافظ على وتيرة ثابتة بدل الاندفاع في اليوم الأخير.`
        : `You've completed ${thisWeek} task${thisWeek === 1 ? "" : "s"} this week — steady pace beats a last-day sprint.`
    );
    tips.push(
      ar
        ? `نسبة إنجازك ${st.pct}%. الهدف المريح 60–75% حتى تبقى المهام واقعية.`
        : `Your completion rate is ${st.pct}%. A comfortable target is 60–75% so tasks stay realistic.`
    );
    tips.push(ar ? "قطّع التنبيهات أثناء التركيز: 25 دقيقة بلا إشعارات." : "Silence notifications during focus blocks: 25 minutes, zero pings.");
    return (ar ? "توصيات مبنية على بياناتك:\n\n" : "Advice from your data:\n\n") + bullet(tips);
  }

  if (has(s, ["pending", "remaining", "open", "left to do", "المتبقي", "المرفوض", "غير منجز"])) {
    if (!pending.length) return ar ? "لا توجد مهام مفتوحة — كل شيء منجز." : "Nothing pending — every task is complete.";
    const top = pending.slice(0, 5);
    return (
      (ar ? `${pending.length} مهمة مفتوحة:\n\n` : `${pending.length} task${pending.length > 1 ? "s" : ""} still open:\n\n`) +
      bullet(top.map((t) => taskLine(t, lang))) +
      (pending.length > top.length ? (ar ? `\n\nو${pending.length - top.length} أخرى…` : `\n\n+${pending.length - top.length} more…`) : "") +
      (st.overdue ? (ar ? `\n\n${st.overdue} متأخرة تحتاج معالجة.` : `\n\n${st.overdue} of them are overdue.`) : "")
    );
  }

  if (has(s, ["overdue", "late", "missed", "متأخر", "فات"])) {
    if (!over.length) return ar ? "لا توجد مهام متأخرة. كل شيء ضمن الجدول." : "No overdue tasks — everything is on schedule.";
    return (
      (ar ? `${over.length} مهمة متأخرة:\n\n` : `${over.length} overdue task${over.length > 1 ? "s" : ""}:\n\n`) +
      bullet(over.map((t) => taskLine(t, lang))) +
      (ar ? "\n\nأعد جدولتها أو ارفع أولويتها لتشوفها في الأعلى." : "\n\nReschedule or bump their priority to surface them at the top.")
    );
  }

  if (has(s, ["deadline", "upcoming", "soon", "due", "مواعيد", "قادم", "مستحق"])) {
    if (!soon.length) return ar ? "لا مواعيد خلال الأيام السبعة القادمة." : "No deadlines in the next 7 days.";
    return (
      (ar ? "أقرب المواعيد:\n\n" : "Nearest deadlines:\n\n") +
      bullet(soon.slice(0, 6).map((t) => taskLine(t, lang)))
    );
  }

  if (has(s, ["stat", "progress", "percent", "how many", "عدد", "إحصاء", "نسبة", "تقدم"])) {
    const byPrio = priorityDist(tasks);
    return (
      (ar ? "لقطة من أرقامك:\n\n" : "Your numbers at a glance:\n\n") +
      bullet([
        (ar ? "إجمالي المهام: " : "Total tasks: ") + st.total,
        (ar ? "المنجزة: " : "Completed: ") + st.done,
        (ar ? "قيد الانتظار: " : "Pending: ") + st.pending,
        (ar ? "المتأخرة: " : "Overdue: ") + st.overdue,
        (ar ? "نسبة الإنجاز: " : "Completion: ") + st.pct + "%",
        (ar ? "عالية الأولوية المفتوحة: " : "Open high priority: ") + (byPrio[0]?.value ?? 0),
      ])
    );
  }

  if (has(s, ["categor", "category", "type of work", "تصنيف", "أنواع"])) {
    const cats = categoryDist(tasks);
    if (!cats.length) return ar ? "لا توجد بيانات تصنيفات بعد." : "No category data yet.";
    return (ar ? "المهام حسب التصنيف:\n\n" : "Tasks by category:\n\n") + bullet(cats.map((c) => `${c.name}: ${c.value}`));
  }

  if (has(s, ["priority", "high priority", "first priority", "أولوية"])) {
    const high = tasks.filter((t) => t.priority === "high" && t.status !== "done");
    return (
      (ar ? `${high.length} مهمة عالية الأولوية مفتوحة:\n\n` : `${high.length} open high-priority task${high.length === 1 ? "" : "s"}:\n\n`) +
      (high.length ? bullet(high.map((t) => taskLine(t, lang))) : ar ? "لا شيء — راقب الحمل المتوسط." : "None — keep an eye on your medium-priority load.")
    );
  }

  if (has(s, ["focus", "pomodoro", "break", "timer", "تركيز", "بومودورو", "استراحة", "مؤقت"])) {
    return ar
      ? "افتح وضع التركيز من الشريط الجانبي. الافتراضي 25 دقيقة تركيز + 5 دقائق استراحة قصيرة، وبعد 4 جلسات استراحة 15 دقيقة. يمكنك تعديل المدد من الإعدادات."
      : "Open Focus Mode from the sidebar. Defaults are 25 min focus / 5 min short break, and a 15 min long break after 4 sessions — you can edit every duration in Settings.";
  }

  if (has(s, ["help", "what can you", "capab", "اوامر", "مساعدة", "ماذا تستطيع"])) {
    return ar
      ? "أستطيع أن:\n\n" + bullet([
          "أرتب يومك حسب المستحق والأولوية",
          "أرشّح المهام التي تبدأ بها أولًا",
          "أعطيك نصائح إنتاجية مبنية على بياناتك",
          "أعرض المهام المتبقة والمتأخرة",
          "ألخّص إحصائياتك ونسب إنجازك",
          "أقترح مواعيدك القادمة",
        ])
      : "I can:\n\n" + bullet([
          "Organise your day by deadline and priority",
          "Rank what to work on first",
          "Give productivity advice based on your real data",
          "List your pending and overdue tasks",
          "Summarise your statistics and completion rate",
          "Show your nearest deadlines",
        ]);
  }

  return ar
    ? `لم أفهم هذا تمامًا. جرّب: "أرتب يومي" أو "ما المهام المتبقية؟"\n\n(أنت تملك ${st.total} مهمة، ${st.done} منجزة.)`
    : `I didn't catch that. Try "help me organize my day" or "show my pending tasks".\n\n(For reference: ${st.total} tasks, ${st.done} completed.)`;
}

const helloEn =
  "Hello — I'm the NEXORA assistant. I read your actual task data locally and answer with it.\nTry one of the suggestions below, or ask me anything about your day.";
const helloAr =
  "مرحبًا — أنا مساعد نكسورا. أقرأ بيانات مهامك محليًا وأجيب بناءً عليها.\nجرّب أحد الاقتراحات أدناه أو اسألني أي شيء عن يومك.";
const asstEmptyEn = "Ask me anything about your tasks.";
const asstEmptyAr = "اسألني أي شيء عن مهامك.";

export const SUGGESTIONS = {
  en: [
    "Help me organize my day",
    "What tasks should I prioritize?",
    "Give me productivity advice",
    "Show my pending tasks",
  ],
  ar: [
    "ساعدني في تنظيم يومي",
    "ما المهام التي يجب أن أعطيها أولوية؟",
    "أعطني نصائح إنتاجية",
    "اعرض المهام المتبقية",
  ],
};
