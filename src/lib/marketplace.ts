import { MARKETPLACE_COMMISSION_PERCENT } from "./product";

/** Reader-facing marketplace rules. Pure, browser-safe and SSR-safe. */

export interface Listing {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  vendorUsername: string;
  description: string;
  categorySlug: string;
  priceCents: number;
  coverHue: number;
  coverUrl: string | null;
  previewMarkdown: string;
  pages: number;
  salesCount: number;
  ratingSum: number;
  ratingCount: number;
  publishedAt: string | null;
}

export interface Review {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CartLine {
  addedAt: string;
  listing: Listing;
}

export interface LibraryEntry {
  acquiredAt: string;
  source: string;
  receiptUrl: string | null;
  listing: Listing;
}

/** Marketplace buyers never need a creation subscription to purchase a book. */
export const REQUIRES_CREATION_SUBSCRIPTION_TO_BUY = false;

export const LISTING_SELECT =
  "id,slug,title,subtitle,author,vendor_username,description,category_slug,price_cents,cover_hue,cover_url,preview_markdown,pages,sales_count,rating_sum,rating_count,published_at";

type ListingRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  author: string;
  vendor_username: string;
  description: string | null;
  category_slug: string;
  price_cents: number;
  cover_hue: number;
  cover_url: string | null;
  preview_markdown: string | null;
  pages: number | null;
  sales_count: number | null;
  rating_sum: number | null;
  rating_count: number | null;
  published_at: string | null;
};

export function listingDTO(row: ListingRow): Listing {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? "",
    author: row.author,
    vendorUsername: row.vendor_username,
    description: row.description ?? "",
    categorySlug: row.category_slug,
    priceCents: row.price_cents,
    coverHue: row.cover_hue,
    coverUrl: row.cover_url,
    previewMarkdown: row.preview_markdown ?? "",
    pages: row.pages ?? 0,
    salesCount: row.sales_count ?? 0,
    ratingSum: row.rating_sum ?? 0,
    ratingCount: row.rating_count ?? 0,
    publishedAt: row.published_at,
  };
}

export const SORT_OPTIONS = [
  { id: "popular", label: "Most popular" },
  { id: "newest", label: "Newest" },
  { id: "rating", label: "Top rated" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
] as const;
export type SortId = (typeof SORT_OPTIONS)[number]["id"];

export const PRICE_FILTERS = [
  { id: "all", label: "Any price" },
  { id: "free", label: "Free" },
  { id: "under-10", label: "Under $10" },
  { id: "10-20", label: "$10 to $20" },
  { id: "over-20", label: "Over $20" },
] as const;
export type PriceFilterId = (typeof PRICE_FILTERS)[number]["id"];

export function money(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const value = Math.abs(Math.round(cents));
  return `${sign}$${Math.floor(value / 100)}.${String(value % 100).padStart(2, "0")}`;
}

export function ratingOf(listing: Pick<Listing, "ratingSum" | "ratingCount">): number | null {
  if (listing.ratingCount <= 0) return null;
  return Math.round((listing.ratingSum / listing.ratingCount) * 10) / 10;
}

/** One standard commission on every eligible sale; the vendor keeps the rest. */
export function commissionCents(grossCents: number): number {
  return Math.round((grossCents * MARKETPLACE_COMMISSION_PERCENT) / 100);
}

export function vendorShareCents(grossCents: number): number {
  return grossCents - commissionCents(grossCents);
}

export function cartTotalCents(lines: readonly { listing: Pick<Listing, "priceCents"> }[]): number {
  return lines.reduce((total, line) => total + line.listing.priceCents, 0);
}

/** A reader may rate a book with one whole star between 1 and 5. */
export function parseRating(value: number): number {
  if (!Number.isInteger(value) || value < 1 || value > 5) throw new Error("Choose a rating between 1 and 5 stars.");
  return value;
}

export function searchFilter(term: string): string {
  const safe = term.replace(/[,()%_\\]/g, " ").replace(/\s+/g, " ").trim();
  return ["title", "author", "description"].map((column) => `${column}.ilike.%${safe}%`).join(",");
}

export function matchesQuery(listing: Listing, term: string): boolean {
  const needle = term.trim().toLowerCase();
  if (!needle) return true;
  return `${listing.title} ${listing.author} ${listing.subtitle} ${listing.description}`.toLowerCase().includes(needle);
}

export function priceFilterMatches(cents: number, filter: PriceFilterId): boolean {
  if (filter === "all") return true;
  if (filter === "free") return cents === 0;
  if (filter === "under-10") return cents < 1000;
  if (filter === "10-20") return cents >= 1000 && cents <= 2000;
  return cents > 2000;
}

export function sortListings<T extends Listing>(listings: T[], sort: SortId): T[] {
  const copy = [...listings];
  if (sort === "newest") return copy.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  if (sort === "rating") return copy.sort((a, b) => (ratingOf(b) ?? 0) - (ratingOf(a) ?? 0) || b.ratingCount - a.ratingCount);
  if (sort === "price-asc") return copy.sort((a, b) => a.priceCents - b.priceCents);
  if (sort === "price-desc") return copy.sort((a, b) => b.priceCents - a.priceCents);
  return copy.sort((a, b) => b.salesCount - a.salesCount);
}

export function filterListings(
  listings: Listing[],
  { query = "", categorySlug = "", price = "all", sort = "popular" }: { query?: string; categorySlug?: string; price?: PriceFilterId; sort?: SortId },
): Listing[] {
  const filtered = listings.filter(
    (listing) =>
      (!categorySlug || listing.categorySlug === categorySlug) &&
      priceFilterMatches(listing.priceCents, price) &&
      matchesQuery(listing, query),
  );
  return sortListings(filtered, sort);
}

/** Preview text is shown as plain paragraphs, never as HTML. */
export function previewParagraphs(markdown: string): string[] {
  return markdown
    .split(/\n\s*\n/)
    .map((block) => block.replace(/^#+\s*/, "").replace(/\*+/g, "").trim())
    .filter(Boolean);
}

export function uniqueBy(listings: Listing[]): Listing[] {
  const seen = new Map<string, Listing>();
  for (const listing of listings) if (!seen.has(listing.id)) seen.set(listing.id, listing);
  return [...seen.values()];
}

export function relatedListings(all: Listing[], current: Listing, limit = 4): Listing[] {
  const sameCategory = all.filter((listing) => listing.slug !== current.slug && listing.categorySlug === current.categorySlug);
  const others = all.filter((listing) => listing.slug !== current.slug && listing.categorySlug !== current.categorySlug);
  return [...sameCategory, ...others].slice(0, limit);
}

export function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Group basket lines by vendor so a multi-vendor basket reads clearly. */
export function groupByVendor(lines: CartLine[]): { vendor: string; lines: CartLine[] }[] {
  const groups = new Map<string, CartLine[]>();
  for (const line of lines) {
    const existing = groups.get(line.listing.vendorUsername);
    if (existing) existing.push(line);
    else groups.set(line.listing.vendorUsername, [line]);
  }
  return [...groups.entries()].map(([vendor, vendorLines]) => ({ vendor, lines: vendorLines }));
}
