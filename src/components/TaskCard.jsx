import { Check, Pencil, Trash2, Copy, CalendarClock, GripVertical, ArrowRight } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { CATEGORY_COLOR } from "../utils/seed.js";
import { categoryLabel } from "../utils/i18n.js";
import { PRIORITY_COLOR } from "../utils/stats.js";
import { todayISO, dayDiff, fmtMedium } from "../utils/dates.js";

export function dueBadge(task, t) {
  if (!task.due) return null;
  const today = todayISO();
  const diff = dayDiff(today, task.due);
  let label = fmtMedium(task.due, "en");
  let tone = "mute";
  if (task.status !== "done" && diff < 0) {
    label = `${t("overdue_tag")} · ${fmtMedium(task.due, "en")}`;
    tone = "fault";
  } else if (diff === 0) {
    label = t("due_today");
    tone = "warn";
  } else if (diff === 1) {
    label = t("tomorrow");
    tone = "warn";
  }
  return { label, tone };
}

const TONE = {
  fault: "var(--c-fault)",
  warn: "var(--c-warn)",
  mute: "var(--c-mute)",
};

export default function TaskCard({
  task,
  mode = "list",
  onEdit,
  onDragStart,
  onDragEnd,
  dragging = false,
}) {
  const { t, toggleTask, deleteTask, duplicateTask, setTaskStatus, prefs } = useApp();
  const done = task.status === "done";
  const badge = dueBadge(task, t);
  const catColor = CATEGORY_COLOR[task.category] || "var(--c-mute)";
  const cat = categoryLabel(task.category, prefs.lang);
  const prio = PRIORITY_COLOR[task.priority] || "var(--c-mute)";

  const actions = (
    <div className="flex flex-none items-center gap-1 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100">
      <button className="icon-btn h-7 w-7" onClick={() => onEdit(task)} aria-label={`${t("edit")}: ${task.title}`}>
        <Pencil size={13} />
      </button>
      <button
        className="icon-btn h-7 w-7"
        onClick={() => duplicateTask(task.id)}
        aria-label={`${t("duplicate")}: ${task.title}`}
      >
        <Copy size={13} />
      </button>
      <button
        className="icon-btn h-7 w-7"
        onClick={() => deleteTask(task.id)}
        aria-label={`${t("delete")}: ${task.title}`}
        style={{ color: "var(--c-fault)" }}
      >
        <Trash2 size={13} />
      </button>
    </div>
  );

  const checkbox = (
    <button
      className="nx-check"
      role="checkbox"
      aria-checked={done}
      aria-label={done ? `${t("st_done")}: ${task.title}` : `${t("mark_done")}${task.title}`}
      onClick={() => toggleTask(task.id)}
    >
      <Check size={12} strokeWidth={3} />
    </button>
  );

  const meta = (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: catColor }} aria-hidden="true" />
        <span className="num text-[10.5px] uppercase tracking-wider text-mute2">{cat}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2 w-1 rounded-sm" style={{ background: prio }} aria-hidden="true" />
        <span className="num text-[10.5px] uppercase tracking-wider text-mute2">
          {t(`p_${task.priority}`)}
        </span>
      </span>
      {badge && (
        <span className="num inline-flex items-center gap-1 text-[10.5px] uppercase tracking-wider" style={{ color: TONE[badge.tone] }}>
          <CalendarClock size={11.5} />
          {badge.label}
        </span>
      )}
      {task.status === "doing" && (
        <span
          className="num text-[10.5px] uppercase tracking-wider"
          style={{ color: "var(--c-signal)" }}
        >
          ● {t("st_doing")}
        </span>
      )}
    </div>
  );

  /* ---------------- LIST ROW ---------------- */
  if (mode === "list") {
    return (
      <div className="task-row group" data-dragging={dragging}>
        {checkbox}
        <div className="min-w-0 flex-1">
          <div className={`truncate text-[13.5px] font-medium leading-snug ${done ? "task-title-done" : "text-ink"}`}>
            {task.title}
          </div>
          {task.description && !done && (
            <div className="truncate text-[11.5px] text-mute2">{task.description}</div>
          )}
          <div className="mt-1.5">{meta}</div>
        </div>
        {actions}
      </div>
    );
  }

  /* ---------------- GRID CARD ---------------- */
  if (mode === "grid") {
    return (
      <article
        className="plate plate-hover group flex flex-col p-3.5"
        data-dragging={dragging}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        draggable={!!onDragStart}
      >
        <div className="flex items-start gap-2.5">
          {checkbox}
          <div className="min-w-0 flex-1">
            <h3 className={`text-[13.5px] font-semibold leading-snug ${done ? "task-title-done" : "text-ink"}`}>
              {task.title}
            </h3>
          </div>
          <span className="h-3 w-1 flex-none rounded-sm" style={{ background: prio }} aria-hidden="true" />
        </div>
        <p className={`mt-2 line-clamp-3 flex-1 text-[12px] leading-relaxed ${done ? "text-mute2" : "text-mute"}`}>
          {task.description || t("no_desc")}
        </p>
        <div className="mt-3 flex items-end justify-between gap-2 seam-t pt-2.5">
          <div className="min-w-0">{meta}</div>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5">
          {actions}
          <select
            className="select ms-auto h-7 max-w-[130px] py-0 text-[11.5px]"
            value={task.status}
            onChange={(e) => setTaskStatus(task.id, e.target.value)}
            aria-label={`${t("f_status")}: ${task.title}`}
          >
            <option value="todo">{t("st_todo")}</option>
            <option value="doing">{t("st_doing")}</option>
            <option value="done">{t("st_done")}</option>
          </select>
        </div>
      </article>
    );
  }

  /* ---------------- KANBAN CARD ---------------- */
  return (
    <article
      className="kanban-card plate group p-3"
      draggable={!!onDragStart}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      data-dragging={dragging}
      tabIndex={0}
      aria-label={task.title}
    >
      <div className="flex items-start gap-2">
        <span className="mt-1 flex-none text-mute2" aria-hidden="true">
          <GripVertical size={13} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className={`text-[13px] font-semibold leading-snug ${done ? "task-title-done" : "text-ink"}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-mute2">{task.description}</p>
          )}
        </div>
        {checkbox}
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: catColor }} />
          <span className="num text-[10px] uppercase tracking-wider text-mute2">{cat}</span>
        </span>
        {badge && (
          <span
            className="num text-[10px] uppercase tracking-wider"
            style={{ color: TONE[badge.tone] }}
          >
            {badge.label}
          </span>
        )}
      </div>
      <div className="mt-2.5 flex items-center gap-1.5 seam-t pt-2">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: prio }} />
        <span className="num text-[10px] uppercase tracking-wider text-mute2">{t(`p_${task.priority}`)}</span>
        <div className="ms-auto flex items-center gap-1 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100">
          <button className="icon-btn h-6 w-6" onClick={() => onEdit(task)} aria-label={t("edit")}>
            <Pencil size={12} />
          </button>
          <button
            className="icon-btn h-6 w-6"
            onClick={() => deleteTask(task.id)}
            aria-label={t("delete")}
            style={{ color: "var(--c-fault)" }}
          >
            <Trash2 size={12} />
          </button>
          {task.status !== "done" && (
            <button
              className="icon-btn h-6 w-6"
              onClick={() => setTaskStatus(task.id, "done")}
              aria-label={t("st_done")}
              style={{ color: "var(--c-ok)" }}
            >
              <ArrowRight size={12} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
