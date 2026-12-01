import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, CalendarCheck, CalendarClock, Trash2 } from "lucide-react";
import Panel from "../components/Panel.jsx";
import TaskModal from "../components/TaskModal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApp } from "../context/AppContext.jsx";
import {
  monthMatrix,
  todayISO,
  parseISO,
  fmtMonthLabel,
  fmtWeekday,
  fmtFull,
} from "../utils/dates.js";
import { PRIORITY_COLOR } from "../utils/stats.js";
import { categoryLabel } from "../utils/i18n.js";

export default function Calendar() {
  const { t, tasks, prefs, setTaskStatus, deleteTask } = useApp();
  const today = todayISO();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [selected, setSelected] = useState(today);
  const [modal, setModal] = useState(false);

  const cells = useMemo(
    () => monthMatrix(cursor.year, cursor.month),
    [cursor.year, cursor.month]
  );

  const byDate = useMemo(() => {
    const map = new Map();
    tasks.forEach((task) => {
      if (!task.due) return;
      if (!map.has(task.due)) map.set(task.due, []);
      map.get(task.due).push(task);
    });
    return map;
  }, [tasks]);

  const shift = (n) => {
    const d = new Date(cursor.year, cursor.month + n, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  const goToday = () => {
    const d = new Date();
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
    setSelected(today);
  };

  const dayTasks = byDate.get(selected) || [];
  const monthTaskCount = cells.reduce(
    (sum, d) => sum + (byDate.get(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)?.length || 0),
    0
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="anim-rise flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="legend">
            {t("schedule")} · {monthTaskCount} {t("tasks_label")}
          </div>
          <h2 className="display mt-1.5 text-[25px] font-bold leading-none tracking-tight text-ink">
            {t("cal_title")}
          </h2>
          <p className="mt-1.5 text-[13px] text-mute">{t("cal_sub")}</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn" onClick={goToday}>
            <CalendarCheck size={14} /> {t("jump_today")}
          </button>
          <button
            className="icon-btn"
            onClick={() => shift(-1)}
            aria-label={t("prev_month")}
            title={t("prev_month")}
          >
            <ChevronLeft size={16} className="rtl:rotate-180" />
          </button>
          <button
            className="icon-btn"
            onClick={() => shift(1)}
            aria-label={t("next_month")}
            title={t("next_month")}
          >
            <ChevronRight size={16} className="rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* ---------------- month plane ---------------- */}
        <Panel
          className="anim-rise overflow-hidden"
          label={t("month")}
          title={fmtMonthLabel(cursor.year, cursor.month, prefs.lang)}
          sub={`${monthTaskCount} ${t("due_that_day")}`}
          action={
            <button className="btn btn-primary h-7 px-2.5 text-[11.5px]" onClick={() => setModal(true)}>
              <Plus size={13} /> {t("add_task")}
            </button>
          }
          bodyClass="p-0"
        >
          <div className="cal-grid seam-b">
            {Array.from({ length: 7 }, (_, i) => {
              const d = new Date(2024, 0, 1 + ((i + 6) % 7)); // Monday-first labels
              return (
                <div key={i} className="legend px-2 py-2 text-center" style={{ borderInlineEnd: "1px solid var(--c-hair)" }}>
                  {fmtWeekday(d, prefs.lang)}
                </div>
              );
            })}
          </div>
          <div className="cal-grid">
            {cells.map((d, i) => {
              const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
              const out = d.getMonth() !== cursor.month;
              const list = byDate.get(iso) || [];
              const isToday = iso === today;
              const isSel = iso === selected;
              return (
                <button
                  key={iso + i}
                  className="cal-cell"
                  data-out={out}
                  data-today={isToday}
                  data-sel={isSel}
                  onClick={() => setSelected(iso)}
                  aria-label={`${fmtFull(iso, prefs.lang)} — ${list.length} ${t("due_that_day")}`}
                  aria-pressed={isSel}
                >
                  <div className="flex items-start justify-between">
                    <span className="cal-daynum">{d.getDate()}</span>
                    {list.length > 0 && (
                      <span className="num text-[9.5px] text-mute2">{list.length}</span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-col gap-1">
                    {list.slice(0, 2).map((task) => (
                      <span key={task.id} className="flex items-center gap-1">
                        <span
                          className="cal-dot flex-none"
                          style={{
                            background:
                              task.status === "done"
                                ? "var(--c-ok)"
                                : PRIORITY_COLOR[task.priority] || "var(--c-mute)",
                            opacity: task.status === "done" ? 0.6 : 1,
                          }}
                        />
                        <span
                          className={`cal-dot-label truncate text-[10.5px] leading-tight ${
                            task.status === "done" ? "text-mute2 line-through" : "text-mute"
                          }`}
                        >
                          {task.title}
                        </span>
                      </span>
                    ))}
                    {list.length > 2 && (
                      <span className="num text-[9.5px] text-mute2">
                        {t("more_n").replace("{n}", list.length - 2)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Panel>

        {/* ---------------- day agenda ---------------- */}
        <Panel
          className="anim-rise lg:sticky lg:top-[74px] lg:self-start"
          label={t("selected_day")}
          title={fmtFull(selected, prefs.lang)}
          sub={`${dayTasks.length} ${t("due_that_day")}`}
          action={
            <button
              className="icon-btn h-7 w-7"
              onClick={() => setModal(true)}
              aria-label={t("add_for_day")}
              title={t("add_for_day")}
            >
              <Plus size={14} />
            </button>
          }
          bodyClass="p-2.5"
        >
          {dayTasks.length === 0 ? (
            <EmptyState
              compact
              icon={CalendarClock}
              title={t("no_tasks_day")}
              message=""
              action={
                <button className="btn btn-primary" onClick={() => setModal(true)}>
                  <Plus size={14} /> {t("add_for_day")}
                </button>
              }
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {dayTasks.map((task) => (
                <li key={task.id} className="plate plate-flat p-2.5">
                  <div className="flex items-start gap-2.5">
                    <button
                      className="nx-check mt-0.5"
                      role="checkbox"
                      aria-checked={task.status === "done"}
                      aria-label={`${t("toggle_task")} ${task.title}`}
                      onClick={() => setTaskStatus(task.id, task.status === "done" ? "todo" : "done")}
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className={`text-[12.5px] font-medium leading-snug ${task.status === "done" ? "task-title-done" : "text-ink"}`}>
                        {task.title}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="num text-[10px] uppercase tracking-wider text-mute2">
                          {categoryLabel(task.category, prefs.lang)}
                        </span>
                        <span
                          className="num text-[10px] uppercase tracking-wider"
                          style={{ color: PRIORITY_COLOR[task.priority] }}
                        >
                          {t(`p_${task.priority}`)}
                        </span>
                        {task.status === "doing" && (
                          <span className="num text-[10px] uppercase tracking-wider" style={{ color: "var(--c-signal)" }}>
                            {t("st_doing")}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      className="icon-btn h-6 w-6 flex-none"
                      onClick={() => deleteTask(task.id)}
                      aria-label={t("delete")}
                      style={{ color: "var(--c-fault)" }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <TaskModal open={modal} onClose={() => setModal(false)} presetDue={selected} />
    </div>
  );
}
