import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "./auth";
import {
  addToCart,
  clearCart,
  getCart,
  getFavourites,
  getLibrary,
  removeFromCart,
  submitReview,
  toggleFavourite,
} from "./marketplace.functions";
import {
  LISTING_SELECT,
  listingDTO,
  searchFilter,
  type Listing,
  type PriceFilterId,
  type Review,
  type SortId,
} from "./marketplace";

type ListingRow = Parameters<typeof listingDTO>[0];

export const catalogueOptions = ({
  categorySlug = "",
  query = "",
  sort = "popular" as SortId,
  price = "all" as PriceFilterId,
}) =>
  queryOptions({
    queryKey: ["marketplace", categorySlug, query.trim().toLowerCase(), sort, price],
    queryFn: async (): Promise<Listing[]> => {
      let db = supabase.from("marketplace_listings").select(LISTING_SELECT).eq("status", "published");
      if (categorySlug) db = db.eq("category_slug", categorySlug);
      if (query.trim()) db = db.or(searchFilter(query));
      if (price === "free") db = db.eq("price_cents", 0);
      else if (price === "under-10") db = db.lt("price_cents", 1000);
      else if (price === "10-20") db = db.gte("price_cents", 1000).lte("price_cents", 2000);
      else if (price === "over-20") db = db.gt("price_cents", 2000);
      if (sort === "newest") db = db.order("published_at", { ascending: false });
      else if (sort === "rating") db = db.order("rating_avg", { ascending: false }).order("rating_count", { ascending: false });
      else if (sort === "price-asc") db = db.order("price_cents", { ascending: true });
      else if (sort === "price-desc") db = db.order("price_cents", { ascending: false });
      else db = db.order("sales_count", { ascending: false });
      const { data, error } = await db.limit(60);
      if (error) throw new Error("The marketplace is temporarily unavailable.");
      return (data ?? []).map((row: ListingRow) => listingDTO(row));
    },
    staleTime: 30_000,
  });

export const categoriesOptions = queryOptions({
  queryKey: ["marketplace-categories"],
  queryFn: async (): Promise<{ slug: string; name: string }[]> => {
    const { data, error } = await supabase
      .from("marketplace_categories")
      .select("slug,name")
      .eq("active", true)
      .order("sort_order", { ascending: true });
    if (error) return [];
    return data ?? [];
  },
  staleTime: 300_000,
});

export const bookListingOptions = (slug: string) =>
  queryOptions({
    queryKey: ["marketplace-book", slug],
    queryFn: async (): Promise<Listing | null> => {
      const { data, error } = await supabase
        .from("marketplace_listings")
        .select(LISTING_SELECT)
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (error) throw new Error("This book could not be loaded.");
      return data ? listingDTO(data as ListingRow) : null;
    },
    staleTime: 30_000,
  });

export const relatedListingOptions = ({ categorySlug, excludeSlug }: { categorySlug: string; excludeSlug: string }) =>
  queryOptions({
    queryKey: ["marketplace-related", categorySlug, excludeSlug],
    queryFn: async (): Promise<Listing[]> => {
      const { data, error } = await supabase
        .from("marketplace_listings")
        .select(LISTING_SELECT)
        .eq("status", "published")
        .eq("category_slug", categorySlug)
        .neq("slug", excludeSlug)
        .order("sales_count", { ascending: false })
        .limit(5);
      if (error) return [];
      return (data ?? []).map((row: ListingRow) => listingDTO(row));
    },
    staleTime: 60_000,
  });

