import { Link } from "@tanstack/react-router";
import { BookOpen, Check, Heart, ShoppingBasket, Store } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookCover } from "@/components/BookCover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { categories, categorySlug } from "@/lib/product";
import { money, previewParagraphs, ratingOf, relatedListings, uniqueBy, type Listing } from "@/lib/marketplace";
import {
  bookListingOptions,
  catalogueOptions,
  publicReviewOptions,
  relatedListingOptions,
  useCart,
  useFavourites,
  useMarketplaceActions,
} from "@/lib/marketplace-query";
import { cn } from "@/lib/utils";
import { ListingCard } from "./ListingCard";
import { RatingInput, Stars } from "./Stars";

export function BookDetail({ slug }: { slug: string }) {
  const listing = useQuery(bookListingOptions(slug));
  const book = listing.data;
  const reviews = useQuery({ ...publicReviewOptions(slug), enabled: !!book });
  const related = useQuery({ ...relatedListingOptions({ categorySlug: book?.categorySlug ?? "", excludeSlug: book?.slug ?? "" }), enabled: !!book });
  const popular = useQuery({ ...catalogueOptions({ categorySlug: "", query: "", sort: "popular", price: "all" }), enabled: !!book });
  const basket = useCart();
  const favourites = useFavourites();
  const actions = useMarketplaceActions();
  const [preview, setPreview] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  if (listing.isPending)
    return (
      <section className="site-container py-14">
        <p role="status" className="text-muted-foreground">Loading this book…</p>
      </section>
    );
  if (listing.isError || !book)
    return (
      <section className="site-container py-14">
        <h1 className="text-3xl font-bold">Book unavailable</h1>
        <p className="mt-3 text-sm text-muted-foreground">This listing is no longer published.</p>
        <Button asChild className="mt-6">
          <Link to="/marketplace">Explore Marketplace</Link>
        </Button>
      </section>
    );

  const more = relatedListings(uniqueBy([...(related.data ?? []), ...(popular.data ?? [])]), book);
  const inBasket = basket.data?.lines.some((line) => line.listing.id === book.id) ?? false;
  const saved = favourites.data?.listings.some((item) => item.id === book.id) ?? false;
  const ratingValue = ratingOf(book);
  const paragraphs = previewParagraphs(book.previewMarkdown);
  const categoryName = categories.find((name) => categorySlug(name) === book.categorySlug) ?? book.categorySlug;

  return (
    <section className="site-container py-12">
      <Link to="/marketplace" className="text-sm text-primary">← All books</Link>
      <div className="mt-8 grid gap-10 md:grid-cols-[270px_minmax(0,1fr)]">
        <BookCover title={book.title} author={book.author} hue={book.coverHue} className="mx-auto w-full max-w-[270px]" />
        <div className="min-w-0">
          <p className="eyebrow">Ebook listing</p>
          <h1 className="text-4xl font-bold">{book.title}</h1>
          {book.subtitle && <p className="mt-2 text-lg text-muted-foreground">{book.subtitle}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <Link to="/store/$username" params={{ username: book.vendorUsername }} className="text-primary">By {book.author}</Link>
            <Link to="/marketplace/category/$slug" params={{ slug: book.categorySlug }} className="text-muted-foreground hover:text-primary">{categoryName}</Link>
            <Stars value={ratingValue} />
            <span className="text-muted-foreground">{book.ratingCount} {book.ratingCount === 1 ? "review" : "reviews"}</span>
          </div>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground">{book.description}</p>
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div><dt className="text-xs text-muted-foreground">Format</dt><dd className="font-medium">Ebook</dd></div>
            {book.pages > 0 && <div><dt className="text-xs text-muted-foreground">Pages</dt><dd className="font-medium">{book.pages}</dd></div>}
            <div><dt className="text-xs text-muted-foreground">Language</dt><dd className="font-medium">English</dd></div>
          </dl>
          <p className="mt-7 text-3xl font-bold">{money(book.priceCents)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button disabled title="Checkout opens when payments are connected">
              <ShoppingBasket />Buy now
            </Button>
            <Button
              variant={inBasket ? "secondary" : "outline"}
              disabled={actions.addToBasket.isPending || actions.removeFromBasket.isPending}
              onClick={() => (inBasket ? actions.removeFromBasket.mutate(book.id) : actions.addToBasket.mutate(book.id))}
            >
              {inBasket ? <Check /> : <ShoppingBasket />}
              {inBasket ? "In your basket" : "Add to basket"}
            </Button>
            <Button variant="ghost" aria-pressed={saved} disabled={actions.saveBook.isPending} onClick={() => actions.saveBook.mutate(book.id)}>
              <Heart className={cn("size-4", saved && "fill-primary text-primary")} />
              {saved ? "Saved" : "Save"}
            </Button>
            <Button variant="outline" onClick={() => setPreview(!preview)} aria-expanded={preview}>
              <BookOpen />{preview ? "Close preview" : "Book preview"}
            </Button>
          </div>
          {!actions.signedIn && <p className="mt-3 text-xs text-muted-foreground">Sign in to save books, leave a review or keep a basket.</p>}
          {preview && (
            <div className="mt-6 border-y bg-secondary/30 p-6">
              <h2 className="font-semibold">Preview</h2>
              {paragraphs.length > 0 ? (
                <div className="mt-3 space-y-4">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index} className="text-sm leading-7 text-muted-foreground">{paragraph}</p>
                  ))}
                  <p className="text-xs text-muted-foreground">This is the author-supplied preview. The complete book is available after purchase.</p>
                </div>
              ) : (
                <p className="mt-2 text-sm leading-6 text-muted-foreground">The author has not supplied a preview for this book yet.</p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-12 grid gap-8 border-t pt-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <h2 className="text-2xl font-bold">Reader reviews</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {book.ratingCount > 0
              ? `${book.ratingCount} ${book.ratingCount === 1 ? "review" : "reviews"} · average ${ratingValue?.toFixed(1) ?? "0.0"} of 5`
              : "No reviews yet. Be the first reader to review this book."}
          </p>
          {actions.signedIn && (
            <form
              className="mt-6 space-y-3 border-y py-5"
              onSubmit={(event) => {
                event.preventDefault();
                actions.postReview.mutate({ listingId: book.id, rating, comment });
              }}
            >
              <h3 className="text-sm font-semibold">Write a review</h3>
              <div>
                <Label htmlFor="review-rating">Your rating</Label>
                <RatingInput value={rating} onChange={setRating} />
              </div>
              <div>
                <Label htmlFor="review-comment">Your review</Label>
                <Textarea
                  id="review-comment"
                  value={comment}
                  maxLength={2000}
                  rows={4}
                  placeholder="What worked, what you would tell another reader"
                  onChange={(event) => setComment(event.target.value)}
                />
              </div>
              <Button type="submit" size="sm" disabled={!rating || actions.postReview.isPending}>
                {actions.postReview.isPending ? "Saving…" : "Publish review"}
              </Button>
            </form>
          )}
          <ul className="mt-6 divide-y">
            {(reviews.data ?? []).map((review) => (
              <li key={review.id} className="py-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold">{review.reviewerName}</span>
                  <Stars value={review.rating} />
                  <span className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
                {review.comment && <p className="mt-2 text-sm leading-6 text-muted-foreground">{review.comment}</p>}
              </li>
            ))}
            {reviews.isPending && <li className="py-5 text-sm text-muted-foreground">Loading reviews…</li>}
            {!reviews.isPending && (reviews.data ?? []).length === 0 && <li className="py-5 text-sm text-muted-foreground">No reviews yet.</li>}
          </ul>
        </div>

        <aside className="h-fit space-y-4 border bg-secondary/25 p-5">
          <div className="flex items-center gap-2">
            <Store className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">About the vendor</h2>
          </div>
          <p className="text-sm text-muted-foreground">{book.author} publishes independently on Eboookly.</p>
          <Button asChild variant="outline" size="sm" className="w-full">
            <Link to="/store/$username" params={{ username: book.vendorUsername }}>Visit storefront</Link>
          </Button>
          <p className="text-xs text-muted-foreground">One standard 10% commission applies to eligible sales. The vendor keeps the rest.</p>
        </aside>
      </div>

      {more.length > 0 && (
        <>
          <h2 className="mt-14 text-2xl font-bold">More to discover</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {more.map((item: Listing) => <ListingCard key={item.id} listing={item} />)}
          </div>
        </>
      )}
    </section>
  );
}
