import { describe, expect, it } from "vitest";
import { categories, categorySlug, MARKETPLACE_COMMISSION_PERCENT } from "@/lib/product";
import {
  REQUIRES_CREATION_SUBSCRIPTION_TO_BUY,
  cartTotalCents,
  commissionCents,
  filterListings,
  groupByVendor,
  matchesQuery,
  money,
  parseRating,
  previewParagraphs,
  priceFilterMatches,
  ratingOf,
  relatedListings,
  searchFilter,
  sortListings,
  titleFromSlug,
  uniqueBy,
  vendorShareCents,
  type CartLine,
  type Listing,
} from "@/lib/marketplace";

function listing(over: Partial<Listing> = {}): Listing {
  return {
    id: over.id ?? "11111111-1111-4111-8111-111111111111",
    slug: over.slug ?? "quiet-leadership",
    title: over.title ?? "Quiet Leadership",
    subtitle: over.subtitle ?? "",
    author: over.author ?? "Daniel Ferro",
    vendorUsername: over.vendorUsername ?? "daniel-ferro",
    description: over.description ?? "Leading with intention.",
    categorySlug: over.categorySlug ?? "business",
    priceCents: over.priceCents ?? 1200,
    coverHue: over.coverHue ?? 250,
    coverUrl: over.coverUrl ?? null,
    previewMarkdown: over.previewMarkdown ?? "First paragraph.\n\nSecond paragraph.",
    pages: over.pages ?? 184,
    salesCount: over.salesCount ?? 10,
    ratingSum: over.ratingSum ?? 0,
    ratingCount: over.ratingCount ?? 0,
    publishedAt: over.publishedAt ?? "2026-08-02T11:30:00.000Z",
  };
}

const line = (over: Partial<Listing> = {}): CartLine => ({ addedAt: "2026-12-01T10:00:00.000Z", listing: listing(over) });

describe("Marketplace categories", () => {
  it("offers the ten categories named in the specification, in order", () => {
    expect(categories).toEqual([
      "Business", "Technology", "Education", "Health and wellness", "Finance",
      "Self-development", "Fiction", "Lifestyle", "Marketing", "Religion and spirituality",
    ]);
  });
  it("uses url slugs that match the seeded category records", () => {
    expect(categorySlug("Health and wellness")).toBe("health-and-wellness");
    expect(categorySlug("Religion and spirituality")).toBe("religion-and-spirituality");
  });
});

describe("Marketplace prices and commission", () => {
  it("shows a price in dollars and cents", () => {
    expect(money(1200)).toBe("$12.00");
    expect(money(999)).toBe("$9.99");
    expect(money(0)).toBe("$0.00");
  });
  it("charges one standard 10% commission on an eligible sale", () => {
    expect(MARKETPLACE_COMMISSION_PERCENT).toBe(10);
    expect(commissionCents(1000)).toBe(100);
    expect(vendorShareCents(1000)).toBe(900);
  });
  it("adds basket lines from several vendors into one total", () => {
    const basket = [line({ priceCents: 799 }), line({ priceCents: 1200, id: "22222222-2222-4222-8222-222222222222" })];
    expect(cartTotalCents(basket)).toBe(1999);
  });
  it("groups a multi-vendor basket by storefront", () => {
    const basket = [line({ vendorUsername: "amara-osei" }), line({ vendorUsername: "daniel-ferro", id: "33333333-3333-4333-8333-333333333333" })];
    expect(groupByVendor(basket).map((group) => group.vendor)).toEqual(["amara-osei", "daniel-ferro"]);
  });
  it("does not require a creation subscription to buy a book", () => {
    expect(REQUIRES_CREATION_SUBSCRIPTION_TO_BUY).toBe(false);
  });
});

