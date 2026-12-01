import {
  LayoutDashboard,
  ListChecks,
  CalendarDays,
  Bot,
  BarChart3,
  Timer,
  Settings,
  ChevronLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  X,
} from "lucide-react";
import Logo from "./Logo.jsx";
import { useApp } from "../context/AppContext.jsx";

export const NAV = [
  { id: "dashboard", key: "nav_dashboard", icon: LayoutDashboard },
  { id: "tasks", key: "nav_tasks", icon: ListChecks },
  { id: "calendar", key: "nav_calendar", icon: CalendarDays },
  { id: "assistant", key: "nav_assistant", icon: Bot },
  { id: "stats", key: "nav_stats", icon: BarChart3 },
  { id: "focus", key: "nav_focus", icon: Timer },
  { id: "settings", key: "nav_settings", icon: Settings },
];

export default function Sidebar() {
  const { route, go, t, prefs, setPref, sidebarCollapsed, setSidebarCollapsed, mobileNav, setMobileNav, tasks } =
    useApp();
  const openCount = tasks.filter((x) => x.status !== "done").length;
  const collapsed = sidebarCollapsed;
  const isDark = prefs.theme === "dark";

  return (
    <>
      {mobileNav && (
        <div className="nx-rail-scrim" onClick={() => setMobileNav(false)} aria-hidden="true" />
      )}
      <aside
        className="nx-sidebar nx-viewport seam-r relative flex flex-col bg-bay/85 backdrop-blur-xl"
        data-open={mobileNav}
        style={{ width: collapsed ? 68 : 236, flex: "none" }}
        aria-label={t("aria_primary")}
      >
        {/* brand + collapse */}
        <div
          className="flex h-[58px] items-center justify-between gap-2 px-3.5 seam-b"
          style={{ paddingInlineEnd: collapsed ? 10 : 14 }}
        >
          <button
            onClick={() => go("dashboard")}
            className="flex items-center gap-2 rounded-lg px-1 py-1 text-start"
            aria-label={t("aria_home")}
            style={{ overflow: "hidden" }}
          >
            <Logo size={30} compact={collapsed} showWordmark={!collapsed} />
          </button>
          {!collapsed && (
            <button
              className="icon-btn hidden h-7 w-7 lg:inline-flex"
              onClick={() => setSidebarCollapsed(true)}
              aria-label={t("collapse")}
              data-tip={t("collapse")}
            >
              <ChevronLeft size={14} />
            </button>
          )}
          <button
            className="icon-btn h-7 w-7 lg:hidden"
            onClick={() => setMobileNav(false)}
            aria-label={t("closeMenu")}
          >
            <X size={15} />
          </button>
        </div>

        {/* nav */}
        <nav className="scroll-thin flex-1 overflow-y-auto px-2.5 py-3">
          {!collapsed && <div className="legend px-2.5 pb-2">{t("legend_console")}</div>}
          <ul className="flex flex-col gap-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = route === item.id;
              return (
                <li key={item.id}>
                  <button
                    className={`nav-item ${collapsed ? "tip justify-center px-0" : ""}`}
                    data-tip={t(item.key)}
                    aria-current={active ? "page" : undefined}
                    aria-label={t(item.key)}
                    onClick={() => go(item.id)}
                  >
                    <Icon size={16.5} strokeWidth={active ? 2.2 : 1.8} />
                    {!collapsed && <span className="truncate">{t(item.key)}</span>}
                    {!collapsed && item.id === "tasks" && (
                      <span className="num ms-auto text-[10.5px] text-mute2">{openCount}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {!collapsed && (
            <div className="mt-5 px-2.5">
              <div className="legend pb-2">{t("legend_session")}</div>
              <div className="plate plate-flat rounded-lg p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] text-mute">{t("theme")}</span>
                  <button
                    className="switch"
                    role="switch"
                    aria-checked={isDark}
                    aria-label={t("theme_dark")}
                    onClick={() => setPref("theme", isDark ? "light" : "dark")}
                  />
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="legend flex-1">{t("accent")}</span>
                  {["purple", "blue", "cyan"].map((a) => (
                    <button
                      key={a}
                      onClick={() => setPref("accent", a)}
                      aria-label={`${t("accent")} ${t(`accent_${a}`).toLowerCase()}`}
                      aria-pressed={prefs.accent === a}
                      className="h-4 w-4 rounded-full border transition-transform hover:scale-110"
                      style={{
                        background:
                          a === "purple" ? "#8B5CF6" : a === "blue" ? "#6366F1" : "#22D3EE",
                        borderColor:
                          prefs.accent === a ? "var(--c-ink)" : "transparent",
                        outline: prefs.accent === a ? "1px solid var(--c-ink)" : "none",
                        outlineOffset: "1px",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </nav>

        {/* footer */}
        <div className="px-2.5 py-3 seam-t">
          {collapsed ? (
            <div className="flex flex-col items-center gap-2">
              <button
                className="icon-btn tip"
                data-tip={t("appearance")}
                aria-label={t("appearance")}
                onClick={() => setPref("theme", isDark ? "light" : "dark")}
              >
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <button
                className="icon-btn tip"
                data-tip={t("expand")}
                aria-label={t("expand")}
                onClick={() => setSidebarCollapsed(false)}
              >
                <PanelLeftOpen size={15} />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <button
                  className="nav-item flex-1"
                  onClick={() => setPref("theme", isDark ? "light" : "dark")}
                  aria-pressed={isDark}
                  aria-label={t("switch_theme").replace(
                    "{name}",
                    isDark ? t("theme_light") : t("theme_dark")
                  )}
                >
                  {isDark ? <Sun size={16} /> : <Moon size={16} />}
                  <span>{isDark ? t("theme_light") : t("theme_dark")}</span>
                </button>
                <button
                  className="icon-btn tip"
                  data-tip={t("collapse")}
                  aria-label={t("collapse")}
                  onClick={() => setSidebarCollapsed(true)}
                >
                  <PanelLeftClose size={14} />
                </button>
              </div>
              <div className="mt-2.5 flex items-end justify-between px-2.5">
                <div>
                  <div className="legend" style={{ letterSpacing: "0.2em" }}>
                    NEXORA
                  </div>
                  <div className="num mt-0.5 text-[10.5px] text-mute2">
                    {t("version")} 1.0.0
                  </div>
                </div>
                <span
                  className="mb-1 inline-block h-1.5 w-1.5 rounded-full"
                  style={{ background: "var(--c-ok)", boxShadow: "0 0 8px var(--c-ok)" }}
                  aria-hidden="true"
                />
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
