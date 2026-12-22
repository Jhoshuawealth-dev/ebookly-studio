import { Link } from "@tanstack/react-router";
import { Store, ArrowRight, Plus, BookOpen, ShieldCheck, BarChart3, Clock3, ExternalLink } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/lib/auth";
import { pageCatalog, type ShellPath } from "@/lib/page-catalog";
import { useMyVendor, useVendorCounts } from "@/lib/vendor-query";
import { supabase } from "@/integrations/supabase/client";
import { VendorProfileForm } from "./VendorProfileForm";
import { VendorBooks } from "./VendorBooks";
import { BookSubmissionForm } from "./BookSubmissionForm";
import { VendorEarningsGuide } from "./VendorEarningsGuide";
import { VendorFinance } from "@/components/finance/VendorFinance";

function VendorMetrics({ analytics = false }: { analytics?: boolean }) {
  const totals = useVendorCounts();
  if (totals.isPending) return <p role="status" className="py-8 text-muted-foreground">Loading publishing totals…</p>;
  if (totals.isError) return <p role="alert" className="text-destructive">Could not load publishing totals.</p>;
  const cards = [ { name: "Published ebooks", value: totals.data.published, icon: BookOpen }, { name: "Awaiting review", value: totals.data.pending, icon: Clock3 }, { name: "Total submissions", value: totals.data.submitted, icon: ShieldCheck }, { name: "Recorded sales", value: totals.data.sales, icon: BarChart3 } ];
  return <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ name, value, icon: Icon }) => <div key={name} className="rounded-xl border bg-card p-6"><Icon className="mb-5 size-5 text-primary" /><p className="text-sm text-muted-foreground">{name}</p><p className="mt-2 text-3xl font-semibold">{value.toLocaleString()}</p></div>)}</div>{analytics && <section className="mt-8 rounded-xl border bg-secondary/25 p-6"><h2 className="text-xl font-semibold">Real activity, not sample numbers</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Publishing counts include all your books. Book views are not tracked yet. Revenue, orders, refunds and earnings will appear after verified checkout and the financial ledger are connected in Phase 8. No estimated balances are presented as earnings.</p></section>}</>;
}

function VendorReviews() {
  const user = useCurrentUser();
  const query = useQuery({ queryKey: ["vendor-reader-reviews", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("book_reviews").select("id,reviewer_name,rating,comment,created_at,book:marketplace_listings!inner(title,owner_id)").eq("book.owner_id", user!.id).order("created_at", { ascending: false }).limit(30);
      if (error) throw new Error("Could not load reader feedback."); return data ?? [];
    },
  });
  if (query.isPending) return <p role="status">Loading reader feedback…</p>;
  if (query.isError) return <p role="alert">Could not load reader feedback.</p>;
  return query.data.length ? <div className="divide-y">{query.data.map(r => <article key={r.id} className="py-5"><p className="font-semibold">{r.book.title}</p><p className="mt-2 text-xs text-muted-foreground">{r.reviewer_name} · {r.rating}/5 stars</p><p className="mt-3 text-sm leading-6">{r.comment}</p></article>)}</div> : <div className="rounded-xl border bg-secondary/20 p-8"><h2 className="text-xl font-semibold">No reader reviews yet</h2><p className="mt-3 text-sm text-muted-foreground">Reviews from your published books will appear here.</p></div>;
}

