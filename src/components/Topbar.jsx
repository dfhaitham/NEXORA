import { useEffect, useRef, useState } from "react";
import { Bell, Plus, Search, Menu, Check, Trash2, X, Info, AlertTriangle, XCircle, CheckCircle2 } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { NAV } from "./Sidebar.jsx";
import { clockString, fmtFull, todayISO } from "../utils/dates.js";
import { translateVars } from "../utils/i18n.js";

const KIND_ICON = {
  success: CheckCircle2,
  info: Info,
  warn: AlertTriangle,
  danger: XCircle,
};
const KIND_COLOR = {
  success: "var(--c-ok)",
  info: "var(--c-signal)",
  warn: "var(--c-warn)",
  danger: "var(--c-fault)",
};

function relativeTime(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Topbar() {
  const {
    t,
    prefs,
    go,
    route,
    tasks,
    addTask,
    notifications,
    unreadCount,
    markRead,
    markAllRead,
    removeNotif,
    clearNotifs,
    setMobileNav,
    setSearchOpen,
  } = useApp();

  const [now, setNow] = useState(new Date());
  const [panel, setPanel] = useState(false);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [err, setErr] = useState("");
  const panelRef = useRef(null);
  const addRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onDoc = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setPanel(false);
      if (addRef.current && !addRef.current.contains(e.target)) setAdding(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const pageTitle = t(NAV.find((n) => n.id === route)?.key || "nav_dashboard");

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setErr(t("required_title"));
      return;
    }
    addTask({ title, priority: "medium", status: "todo", category: "Work" });
    setTitle("");
    setErr("");
    setAdding(false);
    go("tasks");
  };

  return (
    <header className="nx-topbar sticky top-0 z-50 h-[58px] flex-none seam-b bg-surface/85 backdrop-blur-xl">
      <div className="flex h-full items-center gap-2.5 px-3 sm:px-5">
        <button
          className="icon-btn lg:hidden"
          onClick={() => setMobileNav(true)}
          aria-label={t("openMenu")}
        >
          <Menu size={17} />
        </button>

        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <h1 className="display truncate text-[15px] font-semibold leading-none text-ink">
              {pageTitle}
            </h1>
            <span
              className="num hidden text-[11px] sm:inline"
              style={{ color: "var(--c-signal)" }}
              aria-label={t("today")}
            >
              {clockString(now, prefs.clock24)}
            </span>
          </div>
          <div className="mt-1 hidden truncate text-[11px] text-mute sm:block">
            {fmtFull(todayISO(), prefs.lang)}
          </div>
        </div>

        <div className="mx-auto hidden min-w-0 flex-1 justify-center md:flex">
          <button
            className="btn h-[34px] w-full max-w-[340px] justify-start gap-2 text-mute"
            onClick={() => setSearchOpen(true)}
            aria-label={t("search_placeholder")}
          >
            <Search size={14.5} />
            <span className="truncate">{t("search_placeholder")}</span>
            <span className="kbd ms-auto hide-sm">Ctrl K</span>
          </button>
        </div>

        <div className="ms-auto flex items-center gap-2 md:ms-0">
          <button className="icon-btn md:hidden" onClick={() => setSearchOpen(true)} aria-label={t("search")}>
            <Search size={16} />
          </button>

          {/* quick add */}
          <div className="relative" ref={addRef}>
            <button className="btn btn-primary" onClick={() => setAdding((v) => !v)} aria-expanded={adding}>
              <Plus size={15} />
              <span className="hidden sm:inline">{t("quick_add")}</span>
            </button>
            {adding && (
              <div
                className="anim-rise absolute end-0 top-[42px] z-50 w-[min(340px,calc(100vw-24px))] rounded-xl border p-3 shadow-2xl"
                style={{
                  background: "var(--c-plate)",
                  borderColor: "var(--c-hair-strong)",
                  boxShadow: "0 30px 60px -30px rgba(0,0,0,.9)",
                }}
              >
                <div className="legend pb-2">{t("quick_add")}</div>
                <form onSubmit={submit}>
                  <input
                    className={`input ${err ? "input-error" : ""}`}
                    placeholder={t("f_title_ph")}
                    value={title}
                    autoFocus
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (err) setErr("");
                    }}
                    aria-label={t("f_title")}
                  />
                  {err && <div className="err-text mt-1.5">{err}</div>}
                  <div className="mt-2.5 flex items-center justify-end gap-2">
                    <button type="button" className="btn btn-ghost" onClick={() => setAdding(false)}>
                      {t("cancel")}
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {t("add_task")}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* notifications */}
          <div className="relative" ref={panelRef}>
            <button
              className="icon-btn relative"
              onClick={() => setPanel((v) => !v)}
              aria-label={`${t("notifications")}${
                unreadCount ? ` (${unreadCount} ${t("unread")})` : ""
              }`}
              aria-expanded={panel}
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span
                  className="num absolute -top-1.5 -end-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full px-1 text-[9.5px] font-semibold text-white"
                  style={{ background: "var(--c-fault)", boxShadow: "0 0 0 2px var(--c-surface)" }}
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {panel && (
              <div
                className="anim-rise absolute end-0 top-[42px] z-50 flex max-h-[70vh] w-[min(370px,calc(100vw-24px))] flex-col overflow-hidden rounded-xl border"
                style={{
                  background: "var(--c-plate)",
                  borderColor: "var(--c-hair-strong)",
                  boxShadow: "0 40px 80px -40px rgba(0,0,0,.95)",
                }}
                role="dialog"
                aria-label={t("notifications")}
              >
                <div className="flex items-center justify-between gap-2 px-4 py-3 seam-b">
                  <div>
                    <div className="legend">{t("notifications")}</div>
                    <div className="mt-0.5 text-[12.5px] font-semibold text-ink">
                      {unreadCount > 0 ? `${unreadCount} ${t("unread")}` : t("all_read")}
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost h-7 px-2 text-[11.5px]"
                    onClick={markAllRead}
                    disabled={!unreadCount}
                  >
                    <Check size={13} />
                    {t("mark_all_read")}
                  </button>
                </div>

                <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="empty" style={{ padding: "34px 18px" }}>
                      <div className="empty-ring">
                        <Bell size={20} strokeWidth={1.5} />
                      </div>
                      <div>
                        <div className="display text-[13.5px] font-semibold text-ink">
                          {t("no_notifications")}
                        </div>
                        <p className="mt-1 text-[11.5px] text-mute">{t("no_notifications_msg")}</p>
                      </div>
                    </div>
                  ) : (
                    notifications.map((n) => {
                      const Icon = KIND_ICON[n.kind] || Info;
                      return (
                        <div key={n.id} className="notif-item" data-read={n.read}>
                          <span
                            className="mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-lg"
                            style={{
                              background: `color-mix(in srgb, ${KIND_COLOR[n.kind]} 16%, transparent)`,
                              color: KIND_COLOR[n.kind],
                            }}
                          >
                            <Icon size={14} />
                          </span>
                          <button
                            className="min-w-0 flex-1 text-start"
                            onClick={() => markRead(n.id)}
                            aria-label={t("mark_read")}
                          >
                            <div className="flex items-center gap-2">
                              <span className="truncate text-[12.5px] font-semibold text-ink">
                                {n.title}
                              </span>
                              {!n.read && (
                                <span
                                  className="h-1.5 w-1.5 flex-none rounded-full"
                                  style={{ background: "var(--c-accent)" }}
                                />
                              )}
                            </div>
                            <div className="mt-0.5 text-[11.5px] leading-snug text-mute">{n.body}</div>
                            <div className="num mt-1 text-[10px] text-mute2">
                              {relativeTime(n.time, prefs.lang)}
                            </div>
                          </button>
                          <button
                            className="icon-btn h-7 w-7 flex-none border-0 bg-transparent"
                            onClick={() => removeNotif(n.id)}
                            aria-label={t("delete_notification")}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {notifications.length > 0 && (
                  <div className="flex items-center justify-between gap-2 px-4 py-2.5 seam-t">
                    <span className="num text-[10.5px] text-mute2">
                      {notifications.length} {t("total_label")}
                    </span>
                    <button className="btn btn-ghost h-7 px-2 text-[11.5px]" onClick={clearNotifs}>
                      <X size={13} />
                      {t("clear_all")}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
