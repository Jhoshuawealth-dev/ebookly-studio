import { Link } from "@tanstack/react-router";
import { BookOpen, Heart, Receipt, Download } from "lucide-react";
import { useState } from "react";
import { BookCover } from "@/components/BookCover";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/marketplace";
import { useFavourites, useLibrary, useMarketplaceActions } from "@/lib/marketplace-query";
import { safeReceiptUrl } from "@/lib/billing";
import { ListingCard } from "./ListingCard";

export function ReaderLibrary() {
  const [tab, setTab] = useState<"library" | "saved">("library");
  const library = useLibrary();
  const favourites = useFavourites();
  const actions = useMarketplaceActions();

  if (!actions.signedIn)
    return (
      <section className="site-container py-14">
        <h1 className="text-3xl font-bold">Your reading library</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
          Sign in to see the books you own, the books you saved and your receipts.
        </p>
        <div className="mt-6 flex gap-3">
          <Button asChild><Link to="/signin">Sign in</Link></Button>
          <Button asChild variant="outline"><Link to="/marketplace">Explore Marketplace</Link></Button>
        </div>
      </section>
    );

  const entries = library.data?.entries ?? [];
  const saved = favourites.data?.listings ?? [];

  return (
    <section className="site-container py-12">
      <p className="eyebrow">Eboookly reader</p>
      <h1 className="text-4xl font-bold">Your reading library</h1>
      <p className="mt-3 text-sm text-muted-foreground">The books you own, the books you saved and the receipts behind them.</p>
      <Button asChild variant="outline" size="sm" className="mt-5"><Link to="/library/orders"><Receipt/>Orders & receipts</Link></Button>

      <nav className="mt-8 flex flex-wrap gap-2" aria-label="Library sections">
        <Button variant={tab === "library" ? "secondary" : "ghost"} size="sm" onClick={() => setTab("library")}>
          <BookOpen />Your books {entries.length > 0 && `(${entries.length})`}
        </Button>
        <Button variant={tab === "saved" ? "secondary" : "ghost"} size="sm" onClick={() => setTab("saved")}>
          <Heart />Saved {saved.length > 0 && `(${saved.length})`}
        </Button>
      </nav>

      {tab === "library" ? (
        library.isPending ? (
          <p role="status" className="mt-8 border-y py-14 text-center text-muted-foreground">Loading your library…</p>
        ) : entries.length === 0 ? (
          <div className="mt-8 border-y py-14 text-center">
            <BookOpen className="mx-auto mb-4 size-8 text-primary" />
            <h2 className="text-xl font-semibold">No purchased books yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Books appear here as soon as checkout is connected. Saved books are already available in the Saved tab.
            </p>
            <Button asChild className="mt-6"><Link to="/marketplace">Explore Marketplace</Link></Button>
          </div>
        ) : (
          <ul className="mt-8 divide-y">
            {entries.map((entry) => {
              const receipt = safeReceiptUrl(entry.receiptUrl);
              return (
                <li key={entry.listing.id} className="flex flex-wrap gap-4 py-5">
                  <BookCover title={entry.listing.title} author={entry.listing.author} hue={entry.listing.coverHue} coverUrl={entry.listing.coverUrl} className="w-16 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <Link to="/book/$slug" params={{ slug: entry.listing.slug }} className="text-sm font-semibold hover:text-primary">
                      {entry.listing.title}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {entry.listing.author} · {entry.source} · acquired {new Date(entry.acquiredAt).toLocaleDateString()}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{money(entry.listing.priceCents)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button asChild variant="outline" size="sm"><Link to="/library/read/$listingId" params={{listingId:entry.listing.id}}><BookOpen />Read & download</Link></Button>
                    {receipt ? (
                      <Button asChild variant="ghost" size="sm">
                        <a href={receipt} target="_blank" rel="noopener noreferrer"><Receipt />Receipt</a>
                      </Button>
                    ) : (
                      <Button variant="ghost" size="sm" disabled><Receipt />Receipt</Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )
      ) : favourites.isPending ? (
        <p role="status" className="mt-8 border-y py-14 text-center text-muted-foreground">Loading saved books…</p>
      ) : saved.length === 0 ? (
        <div className="mt-8 border-y py-14 text-center">
          <Heart className="mx-auto mb-4 size-8 text-primary" />
          <h2 className="text-xl font-semibold">No saved books yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">Tap the heart on any book and it will wait for you here.</p>
          <Button asChild className="mt-6"><Link to="/marketplace">Explore Marketplace</Link></Button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {saved.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
        </div>
      )}
    </section>
  );
}
