import { useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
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
import { createProject, type Project } from "@/lib/store";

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

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const topic = String(f.get("topic") ?? "").trim();
    if (!topic) return;
    const project = createProject({
      title: String(f.get("title") ?? "").trim() || topic,
      topic,
      audience: String(f.get("audience") ?? "").trim(),
      tone,
      length,
    });
    toast.success("Project created", { description: project.title });
    onOpenChange(false);
    onCreated(project);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Start a new ebook</DialogTitle>
          <DialogDescription>Tell us the idea. You can refine everything later.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="topic">Ebook idea or topic</Label>
            <Textarea id="topic" name="topic" required placeholder="e.g. A beginner's guide to growing vegetables on a balcony" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="title">Working title (optional)</Label>
            <Input id="title" name="title" placeholder="Leave blank to use your topic" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="audience">Who is it for?</Label>
            <Input id="audience" name="audience" placeholder="e.g. City dwellers with no gardening experience" />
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
          <Button type="submit" className="mt-2 bg-accent text-accent-foreground hover:bg-accent/90">
            <Sparkles /> Create project
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm transition-colors ${
        active ? "border-accent bg-accent-soft text-foreground" : "hover:bg-muted"
      }`}
    >
      {children}
    </button>
  );
}
