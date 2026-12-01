// Panel — a mounted instrument plate with a NASA-style legend strip header

export default function Panel({
  label,
  title,
  sub,
  action,
  children,
  className = "",
  bodyClass = "",
  as: Tag = "section",
}) {
  return (
    <Tag className={`plate flex min-w-0 flex-col ${className}`}>
      {(label || title || action) && (
        <header className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3 seam-b">
          <div className="min-w-0">
            {label && <div className="legend">{label}</div>}
            {title && (
              <h2 className="display mt-1 text-[15px] font-semibold leading-tight text-ink">
                {title}
              </h2>
            )}
            {sub && <p className="mt-0.5 text-[11.5px] leading-snug text-mute">{sub}</p>}
          </div>
          {action && <div className="flex flex-none items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={`min-w-0 flex-1 ${bodyClass}`}>{children}</div>
    </Tag>
  );
}
