import { queryOptions, useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "./auth";
import { LISTING_SELECT, listingDTO, type Listing } from "./marketplace";
import type { SubmissionStatus } from "./vendor";

export interface VendorProfile {
  userId: string; username: string; storeName: string; bio: string; website: string; instagram: string; xHandle: string; bannerHue: number; logoImage: string | null; bannerImage: string | null; createdAt: string;
}
export interface Submission {
  id: string; title: string; subtitle: string; authorName: string; description: string; categorySlug: string; priceCents: number;
  coverImage: string | null; filePath: string | null; fileName: string; status: SubmissionStatus; reviewerNotes: string; wordCount: number; submittedAt: string; listingId: string | null; sourceProjectId: string;
}
type ProfileRow = { user_id: string; username: string; store_name: string; bio: string; website: string; instagram: string; x_handle: string; banner_hue: number; logo_image: string | null; banner_image: string | null; created_at: string };
const profileDTO = (r: ProfileRow): VendorProfile => ({ userId: r.user_id, username: r.username, storeName: r.store_name, bio: r.bio, website: r.website, instagram: r.instagram, xHandle: r.x_handle, bannerHue: r.banner_hue, logoImage: r.logo_image, bannerImage: r.banner_image, createdAt: r.created_at });
const PROFILE_SELECT = "user_id,username,store_name,bio,website,instagram,x_handle,banner_hue,logo_image,banner_image,created_at";
const SUBMISSION_SELECT = "id,title,subtitle,author_name,description,category_slug,price_cents,cover_image,status,reviewer_notes,word_count,submitted_at,listing_id,source_project_id,file_path,file_name";

export const publicVendorOptions = (username: string) => queryOptions({
  queryKey: ["vendor-public", username],
  queryFn: async (): Promise<VendorProfile | null> => {
    const { data, error } = await supabase.from("vendor_profiles").select(PROFILE_SELECT).eq("username", username).maybeSingle();
    if (error) return null;
    return data ? profileDTO(data) : null;
  },
  staleTime: 60_000,
});

export function useMyVendor() {
  const user = useCurrentUser();
  return useQuery({
    queryKey: ["vendor-me", user?.id ?? "signed-out"], enabled: !!user,
    queryFn: async (): Promise<VendorProfile | null> => {
      const { data, error } = await supabase.from("vendor_profiles").select(PROFILE_SELECT).eq("user_id", user!.id).maybeSingle();
      if (error) throw new Error("Could not load your storefront.");
      return data ? profileDTO(data) : null;
    },
  });
}

export function useMySubmissions() {
  const user = useCurrentUser();
  return useInfiniteQuery({
    queryKey: ["vendor-submissions", user?.id ?? "signed-out"], enabled: !!user, initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data, error, count } = await supabase.from("vendor_submissions").select(SUBMISSION_SELECT, { count: "exact" }).eq("user_id", user!.id).order("submitted_at", { ascending: false }).order("id", { ascending: false }).range(pageParam, pageParam + 19);
      if (error) throw new Error("Could not load your books.");
      const books: Submission[] = (data ?? []).map((r) => ({ id: r.id, title: r.title, subtitle: r.subtitle, authorName: r.author_name, description: r.description, categorySlug: r.category_slug, priceCents: r.price_cents, coverImage: r.cover_image, filePath: r.file_path, fileName: r.file_name, status: r.status as SubmissionStatus, reviewerNotes: r.reviewer_notes, wordCount: r.word_count, submittedAt: r.submitted_at, listingId: r.listing_id, sourceProjectId: r.source_project_id }));
      return { books, next: pageParam + books.length, total: count ?? 0 };
    },
    getNextPageParam: last => last.books.length && last.next < last.total ? last.next : undefined,
  });
}

/** Owner-readable listings include archived approved books. */
export function useMyListings() {
  const user = useCurrentUser();
  return useInfiniteQuery({
    queryKey: ["vendor-listings", user?.id ?? "signed-out"], enabled: !!user, initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data, error, count } = await supabase.from("marketplace_listings").select(`${LISTING_SELECT},status`, { count: "exact" }).eq("owner_id", user!.id).order("created_at", { ascending: false }).order("id", { ascending: false }).range(pageParam, pageParam + 19);
      if (error) throw new Error("Could not load your listings.");
      const books: (Listing & { status: string })[] = (data ?? []).map((r) => ({ ...listingDTO(r), status: r.status }));
      return { books, next: pageParam + books.length, total: count ?? 0 };
    },
    getNextPageParam: last => last.books.length && last.next < last.total ? last.next : undefined,
  });
}

export interface ProfileInput { username: string; storeName: string; bio: string; website: string; instagram: string; xHandle: string; bannerHue: number; logoImage: string | null; bannerImage: string | null }
export interface SubmissionInput { sourceProjectId: string; title: string; subtitle: string; authorName: string; description: string; categorySlug: string; priceCents: number; coverImage: string | null; previewMarkdown: string; manuscriptMarkdown: string; wordCount: number; rightsConfirmed: boolean; filePath: string | null; fileName: string }

