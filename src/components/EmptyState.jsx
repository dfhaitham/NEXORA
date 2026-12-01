export default function EmptyState({ icon: Icon, title, message, action, compact = false }) {
  return (
    <div className="empty" style={compact ? { padding: "26px 16px" } : undefined}>
      <div className="empty-ring" aria-hidden="true">
        {Icon ? <Icon size={24} strokeWidth={1.5} /> : null}
      </div>
      <div>
        <div className="display text-[14.5px] font-semibold text-ink">{title}</div>
        {message && (
          <p className="mx-auto mt-1.5 max-w-[46ch] text-[12.5px] leading-relaxed text-mute">
            {message}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
