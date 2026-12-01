import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  List,
  LayoutGrid,
  Columns3,
  Inbox,
  Filter,
  X,
  CheckCircle2,
} from "lucide-react";
import Panel from "../components/Panel.jsx";
import TaskCard from "../components/TaskCard.jsx";
import TaskModal from "../components/TaskModal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApp } from "../context/AppContext.jsx";
import { sortTasks } from "../utils/stats.js";
import { CATEGORIES, PRIORITIES, STATUSES } from "../utils/seed.js";
import { categoryLabel } from "../utils/i18n.js";

const VIEWS = [
  { id: "list", key: "view_list", icon: List },
  { id: "grid", key: "view_grid", icon: LayoutGrid },
  { id: "kanban", key: "view_kanban", icon: Columns3 },
];

export default function Tasks() {
  const { t, tasks, setTaskStatus, prefs } = useApp();
  const [view, setView] = useState("list");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [prio, setPrio] = useState("all");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState("due");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [preset, setPreset] = useState(null);
  const [presetStatus, setPresetStatus] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [dropCol, setDropCol] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tasks.filter((task) => {
      if (q && !task.title.toLowerCase().includes(q) && !(task.description || "").toLowerCase().includes(q))
        return false;
      if (status !== "all" && task.status !== status) return false;
      if (prio !== "all" && task.priority !== prio) return false;
      if (cat !== "all" && task.category !== cat) return false;
      return true;
    });
    return sortTasks(list, sort);
  }, [tasks, query, status, prio, cat, sort]);

  const activeFilters = status !== "all" || prio !== "all" || cat !== "all" || query.trim() !== "";
  const clearFilters = () => {
    setStatus("all");
    setPrio("all");
    setCat("all");
    setQuery("");
  };

  const openNew = (status = "todo") => {
    setEditing(null);
    setPreset(null);
    setPresetStatus(status);
    setModal(true);
  };

  const onDrop = (col) => {
    if (dragId) setTaskStatus(dragId, col);
    setDragId(null);
    setDropCol(null);
  };

  const emptyBlock = activeFilters ? (
    <EmptyState
      icon={Filter}
      title={t("empty_filtered")}
      message={t("empty_filtered_msg")}
      action={
        <button className="btn" onClick={clearFilters}>
          <X size={14} /> {t("clear_filters")}
        </button>
      }
    />
  ) : (
    <EmptyState
      icon={Inbox}
      title={t("empty_tasks")}
      message={t("empty_tasks_msg")}
      action={
        <button className="btn btn-primary" onClick={() => openNew()}>
          <Plus size={14} /> {t("add_task")}
        </button>
      }
    />
  );

  return (
    <div className="flex flex-col gap-4">
      {/* header */}
      <div className="anim-rise flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="legend">
            {t("records")} · {tasks.length}
          </div>
          <h2 className="display mt-1.5 text-[25px] font-bold leading-none tracking-tight text-ink">
            {t("tasks_title")}
          </h2>
          <p className="mt-1.5 text-[13px] text-mute">{t("tasks_sub")}</p>
        </div>
        <button className="btn btn-primary h-[38px] px-4" onClick={() => openNew()}>
          <Plus size={15.5} /> {t("add_task")}
        </button>
      </div>

      {/* control deck */}
      <div className="plate anim-rise p-3" style={{ animationDelay: "60ms" }}>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[210px] flex-1">
              <Search
                size={14.5}
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3"
                style={{ color: "var(--c-mute-2)" }}
              />
              <input
                className="input ps-9"
                placeholder={t("search_tasks")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t("search_tasks")}
              />
              {query && (
                <button
                  className="absolute top-1/2 -translate-y-1/2 ltr:right-2 rtl:left-2 rounded p-1 text-mute hover:text-ink"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="segmented" role="group" aria-label={t("view_group")}>
              {VIEWS.map((v) => {
                const Icon = v.icon;
                return (
                  <button
                    key={v.id}
                    aria-pressed={view === v.id}
                    onClick={() => setView(v.id)}
                    title={t(v.key)}
                  >
                    <Icon size={14} />
                    <span className="hidden sm:inline">{t(v.key)}</span>
                  </button>
                );
              })}
            </div>

            <button className="btn btn-primary" onClick={() => openNew()}>
              <Plus size={14.5} />
              <span className="hidden sm:inline">{t("add_task")}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="legend me-1 inline-flex items-center gap-1.5">
              <Filter size={12} /> {t("filters")}
            </span>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("f_status")}>
              {[{ id: "all", label: t("all") }, ...STATUSES.map((s) => ({ id: s, label: t(`st_${s}`) }))].map(
                (s) => (
                  <button key={s.id} className="chip" data-on={status === s.id} onClick={() => setStatus(s.id)}>
                    {s.id === "done" && <CheckCircle2 size={11.5} />}
                    {s.label}
                  </button>
                )
              )}
            </div>

            <select
              className="select h-[30px] w-auto py-0 text-[12px]"
              value={prio}
              onChange={(e) => setPrio(e.target.value)}
              aria-label={t("f_priority")}
            >
              <option value="all">{t("f_priority")}: {t("all")}</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {t(`p_${p}`)}
                </option>
              ))}
            </select>

            <select
              className="select h-[30px] w-auto py-0 text-[12px]"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              aria-label={t("f_category")}
            >
              <option value="all">{t("f_category")}: {t("all")}</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(c, prefs.lang)}
                </option>
              ))}
            </select>

            <select
              className="select h-[30px] w-auto py-0 text-[12px]"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label={t("sort")}
            >
              <option value="due">↕ {t("sort_due")}</option>
              <option value="priority">↕ {t("sort_priority")}</option>
              <option value="created">↕ {t("sort_created")}</option>
              <option value="title">↕ {t("sort_title")}</option>
            </select>

            <span className="num ms-auto text-[11px] text-mute2">
              {filtered.length} / {tasks.length} {t("results")}
            </span>
            {activeFilters && (
              <button className="btn btn-ghost h-[30px] px-2 text-[11.5px]" onClick={clearFilters}>
                <X size={13} /> {t("clear_filters")}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ---------------- LIST ---------------- */}
      {view === "list" && (
        <Panel
          className="anim-rise"
          label={t("list_view")}
          title={t("view_list")}
          sub={`${filtered.length} ${t("results")}`}
          bodyClass=""
        >
          {filtered.length === 0 ? (
            emptyBlock
          ) : (
            <div>
              {filtered.map((task) => (
                <TaskCard key={task.id} task={task} mode="list" onEdit={setEditing} />
              ))}
            </div>
          )}
        </Panel>
      )}

      {/* ---------------- GRID ---------------- */}
      {view === "grid" && (
        <div className="anim-rise grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.length === 0 ? (
            <div className="sm:col-span-2 xl:col-span-3">
              <div className="plate">{emptyBlock}</div>
            </div>
          ) : (
            filtered.map((task) => (
              <TaskCard key={task.id} task={task} mode="grid" onEdit={setEditing} />
            ))
          )}
        </div>
      )}

      {/* ---------------- KANBAN ---------------- */}
      {view === "kanban" && (
        <div className="anim-rise grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {STATUSES.map((col) => {
            const items = filtered.filter((task) => task.status === col);
            const accent =
              col === "done" ? "var(--c-ok)" : col === "doing" ? "var(--c-signal)" : "var(--c-mute)";
            return (
              <section
                key={col}
                className="kanban-col flex min-h-[280px] flex-col"
                data-drop={dropCol === col}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  setDropCol(col);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setDropCol(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  onDrop(col);
                }}
                aria-label={t(`st_${col}`)}
              >
                <header className="flex items-center gap-2.5 px-3.5 py-3 seam-b">
                  <span className="h-2 w-2 rounded-full" style={{ background: accent }} aria-hidden="true" />
                  <span className="legend" style={{ color: "var(--c-ink)" }}>
                    {t(`st_${col}`)}
                  </span>
                  <span
                    className="num ms-auto rounded-md px-1.5 py-0.5 text-[10.5px]"
                    style={{ background: "color-mix(in srgb, var(--c-mute) 12%, transparent)", color: "var(--c-mute)" }}
                  >
                    {items.length}
                  </span>
                  <button
                    className="icon-btn h-6 w-6"
                    onClick={() => openNew(col)}
                    aria-label={`${t("add_task")} — ${t(`st_${col}`)}`}
                  >
                    <Plus size={13} />
                  </button>
                </header>

                <div className="scroll-thin flex flex-1 flex-col gap-2.5 overflow-y-auto p-2.5">
                  {items.length === 0 ? (
                    <div
                      className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-6 text-center text-[11.5px] text-mute2"
                      style={{ borderColor: "var(--c-hair-strong)" }}
                    >
                      {dropCol === col ? t("drop_here") : t("empty_tasks")}
                    </div>
                  ) : (
                    items.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        mode="kanban"
                        onEdit={setEditing}
                        dragging={dragId === task.id}
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", task.id);
                          setDragId(task.id);
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setDropCol(null);
                        }}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <TaskModal
        open={modal}
        onClose={() => setModal(false)}
        presetDue={preset}
        presetStatus={presetStatus}
      />
      <TaskModal open={!!editing} task={editing} onClose={() => setEditing(null)} />
    </div>
  );
}