const friendly = (message: string, fallback: string) =>
  /commercial-use export rights/i.test(message) ? "Studio books need verified Business or Creator commercial-use rights. Payments are not connected yet." :
  /handle is already taken|duplicate key.*username/i.test(message) ? "That store handle is already taken." :
  /cannot be changed/i.test(message) ? "Store handles can't be changed once claimed." :
  /no longer be changed|editorial review/i.test(message) ? "This book is already with the editorial team and can't be changed." : fallback;

export function useVendorActions() {
  const qc = useQueryClient();
  const user = useCurrentUser();
  const refresh = () => { void qc.invalidateQueries({ queryKey: ["vendor-me"] }); void qc.invalidateQueries({ queryKey: ["vendor-submissions"] }); void qc.invalidateQueries({ queryKey: ["vendor-public"] }); void qc.invalidateQueries({ queryKey: ["vendor-counts"] }); void qc.invalidateQueries({ queryKey: ["vendor-listings"] }); void qc.invalidateQueries({ queryKey: ["vendor-store"] }); void qc.invalidateQueries({ queryKey: ["marketplace"] }); void qc.invalidateQueries({ queryKey: ["marketplace-store"] }); void qc.invalidateQueries({ queryKey: ["marketplace-book"] }); };
  const need = () => { if (!user) throw new Error("Please sign in first."); return user.id; };
  return {
    saveProfile: useMutation({
      mutationFn: async ({ input, create }: { input: ProfileInput; create: boolean }) => {
        const userId = need();
        const row = { store_name: input.storeName.trim(), bio: input.bio.trim(), website: input.website.trim(), instagram: input.instagram.trim().replace(/^@/, ""), x_handle: input.xHandle.trim().replace(/^@/, ""), banner_hue: input.bannerHue, logo_image: input.logoImage, banner_image: input.bannerImage };
        const { error } = create
          ? await supabase.from("vendor_profiles").insert({ ...row, user_id: userId, username: input.username })
          : await supabase.from("vendor_profiles").update(row).eq("user_id", userId);
        if (error) throw new Error(friendly(error.message, "Could not save your storefront."));
      },
      onSuccess: (_d, v) => { refresh(); toast.success(v.create ? "Your storefront is ready." : "Storefront saved."); },
      onError: (e) => toast.error(e instanceof Error ? e.message : "Could not save your storefront."),
    }),
    submitBook: useMutation({
      mutationFn: async ({ input, id }: { input: SubmissionInput; id?: string }) => {
        const userId = need();
        const row = { source_project_id: input.sourceProjectId, title: input.title.trim(), subtitle: input.subtitle.trim(), author_name: input.authorName.trim(), description: input.description.trim(), category_slug: input.categorySlug, price_cents: input.priceCents, cover_image: input.coverImage, preview_markdown: input.previewMarkdown, manuscript_markdown: input.manuscriptMarkdown, word_count: input.wordCount, rights_confirmed: input.rightsConfirmed, file_path: input.filePath, file_name: input.fileName };
        const { error } = id
          ? await supabase.from("vendor_submissions").update({ ...row, status: "pending_review" }).eq("id", id).eq("user_id", userId)
          : await supabase.from("vendor_submissions").insert({ ...row, user_id: userId });
        if (error) throw new Error(friendly(error.message, "Could not submit this book."));
      },
      onSuccess: () => { refresh(); toast.success("Sent for editorial review."); },
      onError: (e) => toast.error(e instanceof Error ? e.message : "Could not submit this book."),
    }),
    visibility: useMutation({
      mutationFn: async ({ id, visible }: { id: string; visible: boolean }) => {
        need(); const { error } = await supabase.rpc("set_vendor_listing_visibility", { _listing_id: id, _visible: visible });
        if (error) throw new Error("Could not change this book's visibility.");
      },
      onSuccess: (_data, vars) => { refresh(); toast.success(vars.visible ? "Approved book is visible again." : "Book hidden from the marketplace."); },
      onError: (e) => toast.error(e instanceof Error ? e.message : "Could not change visibility."),
    }),
    withdraw: useMutation({
      mutationFn: async (id: string) => {
        const userId = need();
        const { error } = await supabase.from("vendor_submissions").update({ status: "withdrawn" }).eq("id", id).eq("user_id", userId);
        if (error) throw new Error(friendly(error.message, "Could not withdraw this book."));
      },
      onSuccess: () => { refresh(); toast.success("Submission withdrawn."); },
      onError: (e) => toast.error(e instanceof Error ? e.message : "Could not withdraw this book."),
    }),
  };
}

export function useVendorCounts() {
  const user = useCurrentUser();
  return useQuery({ queryKey: ["vendor-counts", user?.id ?? "signed-out"], enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("vendor_dashboard_counts");
      if (error) throw new Error("Could not load publishing totals.");
      const row = data as Record<string, number>;
      return { submitted: row["submitted"] ?? 0, pending: row["pending"] ?? 0, published: row["published"] ?? 0, sales: row["sales"] ?? 0 };
    },
  });
}
