import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Check, ExternalLink, FileText, Lightbulb, Loader2, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrentUser } from "@/lib/auth";
import { updateProject, type Project } from "@/lib/store";
import { approveAIOutline, generateStudioAI, getAIDraft } from "@/lib/studio-ai.functions";
import { mergeOutlineChapters, projectBrief, type AIDraft, type AIOperation, type OutlineItem } from "@/lib/studio-ai";
import { AIUsage } from "@/components/billing/AIUsage";

const names: Record<AIOperation, string> = { ideas: "Exploring book ideas", titles: "Finding titles", research: "Researching your topic", outline: "Preparing your outline", chapter: "Drafting your chapter", edit: "Preparing an editorial suggestion", cover: "Creating cover artwork" };

export function AIWorkspace({ project, onManuscript }: { project: Project; onManuscript: () => void }) {
  const user = useCurrentUser();
  const client = useQueryClient();
  const getDraft = useServerFn(getAIDraft);
  const generate = useServerFn(generateStudioAI);
  const approve = useServerFn(approveAIOutline);
  const key = ["studio-ai", user?.id, project.id];
  const query = useQuery({ queryKey: key, queryFn: () => getDraft({ data: { projectId: project.id } }), enabled: !!user,
    refetchInterval: query => query.state.data?.state === "running" ? 3000 : false });
  const draft = query.data;
  const [active, setActive] = useState("brief");
  const [pending, setPending] = useState<AIOperation | "approval" | null>(null);
  const [error, setError] = useState("");
  const [outline, setOutline] = useState<OutlineItem[]>([]);
  useEffect(() => { if (draft) setOutline(draft.outline); }, [draft?.outline]);
  const brief = projectBrief(project);
  const busy = pending !== null || draft?.state === "running";
  const changed = !!draft && (JSON.stringify(outline) !== JSON.stringify(draft.outline) || JSON.stringify(brief) !== JSON.stringify(draft.brief));
  const approved = !!draft?.approved && !changed;
  const research = draft?.results["research"];

  function saved(next: AIDraft) { client.setQueryData(key, next); }
  async function run(operation: AIOperation, chapterId = "") {
    if (!user || busy) return;
    const replace = !!draft?.results[chapterId];
    if (operation === "chapter" && replace && !confirm("Generate a new draft for this chapter? This uses AI again. Your manuscript text stays unchanged until you use the new draft.")) return;
    if (operation === "outline" && outline.length && !confirm("Propose a new outline? It will need your approval again. Existing manuscript text will be kept.")) return;
    setPending(operation); setError("");
    try {
      const result = await generate({ data: { projectId: project.id, brief, operation, chapterId, replace } });
      saved(result.draft);
      if (result.error) { setError(result.error); return; }
      if (operation === "outline") updateProject(project.id, { status: "Outlining" });
      if (operation === "chapter") updateProject(project.id, { status: "Drafting" });
      toast.success(operation === "chapter" ? "Chapter saved securely; unpaid access is introductory preview only" : "AI results saved");
    } catch (e) { setError(e instanceof Error ? e.message : "Writing could not finish. Your work is unchanged."); }
    finally { setPending(null); void client.invalidateQueries({ queryKey: ["billing", user.id] }); }
  }
  async function approveOutline() {
    if (!user || busy || !outline.length) return;
    setPending("approval"); setError("");
    try {
      const next = await approve({ data: { projectId: project.id, outline, brief } });
      saved(next);
      updateProject(project.id, { chapters: mergeOutlineChapters(project.chapters, outline), status: "Drafting" });
      toast.success("Outline approved");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not approve the outline."); }
    finally { setPending(null); }
  }
  function editOutline(id: string, patch: Partial<OutlineItem>) {
    setOutline(items => items.map(item => item.id === id ? { ...item, ...patch } : item));
  }
  function move(index: number, direction: number) {
    setOutline(items => {
      const next = [...items]; const from = next[index]; const to = next[index + direction];
      if (!from || !to) return items;
      next[index] = to; next[index + direction] = from; return next;
    });
  }
  function useChapter(id: string) {
    const output = draft?.results[id]; const item = outline.find(item => item.id === id);
    if (!output?.body || !item) return;
    const existing = project.chapters.find(chapter => chapter.id === id);
    if (existing?.body.trim() && !confirm("Replace the manuscript text for this chapter with the saved AI draft?")) return;
    const chapters = mergeOutlineChapters(project.chapters, outline).map(chapter => chapter.id === id ? { ...chapter, body: output.body } : chapter);
    updateProject(project.id, { chapters, status: "Drafting" });
    toast.success("Draft added to your manuscript");
    onManuscript();
  }

  return <div className="min-w-0">
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b pb-5">
      <div><p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-primary"><Sparkles className="size-4" /> Eboookly AI writing</p>
        <h2 className="text-2xl font-semibold">From a spark to your first draft</h2></div>
      <span className="flex items-center gap-2 text-sm text-muted-foreground"><FileText className="size-4" /> {approved ? "Outline approved" : "Author approval pending"}</span>
    </div>
    {user && <div className="mb-5"><AIUsage/></div>}
    <div className="mb-6 rounded-lg border bg-secondary/30 p-4 text-sm leading-6"><p>Complete generated chapters are saved privately. Unpaid access includes only Introduction/About the Book fragments, up to 600 words combined. A verified active paid creation plan unlocks the complete book; marketplace purchases are separate.</p><Button asChild variant="link" size="sm" className="px-0"><Link to="/account/subscription">View creation plans</Link></Button></div>
    {!user && <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-y bg-secondary/40 px-4 py-3">
      <p className="text-sm">Sign in to create with AI. Your browser manuscripts stay here.</p><Button asChild size="sm"><Link to="/signin">Sign in</Link></Button>
    </div>}
    {(error || query.error || draft?.error) && <div role="alert" className="mb-5 border-l-4 border-destructive bg-muted p-4 text-sm">
      {error || (query.error ? "Could not load saved AI work." : draft?.error)}
      <Button variant="link" size="sm" onClick={() => void query.refetch()}>Check saved results</Button>
    </div>}
    {busy && <div role="status" className="mb-5 flex items-center gap-3 border-y bg-secondary/40 p-4 text-sm"><Loader2 className="size-5 animate-spin motion-reduce:animate-none" />
      {pending === "approval" ? "Saving your approval…" : `${names[pending ?? (draft?.operation as AIOperation)] ?? "Writing"}… Your existing work is saved.`}
    </div>}
    <Tabs value={active} onValueChange={setActive}>
      <TabsList className="mb-6 grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4">
        <TabsTrigger value="brief">Book brief</TabsTrigger><TabsTrigger value="ideas">Ideas & titles</TabsTrigger><TabsTrigger value="research">Research</TabsTrigger><TabsTrigger value="outline">Outline & drafts</TabsTrigger>
      </TabsList>
      <TabsContent value="brief" className="mt-0">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="grid gap-5">
            <Field title="Topic or idea" id="ai-topic"><Textarea id="ai-topic" value={project.topic} maxLength={3000} disabled={busy} onChange={e => updateProject(project.id, { topic: e.target.value })} /></Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field title="Target audience" id="ai-audience"><Input id="ai-audience" maxLength={500} value={project.audience} disabled={busy} onChange={e => updateProject(project.id, { audience: e.target.value })} /></Field>
              <Field title="Book purpose" id="ai-purpose"><Input id="ai-purpose" maxLength={500} value={brief.purpose} disabled={busy} onChange={e => updateProject(project.id, { purpose: e.target.value })} /></Field>
              <Field title="Writing style" id="ai-style"><Input id="ai-style" maxLength={100} value={brief.style} disabled={busy} onChange={e => updateProject(project.id, { style: e.target.value })} /></Field>
              <Field title="Tone" id="ai-tone"><Input id="ai-tone" maxLength={100} value={brief.tone} disabled={busy} onChange={e => updateProject(project.id, { tone: e.target.value })} /></Field>
              <Field title="Language" id="ai-language"><Input id="ai-language" maxLength={100} value={brief.language} disabled={busy} onChange={e => updateProject(project.id, { language: e.target.value })} /></Field>
              <Field title="Desired length" id="ai-length"><select id="ai-length" value={brief.length} disabled={busy} onChange={e => updateProject(project.id, { length: e.target.value })} className="h-9 w-full rounded-md border bg-background px-3 text-sm">
                {["Short (≈5k words)", "Medium (≈15k words)", "Long (≈40k words)"].map(length => <option key={length}>{length}</option>)}
              </select></Field>
            </div>
            <Field title="Additional instructions" id="ai-instructions"><Textarea id="ai-instructions" maxLength={3000} value={brief.instructions} disabled={busy} onChange={e => updateProject(project.id, { instructions: e.target.value })} /></Field>
            <Button className="justify-self-start" onClick={() => setActive("ideas")}><Lightbulb /> Explore ideas & titles</Button>
          </div>
          <aside className="border-l pl-5 text-sm"><h3 className="mb-3 font-semibold">Your book at a glance</h3><p className="mb-4 break-words text-lg font-medium">{project.title}</p><dl className="space-y-3 text-muted-foreground"><div><dt className="font-medium text-foreground">Audience</dt><dd>{brief.audience || "Not set"}</dd></div><div><dt className="font-medium text-foreground">Voice</dt><dd>{brief.tone} · {brief.style}</dd></div><div><dt className="font-medium text-foreground">Language</dt><dd>{brief.language}</dd></div><div><dt className="font-medium text-foreground">Length target</dt><dd>{brief.length}</dd></div></dl></aside>
        </div>
      </TabsContent>
      <TabsContent value="ideas" className="mt-0">
        <div className="grid gap-8 lg:grid-cols-2">
          <section><SectionHeading title="Find your angle"><Button size="sm" disabled={!user || busy || brief.topic.trim().length < 3} onClick={() => void run("ideas")}><Lightbulb /> Generate ideas</Button></SectionHeading>
            <div className="divide-y">{draft?.results["ideas"]?.ideas.map((idea, i) => <article key={i} className="py-5"><h4 className="font-semibold">{idea.title}</h4><p className="my-2 text-sm text-muted-foreground">{idea.angle}</p><p className="mb-3 text-xs text-muted-foreground">For {idea.audience}</p><Button size="sm" variant="outline" disabled={busy} onClick={() => { updateProject(project.id, { topic: idea.angle, title: idea.title, audience: idea.audience }); toast.success("Idea selected"); }}>Use this idea</Button></article>) ?? <Empty text="No ideas generated yet." />}</div>
          </section>
          <section><SectionHeading title="Give it a name"><Button size="sm" disabled={!user || busy || brief.topic.trim().length < 3} onClick={() => void run("titles")}><Sparkles /> Suggest titles</Button></SectionHeading>
            <div className="divide-y">{draft?.results["titles"]?.titles.map((title, i) => <article key={i} className="py-5"><h4 className="font-semibold">{title.title}</h4><p className="my-2 text-sm text-muted-foreground">{title.subtitle}</p><Button variant="outline" size="sm" disabled={busy} onClick={() => { updateProject(project.id, { title: title.title, subtitle: title.subtitle }); toast.success("Title selected"); }}>Use this title</Button></article>) ?? <Empty text="No title suggestions yet." />}</div>
          </section>
        </div>
        <Button className="mt-6" variant="secondary" onClick={() => setActive("research")}><Search /> Research your topic</Button>
      </TabsContent>
      <TabsContent value="research" className="mt-0">
        <SectionHeading title="Research desk"><Button disabled={!user || busy || brief.topic.trim().length < 3} onClick={() => void run("research")}><Search /> Research topic</Button></SectionHeading>
        {research ? <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div><p className="mb-4 text-xs font-semibold uppercase text-primary">AI research memo · author verification needed</p><div className="whitespace-pre-wrap break-words text-sm leading-7">{research.research}</div>
            {research.warnings.length > 0 && <section className="mt-6 border-y bg-secondary/30 p-4"><h4 className="mb-2 font-semibold">Claims to check</h4><ul className="list-disc space-y-2 pl-5 text-sm">{research.warnings.map((warning, i) => <li key={i}>{warning}</li>)}</ul></section>}
          </div>
          <aside className="border-l pl-5"><h4 className="mb-3 font-semibold">Retrieved sources</h4><p className="mb-4 text-xs text-muted-foreground">Retrieved pages are not independently fact-checked.</p>
            {research.sources.length ? <ul className="space-y-4">{research.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 break-all text-sm text-primary underline underline-offset-4">{source.title}<ExternalLink className="mt-1 size-3 shrink-0" /></a></li>)}</ul> : <p className="text-sm text-muted-foreground">No retrieved sources. Treat this memo as unverified AI suggestions.</p>}
          </aside>
        </div> : <Empty text="No research memo yet." />}
        <Button className="mt-6" variant="secondary" onClick={() => setActive("outline")}><FileText /> Shape your outline</Button>
      </TabsContent>
      <TabsContent value="outline" className="mt-0">
        <SectionHeading title="Your table of contents"><Button disabled={!user || busy || brief.topic.trim().length < 3} onClick={() => void run("outline")}><Sparkles /> Generate outline</Button></SectionHeading>
        {outline.length === 0 ? <Empty text="No outline yet. Your chapters await your approval." /> : <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-y bg-secondary/30 px-4 py-3"><p className="text-sm">{approved ? "Approved for chapter drafting." : changed ? "Changes need your approval before drafting." : "Review your outline before drafting."}</p>
            <Button size="sm" disabled={!user || busy || approved || outline.some(item => !item.title.trim())} onClick={() => void approveOutline()}><Check /> {approved ? "Approved" : "Approve outline"}</Button>
          </div>
          <ol className="divide-y">{outline.map((item, index) => {
            const output = draft?.results[item.id];
            return <li key={item.id} className="py-5">
              <div className="flex items-center gap-2"><span className="w-6 shrink-0 text-sm text-muted-foreground">{index + 1}.</span><Input aria-label={`Outline chapter ${index + 1} title`} maxLength={300} value={item.title} disabled={busy} onChange={e => editOutline(item.id, { title: e.target.value })} className="min-w-0 flex-1 font-semibold" />
                <Button size="icon" variant="ghost" title="Move chapter up" aria-label={`Move chapter ${index + 1} up`} disabled={busy || index === 0} onClick={() => move(index, -1)}><ArrowUp /></Button>
                <Button size="icon" variant="ghost" title="Move chapter down" aria-label={`Move chapter ${index + 1} down`} disabled={busy || index === outline.length - 1} onClick={() => move(index, 1)}><ArrowDown /></Button>
                <Button size="icon" variant="ghost" title="Remove chapter" aria-label={`Remove chapter ${index + 1}`} disabled={busy || outline.length === 1} onClick={() => setOutline(items => items.filter(i => i.id !== item.id))}><Trash2 /></Button>
              </div>
              <div className="mt-3 grid gap-3 sm:pl-8">
                <Textarea aria-label={`Outline chapter ${index + 1} description`} maxLength={2000} value={item.description} disabled={busy} onChange={e => editOutline(item.id, { description: e.target.value })} />
                <Textarea aria-label={`Outline chapter ${index + 1} sections`} value={item.sections.join("\n")} disabled={busy} onChange={e => editOutline(item.id, { sections: e.target.value.split("\n").slice(0, 12).map(s => s.slice(0, 300)) })} className="min-h-20 text-sm" />
                <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={!user || busy || !approved} onClick={() => void run("chapter", item.id)}><Sparkles /> {output ? "New chapter draft" : "Generate chapter"}</Button>
                  {output?.body && <Button size="sm" disabled={busy || !approved} onClick={() => useChapter(item.id)}><FileText /> {output.locked ? "Use preview fragment" : "Use saved draft"}</Button>}
                </div>
                {output?.locked && <p className="rounded-md border bg-secondary/30 p-3 text-sm">Complete chapter saved privately. <Link to="/account/subscription" className="font-medium text-primary underline">Paid access required for full reading and download.</Link></p>}
                {output?.body && <details><summary className="cursor-pointer text-sm font-medium text-primary">Saved chapter draft</summary><div className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words border-y py-4 text-sm leading-7">{output.body}</div>{output.warnings.map((warning, i) => <p key={i} className="mt-2 text-xs text-muted-foreground">{warning}</p>)}</details>}
              </div>
            </li>;
          })}</ol>
          <Button variant="ghost" disabled={busy || outline.length >= 30} onClick={() => setOutline(items => [...items, { id: crypto.randomUUID(), title: "New chapter", description: "", sections: [] }])}><Plus /> Add outline chapter</Button>
        </>}
      </TabsContent>
    </Tabs>
  </div>;
}

function Field({ title, id, children }: { title: string; id: string; children: React.ReactNode }) {
  return <div className="grid gap-2"><Label htmlFor={id}>{title}</Label>{children}</div>;
}
function SectionHeading({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg font-semibold">{title}</h3>{children}</div>;
}
function Empty({ text }: { text: string }) { return <p className="border-y py-10 text-sm text-muted-foreground">{text}</p>; }
