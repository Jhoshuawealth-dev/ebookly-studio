import { useRef, useState, type FormEvent } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createProject, getProject, updateProject, type Project } from "@/lib/store";
import { useCurrentUser } from "@/lib/auth";
import { generateStudioAI } from "@/lib/studio-ai.functions";
import { projectBrief } from "@/lib/studio-ai";
import { defaultCover, readImage } from "@/lib/book-production";
import { AIUsage } from "@/components/billing/AIUsage";

const tones = ["Friendly", "Professional", "Inspirational", "Academic", "Conversational"];
const lengths = ["Short (≈5k words)", "Medium (≈15k words)", "Long (≈40k words)"];

export function NewProjectDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreated: (p: Project) => void;
}) {
  const [tone, setTone] = useState(tones[0] ?? "Friendly");
  const [length, setLength] = useState(lengths[1] ?? "Medium (≈15k words)");
  const user = useCurrentUser();
  const client = useQueryClient();
  const generate = useServerFn(generateStudioAI);
  const artwork = useMutation({ mutationFn: generate, retry: false });
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    const f = new FormData(e.currentTarget);
    const topic = String(f.get("topic") ?? "").trim();
    if (!topic) return;
    submitting.current = true;
    setBusy(true);
    let project: Project;
    try {
      project = createProject({
      title: (String(f.get("title") ?? "").trim() || topic).slice(0, 300),
      topic,
      audience: String(f.get("audience") ?? "").trim(),
      tone,
      length,
      purpose: String(f.get("purpose") ?? "Teach and inform").trim(),
      style: String(f.get("style") ?? "Practical guide").trim(),
      language: String(f.get("language") ?? "English").trim() || "English",
      instructions: String(f.get("instructions") ?? "").trim(),
      });
    } catch {
      toast.error("Could not save the project. Free some browser storage and try again.");
      submitting.current = false;
      setBusy(false);
      return;
    }
    try {
      if (user) {
        const result = await artwork.mutateAsync({ data: { projectId: project.id, brief: projectBrief(project), operation: "cover", automaticCover: true } });
        client.setQueryData(["studio-ai", user.id, project.id], result.draft);
        if (result.error) throw new Error(result.error);
        const image = result.draft.results["cover"]?.body;
        if (!image?.startsWith("data:image/")) throw new Error("No artwork was returned. Your book is saved.");
        const response = await fetch(image);
        const blob = await response.blob();
        const optimized = await readImage(new File([blob], "cover.jpg", { type: blob.type }));
        const current = getProject(project.id);
        if (current && !current.cover?.image) {
          updateProject(project.id, { author: current.author || user.name, cover: { ...defaultCover, ...current.cover, template: "photo", image: optimized } });
        }
        toast.success("Book and AI cover created", { description: project.title });
      } else {
        toast.success("Project created", { description: "Sign in to generate AI cover artwork in Cover Designer." });
      }
    } catch (error) {
      toast.error("Book saved without automatic artwork", { description: `${error instanceof Error ? error.message : "Cover generation could not finish."} Check Cover Designer before generating again.` });
    } finally {
      submitting.current = false;
      setBusy(false);
      if (user) void client.invalidateQueries({ queryKey: ["billing", user.id] });
    }
    onOpenChange(false);
    onCreated(getProject(project.id) ?? project);
  }

  return (
    <Dialog open={open} onOpenChange={value => { if (!submitting.current) onOpenChange(value); }}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Start a new ebook</DialogTitle>
          <DialogDescription>Tell us the idea. You can refine everything later.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <fieldset disabled={busy} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="topic">Ebook idea or topic</Label>
            <Textarea id="topic" name="topic" required minLength={3} maxLength={3000} placeholder="e.g. A beginner's guide to growing vegetables on a balcony" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="title">Working title (optional)</Label>
            <Input id="title" name="title" maxLength={300} placeholder="Leave blank to use your topic" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="audience">Who is it for?</Label>
            <Input id="audience" name="audience" maxLength={500} placeholder="e.g. City dwellers with no gardening experience" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5"><Label htmlFor="purpose">Book purpose</Label><Input id="purpose" name="purpose" maxLength={500} defaultValue="Teach and inform" /></div>
            <div className="grid gap-1.5"><Label htmlFor="style">Writing style</Label><Input id="style" name="style" maxLength={100} defaultValue="Practical guide" /></div>
            <div className="grid gap-1.5"><Label htmlFor="language">Language</Label><Input id="language" name="language" maxLength={100} defaultValue="English" required /></div>
          </div>
          <div className="grid gap-1.5">
            <span className="text-sm font-medium">Tone</span>
            <div className="flex flex-wrap gap-2">
              {tones.map((t) => (
                <Chip key={t} active={tone === t} onClick={() => setTone(t)}>{t}</Chip>
              ))}
            </div>
          </div>
          <div className="grid gap-1.5">
            <span className="text-sm font-medium">Length</span>
            <div className="flex flex-wrap gap-2">
              {lengths.map((l) => (
                <Chip key={l} active={length === l} onClick={() => setLength(l)}>{l}</Chip>
              ))}
            </div>
          </div>
          <div className="grid gap-1.5"><Label htmlFor="instructions">Additional instructions (optional)</Label><Textarea id="instructions" name="instructions" maxLength={3000} /></div>
          <section className="space-y-2 rounded-md border bg-muted/40 p-3">
            <p className="text-sm">{user ? "Your cover artwork is generated and attached automatically from this brief. You can change it later in Cover Designer." : "A styled cover is available for your book. Sign in to generate AI artwork in Cover Designer."}</p>
            {user && <AIUsage operation="cover" />}
            <p role="status" className="text-xs text-muted-foreground">{busy ? "Saving your book and creating its cover. Keep this page open; this can take a minute or more." : "If artwork cannot finish, your book is still saved. Review every image before publishing."}</p>
          </section>
          <Button type="submit" disabled={busy} className="mt-2 bg-accent text-accent-foreground hover:bg-accent/90">
            {busy ? <Loader2 className="animate-spin" /> : <Sparkles />} {busy ? "Creating book and cover…" : "Create project"}
          </Button>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <Button
      type="button"
      variant={active ? "secondary" : "outline"}
      size="sm"
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
