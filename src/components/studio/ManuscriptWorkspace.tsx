import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Download, FileText, Image, Palette, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { BookCover } from "@/components/BookCover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { deleteProject, updateProject, type Project, type ProjectStatus } from "@/lib/store";

const statuses: ProjectStatus[] = ["Idea", "Outlining", "Drafting", "Ready"];

export function ManuscriptWorkspace({ project, onDeleted }: { project: Project; onDeleted: () => void }) {
  const [activeId, setActiveId] = useState(project.chapters[0]?.id ?? "");
  const chapter = project.chapters.find((c) => c.id === activeId) ?? project.chapters[0];
  const words = project.chapters.reduce((n, c) => n + (c.body.trim() ? c.body.trim().split(/\s+/).length : 0), 0);

  function setChapter(patch: { title?: string; body?: string }) {
    if (!chapter) return;
    updateProject(project.id, {
      chapters: project.chapters.map((c) => (c.id === chapter.id ? { ...c, ...patch } : c)),
    });
  }

  function addChapter() {
    const c = { id: crypto.randomUUID(), title: `Chapter ${project.chapters.length}`, body: "" };
    updateProject(project.id, { chapters: [...project.chapters, c] });
    setActiveId(c.id);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)_260px]">
      {/* Chapters */}
      <div className="rounded-xl border bg-card p-3">
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Chapters</span>
          <Button size="icon" variant="ghost" className="size-7" onClick={addChapter} aria-label="Add chapter">
            <Plus />
          </Button>
        </div>
        <ol className="flex flex-col gap-0.5">
          {project.chapters.map((c, i) => (
            <li key={c.id}>
              <button
                onClick={() => setActiveId(c.id)}
                className={`flex w-full items-baseline gap-2 rounded-md px-2 py-1.5 text-left text-sm ${
                  c.id === chapter?.id ? "bg-accent-soft font-medium" : "hover:bg-muted"
                }`}
              >
                <span className="w-4 shrink-0 text-xs text-muted-foreground">{i + 1}</span>
                <span className="min-w-0 truncate">{c.title || "Untitled"}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-3 border-t px-2 pt-3 text-xs text-muted-foreground">{words.toLocaleString()} words · saved</p>
      </div>

      {/* Page */}
      <div className="rounded-xl bg-card p-6 shadow-page sm:p-10">
        {chapter ? (
          <>
            <input
              aria-label="Chapter title"
              value={chapter.title}
              onChange={(e) => setChapter({ title: e.target.value })}
              className="w-full bg-transparent font-display text-3xl font-semibold outline-hidden"
            />
            <div className="my-4 h-px w-16 bg-accent" />
            <textarea
              aria-label="Chapter text"
              value={chapter.body}
              onChange={(e) => setChapter({ body: e.target.value })}
              placeholder="Start writing… Your words are saved as you type."
              className="min-h-[420px] w-full resize-none bg-transparent font-display text-lg leading-8 outline-hidden placeholder:text-muted-foreground"
            />
          </>
        ) : (
          <p className="text-muted-foreground">Add a chapter to begin.</p>
        )}
      </div>

      {/* Quick access */}
      <div className="flex flex-col gap-4">
        <section className="rounded-xl border bg-card p-4">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold"><Palette className="size-4 text-accent" /> Cover</h3>
          <BookCover title={project.title} hue={project.coverHue} className="mx-auto w-32" />
          <label className="mt-4 block text-xs text-muted-foreground">Cover colour</label>
          <Slider
            className="mt-2"
            value={[project.coverHue]}
            max={359}
            step={1}
            onValueChange={([h]) => updateProject(project.id, { coverHue: h ?? 0 })}
            aria-label="Cover colour"
          />
          <Button asChild variant="outline" size="sm" className="mt-4 w-full"><Link to="/studio/cover-designer"><Image /> Open cover designer</Link></Button>
        </section>
        <section className="rounded-xl border bg-card p-4">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold"><Download className="size-4 text-accent" /> Export</h3>
          <div className="grid grid-cols-2 gap-2">
            {["PDF", "EPUB"].map((f) => (
              <Button key={f} variant="secondary" size="sm" onClick={() => toast(`${f} export is coming in the next phase`)}>
                <FileText /> {f}
              </Button>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Complete exports are not available in this preview.</p>
        </section>
        <section className="rounded-xl border bg-card p-4">
          <h3 className="mb-2 text-base font-semibold">Details</h3>
          <label className="text-xs text-muted-foreground" htmlFor="ptitle">Title</label>
          <Input id="ptitle" value={project.title} onChange={(e) => updateProject(project.id, { title: e.target.value })} className="mb-2 mt-1" />
          <span className="text-xs text-muted-foreground">Stage</span>
          <div className="mt-1 flex flex-wrap gap-1">
            {statuses.map((s) => (
              <button
                key={s}
                aria-pressed={project.status === s}
                onClick={() => updateProject(project.id, { status: s })}
                className={`rounded-full border px-2.5 py-0.5 text-xs ${project.status === s ? "border-accent bg-accent-soft" : "hover:bg-muted"}`}
              >
                {s}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{project.tone} · {project.length}</p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-3 w-full text-destructive hover:text-destructive"
            onClick={() => {
              if (confirm("Delete this project?")) {
                deleteProject(project.id);
                onDeleted();
              }
            }}
          >
            <Trash2 /> Delete project
          </Button>
        </section>
      </div>
    </div>
  );
}
