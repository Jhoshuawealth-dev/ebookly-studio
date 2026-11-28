export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 64 64" className="size-7 shrink-0" aria-hidden>
        <rect width="64" height="64" rx="14" className="fill-sidebar-accent" />
        <path d="M18 16h22a6 6 0 0 1 6 6v26H24a6 6 0 0 1-6-6z" className="fill-primary-foreground" />
        <rect x="24" y="24" width="16" height="3" rx="1.5" className="fill-accent" />
        <rect x="24" y="31" width="12" height="3" rx="1.5" className="fill-primary" />
        <rect x="24" y="38" width="14" height="3" rx="1.5" className="fill-primary" />
      </svg>
      <span className="font-display text-xl font-semibold tracking-tight">
        Eb<span className="text-accent">ooo</span>kly
      </span>
    </span>
  );
}
