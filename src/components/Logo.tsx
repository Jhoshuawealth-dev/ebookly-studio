import { BookOpen } from "lucide-react";
export function Logo({ className = "" }: { className?: string }) { return <span className={`inline-flex items-center gap-2 ${className}`}><BookOpen className="size-8 shrink-0 text-primary" strokeWidth={2.4} aria-hidden/><span className="font-display text-2xl font-extrabold">Eboookly<span className="text-primary">.</span></span></span>; }
