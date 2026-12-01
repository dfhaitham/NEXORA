import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";

/** Accessible dialog: role=dialog, ESC to close, backdrop click, focus move-in, scroll lock */
export default function Modal({
  open,
  onClose,
  title,
  label,
  children,
  footer,
  width = 560,
}) {
  const ref = useRef(null);
  const prevFocus = useRef(null);
  const { t } = useApp();

  useEffect(() => {
    if (!open) return;
    prevFocus.current = document.activeElement;
    const node = ref.current;
    const focusable = node?.querySelector(
      "input:not([type=hidden]), textarea, select, button, [tabindex]:not([tabindex='-1'])"
    );
    (focusable || node)?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
      if (e.key === "Tab" && node) {
        const items = node.querySelectorAll(
          'input:not([type="hidden"]), textarea, select, button, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prevOverflow;
      if (prevFocus.current && prevFocus.current.focus) prevFocus.current.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="nx-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        className="nx-modal plate scroll-thin"
        role="dialog"
        aria-modal="true"
        aria-label={label || title}
        tabIndex={-1}
        style={{ maxWidth: width }}
      >
        <header className="flex items-center justify-between gap-4 px-5 pt-4 pb-3.5 seam-b">
          <div className="min-w-0">
            <div className="legend">{label || t("dialog_label")}</div>
            <h2 className="display mt-1 text-[17px] font-semibold text-ink">{title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={16} />
          </button>
        </header>
        <div className="px-5 py-4">{children}</div>
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2 px-5 py-3.5 seam-t bg-surface/40">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = true,
}) {
  const { t } = useApp();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      label={t("confirm_action")}
      width={440}
      footer={
        <>
          <button className="btn" onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-[13px] leading-relaxed text-mute">{message}</p>
    </Modal>
  );
}
