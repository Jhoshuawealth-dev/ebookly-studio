import { Link } from "@tanstack/react-router";
import { Store } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { titleFromSlug } from "@/lib/marketplace";
import { vendorListingOptions } from "@/lib/marketplace-query";
import { ListingCard } from "./ListingCard";

export function StorefrontScreen({ username }: { username: string }) {
  const listings = useQuery(vendorListingOptions(username));
  const books = listings.data ?? [];
  const author = books[0]?.author ?? titleFromSlug(username);

  return (
    <section className="site-container py-12">
      <div className="border-y bg-secondary/50 px-6 py-10">
        <Store className="mb-4 size-8 text-primary" />
        <p className="eyebrow">Independent vendor storefront</p>
        <h1 className="text-4xl font-bold">{books.length > 0 ? author : "Store unavailable"}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
          {books.length > 0
            ? "An independent voice on Eboookly. Biography, banner and social links have not been supplied by this vendor."
            : "This storefront has no published books right now."}
        </p>
      </div>

      {listings.isPending ? (
        <p role="status" className="mt-10 border-y py-14 text-center text-muted-foreground">Loading this storefront…</p>
      ) : books.length === 0 ? (
        <div className="mt-10 border-y py-14 text-center">
          <h2 className="text-xl font-semibold">No published books here yet</h2>
          <Button asChild className="mt-6"><Link to="/marketplace">Explore Marketplace</Link></Button>
        </div>
      ) : (
        <>
          <h2 className="mt-10 text-2xl font-bold">Published ebooks</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {books.map((book) => <ListingCard key={book.id} listing={book} />)}
          </div>
        </>
      )}

      <p className="mt-8 text-sm text-muted-foreground">
        Selling an existing ebook does not require a creation subscription. One standard 10% commission applies to eligible sales.
      </p>
      <Button asChild variant="outline" className="mt-6"><Link to="/vendor">Become a vendor</Link></Button>
    </section>
  );
}
