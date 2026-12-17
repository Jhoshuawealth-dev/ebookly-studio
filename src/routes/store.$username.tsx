import { createFileRoute, notFound, Link, useRouter } from "@tanstack/react-router";
import { StorefrontScreen } from "@/components/marketplace/StorefrontScreen";
import { Button } from "@/components/ui/button";
import { pageHead, titleFromSlug } from "@/lib/marketplace-title";
import { vendorStoreOptions } from "@/lib/vendor-store-query";
export const Route = createFileRoute("/store/$username")({
  validateSearch: (s: Record<string, unknown>): { q?: string; category?: string } => ({ ...(typeof s["q"] === "string" ? { q: s["q"].slice(0, 100) } : {}), ...(typeof s["category"] === "string" ? { category: s["category"].slice(0,100) } : {}) }),
  loaderDeps: ({ search }) => ({ q: search.q ?? "", category: search.category ?? "" }),
  loader: async ({ context, params, deps }) => {
    if (!/^[a-z0-9-]{3,32}$/.test(params.username)) throw notFound();
    const data = await context.queryClient.ensureQueryData(vendorStoreOptions(params.username, deps.q, deps.category));
    if (!data.profile && data.total === 0) throw notFound();
    return data;
  },
  head: ({ params, loaderData }) => pageHead(loaderData?.profile?.storeName ?? `${titleFromSlug(params.username)} — Vendor storefront`, loaderData?.profile?.bio || "Explore published ebooks from this independent Eboookly author.", `/store/${encodeURIComponent(params.username)}`),
  component: Storefront,
  pendingComponent: () => <p role="status" className="site-container py-20">Loading this storefront…</p>,
  errorComponent: StoreError,
  notFoundComponent: () => <section className="site-container py-16"><h1 className="text-3xl font-bold">Store unavailable</h1><p className="mt-4 text-muted-foreground">This handle has no storefront or published books.</p><Button asChild className="mt-6"><Link to="/marketplace">Explore Marketplace</Link></Button></section>,
});
function Storefront() {
  const { username } = Route.useParams(); const { q, category } = Route.useSearch();
  return <StorefrontScreen key={`${username}:${q ?? ""}:${category ?? ""}`} username={username} {...(q ? { query: q } : {})} {...(category ? { category } : {})} />;
}
function StoreError() { const router = useRouter(); return <section className="site-container py-16"><h1 className="text-2xl font-bold">This storefront could not be loaded</h1><Button className="mt-6" onClick={() => void router.invalidate()}>Try again</Button></section>; }
