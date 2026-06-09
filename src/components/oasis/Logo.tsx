export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 font-bold tracking-tight" style={{ fontSize: size * 0.6 }}>
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
        <defs>
          <linearGradient id="oasisG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <circle cx="16" cy="16" r="14" stroke="url(#oasisG)" strokeWidth="2" />
        <path d="M16 7 L22 16 L16 25 L10 16 Z" fill="url(#oasisG)" opacity="0.9" />
        <circle cx="16" cy="16" r="3" fill="#0d1117" />
      </svg>
      <span>Oasis</span>
    </span>
  );
}
