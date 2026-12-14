import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories, categorySlug } from "@/lib/product";
import { PRICE_FILTERS, SORT_OPTIONS, type PriceFilterId, type SortId } from "@/lib/marketplace";
import { catalogueOptions, categoriesOptions } from "@/lib/marketplace-query";
import { ListingCard } from "./ListingCard";

export function MarketplaceBrowser({ category }: { category?: string }) {
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortId>("popular");
  const [price, setPrice] = useState<PriceFilterId>("all");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(term), 250);
    return () => clearTimeout(timer);
  }, [term]);

  const catalogue = useQuery(catalogueOptions({ categorySlug: category ?? "", query, sort, price }));
  const savedCategories = useQuery(categoriesOptions);
  const list = savedCategories.data?.length ? savedCategories.data : categories.map((name) => ({ slug: categorySlug(name), name }));
  const categoryName = list.find((item) => item.slug === category)?.name;
  const books = catalogue.data ?? [];

  return (
    <section className="site-container py-12">
      <p className="eyebrow">Eboookly Marketplace</p>
      <h1 className="text-4xl font-bold md:text-5xl">{category ? categoryName ?? "Category not found" : "Find your next chapter."}</h1>
      <p className="mt-4 text-sm text-muted-foreground">
        Independent authors and publishers. {category ? `Ebooks in ${categoryName ?? "this category"}.` : "Browse every category, or search by title, author or keyword."}
      </p>

      <div className="relative mt-8 max-w-xl">
        <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
        <Input
          aria-label="Search books"
          placeholder="Search by title, author or keyword"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          className="h-11 pl-10"
        />
      </div>

      <nav className="mt-5 flex flex-wrap gap-2" aria-label="Book categories">
        <Button asChild variant={!category ? "secondary" : "ghost"} size="sm">
          <Link to="/marketplace">All books</Link>
        </Button>
        {list.map((item) => (
          <Button key={item.slug} asChild variant={item.slug === category ? "secondary" : "ghost"} size="sm">
            <Link to="/marketplace/category/$slug" params={{ slug: item.slug }}>
              {item.name}
            </Link>
          </Button>
        ))}
      </nav>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-b pb-5">
        <h2 className="text-2xl font-bold">
          {books.length > 0 ? `${books.length} ${books.length === 1 ? "book" : "books"}` : "No books yet"}
        </h2>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs text-muted-foreground">
            Price
            <select
              className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm text-foreground"
              value={price}
              onChange={(event) => setPrice(event.target.value as PriceFilterId)}
            >
              {PRICE_FILTERS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-muted-foreground">
            Sort by
            <select
              className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm text-foreground"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortId)}
            >
              {SORT_OPTIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {catalogue.isPending ? (
        <p role="status" className="border-b py-14 text-center text-muted-foreground">
          Loading books…
        </p>
      ) : catalogue.isError ? (
        <p role="status" className="border-b py-14 text-center text-muted-foreground">
          {catalogue.error instanceof Error ? catalogue.error.message : "The marketplace is temporarily unavailable."}
        </p>
      ) : books.length === 0 ? (
        <p role="status" className="border-b py-14 text-center text-muted-foreground">
          No books match this search yet. Try another word, or clear the price filter.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {books.map((book, index) => (
            <ListingCard key={book.id} listing={book} priority={index === 0} />
          ))}
        </div>
      )}

      <div className="mt-12 flex flex-col justify-between gap-4 border-y bg-secondary/30 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold">Your book belongs here.</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sell existing ebooks without a creation subscription. One standard 10% eligible commission.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/vendor">
            Explore selling
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
