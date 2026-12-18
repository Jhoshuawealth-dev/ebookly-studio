import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, FileCheck, Pencil, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BookCover } from "@/components/BookCover";
import { useMySubmissions, useMyListings, useVendorActions, type Submission } from "@/lib/vendor-query";
import { STATUS_LABELS, canRevise, parsePriceCents } from "@/lib/vendor";
import { money } from "@/lib/marketplace";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "@/lib/auth";

function RevisionForm({ book, onDone }: { book: Submission; onDone: () => void }) {
  const user = useCurrentUser(); const qc = useQueryClient();
  const [title, setTitle] = useState(book.title); const [description, setDescription] = useState(book.description);
  const [price, setPrice] = useState((book.priceCents / 100).toFixed(2));
  const save = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in first.");
      const { error, data } = await supabase.from("vendor_submissions").update({ title: title.trim(), description: description.trim(), price_cents: parsePriceCents(price), status: "pending_review" }).eq("id", book.id).eq("user_id", user.id).select("id").single();
      if (error || !data) throw new Error("Could not save revisions. Refresh to check the latest review status.");
    },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["vendor-submissions"] }); void qc.invalidateQueries({ queryKey: ["vendor-counts"] }); toast.success("Revisions sent for review."); onDone(); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not save revisions."),
  });
  return <form className="mt-5 space-y-4 border-t pt-5" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
    <div><Label htmlFor={`revision-title-${book.id}`}>Book title</Label><Input id={`revision-title-${book.id}`} value={title} onChange={e => setTitle(e.target.value)} required maxLength={160} className="mt-2" /></div>
    <div><Label htmlFor={`revision-description-${book.id}`}>Description</Label><Textarea id={`revision-description-${book.id}`} value={description} onChange={e => setDescription(e.target.value)} required minLength={40} maxLength={4000} className="mt-2" /></div>
    <div><Label htmlFor={`revision-price-${book.id}`}>Price (USD)</Label><Input id={`revision-price-${book.id}`} value={price} onChange={e => setPrice(e.target.value)} type="number" min={0} max={1000} step="0.01" required className="mt-2 max-w-xs" /></div>
    <p className="text-xs text-muted-foreground">Your existing manuscript and cover stay attached. Every revision goes back to editorial review.</p>
    <div className="flex gap-3"><Button disabled={save.isPending} type="submit">{save.isPending ? "Saving…" : "Save and resubmit"}</Button><Button variant="ghost" type="button" onClick={onDone}>Cancel</Button></div>
  </form>;
}

function SubmissionCard({ book }: { book: Submission }) {
  const [edit, setEdit] = useState(false); const { withdraw } = useVendorActions();
  return <article className="rounded-xl border bg-card p-5">
    <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-4 sm:grid-cols-[80px_minmax(0,1fr)]">
      <BookCover title={book.title} author={book.authorName} coverUrl={book.coverImage} hue={262} className="w-full" />
      <div className="min-w-0"><p className="mb-2 text-xs font-semibold text-primary">{STATUS_LABELS[book.status]}</p><h3 className="truncate text-lg font-semibold">{book.title}</h3><p className="mt-1 text-sm text-muted-foreground">{book.authorName} · {money(book.priceCents)} · {book.fileName || `${book.wordCount.toLocaleString()} words`}</p><p className="mt-2 text-xs text-muted-foreground">Submitted {new Date(book.submittedAt).toLocaleDateString("en", { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" })}</p>
      {canRevise(book.status) && <div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => setEdit(!edit)}><Pencil />Edit submission</Button><Button variant="ghost" size="sm" disabled={withdraw.isPending} onClick={() => { if (confirm(`Withdraw “${book.title}” from editorial review?`)) withdraw.mutate(book.id); }}>Withdraw</Button></div>}</div>
    </div>
    {book.reviewerNotes && <div className="mt-5 rounded-lg bg-secondary/60 p-4"><p className="text-xs font-semibold">Editorial feedback</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{book.reviewerNotes}</p></div>}
    {edit && <RevisionForm book={book} onDone={() => setEdit(false)} />}
  </article>;
}

export function VendorBooks() {
  const submissions = useMySubmissions(); const listings = useMyListings(); const { visibility } = useVendorActions();
  if (submissions.isPending || listings.isPending) return <p role="status" className="py-8 text-muted-foreground">Loading your books…</p>;
  if (submissions.isError || listings.isError) return <p role="alert" className="py-8 text-destructive">Could not load your books. <Button variant="outline" onClick={() => { void submissions.refetch(); void listings.refetch(); }}>Try again</Button></p>;
  const submittedBooks = submissions.data?.pages.flatMap(p => p.books) ?? [];
  const approvedBooks = listings.data?.pages.flatMap(p => p.books) ?? [];
  return <>
    <div className="mb-6 flex items-center justify-between gap-3"><h2 className="text-xl font-semibold">Your submissions</h2><Button asChild><Link to="/vendor/books/new"><Plus />Add a book</Link></Button></div>
    {!submittedBooks.length ? <section className="rounded-xl border border-dashed bg-secondary/20 p-10 text-center"><FileCheck className="mx-auto size-8 text-primary" /><h3 className="mt-4 text-xl font-semibold">Your next chapter starts here</h3><p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">Upload an existing ebook or prepare a Studio manuscript for editorial review. No book goes live until it is approved.</p></section> : <div className="grid gap-5">{submittedBooks.map(book => <SubmissionCard key={book.id} book={book} />)}</div>}
    {submissions.hasNextPage && <Button className="mt-5" variant="outline" disabled={submissions.isFetchingNextPage} onClick={() => void submissions.fetchNextPage()}>{submissions.isFetchingNextPage ? "Loading…" : "Load older submissions"}</Button>}
    {!!approvedBooks.length && <section className="mt-10"><h2 className="mb-5 text-xl font-semibold">Approved catalog</h2><div className="grid gap-4">{approvedBooks.map(book => <article key={book.id} className="grid grid-cols-[64px_minmax(0,1fr)] gap-4 rounded-xl border p-5"><BookCover title={book.title} hue={book.coverHue} coverUrl={book.coverUrl} /><div className="min-w-0"><h3 className="truncate font-semibold">{book.title}</h3><p className="mt-2 text-xs text-muted-foreground">{book.status === "published" ? "Visible in Marketplace" : "Hidden from Marketplace"} · {money(book.priceCents)}</p><div className="mt-4 flex flex-wrap gap-2">{book.status === "published" && <Button asChild size="sm" variant="outline"><Link to="/book/$slug" params={{ slug: book.slug }}>View book<ExternalLink /></Link></Button>}<Button size="sm" variant="outline" disabled={visibility.isPending} onClick={() => visibility.mutate({ id: book.id, visible: book.status !== "published" })}>{book.status === "published" ? "Hide listing" : "Restore approved listing"}</Button></div></div></article>)}</div>{listings.hasNextPage && <Button className="mt-5" variant="outline" disabled={listings.isFetchingNextPage} onClick={() => void listings.fetchNextPage()}>{listings.isFetchingNextPage ? "Loading…" : "Load more approved books"}</Button>}<p className="mt-4 text-xs text-muted-foreground">Content and price changes require a new editorial submission. Hiding a book does not remove existing purchase records.</p></section>}
  </>;
}
