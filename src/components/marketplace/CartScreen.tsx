import { Link } from "@tanstack/react-router";
import { ShoppingBasket, Trash2 } from "lucide-react";
import { BookCover } from "@/components/BookCover";
import { Button } from "@/components/ui/button";
import { cartTotalCents, groupByVendor, money } from "@/lib/marketplace";
import { useCart, useMarketplaceActions } from "@/lib/marketplace-query";

export function CartScreen() {
  const basket = useCart();
  const actions = useMarketplaceActions();

  if (!actions.signedIn)
    return (
      <section className="site-container py-14">
        <h1 className="text-3xl font-bold">Your basket</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
          Sign in to keep a basket of books. You do not need a creation subscription to buy ebooks.
        </p>
        <div className="mt-6 flex gap-3">
          <Button asChild><Link to="/signin">Sign in</Link></Button>
          <Button asChild variant="outline"><Link to="/marketplace">Explore Marketplace</Link></Button>
        </div>
      </section>
    );

  const lines = basket.data?.lines ?? [];
  const total = cartTotalCents(lines);

  return (
    <section className="site-container py-12">
      <p className="eyebrow">Eboookly Marketplace</p>
      <h1 className="text-4xl font-bold">Your basket</h1>
      <p className="mt-3 text-sm text-muted-foreground">A basket can hold books from several vendors at once.</p>

      {basket.isPending ? (
        <p role="status" className="mt-10 border-y py-14 text-center text-muted-foreground">Loading your basket…</p>
      ) : lines.length === 0 ? (
        <div className="mt-10 border-y py-14 text-center">
          <ShoppingBasket className="mx-auto mb-4 size-8 text-primary" />
          <h2 className="text-xl font-semibold">Your basket is empty</h2>
          <p className="mt-2 text-sm text-muted-foreground">Add a book from the marketplace and it will wait for you here.</p>
          <Button asChild className="mt-6"><Link to="/marketplace">Explore Marketplace</Link></Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-8">
            {groupByVendor(lines).map((group) => (
              <div key={group.vendor}>
                <h2 className="text-sm font-semibold">
                  <Link to="/store/$username" params={{ username: group.vendor }} className="text-primary hover:underline">
                    {group.lines[0]?.listing.author ?? group.vendor}
                  </Link>
                </h2>
                <ul className="mt-4 divide-y">
                  {group.lines.map((line) => (
                    <li key={line.listing.id} className="flex gap-4 py-4">
                      <BookCover title={line.listing.title} author={line.listing.author} hue={line.listing.coverHue} coverUrl={line.listing.coverUrl} className="w-16 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <Link to="/book/$slug" params={{ slug: line.listing.slug }} className="text-sm font-semibold hover:text-primary">
                          {line.listing.title}
                        </Link>
                        <p className="mt-1 text-xs text-muted-foreground">{line.listing.author} · Ebook</p>
                        <p className="mt-2 text-sm font-semibold">{money(line.listing.priceCents)}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${line.listing.title} from your basket`}
                        disabled={actions.removeFromBasket.isPending}
                        onClick={() => actions.removeFromBasket.mutate(line.listing.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <aside className="h-fit space-y-4 border bg-secondary/25 p-5">
            <h2 className="text-sm font-semibold">Basket total</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Books</dt><dd>{lines.length}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{money(total)}</dd></div>
              <div className="flex justify-between border-t pt-2 font-semibold"><dt>Total</dt><dd>{money(total)}</dd></div>
            </dl>
            <p className="text-xs leading-5 text-muted-foreground">
              Checkout opens when payments are connected. Prices, taxes and the final total are shown then.
            </p>
            <Button asChild className="w-full"><Link to="/checkout"><ShoppingBasket />Review books</Link></Button>
            <Button variant="ghost" size="sm" className="w-full" disabled={actions.emptyBasket.isPending} onClick={() => actions.emptyBasket.mutate()}>
              Empty basket
            </Button>
            <Button asChild variant="link" size="sm" className="w-full justify-center px-0">
              <Link to="/marketplace">Keep browsing</Link>
            </Button>
          </aside>
        </div>
      )}
    </section>
  );
}
