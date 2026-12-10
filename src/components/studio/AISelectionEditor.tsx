import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import type { Editor } from "@tiptap/react";
import { Sparkles, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentUser } from "@/lib/auth";
import { generateStudioAI, getAIDraft } from "@/lib/studio-ai.functions";
import { projectBrief } from "@/lib/studio-ai";
import type { Project } from "@/lib/store";
import { AIUsage } from "@/components/billing/AIUsage";

const actions = ["Improve readability", "Correct grammar", "Expand", "Shorten", "Rewrite", "Change tone"] as const;
export function AISelectionEditor({ editor, project, onSnapshot }: { editor: Editor; project: Project; onSnapshot: () => void }) {
  const user = useCurrentUser(); const client = useQueryClient(); const generate = useServerFn(generateStudioAI); const load = useServerFn(getAIDraft);
  const key = ["studio-ai", user?.id, project.id]; const query = useQuery({ queryKey: key, queryFn: () => load({ data: { projectId: project.id } }), enabled: !!user, refetchInterval: q => q.state.data?.state === "running" ? 3000 : false });
  const [action, setAction] = useState<typeof actions[number]>("Improve readability"); const [tone, setTone] = useState(project.tone); const [pending, setPending] = useState(false); const [error, setError] = useState("");
  const output = query.data?.results["edit"]; const busy = pending || query.data?.state === "running";
  async function run() {
    const { from, to } = editor.state.selection; const text = editor.state.doc.textBetween(from, to, "\n");
    if (!text.trim()) { toast.error("Select the passage you want to edit."); return; }
    if (text.length > 12000) { toast.error("Select a shorter passage (up to 12,000 characters)."); return; }
    setPending(true); setError("");
    try { const result = await generate({ data: { projectId: project.id, brief: { ...projectBrief(project), tone }, operation: "edit", editText: text, editAction: action, replace: true, chapterId: "" } }); client.setQueryData(key, result.draft); if (result.error) setError(result.error); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not finish the suggestion. Check saved results before trying again."); }
    finally { setPending(false); void client.invalidateQueries({ queryKey: ["billing", user?.id] }); }
  }
  function accept() {
    const { from, to } = editor.state.selection; const selected = editor.state.doc.textBetween(from, to, "\n");
    if (!output?.body || !output.original || selected !== output.original) { toast.error("Select the original passage again before replacing it. Your writing has not changed."); return; }
    onSnapshot(); editor.chain().focus().insertContentAt({ from, to }, output.body, { contentType: "markdown" }).run(); toast.success("Suggestion accepted; previous version saved");
  }
  return <section className="mt-6 space-y-3 border-t pt-4"><h3 className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-primary" /> Editorial assistant</h3>
    {!user ? <Button asChild variant="outline" size="sm"><Link to="/signin">Sign in for AI editing</Link></Button> : <>
      <div className="flex flex-wrap items-center gap-2"><select aria-label="Editorial action" value={action} onChange={e => { const next = actions.find(a => a === e.target.value); if (next) setAction(next); }} className="h-9 max-w-full rounded-md border bg-background px-2 text-sm">{actions.map(a => <option key={a}>{a}</option>)}</select>{action === "Change tone" && <Input aria-label="Editorial tone" className="w-40" value={tone} onChange={e => setTone(e.target.value)} maxLength={100} />}<Button size="sm" disabled={busy} onClick={() => void run()}>{busy ? <Loader2 className="animate-spin" /> : <Sparkles />} Suggest edit</Button></div>
      <AIUsage operation="edit"/>
      <p className="text-xs text-muted-foreground">Selected text only · writing stays unchanged until accepted.</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {output?.body && <details open><summary className="cursor-pointer text-sm font-medium">Saved suggestion</summary><div className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap border-y py-3 text-sm leading-6">{output.body}</div><Button className="mt-3" size="sm" disabled={busy} onClick={accept}><Check /> Replace selected passage</Button></details>}
      <Button variant="link" size="sm" className="px-0" onClick={() => void query.refetch()}>Check saved results</Button>
    </>}
  </section>;
}
