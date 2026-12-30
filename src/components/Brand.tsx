export function TallyMark({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M6.2 4.6v14.8M10.6 4.6v14.8M15 4.6v14.8M19.4 4.6v14.8"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M3.4 16.4 20.9 7.4"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Brand({ className = "" }: { className?: string }) {
  return (
    <span className={`brand ${className}`.trim()}>
      <span className="brand-mark" aria-hidden="true">
        <TallyMark size={19} />
      </span>
      <span className="brand-word">
        Counted<span className="brand-dot">.</span>
      </span>
    </span>
  );
}
