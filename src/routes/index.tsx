import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, LayoutGrid, List, Plus, Sparkles } from "lucide-react";
import { useState } from "react";
import { BookCover } from "@/components/BookCover";
import { PageHeader } from "@/components/PageHeader";
import { ManuscriptWorkspace } from "@/components/studio/ManuscriptWorkspace";
import { NewProjectDialog } from "@/components/studio/NewProjectDialog";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useProjects } from "@/lib/store";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { view?: "grid" | "list" | undefined; project?: string | undefined } => ({
    ...(search["view"] === "list" ? { view: "list" as const } : {}),
    ...(typeof search["project"] === "string" ? { project: search["project"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Eboookly Studio — Write your ebook" },
      { name: "description", content: "Start an ebook project, write chapters, design a cover and prepare exports in Eboookly Studio." },
      { property: "og:title", content: "Eboookly Studio" },
      { property: "og:description", content: "Write, design and export your ebook in one workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Studio,
});

function Studio() {
  const projects = useProjects();
  const { view = "grid", project: projectId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [open, setOpen] = useState(false);
  const current = projects.find((p) => p.id === projectId);

  const openProject = (id?: string) => navigate({ to: ".", search: (prev) => ({ ...prev, project: id }) });

  if (current) {
    return (
      <div className="px-5 py-6 md:px-10">
        <div className="mb-6 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => openProject(undefined)}>
            <ArrowLeft /> All projects
          </Button>
          <h1 className="min-w-0 truncate text-xl font-semibold">{current.title}</h1>
        </div>
        <ManuscriptWorkspace key={current.id} project={current} onDeleted={() => openProject(undefined)} />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Eboookly Studio"
        title="Your writing desk"
        description="Turn an idea into a finished ebook — outline, write, design the cover and export."
        actions={
          <Button onClick={() => setOpen(true)} className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Plus /> New ebook
          </Button>
        }
      />
      <div className="px-5 py-8 md:px-10">
        {projects.length === 0 ? (
          <div className="mx-auto max-w-2xl rounded-2xl border border-dashed bg-card p-10 text-center">
            <Sparkles className="mx-auto size-8 text-accent" />
            <h2 className="mt-4 text-2xl font-semibold">Every book starts with an idea</h2>
            <p className="mt-2 text-muted-foreground">
              Describe your topic and audience, choose a tone, and we'll set up your manuscript.
            </p>
            <Button size="lg" className="mt-6" onClick={() => setOpen(true)}>
              Start your first ebook
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{projects.length} project{projects.length === 1 ? "" : "s"}</p>
              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                value={view}
                onValueChange={(v) => v && navigate({ to: ".", search: (prev) => ({ ...prev, view: v === "list" ? "list" : undefined }) })}
              >
                <ToggleGroupItem value="grid" aria-label="Grid view"><LayoutGrid /></ToggleGroupItem>
                <ToggleGroupItem value="list" aria-label="List view"><List /></ToggleGroupItem>
              </ToggleGroup>
            </div>
            {view === "grid" ? (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
                {projects.map((p) => (
                  <button key={p.id} onClick={() => openProject(p.id)} className="group text-left">
                    <BookCover title={p.title} hue={p.coverHue} className="transition-transform group-hover:-translate-y-1" />
                    <p className="mt-3 truncate font-medium">{p.title}</p>
                    <p className="text-xs text-muted-foreground">{p.status} · {p.chapters.length} chapters</p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="divide-y rounded-xl border bg-card">
                {projects.map((p) => (
                  <button key={p.id} onClick={() => openProject(p.id)} className="grid w-full grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-4 p-3 text-left hover:bg-muted">
                    <BookCover title="" hue={p.coverHue} className="w-10 p-0" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{p.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{p.topic}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{p.status}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <NewProjectDialog open={open} onOpenChange={setOpen} onCreated={(p) => openProject(p.id)} />
    </>
  );
}
