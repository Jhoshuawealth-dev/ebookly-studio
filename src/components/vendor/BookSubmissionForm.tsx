import { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Upload, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BookCover } from "@/components/BookCover";
import { useProjects, type Project } from "@/lib/store";
import { useCurrentUser } from "@/lib/auth";
import { useBillingAccount } from "@/lib/billing-query";
import { categoriesOptions } from "@/lib/marketplace-query";
import { money } from "@/lib/marketplace";
import { parsePriceCents, previewFromManuscript, saleBreakdown, validateSubmission } from "@/lib/vendor";
import { useVendorActions } from "@/lib/vendor-query";
import { readImage, wordCount } from "@/lib/book-production";
import { renderCover } from "@/lib/cover-renderer";
import { supabase } from "@/integrations/supabase/client";

export function BookSubmissionForm({ selectedProject }: { selectedProject?: string }) {
  const projects = useProjects(); const user = useCurrentUser(); const billing = useBillingAccount();
  const categories = useQuery(categoriesOptions); const { submitBook } = useVendorActions(); const navigate = useNavigate();
  const initial = projects.find(p => p.id === selectedProject);
  const [projectId, setProjectId] = useState(initial?.id ?? ""); const [title, setTitle] = useState(initial?.title ?? "");
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? ""); const [authorName, setAuthorName] = useState(initial?.author ?? user?.name ?? "");
  const [description, setDescription] = useState(""); const [categorySlug, setCategorySlug] = useState(""); const [price, setPrice] = useState("9.99");
  const [coverImage, setCoverImage] = useState(initial?.cover?.image ?? null);
  const manuscriptOf = (p: Project) => p.chapters.map(c => `# ${c.title}\n\n${c.body}`).join("\n\n");
  const [manuscript, setManuscript] = useState(initial ? manuscriptOf(initial) : "");
  const [preview, setPreview] = useState(initial ? previewFromManuscript(manuscriptOf(initial)) : "");
  const [file, setFile] = useState<File | null>(null); const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  useEffect(() => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    let active = true;
    void renderCover(project).then(canvas => { if (active) setCoverImage(canvas.toDataURL("image/jpeg", 0.85)); }).catch(() => { if (active) toast.error("Could not prepare your Studio cover. Upload a finished cover image instead."); });
    return () => { active = false; };
  }, [projectId]);
  const commercial = billing.data?.account.rights === "commercial";
  let breakdown = saleBreakdown(0); try { breakdown = saleBreakdown(parsePriceCents(price)); } catch { /* form reports invalid price */ }
  const selectProject = (id: string) => {
    setProjectId(id); setFile(null); const p = projects.find(p => p.id === id);
    if (p) { setTitle(p.title); setSubtitle(p.subtitle); setAuthorName(p.author ?? user?.name ?? ""); setCoverImage(p.cover?.image ?? null); const text = manuscriptOf(p); setManuscript(text); setPreview(previewFromManuscript(text)); }
    else { setManuscript(""); setPreview(""); }
  };
  const submit = async () => {
    const invalid = validateSubmission({ title, authorName, description, categorySlug, rightsConfirmed }); if (invalid) return setError(invalid);
    if (projectId && !commercial) return setError("Studio books require verified commercial-use export rights. You can still submit independently created books without a subscription.");
    if (!file && manuscript.trim().length < 100) return setError("Upload a complete PDF/EPUB or add at least 100 characters of manuscript text.");
    if (!coverImage) return setError("Add your book's cover image.");
    let priceCents: number; try { priceCents = parsePriceCents(price); } catch (e) { return setError(e instanceof Error ? e.message : "Check your price."); }
    setError(""); setBusy(true); let filePath: string | null = null;
    try {
      if (!user) throw new Error("Please sign in first.");
      if (file) {
        const ext = file.name.toLowerCase().endsWith(".epub") ? "epub" : "pdf"; filePath = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("vendor-books").upload(filePath, file, { contentType: ext === "pdf" ? "application/pdf" : "application/epub+zip", upsert: false });
        if (uploadError) throw new Error("Could not upload your ebook. Your book has not been submitted.");
      }
      await submitBook.mutateAsync({ input: { sourceProjectId: projectId, title, subtitle, authorName, description, categorySlug, priceCents, coverImage, previewMarkdown: preview, manuscriptMarkdown: manuscript, wordCount: wordCount(manuscript), rightsConfirmed, filePath, fileName: file?.name ?? "" } });
      await navigate({ to: "/vendor/books" });
    } catch (e) { if (filePath) await supabase.storage.from("vendor-books").remove([filePath]); setError(e instanceof Error ? e.message : "Could not submit your book."); }
    finally { setBusy(false); }
  };
  return <form onSubmit={e => { e.preventDefault(); void submit(); }} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_240px]">
    <div className="space-y-6">
      <section className="rounded-xl border bg-secondary/25 p-5"><Label htmlFor="source-project">Start from Studio, or upload an existing ebook</Label><select id="source-project" className="mt-3 h-10 w-full rounded-md border bg-background px-3 text-sm" value={projectId} onChange={e => selectProject(e.target.value)}><option value="">Independently created ebook</option>{projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select><p className="mt-3 text-xs leading-5 text-muted-foreground">Selling independently created books is subscription-free. Studio commercial publishing requires verified Business or Creator export rights.</p>{projectId && !commercial && <p className="mt-3 text-sm text-muted-foreground">Payments are paused, so Studio commercial publishing is not yet available. Your manuscript remains saved. <Link to="/account/subscription" className="underline">View your plan</Link></p>}</section>
      <div className="grid gap-5 sm:grid-cols-2"><div><Label htmlFor="book-title">Book title</Label><Input id="book-title" required maxLength={160} value={title} onChange={e => setTitle(e.target.value)} className="mt-2" /></div><div><Label htmlFor="book-author">Author name</Label><Input id="book-author" required maxLength={120} value={authorName} onChange={e => setAuthorName(e.target.value)} className="mt-2" /></div><div className="sm:col-span-2"><Label htmlFor="book-subtitle">Subtitle (optional)</Label><Input id="book-subtitle" maxLength={200} value={subtitle} onChange={e => setSubtitle(e.target.value)} className="mt-2" /></div></div>
      <div><Label htmlFor="book-description">Book description</Label><Textarea id="book-description" required minLength={40} maxLength={4000} value={description} onChange={e => setDescription(e.target.value)} className="mt-2 min-h-36" placeholder="Introduce your book, who it is for, and what readers will discover." /><p className="mt-2 text-xs text-muted-foreground">40–4,000 characters</p></div>
      <div className="grid gap-5 sm:grid-cols-2"><div><Label htmlFor="book-category">Category</Label><select id="book-category" required value={categorySlug} onChange={e => setCategorySlug(e.target.value)} className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"><option value="">Choose a category</option>{categories.data?.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div><div><Label htmlFor="book-price">Price (USD)</Label><Input id="book-price" type="number" min={0} max={1000} step="0.01" required value={price} onChange={e => setPrice(e.target.value)} className="mt-2" /><p className="mt-2 text-xs text-muted-foreground">Set 0 for a free ebook.</p></div></div>
      <div><Label htmlFor="book-cover">Cover image</Label><Input id="book-cover" type="file" accept="image/png,image/jpeg,image/webp" className="mt-2" onChange={e => { const f = e.target.files?.[0]; if (f) void readImage(f).then(setCoverImage).catch(err => toast.error(err instanceof Error ? err.message : "Could not load your cover.")); }} /></div>
      {!projectId && <div><Label htmlFor="ebook-upload"><Upload className="mr-2 inline size-4" />Complete ebook (PDF or EPUB)</Label><Input id="ebook-upload" type="file" accept=".pdf,.epub" className="mt-2" onChange={e => { const f = e.target.files?.[0]; if (!f) return; if (!/\.(pdf|epub)$/i.test(f.name) || f.size > 30 * 1024 * 1024) { setError("Choose a PDF or EPUB of 30 MB or less."); return; } setFile(f); setError(""); }} /><p className="mt-2 text-xs text-muted-foreground">Private upload for editorial review. Readers cannot download it before approval and a verified purchase.</p></div>}
      {!file && <div><Label htmlFor="book-manuscript">Complete manuscript (Markdown)</Label><Textarea id="book-manuscript" value={manuscript} maxLength={2000000} onChange={e => setManuscript(e.target.value)} className="mt-2 min-h-40 font-mono text-xs" /><p className="mt-2 text-xs text-muted-foreground">{wordCount(manuscript).toLocaleString()} words · Stored privately with your submission.</p></div>}
      <div><div className="flex items-center justify-between gap-2"><Label htmlFor="book-preview">Public reading preview (Markdown)</Label>{manuscript && <Button type="button" variant="ghost" size="sm" onClick={() => setPreview(previewFromManuscript(manuscript))}>Use opening excerpt</Button>}</div><Textarea id="book-preview" value={preview} maxLength={20000} onChange={e => setPreview(e.target.value)} className="mt-2 min-h-36" /><p className="mt-2 text-xs text-muted-foreground">Only this excerpt will be public after editorial approval.</p></div>
      <label className="flex items-start gap-3 rounded-lg border p-4 text-sm leading-6"><input type="checkbox" checked={rightsConfirmed} onChange={e => setRightsConfirmed(e.target.checked)} className="mt-1 shrink-0" /><span>I own or hold the necessary rights to publish and sell this ebook, its text and its cover. I understand this submission needs editorial approval.</span></label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={busy || (Boolean(projectId) && !commercial)} size="lg"><ShieldCheck />{busy ? "Uploading and submitting…" : "Submit for editorial review"}</Button>
    </div>
    <aside className="h-fit rounded-xl border bg-card p-5 lg:sticky lg:top-8"><BookCover title={title || "Your next book"} author={authorName} hue={262} coverUrl={coverImage} priority /><h2 className="mt-6 font-semibold">Your book, your business</h2><dl className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><dt>Book price</dt><dd>{money(breakdown.gross)}</dd></div><div className="flex justify-between text-muted-foreground"><dt>Eboookly · 10%</dt><dd>{money(breakdown.commission)}</dd></div><div className="flex justify-between border-t pt-3 font-semibold"><dt>Your share</dt><dd>{money(breakdown.vendor)}</dd></div></dl><p className="mt-3 text-xs leading-5 text-muted-foreground">Illustration per successful sale, before processing fees, taxes, refunds and adjustments. Not actual earnings.</p><p className="mt-6 text-xs leading-5 text-muted-foreground">Review comes first. Uploading never publishes a book automatically.</p></aside>
  </form>;
}
