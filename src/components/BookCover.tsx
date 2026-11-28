export function BookCover({
  title,
  author = "",
  hue,
  className = "",
}: {
  title: string;
  author?: string;
  hue: number;
  className?: string;
}) {
  return (
    <div
      className={`relative flex aspect-[2/3] flex-col justify-between overflow-hidden rounded-md p-3 shadow-page ${className}`}
      style={{
        background: `linear-gradient(160deg, oklch(0.42 0.11 ${hue}), oklch(0.22 0.06 ${hue}))`,
        color: "oklch(0.97 0.01 80)",
      }}
    >
      <div className="absolute inset-y-0 left-0 w-1.5 bg-foreground/20" />
      <span className="text-[10px] uppercase tracking-[0.2em] opacity-70">Eboookly</span>
      <div>
        <p className="font-display text-base font-semibold leading-tight line-clamp-4">{title || "Untitled"}</p>
        {author && <p className="mt-1 text-[11px] opacity-75">{author}</p>}
      </div>
    </div>
  );
}
