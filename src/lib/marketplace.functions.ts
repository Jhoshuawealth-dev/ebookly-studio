import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";
import { LISTING_SELECT, listingDTO, parseRating, type CartLine, type LibraryEntry, type Review } from "./marketplace";

const listingIdInput = z.object({ listingId: z.string().uuid() });

type ListingRow = Parameters<typeof listingDTO>[0];
type ReviewRow = { id: string; reviewer_name: string; rating: number; comment: string | null; created_at: string };

/** A book may only be bought, reviewed or basketed while it is published. */
async function requirePublished(db: SupabaseClient<Database>, listingId: string) {
  const { data, error } = await db
    .from("marketplace_listings")
    .select("id,slug,title,price_cents")
    .eq("id", listingId)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw new Error("Could not reach the marketplace. Your basket is unchanged.");
  if (!data) throw new Error("This book is not available right now.");
  return data;
}

function reviewDTO(row: ReviewRow): Review {
  return { id: row.id, reviewerName: row.reviewer_name, rating: row.rating, comment: row.comment ?? "", createdAt: row.created_at };
}

export const getCart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("cart_items")
      .select(`added_at, listing:marketplace_listings(${LISTING_SELECT})`)
      .eq("user_id", context.userId)
      .order("added_at", { ascending: false });
    if (error) throw new Error("Could not load your basket.");
    const lines = (data ?? [])
      .filter((row: { listing: ListingRow | null }) => row.listing)
      .map((row: { added_at: string; listing: ListingRow }) => ({ addedAt: row.added_at, listing: listingDTO(row.listing) }));
    return { lines: lines as CartLine[] };
  });

export const addToCart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => listingIdInput.parse(input))
  .handler(async ({ data, context }) => {
    await requirePublished(context.supabase, data.listingId);
    const { error } = await context.supabase
      .from("cart_items")
      .upsert({ user_id: context.userId, listing_id: data.listingId }, { onConflict: "user_id,listing_id", ignoreDuplicates: true });
    if (error) throw new Error("Could not add this book to your basket.");
    return { added: true };
  });

export const removeFromCart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => listingIdInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("cart_items")
      .delete()
      .eq("user_id", context.userId)
      .eq("listing_id", data.listingId);
    if (error) throw new Error("Could not remove this book from your basket.");
    return { removed: true };
  });

export const clearCart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await context.supabase.from("cart_items").delete().eq("user_id", context.userId);
    if (error) throw new Error("Could not empty your basket.");
    return { cleared: true };
  });

export const getFavourites = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("favourites")
      .select(`created_at, listing:marketplace_listings(${LISTING_SELECT})`)
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error("Could not load your saved books.");
    const listings = (data ?? [])
      .filter((row: { listing: ListingRow | null }) => row.listing)
      .map((row: { listing: ListingRow }) => listingDTO(row.listing));
    return { listings };
  });

export const toggleFavourite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => listingIdInput.parse(input))
  .handler(async ({ data, context }) => {
    await requirePublished(context.supabase, data.listingId);
    const { data: existing, error: readError } = await context.supabase
      .from("favourites")
      .select("listing_id")
      .eq("user_id", context.userId)
      .eq("listing_id", data.listingId)
      .maybeSingle();
    if (readError) throw new Error("Could not reach your saved books.");
    if (existing) {
      const { error } = await context.supabase
        .from("favourites")
        .delete()
        .eq("user_id", context.userId)
        .eq("listing_id", data.listingId);
      if (error) throw new Error("Could not remove this book from your saved books.");
      return { favourite: false };
    }
    const { error } = await context.supabase
      .from("favourites")
      .insert({ user_id: context.userId, listing_id: data.listingId });
    if (error) throw new Error("Could not save this book.");
    return { favourite: true };
  });

export const getLibrary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("library_entries")
      .select(`acquired_at, source, receipt_url, listing:marketplace_listings(${LISTING_SELECT})`)
      .eq("user_id", context.userId)
      .is("revoked_at", null)
      .order("acquired_at", { ascending: false });
    if (error) throw new Error("Could not load your reading library.");
    const entries = (data ?? [])
      .filter((row: { listing: ListingRow | null }) => row.listing)
      .map(
        (row: { acquired_at: string; source: string; receipt_url: string | null; listing: ListingRow }) =>
          ({
            acquiredAt: row.acquired_at,
            source: row.source,
            receiptUrl: row.receipt_url,
            listing: listingDTO(row.listing),
          }) as LibraryEntry,
      );
    return { entries };
  });

export const submitReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ listingId: z.string().uuid(), rating: z.number(), comment: z.string().max(2000).default("") }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const rating = parseRating(data.rating);
    const comment = data.comment.trim();
    await requirePublished(context.supabase, data.listingId);
    const { data: profile } = await context.supabase.from("profiles").select("display_name").eq("id", context.userId).maybeSingle();
    const reviewerName = profile?.display_name?.trim() || (context.claims.email?.split("@")[0] ?? "A reader");
    const { error } = await context.supabase
      .from("book_reviews")
      .upsert(
        { listing_id: data.listingId, user_id: context.userId, reviewer_name: reviewerName, rating, comment },
        { onConflict: "listing_id,user_id" },
      );
    if (error) throw new Error("Could not save your review.");
    const { data: listing, error: listingError } = await context.supabase
      .from("marketplace_listings")
      .select("rating_sum,rating_count")
      .eq("id", data.listingId)
      .single();
    if (listingError) throw new Error("Your review was saved, but the rating could not be refreshed.");
    return { ratingSum: listing.rating_sum, ratingCount: listing.rating_count };
  });

export const getReviews = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => listingIdInput.parse(input))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("book_reviews")
      .select("id,reviewer_name,rating,comment,created_at")
      .eq("listing_id", data.listingId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw new Error("Could not load reviews.");
    return { reviews: (rows ?? []).map(reviewDTO) };
  });
