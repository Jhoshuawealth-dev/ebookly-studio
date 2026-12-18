import { Link, useNavigate } from "@tanstack/react-router";
import { Store, Globe, Search } from "lucide-react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { titleFromSlug } from "@/lib/marketplace";
import { categoriesOptions } from "@/lib/marketplace-query";
import { vendorStoreOptions } from "@/lib/vendor-store-query";
import { ListingCard } from "./ListingCard";

export function StorefrontScreen({ username, query = "", category = "" }: { username: string; query?: string; category?: string }) {
  const { data } = useSuspenseQuery(vendorStoreOptions(username, query, category));
  const { profile, books, total, count } = data;
  const categories = useQuery(categoriesOptions);
  const [searchText, setSearchText] = useState(query);
  const navigate = useNavigate({ from: "/store/$username" });
  const author = profile?.storeName ?? books[0]?.author ?? titleFromSlug(username);
  return <section className="site-container py-10">
    <header className="relative overflow-hidden rounded-2xl border bg-secondary/50">
      <div className="relative h-40 sm:h-52" style={{ backgroundColor: `hsl(${profile?.bannerHue ?? 262} 42% 88%)` }}>{profile?.bannerImage && <img src={profile.bannerImage} alt={`${author} store banner`} width={1400} height={400} fetchPriority="high" className="absolute inset-0 size-full object-cover" />}</div>
      <div className="relative px-6 pb-8 sm:px-10"><div className="-mt-10 mb-5 flex size-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-card shadow-sm">{profile?.logoImage ? <img src={profile.logoImage} alt={`${author} store logo`} width={80} height={80} className="size-full object-cover" /> : <Store className="size-8 text-primary" />}</div>
        <p className="eyebrow">{profile ? "Independent author storefront" : "Demonstration author storefront"}</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">{author}</h1><p className="mt-3 max-w-2xl whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{profile?.bio || (profile ? "Explore this author's published ebooks." : "A fictional author and sample collection, created to demonstrate Eboookly. These are not real books for sale.")}</p>
        <div className="mt-5 flex flex-wrap items-center gap-5 text-sm"><span className="font-semibold">{total} published ebook{total === 1 ? "" : "s"}</span>{profile?.website && <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary underline"><Globe className="size-4" />Author website</a>}{profile?.instagram && <a href={`https://www.instagram.com/${encodeURIComponent(profile.instagram)}/`} target="_blank" rel="noopener noreferrer" className="text-primary underline">Instagram</a>}{profile?.xHandle && <a href={`https://x.com/${encodeURIComponent(profile.xHandle)}`} target="_blank" rel="noopener noreferrer" className="text-primary underline">X</a>}</div>
      </div>
    </header>
    <section className="mt-10"><div className="mb-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]"><div><h2 className="text-2xl font-bold">The bookshelf</h2><p className="mt-2 text-sm text-muted-foreground">{count} book{count === 1 ? "" : "s"}{count > books.length ? ` · Showing the latest ${books.length}` : ""}</p></div>
      <form className="flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); void navigate({ to: ".", search: prev => { const { q: _old, ...rest } = prev; return { ...rest, ...(searchText.trim() ? { q: searchText.trim() } : {}) }; } }); }}><div><Label htmlFor="store-book-search" className="sr-only">Search this store</Label><Input id="store-book-search" placeholder="Search this store" value={searchText} maxLength={100} onChange={e => setSearchText(e.target.value)} className="w-full sm:w-52" /></div><Button type="submit" variant="outline" size="icon" aria-label="Search this store"><Search /></Button><div><Label htmlFor="store-category" className="sr-only">Store category</Label><select id="store-category" value={category} onChange={e => void navigate({ to: ".", search: prev => { const { category: _old, ...rest } = prev; return { ...rest, ...(e.target.value ? { category: e.target.value } : {}) }; } })} className="h-9 max-w-48 rounded-md border bg-background px-3 text-sm"><option value="">All categories</option>{categories.data?.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div></form>
    </div>
    {!books.length ? <div className="rounded-xl border border-dashed px-6 py-14 text-center"><h3 className="text-xl font-semibold">{total ? "No books match your search" : "No published books here yet"}</h3><p className="mt-3 text-sm text-muted-foreground">{total ? "Try another search or category." : "Books appear here only after editorial approval."}</p><Button asChild variant="outline" className="mt-6"><Link to="/marketplace">Explore Marketplace</Link></Button></div> : <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">{books.map(book => <ListingCard key={book.id} listing={book} />)}</div>}
    </section><div className="mt-10 border-t pt-6"><p className="text-sm leading-6 text-muted-foreground">Selling independently created ebooks does not require a creation subscription. One standard 10% commission applies to eligible sales.</p><Button asChild variant="outline" className="mt-5"><Link to="/vendor">Become a vendor</Link></Button></div>
  </section>;
}
