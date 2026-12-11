import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({ value, className = "" }: { value: number | null; className?: string }) {
  if (value === null)
    return (
      <span className={cn("text-xs text-muted-foreground", className)}>No ratings yet</span>
    );
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn("size-3.5 shrink-0", star <= Math.round(value) ? "fill-primary text-primary" : "text-muted-foreground/40")}
        />
      ))}
      <span className="ml-1 text-xs font-medium">{value.toFixed(1)}</span>
    </span>
  );
}

export function RatingInput({ value, onChange }: { value: number; onChange: (rating: number) => void }) {
  return (
    <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star === 1 ? "" : "s"}`}
          onClick={() => onChange(star)}
          className="rounded p-0.5 transition-colors hover:bg-secondary"
        >
          <Star className={cn("size-5", star <= value ? "fill-primary text-primary" : "text-muted-foreground/50")} />
        </button>
      ))}
    </div>
  );
}