export const publicReviewOptions = (slug: string) =>
  queryOptions({
    queryKey: ["marketplace-reviews", slug],
    queryFn: async (): Promise<Review[]> => {
      const { data: listing, error } = await supabase
        .from("marketplace_listings")
        .select("id")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (error || !listing) return [];
      const { data: rows, error: reviewError } = await supabase
        .from("book_reviews")
        .select("id,reviewer_name,rating,comment,created_at")
        .eq("listing_id", listing.id)
        .order("created_at", { ascending: false })
        .limit(20);
      if (reviewError) return [];
      return (rows ?? []).map((row: { id: string; reviewer_name: string; rating: number; comment: string | null; created_at: string }) => ({
        id: row.id,
        reviewerName: row.reviewer_name,
        rating: row.rating,
        comment: row.comment ?? "",
        createdAt: row.created_at,
      }));
    },
    staleTime: 30_000,
  });

export const vendorListingOptions = (username: string) =>
  queryOptions({
    queryKey: ["marketplace-store", username],
    queryFn: async (): Promise<Listing[]> => {
      const { data, error } = await supabase
        .from("marketplace_listings")
        .select(LISTING_SELECT)
        .eq("status", "published")
        .eq("vendor_username", username)
        .order("published_at", { ascending: false })
        .limit(40);
      if (error) return [];
      return (data ?? []).map((row: ListingRow) => listingDTO(row));
    },
    staleTime: 60_000,
  });

export const cartOptions = (userId: string) =>
  queryOptions({
    queryKey: ["cart", userId],
    queryFn: () => getCart(),
    staleTime: 10_000,
  });

export const favouriteOptions = (userId: string) =>
  queryOptions({
    queryKey: ["favourites", userId],
    queryFn: () => getFavourites(),
    staleTime: 10_000,
  });

export const libraryOptions = (userId: string) =>
  queryOptions({
    queryKey: ["library", userId],
    queryFn: () => getLibrary(),
    staleTime: 10_000,
  });

export function useCart() {
  const user = useCurrentUser();
  return useQuery({ ...cartOptions(user?.id ?? "signed-out"), enabled: !!user });
}

export function useFavourites() {
  const user = useCurrentUser();
  return useQuery({ ...favouriteOptions(user?.id ?? "signed-out"), enabled: !!user });
}

export function useLibrary() {
  const user = useCurrentUser();
  return useQuery({ ...libraryOptions(user?.id ?? "signed-out"), enabled: !!user });
}

export function useMarketplaceActions() {
  const queryClient = useQueryClient();
  const user = useCurrentUser();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["cart"] });
    void queryClient.invalidateQueries({ queryKey: ["favourites"] });
    void queryClient.invalidateQueries({ queryKey: ["library"] });
    void queryClient.invalidateQueries({ queryKey: ["marketplace-reviews"] });
    void queryClient.invalidateQueries({ queryKey: ["marketplace-book"] });
  };
  const fail = (message: string) => (error: unknown) =>
    toast.error(error instanceof Error ? error.message : message);

  return {
    addToBasket: useMutation({
      mutationFn: (listingId: string) => addToCart({ data: { listingId } }),
      onSuccess: () => {
        refresh();
        toast.success("Added to your basket.");
      },
      onError: fail("Could not add this book to your basket."),
    }),
    removeFromBasket: useMutation({
      mutationFn: (listingId: string) => removeFromCart({ data: { listingId } }),
      onSuccess: refresh,
      onError: fail("Could not remove this book from your basket."),
    }),
    emptyBasket: useMutation({
      mutationFn: () => clearCart(),
      onSuccess: refresh,
      onError: fail("Could not empty your basket."),
    }),
    saveBook: useMutation({
      mutationFn: (listingId: string) => toggleFavourite({ data: { listingId } }),
      onSuccess: (result) => {
        refresh();
        toast.success(result.favourite ? "Saved to your reading library." : "Removed from your saved books.");
      },
      onError: fail("Could not save this book."),
    }),
    postReview: useMutation({
      mutationFn: (input: { listingId: string; rating: number; comment: string }) => submitReview({ data: input }),
      onSuccess: () => {
        refresh();
        toast.success("Thanks — your review is published.");
      },
      onError: fail("Could not save your review."),
    }),
    signedIn: !!user,
  };
}
