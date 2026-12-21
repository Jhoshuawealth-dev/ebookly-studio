import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, AlertCircle, Download, Eye, Loader2, FileCheck2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { defaultFormat, deliverFile, filename, markdown, qualityReport, previewProject } from "@/lib/book-production";
import { updateProject, type BookFormat, type Project } from "@/lib/store";
import { useBillingAccount } from "@/lib/billing-query";
import { useCurrentUser } from "@/lib/auth";

export function ProductionPanel({ project }: { project: Project }) {
  const format = project.format ?? defaultFormat; const [preview, setPreview] = useState(false); const [check, setCheck] = useState(false);
  const [busy, setBusy] = useState(""); const [prepared, setPrepared] = useState<{ blob: Blob; extension: string; source: number; mode: "preview" | "full"; owner: string } | null>(null);
  const user = useCurrentUser(); const billing = useBillingAccount(); const fullExports = billing.data?.account.fullExports === true;
  const readingProject = fullExports ? project : previewProject(project);
  const patch = (value: Partial<BookFormat>) => updateProject(project.id, { format: { ...format, ...value } });
  const report = qualityReport(project); const validPrepared = prepared?.source === project.updatedAt && (prepared.mode === "preview" || prepared.owner === user?.id) ? prepared : null;
  async function prepare(extension: "pdf" | "epub", mode: "preview" | "full" = "preview") { setBusy(`${extension}-${mode}`); setPrepared(null); try { const exports = await import("@/lib/book-export"); const blob = extension === "pdf" ? await exports.exportPDF(project, mode) : await exports.exportEPUB(project, mode); setPrepared({ blob, extension, source: project.updatedAt, mode, owner: user?.id ?? "" }); toast.success(`${extension.toUpperCase()} ${mode === "preview" ? "preview" : "book"} ready`); } catch (error) { toast.error(error instanceof Error ? error.message : "Could not prepare the book."); } finally { setBusy(""); } }
  return <div className="space-y-6">
    <section className="space-y-3 border-t pt-4"><h3 className="font-semibold">Book details</h3>
      <Label htmlFor="book-title">Title</Label><Input id="book-title" value={project.title} maxLength={300} onChange={e => updateProject(project.id, { title: e.target.value })} />
      <Label htmlFor="book-subtitle">Subtitle</Label><Input id="book-subtitle" value={project.subtitle} maxLength={300} onChange={e => updateProject(project.id, { subtitle: e.target.value })} />
      <Label htmlFor="book-author">Author</Label><Input id="book-author" value={project.author ?? ""} maxLength={150} onChange={e => updateProject(project.id, { author: e.target.value })} />
      <Label htmlFor="book-rights">Rights statement</Label><Input id="book-rights" value={project.copyright ?? ""} maxLength={500} placeholder="© Author. All rights reserved." onChange={e => updateProject(project.id, { copyright: e.target.value })} />
    </section>
    <section className="space-y-3 border-t pt-4"><h3 className="font-semibold">Book formatting</h3>
      <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="book-font">Typography</Label><select id="book-font" className="mt-1 h-9 w-full rounded-md border bg-background px-2 text-sm" value={format.font} onChange={e => patch({ font: e.target.value === "serif" ? "serif" : "sans" })}><option value="serif">Serif</option><option value="sans">Sans serif</option></select></div>
      <div><Label htmlFor="book-size">Text size</Label><select id="book-size" className="mt-1 h-9 w-full rounded-md border bg-background px-2 text-sm" value={format.size} onChange={e => patch({ size: Number(e.target.value) })}>{[10,12,14].map(n => <option key={n} value={n}>{n} pt</option>)}</select></div>
      <div><Label htmlFor="book-spacing">Line spacing</Label><select id="book-spacing" className="mt-1 h-9 w-full rounded-md border bg-background px-2 text-sm" value={format.lineHeight} onChange={e => patch({ lineHeight: Number(e.target.value) })}>{[1.4,1.6,1.8].map(n => <option key={n} value={n}>{n}</option>)}</select></div>
      <div><Label htmlFor="page-size">Page size</Label><select id="page-size" className="mt-1 h-9 w-full rounded-md border bg-background px-2 text-sm" value={format.pageSize} onChange={e => patch({ pageSize: e.target.value === "A4" ? "A4" : "Letter" })}><option>A4</option><option>Letter</option></select></div></div>
      {([{ key: "numbering", title: "Chapter numbers" }, { key: "contents", title: "Table of contents" }, { key: "pageNumbers", title: "PDF page numbers" }] as const).map(item => <div key={item.key} className="flex items-center justify-between gap-2"><Label htmlFor={item.key}>{item.title}</Label><Switch id={item.key} checked={format[item.key]} onCheckedChange={value => patch({ [item.key]: value })} /></div>)}
    </section>
    <section className="space-y-3 border-t pt-4"><h3 className="flex items-center gap-2 font-semibold"><FileCheck2 className="size-4" /> Production</h3>
      <div className="grid grid-cols-2 gap-2"><Button variant="outline" size="sm" onClick={() => setPreview(true)}><Eye /> Preview</Button><Button variant="outline" size="sm" onClick={() => setCheck(true)}><FileCheck2 /> Quality</Button></div>
      <p className="text-xs text-muted-foreground">Free preview: Introduction/About the Book, up to 600 words combined. Complete generated-book reading and exports require a verified active paid creation plan.</p>
      <div className="grid grid-cols-2 gap-2">{(["pdf", "epub"] as const).map(extension => <Button key={extension} variant="secondary" size="sm" disabled={!!busy} onClick={() => void prepare(extension)}>{busy === `${extension}-preview` ? <Loader2 className="animate-spin" /> : <Download />} {extension.toUpperCase()} preview</Button>)}</div>
      {fullExports && <div className="grid grid-cols-2 gap-2">{(["pdf", "epub"] as const).map(extension => <Button key={extension} size="sm" disabled={!!busy} onClick={() => void prepare(extension, "full")}>{busy === `${extension}-full` ? <Loader2 className="animate-spin"/> : <Download/>}Full {extension.toUpperCase()}</Button>)}</div>}
      {validPrepared && <Button className="w-full" size="sm" onClick={async () => { try { if (validPrepared.mode === "full") { const { authorizeFullExport } = await import("@/lib/billing.functions"); await authorizeFullExport(); } const name = filename(project.title, validPrepared.extension); await deliverFile(validPrepared.blob, validPrepared.mode === "preview" ? name : name.replace(`-preview.${validPrepared.extension}`, `.${validPrepared.extension}`)); } catch (error) { setPrepared(null); toast.error(error instanceof Error ? error.message : "Could not verify export access."); } }}><Download /> Download {validPrepared.extension.toUpperCase()} {validPrepared.mode === "preview" ? "preview" : "book"}</Button>}
      <Button asChild variant="link" size="sm" className="h-auto px-0"><Link to="/pricing/subscription" search={{ plan: "free" }}>Subscription & export rights</Link></Button>
    </section>
    <Dialog open={preview} onOpenChange={setPreview}><DialogContent className="max-h-[85dvh] max-w-3xl overflow-auto"><DialogHeader><DialogTitle>Book preview</DialogTitle></DialogHeader><div className={`book-reading-page space-y-8 p-4 sm:p-8 book-font-${format.font} book-size-${format.size} book-leading-${Math.round(format.lineHeight * 10)}`}><header className="border-b pb-8"><h2 className="break-words text-3xl font-semibold">{project.title}</h2><p className="mt-3">{project.subtitle}</p><p className="mt-5">{project.author}</p><p className="mt-3 text-sm">{project.copyright}</p></header>{format.contents && <section><h3 className="mb-4 text-xl font-semibold">Contents</h3><ol className="space-y-2">{project.chapters.map((c,i) => <li key={c.id}>{format.numbering ? `${i+1}. ` : ""}{c.title}</li>)}</ol></section>}{project.chapters.map((c,i) => <section key={c.id} className="border-t pt-6"><h3 className="mb-4 text-2xl font-semibold">{format.numbering ? `${i+1}. ` : ""}{c.title}</h3><div className="manuscript-editor" dangerouslySetInnerHTML={{ __html: markdown.render(c.body) }} /></section>)}</div></DialogContent></Dialog>
    <Dialog open={check} onOpenChange={setCheck}><DialogContent className="max-h-[85dvh] overflow-auto"><DialogHeader><DialogTitle>Quality review</DialogTitle></DialogHeader><p className="text-sm text-muted-foreground">{report.filter(r => r.ok).length} of {report.length} checks passed. These are indicators, not publication approval.</p><ul className="divide-y">{report.map(item => <li key={item.id} className="flex gap-3 py-4">{item.ok ? <Check className="mt-1 size-4 shrink-0 text-primary" /> : <AlertCircle className="mt-1 size-4 shrink-0 text-destructive" />}<div><h3 className="text-sm font-semibold">{item.title}</h3><p className="mt-1 text-sm text-muted-foreground">{item.detail}</p></div></li>)}</ul><p className="border-t pt-4 text-xs text-muted-foreground">Review usefulness, factual accuracy, originality and copyright yourself. No automated check guarantees legal originality or detects all plagiarism.</p></DialogContent></Dialog>
  </div>;
}
