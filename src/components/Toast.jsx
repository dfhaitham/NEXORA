import { CheckCircle2, Info, AlertTriangle, XCircle, X } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";

const ICONS = {
  success: CheckCircle2,
  info: Info,
  warn: AlertTriangle,
  danger: XCircle,
};
const COLOR = {
  success: "var(--c-ok)",
  info: "var(--c-signal)",
  warn: "var(--c-warn)",
  danger: "var(--c-fault)",
};

export default function ToastHost() {
  const { toasts, dismissToast, t } = useApp();
  if (!toasts.length) return null;
  return (
    <div
      className="pointer-events-none fixed top-3 z-[95] flex flex-col gap-2 ltr:right-3 rtl:left-3"
      role="status"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const Icon = ICONS[toast.kind] || Info;
        return (
          <div key={toast.id} className="nx-toast pointer-events-auto">
            <span
              className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-md"
              style={{ background: `color-mix(in srgb, ${COLOR[toast.kind]} 18%, transparent)`, color: COLOR[toast.kind] }}
            >
              <Icon size={14} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-semibold text-ink">{toast.title}</div>
              {toast.msg && <div className="mt-0.5 text-[11.5px] leading-snug text-mute">{toast.msg}</div>}
            </div>
            <button
              className="btn-ghost -m-1 flex h-6 w-6 flex-none items-center justify-center rounded-md p-0"
              onClick={() => dismissToast(toast.id)}
              aria-label={t("close")}
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
