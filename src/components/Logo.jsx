// NEXORA mark — hand-drawn hexagonal monogram (no image asset)

export default function Logo({ size = 34, showWordmark = true, compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        role="img"
        aria-label="NEXORA"
        style={{ flex: "none" }}
      >
        <defs>
          <linearGradient id="nx-mark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--c-accent)" />
            <stop offset="100%" stopColor="var(--c-signal)" />
          </linearGradient>
        </defs>
        <path
          d="M20 1.8 L35.2 10.6 V28.2 L20 37 L4.8 28.2 V10.6 Z"
          fill="url(#nx-mark)"
          opacity="0.16"
        />
        <path
          d="M20 1.8 L35.2 10.6 V28.2 L20 37 L4.8 28.2 V10.6 Z"
          fill="none"
          stroke="url(#nx-mark)"
          strokeWidth="1.6"
        />
        <path
          d="M13.6 27 V13.4 L26.4 26.6 V13"
          fill="none"
          stroke="var(--c-ink)"
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="26.4" cy="13" r="1.9" fill="var(--c-signal)" />
      </svg>
      {!compact && showWordmark && (
        <div className="leading-none">
          <div
            className="display font-bold"
            style={{ fontSize: size * 0.46, letterSpacing: "0.16em" }}
          >
            NEXORA
          </div>
        </div>
      )}
    </div>
  );
}
