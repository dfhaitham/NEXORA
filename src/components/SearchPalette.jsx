import { useEffect, useMemo, useRef, useState } from "react";
import { Search, CornerDownLeft, FileText, ArrowRight } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { NAV } from "./Sidebar.jsx";

/** Ctrl/Cmd+K or "/" — task + page search with keyboard navigation */
export default function SearchPalette() {
  const { searchOpen, setSearchOpen, tasks, go, t, prefs } = useApp();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (searchOpen) {
      setQ("");
      setIdx(0);
      const id = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(id);
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    const pages = NAV.filter((n) => !query || t(n.key).toLowerCase().includes(query) || n.id.includes(query))
      .slice(0, 4)
      .map((n) => ({ type: "page", id: `p-${n.id}`, label: t(n.key), route: n.id, hint: t("page_hint") }));
    const matched = tasks
      .filter(
        (task) =>
          !query ||
          task.title.toLowerCase().includes(query) ||
          (task.description || "").toLowerCase().includes(query) ||
          task.category.toLowerCase().includes(query)
      )
      .slice(0, 7)
      .map((task) => ({
        type: "task",
        id: task.id,
        label: task.title,
        hint: task.status === "done" ? t("st_done") : task.status === "doing" ? t("st_doing") : t("st_todo"),
        due: task.due,
      }));
    return [...pages, ...matched];
  }, [q, tasks, t, prefs.lang]);

  useEffect(() => setIdx(0), [q]);

  if (!searchOpen) return null;

  const choose = (item) => {
    if (!item) return;
    setSearchOpen(false);
    if (item.type === "page") go(item.route);
    else go("tasks");
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIdx((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIdx((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[idx]);
    }
  };

  return (
    <div
      className="nx-backdrop items-start pt-[12vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div
        className="nx-modal plate w-full overflow-hidden"
        style={{ maxWidth: 560 }}
        role="dialog"
        aria-modal="true"
        aria-label={t("search")}
      >
        <div className="flex items-center gap-3 px-4 py-3 seam-b">
          <Search size={16} className="text-mute" />
          <input
            ref={inputRef}
            className="flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-mute2"
            placeholder={t("search_placeholder")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            aria-label={t("search")}
          />
          <span className="kbd">ESC</span>
        </div>

        <div ref={listRef} className="scroll-thin max-h-[46vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <div className="px-3 py-8 text-center text-[12.5px] text-mute">
              {t("empty_filtered_msg")}
            </div>
          )}
          {results.map((item, i) => (
            <button
              key={item.id}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition-colors"
              style={{
                background: i === idx ? "var(--accent-soft)" : "transparent",
                border: i === idx ? "1px solid color-mix(in srgb, var(--c-accent) 45%, transparent)" : "1px solid transparent",
              }}
              onMouseEnter={() => setIdx(i)}
              onClick={() => choose(item)}
            >
              <span
                className="flex h-7 w-7 flex-none items-center justify-center rounded-md"
                style={{ background: "color-mix(in srgb, var(--c-mute) 14%, transparent)", color: "var(--c-mute)" }}
              >
                {item.type === "page" ? <ArrowRight size={13} /> : <FileText size={13} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] text-ink">{item.label}</span>
                <span className="num block text-[10.5px] text-mute2">
                  {item.hint}
                  {item.due ? ` · ${t("due_lower")} ${item.due}` : ""}
                </span>
              </span>
              {i === idx && <CornerDownLeft size={14} className="text-mute" />}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 px-4 py-2.5 seam-t">
          <span className="kbd">↑↓</span>
          <span className="text-[11px] text-mute2">{t("navigate_hint")}</span>
          <span className="kbd">↵</span>
          <span className="text-[11px] text-mute2">{t("open_hint")}</span>
          <span className="num ms-auto text-[10.5px] text-mute2">
            {results.length} {t("results")}
          </span>
        </div>
      </div>
    </div>
  );
}
