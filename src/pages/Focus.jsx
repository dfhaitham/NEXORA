import { useEffect, useMemo, useState } from "react";
import { Play, Pause, RotateCcw, SkipForward, Volume2, VolumeX, Check } from "lucide-react";
import Panel from "../components/Panel.jsx";
import { useApp } from "../context/AppContext.jsx";
import { categoryLabel } from "../utils/i18n.js";
import dialImg from "../assets/dial.jpg";

const MODES = [
  { id: "focus", key: "focus", field: "focus" },
  { id: "short", key: "short_break", field: "short" },
  { id: "long", key: "long_break", field: "long" },
];

const R = 108;
const C = 2 * Math.PI * R;

function chime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    [880, 1174.7, 1567.9].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + i * 0.14);
      gain.gain.linearRampToValueAtTime(0.18, now + i * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.7);
    });
    setTimeout(() => ctx.close(), 1600);
  } catch {
    /* audio unavailable */
  }
}

export default function Focus() {
  const { t, prefs, setPref, focusCfg, saveFocusCfg, countSession, notify, toast, tasks } = useApp();
  const [mode, setMode] = useState("focus");
  const [remaining, setRemaining] = useState(focusCfg.focus * 60);
  const [running, setRunning] = useState(false);
  const [draft, setDraft] = useState({
    focus: focusCfg.focus,
    short: focusCfg.short,
    long: focusCfg.long,
  });
  const total = (focusCfg[MODES.find((m) => m.id === mode).field] || 25) * 60;

  /* tick */
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  /* completion watcher — runs outside the state updater so it fires exactly once */
  useEffect(() => {
    if (remaining !== 0 || !running) return;
    setRunning(false);
    if (prefs.sound) chime();
    if (mode === "focus") {
      countSession();
      notify("success", t("session_done"), `${focusCfg.focus} minutes of deep work completed.`);
      toast("success", t("session_done"), t("take_break"));
      setMode("short");
      setRemaining((focusCfg.short || 5) * 60);
    } else {
      notify("info", t("break_done"), "Ready for the next focus block.");
      toast("info", t("break_done"), t("back_to_work"));
      setMode("focus");
      setRemaining((focusCfg.focus || 25) * 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, running]);

  /* keep the dial in sync with the configured duration */
  useEffect(() => {
    setRemaining(total);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  const reset = () => {
    setRunning(false);
    setRemaining(total);
  };

  const skip = () => {
    setRunning(false);
    if (prefs.sound) chime();
    if (mode === "focus") {
      countSession();
      notify("success", t("session_done"), `${focusCfg.focus} minutes completed.`);
      setMode("short");
      setRemaining((focusCfg.short || 5) * 60);
    } else {
      setMode("focus");
      setRemaining((focusCfg.focus || 25) * 60);
    }
  };

  const switchMode = (id) => {
    setMode(id);
    setRunning(false);
    setRemaining((focusCfg[MODES.find((m) => m.id === id).field] || 25) * 60);
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const pct = total ? (total - remaining) / total : 0;
  const offset = C - C * pct;
  const sessions = focusCfg.sessions || 0;

  const openTasks = useMemo(() => tasks.filter((x) => x.status !== "done").slice(0, 3), [tasks]);

  return (
    <div className="flex flex-col gap-4">
      <div className="anim-rise flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="legend">{t("interval_timer")}</div>
          <h2 className="display mt-1.5 text-[25px] font-bold leading-none tracking-tight text-ink">
            {t("focus_title")}
          </h2>
          <p className="mt-1.5 text-[13px] text-mute">{t("focus_sub")}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="num text-[11.5px] text-mute2">
            {t("sessions")}: <span className="text-ink">{sessions}</span>
          </span>
          <button
            className="icon-btn"
            onClick={() => setPref("sound", !prefs.sound)}
            aria-pressed={prefs.sound}
            aria-label={t("sound_on")}
            title={t("sound_on")}
          >
            {prefs.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* ---------------- dial ---------------- */}
        <Panel
          className="anim-rise relative overflow-hidden"
          label={t("console_timer")}
          title={t("focus_title")}
          sub={t("flow_hint")}
          bodyClass="flex flex-col items-center gap-5 p-5 sm:p-7"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.22]"
            style={{
              backgroundImage: `url(${dialImg})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              maskImage: "radial-gradient(70% 70% at 50% 45%, #000 10%, transparent 75%)",
              WebkitMaskImage: "radial-gradient(70% 70% at 50% 45%, #000 10%, transparent 75%)",
            }}
          />

          <div
            className="relative z-10 flex flex-wrap justify-center gap-1.5"
            role="tablist"
            aria-label={t("timer_mode")}
          >
            {MODES.map((m) => (
              <button
                key={m.id}
                role="tab"
                aria-selected={mode === m.id}
                className="mode-tab"
                onClick={() => switchMode(m.id)}
              >
                {t(m.key)}
              </button>
            ))}
          </div>

          <div className="relative z-10 h-[248px] w-[248px] max-w-full" role="timer" aria-live="polite"
            aria-label={t("remaining_aria").replace("{time}", `${mm}:${ss}`)}
          >
            <svg viewBox="0 0 248 248" className="focus-dial h-full w-full -rotate-90">
              <defs>
                <linearGradient id="nx-focus-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--c-accent)" />
                  <stop offset="100%" stopColor="var(--c-signal)" />
                </linearGradient>
              </defs>
              <circle cx="124" cy="124" r={R} fill="none" strokeWidth="12" className="arc-track" />
              <circle
                cx="124"
                cy="124"
                r={R}
                fill="none"
                strokeWidth="12"
                stroke="url(#nx-focus-grad)"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={offset}
                style={{ transition: "stroke-dashoffset .95s linear" }}
              />
              {Array.from({ length: 60 }, (_, i) => {
                const a = (i / 60) * Math.PI * 2;
                const r1 = i % 5 === 0 ? 88 : 92;
                return (
                  <line
                    key={i}
                    x1={124 + Math.cos(a) * r1}
                    y1={124 + Math.sin(a) * r1}
                    x2={124 + Math.cos(a) * 96}
                    y2={124 + Math.sin(a) * 96}
                    stroke="var(--c-hair-strong)"
                    strokeWidth={i % 5 === 0 ? 1.6 : 0.8}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="legend">{t(MODES.find((m) => m.id === mode).key)}</span>
              <span
                className="num mt-1 text-[52px] font-medium leading-none tracking-tight"
                style={{
                  color: "var(--c-ink)",
                  textShadow: running ? "0 0 26px var(--accent-glow)" : "none",
                }}
              >
                {mm}:{ss}
              </span>
              <span className="num mt-2 text-[11.5px] text-mute2">
                {Math.round(pct * 100)}% {t("subtasks_progress").toLowerCase()}
              </span>
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5">
            <button className="btn btn-primary h-[42px] px-6 text-[13.5px]" onClick={() => setRunning((v) => !v)}>
              {running ? <Pause size={16} /> : <Play size={16} />}
              {running ? t("pause") : remaining === total ? t("start") : t("resume")}
            </button>
            <button className="btn h-[42px] px-4" onClick={reset}>
              <RotateCcw size={15} /> {t("reset")}
            </button>
            <button className="btn h-[42px] px-4" onClick={skip}>
              <SkipForward size={15} /> {t("skip")}
            </button>
          </div>

          <div className="relative z-10 flex items-center gap-2" aria-label={t("sessions")}>
            {Array.from({ length: 4 }, (_, i) => (
              <span
                key={i}
                className="h-1.5 w-6 rounded-full transition-colors"
                style={{
                  background:
                    i < sessions % 4 || (sessions > 0 && sessions % 4 === 0)
                      ? "var(--c-accent)"
                      : "color-mix(in srgb, var(--c-mute) 25%, transparent)",
                }}
              />
            ))}
            <span className="num ms-2 text-[11px] text-mute2">
              {sessions} {t("sessions").toLowerCase()}
            </span>
          </div>
        </Panel>

        {/* ---------------- side rail ---------------- */}
        <div className="flex flex-col gap-3.5">
          <Panel className="anim-rise" label={t("config")} title={t("custom_durations")} bodyClass="p-3.5">
            <div className="flex flex-col gap-3">
              {MODES.map((m) => (
                <div key={m.id} className="flex items-center gap-3">
                  <label htmlFor={`dur-${m.id}`} className="flex-1 text-[12.5px] text-mute">
                    {t(m.key)}
                  </label>
                  <input
                    id={`dur-${m.id}`}
                    type="number"
                    min="1"
                    max="180"
                    className="input num w-[74px] text-center"
                    value={draft[m.field]}
                    onChange={(e) => setDraft({ ...draft, [m.field]: e.target.value })}
                  />
                  <span className="legend w-8">{t("minutes").slice(0, 3)}</span>
                </div>
              ))}
            </div>
            <button
              className="btn btn-primary mt-3.5 w-full"
              onClick={() => {
                const clean = {
                  focus: Math.min(180, Math.max(1, Number(draft.focus) || 25)),
                  short: Math.min(180, Math.max(1, Number(draft.short) || 5)),
                  long: Math.min(180, Math.max(1, Number(draft.long) || 15)),
                };
                setDraft(clean);
                saveFocusCfg(clean);
                const f = MODES.find((m) => m.id === mode).field;
                setRemaining(clean[f] * 60);
                setRunning(false);
              }}
            >
              <Check size={14} /> {t("apply_durations")}
            </button>
            <div className="mt-3 flex items-center justify-between gap-2 seam-t pt-3">
              <span className="text-[12px] text-mute">{t("sound_label")}</span>
              <button
                className="switch"
                role="switch"
                aria-checked={prefs.sound}
                aria-label={t("sound_on")}
                onClick={() => setPref("sound", !prefs.sound)}
              />
            </div>
          </Panel>

          <Panel className="anim-rise" label={t("queue")} title={t("nav_tasks")} bodyClass="p-2.5">
            {openTasks.length === 0 ? (
              <p className="p-2 text-[12.5px] text-mute">{t("empty_tasks_msg")}</p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {openTasks.map((task) => (
                  <li key={task.id} className="rounded-lg px-2.5 py-2" style={{ background: "color-mix(in srgb, var(--c-mute) 7%, transparent)" }}>
                    <div className="truncate text-[12.5px] text-ink">{task.title}</div>
                    <div className="num mt-0.5 text-[10.5px] uppercase tracking-wider text-mute2">
                      {categoryLabel(task.category, prefs.lang)} · {t(`p_${task.priority}`)}
                      {task.due ? ` · ${task.due}` : ""}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
