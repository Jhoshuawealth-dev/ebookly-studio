import { useRef, useState } from "react";
import { Link, useSearch } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Download, ImagePlus, Loader2, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ProjectCover } from "./ProjectCover";
import { BookMockup } from "./BookMockup";
import { coverBlob } from "@/lib/cover-renderer";
import { defaultCover, deliverFile, readImage } from "@/lib/book-production";
import { updateProject, useProjects, type CoverDesign, type Project } from "@/lib/store";
import { useCurrentUser } from "@/lib/auth";
import { projectBrief } from "@/lib/studio-ai";
import { generateStudioAI, getAIDraft } from "@/lib/studio-ai.functions";
import { AIUsage } from "@/components/billing/AIUsage";

export function CoverDesigner() {
  const projects = useProjects(); const search = useSearch({ strict: false }); const [selected, setSelected] = useState("");
  const project = projects.find(p => p.id === (selected || search.project)) ?? projects[0];
  if (!project) return <><PageHeader eyebrow="Eboookly Studio" title="Cover designer" description="Your next book, beautifully dressed." /><div className="px-5 py-10 md:px-10"><p className="mb-5 text-muted-foreground">No ebook projects in this browser yet.</p><Button asChild><Link to="/studio/create">Create an ebook</Link></Button></div></>;
  return <><PageHeader eyebrow="Eboookly Studio" title="Cover designer" description="A finishing touch for your book." actions={<Button asChild variant="outline"><Link to="/studio" search={{ project: project.id }}><ArrowLeft /> Manuscript</Link></Button>} /><div className="border-b px-5 py-4 md:px-10"><Label htmlFor="cover-project" className="mr-3">Book</Label><select id="cover-project" value={project.id} onChange={e => setSelected(e.target.value)} className="h-9 max-w-full rounded-md border bg-background px-3 text-sm">{projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select></div><CoverEditor key={project.id} project={project} /></>;
}
function CoverEditor({ project }: { project: Project }) {
  const cover = project.cover ?? defaultCover; const patch = (value: Partial<CoverDesign>) => { try { updateProject(project.id, { cover: { ...cover, ...value } }); } catch { toast.error("Browser storage is full. Remove an image or free browser storage; your previous cover is preserved."); } };
  const [view, setView] = useState("flat"); const ref = useRef<HTMLInputElement>(null); const [uploading, setUploading] = useState(false); const [ready, setReady] = useState<{ blob: Blob; source: number } | null>(null); const [preparing, setPreparing] = useState(false);
  return <div className="grid lg:grid-cols-[320px_minmax(0,1fr)]">
    <aside className="space-y-5 border-b p-5 md:p-8 lg:border-r lg:border-b-0">
      <div className="space-y-2"><Label htmlFor="cover-title">Title</Label><Input id="cover-title" value={project.title} maxLength={300} onChange={e => updateProject(project.id, { title: e.target.value })} /><Label htmlFor="cover-subtitle">Subtitle</Label><Input id="cover-subtitle" value={project.subtitle} maxLength={180} onChange={e => updateProject(project.id, { subtitle: e.target.value })} /><Label htmlFor="cover-author">Author</Label><Input id="cover-author" value={project.author ?? ""} maxLength={120} onChange={e => updateProject(project.id, { author: e.target.value })} /></div>
      <div className="space-y-2"><Label htmlFor="cover-genre">Genre</Label><Input id="cover-genre" value={cover.genre} maxLength={45} onChange={e => patch({ genre: e.target.value })} /><Label htmlFor="cover-style">Design style</Label><select id="cover-style" className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={cover.template} onChange={e => { const value = e.target.value; if (value === "editorial" || value === "minimal" || value === "photo") patch({ template: value }); }}><option value="editorial">Editorial</option><option value="minimal">Minimal</option><option value="photo">Image & type</option></select><Label htmlFor="cover-font">Typography</Label><select id="cover-font" className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={cover.font} onChange={e => patch({ font: e.target.value === "serif" ? "serif" : "sans" })}><option value="serif">Literary serif</option><option value="sans">Modern sans</option></select></div>
      <div><Label>Cover palette</Label><div className="mt-3 flex gap-3">{(["violet", "forest", "rose", "ink"] as const).map(palette => <Button key={palette} variant="outline" size="icon" title={palette} aria-label={`${palette} cover palette`} aria-pressed={cover.palette === palette} onClick={() => patch({ palette })} className={`cover-swatch-${palette} size-9 rounded-full border-2 ${cover.palette === palette ? "ring-2 ring-ring ring-offset-2" : ""}`} />)}</div></div>
      <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" disabled={uploading} onClick={() => ref.current?.click()}><ImagePlus /> Upload image</Button>{cover.image && <Button variant="ghost" size="icon" aria-label="Remove cover image" title="Remove cover image" onClick={() => patch({ image: "", template: "editorial" })}><Trash2 /></Button>}</div>
      <input ref={ref} type="file" className="hidden" accept="image/png,image/jpeg,image/webp" onChange={async e => { const file = e.target.files?.[0]; e.target.value = ""; if (!file) return; setUploading(true); try { patch({ image: await readImage(file), template: "photo" }); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not add image."); } finally { setUploading(false); } }} />
      <CoverAI project={project} onUse={image => patch({ image, template: "photo" })} />
      <div className="space-y-3 border-t pt-4"><Button className="w-full" disabled={preparing} onClick={async () => { setPreparing(true); try { setReady({ blob: await coverBlob(project), source: project.updatedAt }); } catch { toast.error("Could not prepare cover."); } finally { setPreparing(false); } }}>{preparing ? <Loader2 className="animate-spin" /> : <Download />} Prepare PNG cover</Button>{ready?.source === project.updatedAt && <Button variant="outline" className="w-full" onClick={() => void deliverFile(ready.blob, `${project.title.replace(/[^\p{L}\p{N}-]/gu, "-").slice(0,80)}-cover.png`)}><Download /> Download cover</Button>}</div>
    </aside>
    <main className="flex min-w-0 flex-col items-center bg-muted/40 px-5 py-8 md:px-10"><ToggleGroup type="single" value={view} onValueChange={v => v && setView(v)} variant="outline" className="mb-8"><ToggleGroupItem value="flat">Flat cover</ToggleGroupItem><ToggleGroupItem value="3d">3D book</ToggleGroupItem></ToggleGroup>{view === "flat" ? <div className="w-full max-w-[320px]"><ProjectCover project={project} /></div> : <BookMockup project={project} />}<p className="mt-6 text-xs text-muted-foreground">800 × 1200 px · Saved in this browser</p></main>
  </div>;
}
function CoverAI({ project, onUse }: { project: Project; onUse: (image: string) => void }) {
  const user = useCurrentUser(); const client = useQueryClient(); const generate = useServerFn(generateStudioAI); const load = useServerFn(getAIDraft); const key = ["studio-ai", user?.id, project.id];
  const query = useQuery({ queryKey: key, queryFn: () => load({ data: { projectId: project.id } }), enabled: !!user, refetchInterval: q => q.state.data?.state === "running" ? 3000 : false });
  const [pending, setPending] = useState(false); const [error, setError] = useState(""); const output = query.data?.results["cover"]; const busy = pending || query.data?.state === "running";
  const usage = user ? <AIUsage operation="cover"/> : null;
  return <section className="space-y-3 border-t pt-4"><h3 className="text-sm font-semibold">AI artwork</h3>{usage}<p className="text-xs text-muted-foreground">Uses AI credits. Review the saved artwork before applying it.</p>{!user ? <Button asChild variant="outline" size="sm"><Link to="/signin">Sign in for AI covers</Link></Button> : <><Button variant="secondary" className="w-full" disabled={busy} onClick={async () => { setPending(true); setError(""); try { const result = await generate({ data: { projectId: project.id, operation: "cover", brief: { ...projectBrief(project), instructions: `${project.instructions ?? ""}\nCover genre: ${project.cover?.genre ?? defaultCover.genre}. Cover style: ${project.cover?.template ?? defaultCover.template}.` }, chapterId: "", replace: true } }); client.setQueryData(key, result.draft); if (result.error) setError(result.error); } catch (e) { setError(e instanceof Error ? e.message : "Check saved artwork before generating again."); } finally { setPending(false); void client.invalidateQueries({ queryKey: ["billing", user.id] }); } }}>{busy ? <Loader2 className="animate-spin" /> : <Sparkles />} {output ? "Regenerate artwork" : "Generate artwork"}</Button>{error && <p role="alert" className="text-xs text-destructive">{error}</p>}{output?.body.startsWith("data:image/") && <><img src={output.body} alt="Saved AI cover artwork" className="max-h-48 w-full object-contain" /><Button variant="outline" size="sm" disabled={busy} onClick={async () => { const response = await fetch(output.body); const blob = await response.blob(); onUse(await readImage(new File([blob], "artwork.jpg", { type: "image/jpeg" }))); }}>Use saved artwork</Button></>}<Button variant="link" size="sm" className="px-0" onClick={() => void query.refetch()}>Check saved artwork</Button></>}</section>;
}
