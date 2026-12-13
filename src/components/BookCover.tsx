import type { CSSProperties } from "react";
export function BookCover({
  title,
  author = "",
  hue,
  coverUrl,
  priority = false,
  className = "",
}: {
  title: string;
  author?: string;
  hue: number;
  coverUrl?: string | null;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`book-cover relative flex aspect-[2/3] flex-col justify-between overflow-hidden rounded-md p-3 shadow-page ${className}`}
      style={{ "--cover-hue": hue } as CSSProperties}
    >
      {coverUrl ? (
        <img src={coverUrl} alt={`${title} book cover`} width={800} height={1200} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} className="absolute inset-0 size-full object-cover" />
      ) : <>
      <span className="text-[10px] uppercase tracking-[0.2em] opacity-70">Eboookly</span>
      <div>
        <p className="font-display text-base font-semibold leading-tight line-clamp-4">{title || "Untitled"}</p>
        {author && <p className="mt-1 text-[11px] opacity-75">{author}</p>}
      </div>
      </>}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-linear-to-r from-foreground/30 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-inset ring-foreground/10" />
    </div>
  );
}