export function VendorScreen({ path, selectedProject }: { path: ShellPath; selectedProject?: string }) {
  const user = useCurrentUser(); const profile = useMyVendor();
  const entry = pageCatalog.find(p => p.path === path);
  const sections = pageCatalog.filter(p => p.group === "vendor");
  const profilePage = path === "/vendor/storefront" || path === "/vendor/settings";
  return <div className="px-5 py-8 md:px-10">
    <header className="mb-6 grid gap-4 border-b pb-7 sm:grid-cols-[minmax(0,1fr)_auto]"><div className="min-w-0"><p className="eyebrow">Eboookly · Independent publishing</p><h1 className="mt-2 text-3xl font-bold">{entry?.title ?? "Your publishing business"}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{entry?.description}</p></div>{profile.data && <Button asChild variant="outline" className="self-end"><Link to="/store/$username" params={{ username: profile.data.username }}>View your store<ExternalLink /></Link></Button>}</header>
    <nav aria-label="Vendor sections" className="mb-8 flex flex-wrap gap-2">{sections.map(item => <Button key={item.path} asChild size="sm" variant={path === item.path ? "secondary" : "ghost"}><Link to={item.path}>{item.label}</Link></Button>)}</nav>
    {!user ? <section className="max-w-3xl rounded-xl border bg-secondary/25 p-8"><Store className="size-9 text-primary" /><h2 className="mt-5 text-2xl font-semibold">Turn your writing into a storefront</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">Claim your store handle, introduce yourself to readers and submit books for editorial review. Independent authors don't need a creation subscription to sell existing ebooks.</p><div className="mt-6 flex gap-3"><Button asChild><Link to="/vendor/signin">Sign in<ArrowRight /></Link></Button><Button asChild variant="outline"><Link to="/vendor/signup">Create an account</Link></Button></div></section>
      : profile.isPending ? <p role="status" className="py-8 text-muted-foreground">Loading your publishing workspace…</p>
      : profile.isError ? <p role="alert" className="text-destructive">Could not load your storefront. <Button variant="outline" onClick={() => void profile.refetch()}>Try again</Button></p>
      : !profile.data ? <><section className="mb-8 max-w-3xl rounded-xl border bg-secondary/25 p-6"><h2 className="text-xl font-semibold">Set up your author storefront</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">A store handle is yours to keep. Your books remain private until approved. Payment and payout details are not collected while payments are paused.</p></section><VendorProfileForm name={user.name} /></>
      : profilePage ? <VendorProfileForm key={profile.data.username} profile={profile.data} />
      : path === "/vendor/books" ? <VendorBooks />
      : path === "/vendor/books/new" ? <BookSubmissionForm {...(selectedProject ? { selectedProject } : {})} />
      : path === "/vendor/analytics" ? <VendorMetrics analytics />
      : path === "/vendor/reviews" ? <VendorReviews />
      : path === "/vendor/earnings" ? <VendorFinance section="earnings" />
      : path === "/vendor/orders" ? <VendorFinance section="orders" />
      : path === "/vendor/withdrawals" ? <VendorFinance section="withdrawals" />
      : path === "/vendor" ? <><section className="mb-8 rounded-xl border bg-secondary/30 p-6 sm:p-8"><p className="eyebrow">Your author storefront</p><h2 className="mt-3 text-2xl font-bold">{profile.data.storeName}</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Your storefront is ready. Submit your next ebook, follow its review status and keep your approved catalog connected to readers.</p><div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to="/vendor/books/new"><Plus />Submit a book</Link></Button><Button asChild variant="outline"><Link to="/vendor/books">Manage your books<ArrowRight /></Link></Button></div></section><VendorMetrics /><section className="mt-8 grid gap-5 sm:grid-cols-2"><article className="rounded-xl border p-6"><h3 className="font-semibold">Editorial review comes first</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">Book submissions are private. Review decisions and revision requests appear in My Books. Automatic publication is not allowed; reviewer access is not configured yet.</p></article><article className="rounded-xl border p-6"><h3 className="font-semibold">One standard commission</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">Eboookly takes 10% of every eligible successful sale. Your share is 90%, before separate fees, taxes, refunds and adjustments. Checkout and payouts remain paused.</p></article></section></>
      : <section className="rounded-xl border bg-secondary/25 p-8"><h2 className="text-xl font-semibold">{["/vendor/orders","/vendor/customers","/vendor/earnings","/vendor/withdrawals"].includes(path) ? "Available after verified checkout is connected" : "Available in the marketing phases"}</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{["/vendor/orders","/vendor/customers","/vendor/earnings","/vendor/withdrawals"].includes(path) ? "Phase 8 will connect real orders, earnings and payouts. Payments stay off as requested; no balances or customer records are invented." : "Marketing Studio and promotions will be connected in their scheduled phases. No campaigns are running yet."}</p><Button asChild variant="outline" className="mt-6"><Link to="/vendor/books">Manage your books</Link></Button></section>}
    {user && (path === "/vendor" || path === "/vendor/earnings") && <VendorEarningsGuide />}
    <p className="mt-10 border-t pt-5 text-xs leading-6 text-muted-foreground">No creation subscription required for independently created ebooks. All books need editorial approval.{user && " One standard 10% marketplace commission."}</p>
  </div>;
}
