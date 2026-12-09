import { useEffect, useRef } from "react";
import { renderCover } from "@/lib/cover-renderer";
import type { Project } from "@/lib/store";
export function ProjectCover({ project, className = "" }: { project: Project; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { let cancelled = false; void renderCover(project).then(cover => { if (!cancelled) ref.current?.getContext("2d")?.drawImage(cover, 0, 0); }).catch(() => {}); return () => { cancelled = true; }; }, [project.title, project.subtitle, project.author, project.cover]);
  return <canvas ref={ref} width={800} height={1200} role="img" aria-label={`${project.title} cover`} className={`aspect-[2/3] h-auto w-full rounded-md shadow-page ${className}`} />;
}
