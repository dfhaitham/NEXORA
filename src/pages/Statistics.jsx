import { useEffect, useState } from "react";
import {
  Layers,
  CheckCircle2,
  Clock3,
  Percent,
  PieChart as PieIcon,
  BarChart3,
} from "lucide-react";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Panel from "../components/Panel.jsx";
import StatCard from "../components/StatCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApp } from "../context/AppContext.jsx";
import {
  statsOf,
  weeklySeries,
  monthlySeries,
  priorityDist,
  categoryDist,
  bestDay,
} from "../utils/stats.js";
import { parseISO, fmtWeekday, todayISO, dayDiff } from "../utils/dates.js";
import { categoryLabel } from "../utils/i18n.js";

const tipStyle = {
  background: "var(--c-plate)",
  border: "1px solid var(--c-hair-strong)",
  borderRadius: 10,
  fontSize: 11.5,
};

export default function Statistics() {
  const { t, tasks, prefs, go } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = setTimeout(() => setLoading(false), 420);
    return () => clearTimeout(id);
  }, []);

  const st = statsOf(tasks);
  const week = weeklySeries(tasks);
  const month = monthlySeries(tasks);
  const prio = priorityDist(tasks).map((p) => ({
    ...p,
    name: prefs.lang === "ar" ? t(p.key) : p.name,
  }));
  const cats = categoryDist(tasks).map((c) => ({
    ...c,
    name: categoryLabel(c.name, prefs.lang),
  }));
  const best = bestDay(tasks);
  const monthTotal = month.reduce((a, d) => a + d.completed, 0);

  const weekData = week.map((d) => ({
    ...d,
    day: fmtWeekday(parseISO(d.iso), prefs.lang),
  }));
  const monthData = month.map((d) => ({ ...d, label: d.iso.slice(5) }));

  const hasData = tasks.length > 0;

  if (loading) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true" aria-label={t("loading_stats")}>
        <div className="skeleton h-[74px] w-full max-w-[380px] rounded-xl" />
        <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-[136px] rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
          <div className="skeleton h-[300px] rounded-2xl" />
          <div className="skeleton h-[300px] rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="anim-rise flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="legend">Analytics · live</div>
          <h2 className="display mt-1.5 text-[25px] font-bold leading-none tracking-tight text-ink">
            {t("stat_title")}
          </h2>
          <p className="mt-1.5 max-w-[62ch] text-[13px] text-mute">{t("stat_sub")}</p>
        </div>
        <div className="flex gap-2.5">
          <div className="plate px-3.5 py-2">
            <div className="legend">{t("best_day")}</div>
            <div className="num mt-1 text-[14px] font-medium text-ink">
              {best ? `${fmtWeekday(parseISO(best.iso), prefs.lang)} · ${best.completed}` : "—"}
            </div>
          </div>
          <div className="plate px-3.5 py-2">
            <div className="legend">{t("avg_per_day")}</div>
            <div className="num mt-1 text-[14px] font-medium text-ink">
              {(monthTotal / 30).toFixed(1)} {t("tasks_label")}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard label={t("total_tasks")} value={st.total} sub={t("stat_sub")} icon={Layers} tone="accent" bar={100} delay={30} />
        <StatCard label={t("completed_tasks")} value={st.done} sub={`${st.pct}% ${t("completion_rate").toLowerCase()}`} icon={CheckCircle2} tone="ok" bar={st.pct} delay={80} />
        <StatCard label={t("pending_tasks")} value={st.pending} sub={`${st.doing} ${t("st_doing").toLowerCase()}`} icon={Clock3} tone="signal" bar={st.total ? (st.pending / st.total) * 100 : 0} delay={130} />
        <StatCard label={t("completion_rate")} value={st.pct} suffix="%" sub={`${st.done} / ${st.total} ${t("tasks_label")}`} icon={Percent} tone={st.pct >= 60 ? "ok" : "warn"} bar={st.pct} delay={180} />
      </div>

      {!hasData ? (
        <div className="plate">
          <EmptyState
            icon={BarChart3}
            title={t("no_data")}
            message={t("no_data_msg")}
            action={
              <button className="btn btn-primary" onClick={() => go("tasks")}>
                {t("add_task")}
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            <Panel
              className="anim-rise"
              label={t("telemetry_07")}
              title={t("weekly_productivity")}
              sub={t("weekly_productivity_sub")}
              bodyClass="p-4"
            >
              <div className="h-[248px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekData} margin={{ top: 6, right: 6, left: -22, bottom: 0 }} barGap={4}>
                    <CartesianGrid strokeDasharray="2 4" vertical={false} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} dy={6} />
                    <YAxis axisLine={false} tickLine={false} allowDecimals={false} width={40} />
                    <Tooltip cursor={{ fill: "color-mix(in srgb, var(--c-mute) 8%, transparent)" }} contentStyle={tipStyle} />
                    <Bar dataKey="completed" name={t("completed_legend")} radius={[5, 5, 0, 0]} maxBarSize={26} fill="var(--c-accent)" />
                    <Bar dataKey="added" name={t("added_legend")} radius={[5, 5, 0, 0]} maxBarSize={26} fill="color-mix(in srgb, var(--c-mute) 40%, transparent)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel
              className="anim-rise"
              label={t("telemetry_30")}
              title={t("monthly_productivity")}
              sub={t("monthly_productivity_sub")}
              bodyClass="p-4"
            >
              <div className="h-[248px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthData} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
                    <defs>
                      <linearGradient id="nx-area" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--c-signal)" stopOpacity={0.55} />
                        <stop offset="100%" stopColor="var(--c-signal)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="2 4" vertical={false} />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} dy={6} interval={4} />
                    <YAxis axisLine={false} tickLine={false} allowDecimals={false} width={40} />
                    <Tooltip cursor={{ stroke: "var(--c-hair-strong)" }} contentStyle={tipStyle} />
                    <Area
                      type="monotone"
                      dataKey="completed"
                      name={t("completed_legend")}
                      stroke="var(--c-signal)"
                      strokeWidth={2}
                      fill="url(#nx-area)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </div>

          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
            <Panel
              className="lg:col-span-5"
              label={t("dist_priority")}
              title={t("priority_dist")}
              sub={t("priority_dist_sub")}
              bodyClass="p-4"
            >
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <div className="h-[190px] w-full max-w-[210px] flex-none">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={prio}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={54}
                        outerRadius={84}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {prio.map((entry, i) => (
                          <Cell key={i} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="flex w-full flex-col gap-2.5">
                  {prio.map((p) => (
                    <li key={p.name} className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-sm flex-none" style={{ background: p.fill }} />
                      <span className="text-[12.5px] text-mute">{t(p.key)}</span>
                      <span className="num ms-auto text-[13px] font-medium text-ink">{p.value}</span>
                      <span className="num w-10 text-end text-[11px] text-mute2">
                        {st.total ? Math.round((p.value / st.total) * 100) : 0}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Panel>

            <Panel
              className="lg:col-span-7"
              label={t("dist_category")}
              title={t("category_dist")}
              sub={t("category_dist_sub")}
              bodyClass="p-4"
            >
              <div className="h-[218px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cats} layout="vertical" margin={{ top: 4, right: 16, left: 12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="2 4" horizontal={false} />
                    <XAxis type="number" axisLine={false} tickLine={false} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={74} />
                    <Tooltip cursor={{ fill: "color-mix(in srgb, var(--c-mute) 8%, transparent)" }} contentStyle={tipStyle} />
                    <Bar dataKey="value" name={t("tasks_label")} radius={[0, 5, 5, 0]} barSize={16}>
                      {cats.map((c, i) => (
                        <Cell
                          key={i}
                          fill={
                            ["var(--c-accent)", "var(--c-signal)", "var(--c-ok)", "var(--c-warn)", "#6366F1"][i % 5]
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