describe("Marketplace ratings and reviews", () => {
  it("has no average before the first review", () => {
    expect(ratingOf({ ratingSum: 0, ratingCount: 0 })).toBeNull();
  });
  it("averages reader ratings to one decimal", () => {
    expect(ratingOf({ ratingSum: 9, ratingCount: 2 })).toBe(4.5);
  });
  it("accepts one whole star between 1 and 5", () => {
    expect(parseRating(4)).toBe(4);
    expect(() => parseRating(0)).toThrow("Choose a rating between 1 and 5 stars.");
    expect(() => parseRating(6)).toThrow("Choose a rating between 1 and 5 stars.");
    expect(() => parseRating(3.5)).toThrow("Choose a rating between 1 and 5 stars.");
  });
});

describe("Marketplace browsing", () => {
  const books = [
    listing({ id: "a1", slug: "a", title: "Quiet Leadership", author: "Daniel Ferro", priceCents: 1200, salesCount: 980, categorySlug: "business" }),
    listing({ id: "a2", slug: "b", title: "The Balcony Garden", author: "Amara Osei", priceCents: 799, salesCount: 412, categorySlug: "lifestyle" }),
    listing({ id: "a3", slug: "c", title: "Free Sample", author: "Grace Mensah", priceCents: 0, salesCount: 5, categorySlug: "finance" }),
  ];

  it("searches title, author and description without case", () => {
    expect(matchesQuery(books[0]!, "quiet")).toBe(true);
    expect(matchesQuery(books[0]!, "FERRO")).toBe(true);
    expect(matchesQuery(books[0]!, "intention")).toBe(true);
    expect(matchesQuery(books[0]!, "garden")).toBe(false);
  });
  it("keeps search wildcards out of the database filter", () => {
    expect(searchFilter("a,b%_c")).toBe("title.ilike.%a b c%,author.ilike.%a b c%,description.ilike.%a b c%");
  });
  it("filters by price band", () => {
    expect(priceFilterMatches(0, "free")).toBe(true);
    expect(priceFilterMatches(999, "under-10")).toBe(true);
    expect(priceFilterMatches(1000, "under-10")).toBe(false);
    expect(priceFilterMatches(1000, "10-20")).toBe(true);
    expect(priceFilterMatches(2001, "over-20")).toBe(true);
  });
  it("sorts by popularity, price and rating", () => {
    expect(sortListings(books, "popular").map((book) => book.slug)).toEqual(["a", "b", "c"]);
    expect(sortListings(books, "price-asc").map((book) => book.slug)).toEqual(["c", "b", "a"]);
    expect(sortListings(books, "price-desc").map((book) => book.slug)).toEqual(["a", "b", "c"]);
    expect(sortListings(books, "rating").map((book) => book.slug)).toEqual(["a", "b", "c"]);
  });
  it("combines category, price and search in one browse", () => {
    expect(filterListings(books, { categorySlug: "business", query: "quiet" }).map((book) => book.slug)).toEqual(["a"]);
    expect(filterListings(books, { price: "free" }).map((book) => book.slug)).toEqual(["c"]);
    expect(filterListings(books, { query: "nobody" })).toEqual([]);
  });
  it("shows related books from the same category first, without repeats", () => {
    const current = listing({ id: "a1", slug: "a", categorySlug: "business" });
    const pool = uniqueBy([
      listing({ id: "b1", slug: "b", categorySlug: "business" }),
      listing({ id: "b1", slug: "b", categorySlug: "business" }),
      listing({ id: "c1", slug: "c", categorySlug: "lifestyle" }),
      current,
    ]);
    expect(relatedListings(pool, current, 2).map((book) => book.slug)).toEqual(["b", "c"]);
  });
});

describe("Marketplace book pages", () => {
  it("renders the author preview as plain paragraphs", () => {
    expect(previewParagraphs("# Opening\n\nFirst paragraph.\n\nSecond paragraph.")).toEqual(["Opening", "First paragraph.", "Second paragraph."]);
  });
  it("turns a listing url into a readable title", () => {
    expect(titleFromSlug("the-balcony-garden")).toBe("The Balcony Garden");
  });
});
