import { useEffect, useState } from "react";
import Modal from "./Modal.jsx";
import { useApp } from "../context/AppContext.jsx";
import { CATEGORIES, PRIORITIES, STATUSES } from "../utils/seed.js";
import { categoryLabel } from "../utils/i18n.js";
import { todayISO } from "../utils/dates.js";

const EMPTY = {
  title: "",
  description: "",
  due: "",
  priority: "medium",
  status: "todo",
  category: "Work",
};

export default function TaskModal({ open, onClose, task, presetDue, presetStatus }) {
  const { t, addTask, updateTask, prefs } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (task) {
      setForm({
        title: task.title,
        description: task.description || "",
        due: task.due || "",
        priority: task.priority,
        status: task.status,
        category: task.category,
      });
    } else {
      setForm({ ...EMPTY, due: presetDue || "", status: presetStatus || "todo" });
    }
  }, [open, task, presetDue, presetStatus]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = t("required_title");
    if (form.due && Number.isNaN(new Date(form.due).getTime())) errs.due = t("bad_date");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (task) updateTask(task.id, form);
    else addTask(form);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? t("edit_task") : t("new_task")}
      label={task ? t("edit_record") : t("new_record")}
      width={560}
      footer={
        <>
          <button className="btn" onClick={onClose} type="button">
            {t("cancel")}
          </button>
          <button className="btn btn-primary" type="submit" form="nx-task-form">
            {task ? t("save_changes") : t("add_task")}
          </button>
        </>
      }
    >
      <form id="nx-task-form" onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
        <div className="field">
          <label className="legend" htmlFor="task-title">
            {t("f_title")} *
          </label>
          <input
            id="task-title"
            className={`input ${errors.title ? "input-error" : ""}`}
            placeholder={t("f_title_ph")}
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "task-title-err" : undefined}
            autoFocus
          />
          {errors.title && (
            <span className="err-text" id="task-title-err" role="alert">
              {errors.title}
            </span>
          )}
        </div>

        <div className="field">
          <label className="legend" htmlFor="task-desc">
            {t("f_desc")}
          </label>
          <textarea
            id="task-desc"
            className="textarea"
            placeholder={t("f_desc_ph")}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="field">
            <label className="legend" htmlFor="task-due">
              {t("f_due")}
            </label>
            <input
              id="task-due"
              type="date"
              className={`input ${errors.due ? "input-error" : ""}`}
              value={form.due}
              min="2000-01-01"
              onChange={(e) => set("due", e.target.value)}
            />
            {errors.due && <span className="err-text">{errors.due}</span>}
          </div>
          <div className="field">
            <label className="legend" htmlFor="task-prio">
              {t("f_priority")}
            </label>
            <select
              id="task-prio"
              className="select"
              value={form.priority}
              onChange={(e) => set("priority", e.target.value)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {t(`p_${p}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="legend" htmlFor="task-status">
              {t("f_status")}
            </label>
            <select
              id="task-status"
              className="select"
              value={form.status}
              onChange={(e) => set("status", e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(`st_${s}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="legend" htmlFor="task-cat">
              {t("f_category")}
            </label>
            <select
              id="task-cat"
              className="select"
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(c, prefs.lang)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!task && (
          <p className="num text-[11px] text-mute2">
            {t("stored_locally").replace("{date}", todayISO())}
          </p>
        )}
      </form>
    </Modal>
  );
}
