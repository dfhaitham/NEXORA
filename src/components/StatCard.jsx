import { useCountUp } from "../hooks/useCountUp.js";

const TONE = {
  accent: "var(--c-accent)",
  ok: "var(--c-ok)",
  warn: "var(--c-warn)",
  fault: "var(--c-fault)",
  signal: "var(--c-signal)",
  mute: "var(--c-mute)",
};

/** Instrument readout card: legend strip, tabular count-up value, micro bar */
export default function StatCard({ label, value, suffix = "", sub, icon: Icon, tone = "accent", bar, delay = 0 }) {
  const display = useCountUp(value, 750);
  const color = TONE[tone] || TONE.accent;

  return (
    <div
      className="plate plate-hover anim-rise group flex min-w-0 flex-col justify-between p-4"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="legend truncate">{label}</span>
        <span
          className="flex h-7 w-7 flex-none items-center justify-center rounded-lg transition-transform group-hover:scale-110"
          style={{ background: `color-mix(in srgb, ${color} 16%, transparent)`, color }}
          aria-hidden="true"
        >
          {Icon ? <Icon size={14.5} /> : null}
        </span>
      </div>

      <div className="mt-3 flex items-end gap-1.5">
        <span className="stat-value" style={{ color: "var(--c-ink)" }}>
          {display}
        </span>
        {suffix && <span className="num pb-1 text-[13px]" style={{ color }}>{suffix}</span>}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className="truncate text-[11.5px] text-mute">{sub}</span>
      </div>

      <div
        className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full"
        style={{ background: "color-mix(in srgb, var(--c-mute) 20%, transparent)" }}
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full transition-[width] duration-1000"
          style={{
            width: `${Math.max(2, Math.min(100, bar ?? 0))}%`,
            background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 40%, var(--c-signal)))`,
            transitionDelay: `${delay}ms`,
          }}
        />
      </div>
    </div>
  );
}
