import { useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowLeft, LayoutGrid, List, Plus, Sparkles } from "lucide-react";
import { useState } from "react";
import { BookCover } from "@/components/BookCover";
import { PageHeader } from "@/components/PageHeader";
import { ManuscriptWorkspace } from "@/components/studio/ManuscriptWorkspace";
import { NewProjectDialog } from "@/components/studio/NewProjectDialog";
import { AIWorkspace } from "@/components/studio/AIWorkspace";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useProjects } from "@/lib/store";

export function StudioWorkspace({ create = false, editorId }: { create?: boolean; editorId?: string }) {
  const projects = useProjects();
  const { view = "grid", project: selectedId } = useSearch({ strict: false });
  const projectId = editorId ?? selectedId;
  const navigate = useNavigate();
  const [open, setOpen] = useState(create);
  const current = projects.find((p) => p.id === projectId);

  const openProject = (id?: string) => navigate({ to: "/studio", search: (prev) => ({ ...prev, project: id }) });

  if (current) {
    return (
      <div className="px-5 py-6 md:px-10">
        <div className="mb-6 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => openProject(undefined)}>
            <ArrowLeft /> All projects
          </Button>
          <h1 className="min-w-0 truncate text-xl font-semibold">{current.title}</h1>
        </div>
        <ProjectWorkspace key={current.id} project={current} onDeleted={() => openProject(undefined)} />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Eboookly Studio"
        title="Your writing desk"
        description="Your browser-saved manuscripts, with AI ideas, research and chapter drafts. Complete exports arrive in the production phase."
        actions={
          <Button onClick={() => setOpen(true)} className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Plus /> New ebook
          </Button>
        }
      />
      <div className="px-5 py-8 md:px-10">
        {projects.length === 0 ? (
          <div className="mx-auto max-w-2xl border-y bg-secondary/20 p-8 text-center">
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
                onValueChange={(v) => v && navigate({ to: "/studio", search: (prev) => ({ ...prev, view: v === "list" ? "list" : undefined }) })}
              >
                <ToggleGroupItem value="grid" aria-label="Grid view"><LayoutGrid /></ToggleGroupItem>
                <ToggleGroupItem value="list" aria-label="List view"><List /></ToggleGroupItem>
              </ToggleGroup>
            </div>
            {view === "grid" ? (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
                {projects.map((p) => (
                  <Button variant="ghost" key={p.id} onClick={() => openProject(p.id)} className="group block h-auto w-full whitespace-normal p-0 text-left hover:bg-transparent">
                    <BookCover title={p.title} hue={p.coverHue} className="transition-transform group-hover:-translate-y-1" />
                    <p className="mt-3 truncate font-medium">{p.title}</p>
                    <p className="text-xs text-muted-foreground">{p.status} · {p.chapters.length} chapters</p>
                  </Button>
                ))}
              </div>
            ) : (
              <div className="divide-y rounded-xl border bg-card">
                {projects.map((p) => (
                  <Button variant="ghost" key={p.id} onClick={() => openProject(p.id)} className="grid h-auto w-full grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-4 p-3 text-left hover:bg-muted">
                    <BookCover title="" hue={p.coverHue} className="w-10 p-0" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{p.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{p.topic}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{p.status}</span>
                  </Button>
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

function ProjectWorkspace({ project, onDeleted }: { project: import("@/lib/store").Project; onDeleted: () => void }) {
  const [tab, setTab] = useState(project.chapters.some(chapter => chapter.body.trim()) ? "manuscript" : "ai");
  return <Tabs value={tab} onValueChange={setTab}>
    <TabsList className="mb-6"><TabsTrigger value="ai"><Sparkles className="mr-2 size-4" /> AI writing</TabsTrigger><TabsTrigger value="manuscript">Manuscript</TabsTrigger></TabsList>
    <TabsContent value="ai"><AIWorkspace project={project} onManuscript={() => setTab("manuscript")} /></TabsContent>
    <TabsContent value="manuscript"><ManuscriptWorkspace project={project} onDeleted={onDeleted} /></TabsContent>
  </Tabs>;
}
