import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { seedTasks, defaultPrefs, defaultFocus, ACCENTS } from "../utils/seed.js";
import { translate, translateVars } from "../utils/i18n.js";
import { todayISO } from "../utils/dates.js";
import { reply } from "../utils/assistant.js";

const K = {
  tasks: "nexora.tasks.v1",
  notifs: "nexora.notifs.v1",
  prefs: "nexora.prefs.v1",
  chat: "nexora.chat.v1",
  focus: "nexora.focus.v1",
};

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode — ignore */
  }
}
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const AppCtx = createContext(null);
export const useApp = () => {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
};

export function AppProvider({ children }) {
  /* ---------------- state ---------------- */
  const [route, setRoute] = useState("dashboard");
  const [tasks, setTasks] = useState(() => load(K.tasks, null) ?? seedTasks());
  const [notifications, setNotifications] = useState(() => load(K.notifs, []));
  const [prefs, setPrefs] = useState(() => ({ ...defaultPrefs, ...load(K.prefs, {}) }));
  const [chat, setChat] = useState(() => load(K.chat, []));
  const [focusCfg, setFocusCfg] = useState(() => ({ ...defaultFocus, ...load(K.focus, {}) }));
  const [toasts, setToasts] = useState([]);
  const [typing, setTyping] = useState(false);
  const [booting, setBooting] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const tasksRef = useRef(tasks);
  const prefsRef = useRef(prefs);
  const timers = useRef(new Set());
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);
  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  /** Localised message in the currently selected language (used by toasts/notifications). */
  const T = (key, vars) => translateVars(prefsRef.current.lang, key, vars);

  /* ---------------- persistence ---------------- */
  useEffect(() => save(K.tasks, tasks), [tasks]);
  useEffect(() => save(K.notifs, notifications), [notifications]);
  useEffect(() => save(K.prefs, prefs), [prefs]);
  useEffect(() => save(K.chat, chat), [chat]);
  useEffect(() => save(K.focus, focusCfg), [focusCfg]);

  /* ---------------- preferences → document ---------------- */
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = prefs.theme;
    root.lang = prefs.lang;
    root.dir = prefs.lang === "ar" ? "rtl" : "ltr";
    const a = ACCENTS[prefs.accent] || ACCENTS.purple;
    root.style.setProperty("--c-accent", a.a);
    root.style.setProperty("--c-accent-2", a.b);
    root.style.setProperty("--accent-soft", a.soft);
    root.style.setProperty("--accent-glow", a.glow);
  }, [prefs]);

  /* ---------------- boot loading state ---------------- */
  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 620);
    return () => clearTimeout(t);
  }, []);

  /* ---------------- toasts ---------------- */
  const toast = useCallback((kind, title, msg) => {
    const id = uid();
    setToasts((prev) => [...prev.slice(-3), { id, kind, title, msg }]);
    const timer = setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3600);
    timers.current.add(timer);
  }, []);
  const dismissToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  /* ---------------- notifications ---------------- */
  const notify = useCallback((kind, title, body) => {
    setNotifications((prev) => [
      { id: uid(), kind, title, body, time: new Date().toISOString(), read: false },
      ...prev,
    ].slice(0, 60));
  }, []);
  const markRead = (id) =>
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const removeNotif = (id) => setNotifications((prev) => prev.filter((n) => n.id !== id));
  const clearNotifs = () => setNotifications([]);
  const unreadCount = notifications.filter((n) => !n.read).length;

  /* ---------------- deadline sweep on boot ---------------- */
  useEffect(() => {
    const existing = new Set([
      ...load(K.notifs, []).map((n) => n.id),
      ...notifications.map((n) => n.id),
    ]);
    const today = todayISO();
    const list = [];
    tasksRef.current.forEach((t) => {
      if (t.status === "done" || !t.due) return;
      if (t.due < today && !existing.has(`ovd-${t.id}`)) {
        list.push({
          id: `ovd-${t.id}`,
          kind: "fault",
          title: T("n_overdue_title"),
          body: T("n_overdue_body", { title: t.title, date: t.due }),
          time: new Date().toISOString(),
          read: false,
        });
      } else if (t.due === today && !existing.has(`due-${t.id}`)) {
        list.push({
          id: `due-${t.id}`,
          kind: "warn",
          title: T("n_due_title"),
          body: T("n_due_body", { title: t.title }),
          time: new Date().toISOString(),
          read: false,
        });
      }
    });
    if (existing.size === 0) {
      list.push({
        id: "welcome",
        kind: "info",
        title: T("n_welcome_title"),
        body: T("n_welcome_body"),
        time: new Date().toISOString(),
        read: false,
      });
    }
    if (list.length) setNotifications((prev) => [...list, ...prev].slice(0, 60));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------- tasks ---------------- */
  const addTask = (data) => {
    const task = {
      id: uid(),
      title: data.title.trim(),
      description: (data.description || "").trim(),
      due: data.due || "",
      priority: data.priority || "medium",
      status: data.status || "todo",
      category: data.category || "Work",
      createdAt: todayISO(),
      completedAt: null,
    };
    setTasks((prev) => [task, ...prev]);
    toast(
      "success",
      T("t_created"),
      T("t_added_to", {
        title: task.title,
        status: T(task.status === "doing" ? "st_doing" : "st_todo"),
      })
    );
    return task;
  };

  const updateTask = (id, patch) => {
    let updated = null;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        updated = { ...t, ...patch };
        if (patch.status && patch.status === "done" && t.status !== "done") {
          updated.completedAt = todayISO();
        }
        if (patch.status && patch.status !== "done") updated.completedAt = null;
        return updated;
      })
    );
    toast("info", T("t_updated"), T("t_changes_saved"));
    return updated;
  };

  const deleteTask = (id) => {
    const target = tasksRef.current.find((t) => t.id === id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    toast("danger", T("t_deleted"), T("t_removed", { title: target ? target.title : "" }));
  };

  const setTaskStatus = (id, status) => {
    const target = tasksRef.current.find((t) => t.id === id);
    if (!target) return;
    const wasDone = target.status === "done";
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status, completedAt: status === "done" ? todayISO() : null }
          : t
      )
    );
    if (!wasDone && status === "done") {
      notify("success", T("n_completed_title"), target.title);
      toast("success", T("t_completed"), T("t_marked_done", { title: target.title }));
    } else if (wasDone && status !== "done") {
      toast(
        "info",
        T("t_reopened"),
        T("t_moved_back", {
          title: target.title,
          status: T(status === "doing" ? "st_doing" : "st_todo"),
        })
      );
    } else if (status === "doing") {
      toast("info", T("t_in_progress"), T("t_now_in_progress", { title: target.title }));
    }
  };

  const toggleTask = (id) => {
    const target = tasksRef.current.find((t) => t.id === id);
    if (!target) return;
    setTaskStatus(id, target.status === "done" ? "todo" : "done");
  };

  const duplicateTask = (id) => {
    const target = tasksRef.current.find((t) => t.id === id);
    if (!target) return;
    const copy = {
      ...target,
      id: uid(),
      title: `${target.title} (copy)`,
      status: "todo",
      completedAt: null,
      createdAt: todayISO(),
    };
    setTasks((prev) => [copy, ...prev]);
    toast("success", T("t_duplicated"), T("t_created_copy", { title: copy.title }));
  };

  /* ---------------- preferences ---------------- */
  const setPref = (key, value) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
    if (key === "lang" || key === "theme" || key === "accent")
      toast("info", T("prefs_saved"), translate(prefsRef.current.lang, "prefs_saved"));
  };

  /* ---------------- assistant chat ---------------- */
  const pushUser = (text) =>
    setChat((prev) => [...prev, { id: uid(), role: "user", text, time: Date.now() }].slice(-60));

  const sendChat = (text) => {
    const clean = (text || "").trim();
    if (!clean || typing) return;
    pushUser(clean);
    setTyping(true);
    const timer = setTimeout(
      () => {
        const answer = reply(clean, tasksRef.current, prefsRef.current.lang);
        setChat((prev) => [...prev, { id: uid(), role: "ai", text: answer, time: Date.now() }].slice(-60));
        setTyping(false);
        timers.current.delete(timer);
      },
      650 + Math.min(1200, clean.length * 16)
    );
    timers.current.add(timer);
  };

  const clearChat = () => {
    setChat([]);
    setTyping(false);
    toast("info", T("t_cleared"), T("t_history_removed"));
  };

  /* ---------------- focus ---------------- */
  const saveFocusCfg = (cfg) => {
    setFocusCfg((prev) => ({ ...prev, ...cfg }));
    toast("success", T("t_durations_title"), T("t_focus_saved"));
  };
  const countSession = () => setFocusCfg((prev) => ({ ...prev, sessions: (prev.sessions || 0) + 1 }));

  /* ---------------- data management ---------------- */
  const exportData = () => {
    try {
      const payload = {
        app: "NEXORA",
        version: "1.0.0",
        exportedAt: new Date().toISOString(),
        tasks,
        notifications,
        prefs,
        focus: focusCfg,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nexora-export-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast("success", T("t_export_ready"), T("t_export_done"));
    } catch {
      toast("danger", T("t_export_failed"), T("t_export_error"));
    }
  };

  const importData = (raw) => {
    try {
      const parsed = JSON.parse(raw);
      const incoming = Array.isArray(parsed) ? parsed : parsed?.tasks;
      if (!Array.isArray(incoming)) throw new Error("bad shape");
      const clean = incoming
        .filter((t) => t && typeof t.title === "string")
        .map((t) => ({
          id: t.id || uid(),
          title: String(t.title),
          description: String(t.description || ""),
          due: typeof t.due === "string" ? t.due : "",
          priority: ["low", "medium", "high"].includes(t.priority) ? t.priority : "medium",
          status: ["todo", "doing", "done"].includes(t.status) ? t.status : "todo",
          category: typeof t.category === "string" ? t.category : "Work",
          createdAt: typeof t.createdAt === "string" ? t.createdAt : todayISO(),
          completedAt: t.status === "done" ? (t.completedAt || todayISO()) : null,
        }));
      setTasks(clean);
      toast("success", T("t_import_done"), T("t_import_restored", { n: clean.length }));
      notify("info", T("n_imported_title"), T("n_imported_body", { n: clean.length }));
      return true;
    } catch {
      toast("danger", T("t_import_failed"), T("import_bad"));
      return false;
    }
  };

  const resetAll = () => {
    Object.values(K).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        /* ignore */
      }
    });
    setTasks(seedTasks());
    setNotifications([]);
    setChat([]);
    setPrefs({ ...defaultPrefs });
    setFocusCfg({ ...defaultFocus });
    setRoute("dashboard");
    toast("success", T("t_reset"), T("t_reset_done"));
  };

  /* ---------------- navigation ---------------- */
  const go = useCallback((next) => {
    setRoute(next);
    setMobileNav(false);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  /* ---------------- global shortcuts ---------------- */
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target.tagName || "").toLowerCase();
      const typingField = tag === "input" || tag === "textarea" || e.target.isContentEditable;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typingField)) {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileNav(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);

  const t = useCallback((key) => translate(prefs.lang, key), [prefs.lang]);

  const value = useMemo(
    () => ({
      route,
      go,
      tasks,
      addTask,
      updateTask,
      deleteTask,
      setTaskStatus,
      toggleTask,
      duplicateTask,
      notifications,
      notify,
      markRead,
      markAllRead,
      removeNotif,
      clearNotifs,
      unreadCount,
      prefs,
      setPref,
      t,
      toasts,
      toast,
      dismissToast,
      chat,
      sendChat,
      clearChat,
      typing,
      focusCfg,
      saveFocusCfg,
      countSession,
      exportData,
      importData,
      resetAll,
      booting,
      sidebarCollapsed,
      setSidebarCollapsed,
      mobileNav,
      setMobileNav,
      searchOpen,
      setSearchOpen,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [route, tasks, notifications, prefs, chat, typing, focusCfg, toasts, booting, sidebarCollapsed, mobileNav, searchOpen]
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
