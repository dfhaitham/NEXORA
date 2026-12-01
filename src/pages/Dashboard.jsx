import { useMemo, useState } from "react";
import {
  Layers,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Plus,
  Timer,
  Bot,
  CalendarDays,
  ArrowUpRight,
  CalendarClock,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import Panel from "../components/Panel.jsx";
import StatCard from "../components/StatCard.jsx";
import TaskCard from "../components/TaskCard.jsx";
import TaskModal from "../components/TaskModal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApp } from "../context/AppContext.jsx";
import { statsOf, weeklySeries, upcoming, sortTasks } from "../utils/stats.js";
import { clockString, fmtFull, todayISO, dayDiff, parseISO, fmtWeekday } from "../utils/dates.js";
import { useEffect } from "react";
import panelImg from "../assets/panel.jpg";

const ARC_R = 54;
const ARC_C = 2 * Math.PI * ARC_R;

export default function Dashboard() {
  const { t, tasks, prefs, go, booting } = useApp();
  const [now, setNow] = useState(new Date());
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const today = todayISO();
  const st = useMemo(() => statsOf(tasks), [tasks]);
  const week = useMemo(() => weeklySeries(tasks), [tasks]);
  const soon = useMemo(() => upcoming(tasks, 14), [tasks]);
  const recent = useMemo(() => sortTasks(tasks, "created").slice(0, 5), [tasks]);

  const hour = now.getHours();
  const greeting =
    hour < 12 ? t("greet_morning") : hour < 17 ? t("greet_afternoon") : hour < 21 ? t("greet_evening") : t("greet_night");

  const completedToday = tasks.filter((x) => x.completedAt === today).length;
  const dueToday = tasks.filter((x) => x.due === today).length;
  const planTotal = new Set([
    ...tasks.filter((x) => x.due === today).map((x) => x.id),
    ...tasks.filter((x) => x.completedAt === today).map((x) => x.id),
  ]).size;
  const dayPct = planTotal ? Math.round((completedToday / planTotal) * 100) : st.pct;
  const arcOffset = ARC_C - (ARC_C * dayPct) / 100;

  const chartData = week.map((d) => ({
    ...d,
    day: fmtWeekday(parseISO(d.iso), prefs.lang),
  }));

  if (booting) return <DashboardSkeleton />;

  return (
    <div className="flex flex-col gap-4">
      {/* ============ MISSION STRIP ============ */}
      <section className="mission-strip anim-rise p-4 sm:p-5" aria-label={t("mission_summary")}>
        {/* machined panel material — texture only, never behind small text at full strength */}
        <div
          aria-hidden="true"
          className="mission-strip-texture pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `url(${panelImg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            mixBlendMode: "luminosity",
            maskImage: "linear-gradient(100deg, #000 0%, #000 45%, transparent 92%)",
            WebkitMaskImage: "linear-gradient(100deg, #000 0%, #000 45%, transparent 92%)",
          }}
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="legend">{t("mission_label")}</span>
              <span
                className="num inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] uppercase tracking-widest"
                style={{ border: "1px solid var(--c-hair)", color: "var(--c-signal)" }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: "var(--c-signal)", animation: "nx-blink 2s infinite" }}
                />
                {t("live")}
              </span>
            </div>
            <h2 className="display mt-2.5 text-[26px] leading-[1.1] font-bold tracking-tight text-ink sm:text-[34px]">
              {greeting}.
            </h2>
            <p className="mt-1.5 max-w-[52ch] text-[13px] leading-relaxed text-mute">
              {t("mission_sub")}{" "}
              <span className="text-mute2">
                {st.dueToday > 0
                  ? `${st.dueToday} ${t("due_today").toLowerCase()}.`
                  : `${st.total - st.done} ${t("pending_tasks").toLowerCase()}.`}
              </span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <div>
                <div className="legend">{t("local_time")}</div>
                <div
                  className="num mt-0.5 text-[27px] font-medium leading-none sm:text-[31px]"
                  style={{ color: "var(--c-signal)", textShadow: "0 0 22px color-mix(in srgb, var(--c-signal) 45%, transparent)" }}
                >
                  {clockString(now, prefs.clock24)}
                </div>
              </div>
              <div className="hidden h-9 w-px sm:block" style={{ background: "var(--c-hair)" }} />
              <div className="min-w-0">
                <div className="legend">{t("date_label")}</div>
                <div className="mt-0.5 truncate text-[13.5px] font-medium text-ink">
                  {fmtFull(today, prefs.lang)}
                </div>
              </div>
            </div>
          </div>

          {/* progress arc */}
          <div className="flex flex-none items-center gap-4 sm:gap-5">
            <div className="relative h-[132px] w-[132px] flex-none" role="img" aria-label={`${t("daily_progress")} ${dayPct}%`}>
              <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                <defs>
                  <linearGradient id="nx-arc-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--c-accent)" />
                    <stop offset="100%" stopColor="var(--c-signal)" />
                  </linearGradient>
                </defs>
                <circle className="arc-track" cx="64" cy="64" r={ARC_R} fill="none" strokeWidth="9" />
                <circle
                  className="arc-value"
                  cx="64"
                  cy="64"
                  r={ARC_R}
                  fill="none"
                  strokeWidth="9"
                  strokeDasharray={ARC_C}
                  strokeDashoffset={arcOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="num text-[27px] font-semibold leading-none text-ink">{dayPct}%</span>
                <span className="legend mt-1">{t("daily_progress")}</span>
              </div>
            </div>
            <div className="min-w-0">
              <div className="legend">{t("of_day")}</div>
              <div className="num mt-1.5 text-[15px] font-medium text-ink">
                {completedToday} / {planTotal || 0}
              </div>
              <div className="mt-0.5 text-[11.5px] text-mute">{t("tasks_done_today")}</div>
              <div
                className="mt-3 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium"
                style={{
                  background: st.overdue > 0 ? "color-mix(in srgb, var(--c-warn) 16%, transparent)" : "color-mix(in srgb, var(--c-ok) 16%, transparent)",
                  color: st.overdue > 0 ? "var(--c-warn)" : "var(--c-ok)",
                }}
              >
                {st.overdue > 0 ? `${st.overdue} ${t("overdue_lower")}` : t("on_track")}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ STAT CLUSTER ============ */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard
          label={t("total_tasks")}
          value={st.total}
          sub={`${st.doing} ${t("st_doing").toLowerCase()}`}
          icon={Layers}
          tone="accent"
          bar={100}
          delay={40}
        />
        <StatCard
          label={t("completed_tasks")}
          value={st.done}
          sub={`${st.pct}% ${t("completion_rate").toLowerCase()}`}
          icon={CheckCircle2}
          tone="ok"
          bar={st.pct}
          delay={90}
        />
        <StatCard
          label={t("pending_tasks")}
          value={st.pending}
          sub={`${st.dueToday} ${t("due_today").toLowerCase()}`}
          icon={Clock3}
          tone="signal"
          bar={st.total ? (st.pending / st.total) * 100 : 0}
          delay={140}
        />
        <StatCard
          label={t("overdue_tasks")}
          value={st.overdue}
          sub={st.overdue > 0 ? t("behind") : t("on_track")}
          icon={AlertTriangle}
          tone={st.overdue > 0 ? "fault" : "ok"}
          bar={st.total ? (st.overdue / st.total) * 100 : 0}
          delay={190}
        />
      </div>

      {/* ============ CHART + DEADLINES ============ */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        <Panel
          className="lg:col-span-8"
          label={t("telemetry_07")}
          title={t("weekly_activity")}
          sub={t("weekly_sub")}
          action={
            <button className="btn h-7 px-2.5 text-[11.5px]" onClick={() => go("stats")}>
              {t("view_all")} <ArrowUpRight size={13} />
            </button>
          }
          bodyClass="p-4"
        >
          <div className="h-[224px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 6, right: 4, left: -20, bottom: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} dy={6} />
                <YAxis axisLine={false} tickLine={false} allowDecimals={false} width={44} />
                <Tooltip
                  cursor={{ fill: "color-mix(in srgb, var(--c-mute) 8%, transparent)" }}
                  contentStyle={{
                    background: "var(--c-plate)",
                    border: "1px solid var(--c-hair-strong)",
                    borderRadius: 10,
                    fontSize: 11.5,
                  }}
                />
                <Bar dataKey="added" name={t("added_legend")} fill="color-mix(in srgb, var(--c-mute) 45%, transparent)" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="completed" name={t("completed_legend")} radius={[4, 4, 0, 0]} maxBarSize={22}>
                  {chartData.map((d, i) => (
                    <Cell key={i} fill={d.completed > 0 ? "var(--c-signal)" : "color-mix(in srgb, var(--c-mute) 22%, transparent)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-mute">
              <span className="h-2 w-2 rounded-sm" style={{ background: "var(--c-signal)" }} /> {t("completed_legend")}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-mute">
              <span className="h-2 w-2 rounded-sm" style={{ background: "color-mix(in srgb, var(--c-mute) 45%, transparent)" }} />{" "}
              {t("added_legend")}
            </span>
          </div>
        </Panel>

        <Panel
          className="lg:col-span-4"
          label={t("horizon_14")}
          title={t("upcoming")}
          sub={t("upcoming_sub")}
          action={
            <button className="btn h-7 px-2.5 text-[11.5px]" onClick={() => go("calendar")}>
              <CalendarDays size={13} />
            </button>
          }
          bodyClass="p-2"
        >
          {soon.length === 0 ? (
            <EmptyState compact icon={CalendarClock} title={t("no_upcoming")} message="" />
          ) : (
            <ul className="flex flex-col">
              {soon.slice(0, 5).map((task) => {
                const diff = dayDiff(today, task.due);
                const tone = diff === 0 ? "warn" : diff <= 2 ? "accent" : "mute";
                const color =
                  tone === "warn" ? "var(--c-warn)" : tone === "accent" ? "var(--c-accent)" : "var(--c-mute)";
                return (
                  <li key={task.id}>
                    <button
                      className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-start transition-colors hover:bg-[color-mix(in_srgb,var(--c-mute)_8%,transparent)]"
                      onClick={() => go("tasks")}
                    >
                      <span
                        className="num flex h-9 w-9 flex-none flex-col items-center justify-center rounded-lg text-[11px] font-semibold leading-none"
                        style={{
                          background: `color-mix(in srgb, ${color} 15%, transparent)`,
                          color,
                          border: `1px solid color-mix(in srgb, ${color} 35%, transparent)`,
                        }}
                      >
                        {parseISO(task.due)?.getDate()}
                        <span className="mt-0.5 text-[8.5px] uppercase opacity-80">
                          {fmtWeekday(parseISO(task.due), prefs.lang).slice(0, 3)}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-medium text-ink">{task.title}</span>
                        <span className="num mt-0.5 block text-[10.5px] uppercase tracking-wider text-mute2">
                          {task.category} · {t(`p_${task.priority}`)}
                        </span>
                      </span>
                      <span className="num flex-none text-[10.5px]" style={{ color }}>
                        {diff === 0 ? t("now_label") : `${diff}${t("days")}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>

      {/* ============ RECENT + QUICK ACTIONS ============ */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        <Panel
          className="lg:col-span-7"
          label={t("queue_latest")}
          title={t("recent_tasks")}
          sub={t("recent_sub")}
          action={
            <button className="btn h-7 px-2.5 text-[11.5px]" onClick={() => go("tasks")}>
              {t("view_all")} <ArrowUpRight size={13} />
            </button>
          }
          bodyClass=""
        >
          {recent.length === 0 ? (
            <EmptyState
              icon={Layers}
              title={t("empty_tasks")}
              message={t("empty_tasks_msg")}
              action={
                <button className="btn btn-primary" onClick={() => setModal(true)}>
                  <Plus size={14} /> {t("add_task")}
                </button>
              }
            />
          ) : (
            <div>
              {recent.map((task) => (
                <TaskCard key={task.id} task={task} mode="list" onEdit={setEditing} />
              ))}
            </div>
          )}
        </Panel>

        <Panel className="lg:col-span-5" label={t("console_shortcuts")} title={t("quick_actions")} bodyClass="p-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Plus, label: t("qa_new_task"), key: "qa_new_task", act: () => setModal(true), primary: true },
              { icon: Timer, label: t("qa_focus"), key: "focus", act: () => go("focus") },
              { icon: Bot, label: t("qa_ask"), key: "assistant", act: () => go("assistant") },
              { icon: CalendarDays, label: t("qa_calendar"), key: "calendar", act: () => go("calendar") },
            ].map((a) => {
              const Icon = a.icon;
              return (
                <button
                  key={a.key}
                  onClick={a.act}
                  className={`plate plate-hover group flex flex-col items-start gap-2.5 p-3.5 text-start ${a.primary ? "btn-primary" : ""}`}
                  style={
                    a.primary
                      ? {
                          background: "linear-gradient(135deg, var(--c-accent), var(--c-accent-2))",
                          borderColor: "transparent",
                          color: "#fff",
                        }
                      : undefined
                  }
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg transition-transform group-hover:scale-110"
                    style={
                      a.primary
                        ? { background: "rgba(255,255,255,.2)" }
                        : { background: "var(--accent-soft)", color: "var(--c-accent)" }
                    }
                  >
                    <Icon size={16} />
                  </span>
                  <span className="text-[12.5px] font-medium leading-tight">{a.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 seam-t pt-3.5">
            <div className="legend">{t("daily_readout")}</div>
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              {[
                { k: t("st_done"), v: st.done, c: "var(--c-ok)" },
                { k: t("st_doing"), v: st.doing, c: "var(--c-signal)" },
                { k: t("st_todo"), v: st.todo, c: "var(--c-mute)" },
              ].map((x) => (
                <div key={x.k} className="rounded-lg px-2.5 py-2" style={{ background: "color-mix(in srgb, var(--c-mute) 7%, transparent)" }}>
                  <div className="num text-[19px] font-semibold leading-none" style={{ color: x.c }}>
                    {x.v}
                  </div>
                  <div className="legend mt-1 truncate">{x.k}</div>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <TaskModal open={modal} onClose={() => setModal(false)} />
      <TaskModal open={!!editing} task={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading dashboard">
      <div className="skeleton h-[168px] w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-[136px] rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        <div className="skeleton h-[320px] rounded-2xl lg:col-span-8" />
        <div className="skeleton h-[320px] rounded-2xl lg:col-span-4" />
      </div>
    </div>
  );
}
