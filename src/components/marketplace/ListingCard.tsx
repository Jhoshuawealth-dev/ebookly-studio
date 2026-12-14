import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBasket } from "lucide-react";
import { BookCover } from "@/components/BookCover";
import { Button } from "@/components/ui/button";
import { money, ratingOf, type Listing } from "@/lib/marketplace";
import { useCart, useFavourites, useMarketplaceActions } from "@/lib/marketplace-query";
import { cn } from "@/lib/utils";
import { Stars } from "./Stars";

export function ListingCard({ listing, className = "", priority = false }: { listing: Listing; className?: string; priority?: boolean }) {
  const cart = useCart();
  const favourites = useFavourites();
  const actions = useMarketplaceActions();
  const inBasket = cart.data?.lines.some((line) => line.listing.id === listing.id) ?? false;
  const saved = favourites.data?.listings.some((item) => item.id === listing.id) ?? false;

  return (
    <article className={cn("group flex flex-col", className)}>
      <Link to="/book/$slug" params={{ slug: listing.slug }} aria-label={`View ${listing.title}`} className="block">
        <BookCover title={listing.title} author={listing.author} hue={listing.coverHue} coverUrl={listing.coverUrl} priority={priority} className="transition-transform group-hover:-translate-y-1" />
      </Link>
      {listing.description.includes("fictional demonstration edition") && <p className="mt-3 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Sample edition</p>}
      <h3 className="mt-4 text-sm font-semibold leading-snug">
        <Link to="/book/$slug" params={{ slug: listing.slug }} className="hover:text-primary">
          {listing.title}
        </Link>
      </h3>
      <Link to="/store/$username" params={{ username: listing.vendorUsername }} className="mt-1 block text-xs text-muted-foreground hover:text-primary">
        {listing.author}
      </Link>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">{money(listing.priceCents)}</span>
        <Stars value={ratingOf(listing)} />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Button
          size="sm"
          variant={inBasket ? "secondary" : "outline"}
          className="flex-1"
          disabled={actions.addToBasket.isPending || actions.removeFromBasket.isPending}
          onClick={() => (inBasket ? actions.removeFromBasket.mutate(listing.id) : actions.addToBasket.mutate(listing.id))}
        >
          <ShoppingBasket className="size-4" />
          {inBasket ? "In basket" : "Add"}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label={saved ? `Remove ${listing.title} from saved books` : `Save ${listing.title}`}
          aria-pressed={saved}
          disabled={actions.saveBook.isPending}
          onClick={() => actions.saveBook.mutate(listing.id)}
        >
          <Heart className={cn("size-4", saved && "fill-primary text-primary")} />
        </Button>
      </div>
    </article>
  );
}
