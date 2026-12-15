import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "./auth";
import { LISTING_SELECT, listingDTO, type Listing } from "./marketplace";
import type { SubmissionStatus } from "./vendor";

export interface VendorProfile {
  userId: string; username: string; storeName: string; bio: string; website: string; instagram: string; xHandle: string; bannerHue: number; createdAt: string;
}
export interface Submission {
  id: string; title: string; subtitle: string; authorName: string; description: string; categorySlug: string; priceCents: number;
  coverImage: string | null; status: SubmissionStatus; reviewerNotes: string; wordCount: number; submittedAt: string; listingId: string | null; sourceProjectId: string;
}
type ProfileRow = { user_id: string; username: string; store_name: string; bio: string; website: string; instagram: string; x_handle: string; banner_hue: number; created_at: string };
const profileDTO = (r: ProfileRow): VendorProfile => ({ userId: r.user_id, username: r.username, storeName: r.store_name, bio: r.bio, website: r.website, instagram: r.instagram, xHandle: r.x_handle, bannerHue: r.banner_hue, createdAt: r.created_at });
const PROFILE_SELECT = "user_id,username,store_name,bio,website,instagram,x_handle,banner_hue,created_at";
const SUBMISSION_SELECT = "id,title,subtitle,author_name,description,category_slug,price_cents,cover_image,status,reviewer_notes,word_count,submitted_at,listing_id,source_project_id";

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
  return useQuery({
    queryKey: ["vendor-submissions", user?.id ?? "signed-out"], enabled: !!user,
    queryFn: async (): Promise<Submission[]> => {
      const { data, error } = await supabase.from("vendor_submissions").select(SUBMISSION_SELECT).eq("user_id", user!.id).order("submitted_at", { ascending: false }).limit(100);
      if (error) throw new Error("Could not load your books.");
      return (data ?? []).map((r) => ({ id: r.id, title: r.title, subtitle: r.subtitle, authorName: r.author_name, description: r.description, categorySlug: r.category_slug, priceCents: r.price_cents, coverImage: r.cover_image, status: r.status as SubmissionStatus, reviewerNotes: r.reviewer_notes, wordCount: r.word_count, submittedAt: r.submitted_at, listingId: r.listing_id, sourceProjectId: r.source_project_id }));
    },
  });
}

/** Published listings owned by the signed-in vendor (created only by editorial approval). */
export function useMyListings() {
  const user = useCurrentUser();
  return useQuery({
    queryKey: ["vendor-listings", user?.id ?? "signed-out"], enabled: !!user,
    queryFn: async (): Promise<Listing[]> => {
      const { data, error } = await supabase.from("marketplace_listings").select(LISTING_SELECT).eq("owner_id", user!.id).order("published_at", { ascending: false }).limit(100);
      if (error) throw new Error("Could not load your listings.");
      return (data ?? []).map((r) => listingDTO(r));
    },
  });
}

export interface ProfileInput { username: string; storeName: string; bio: string; website: string; instagram: string; xHandle: string; bannerHue: number }
export interface SubmissionInput { sourceProjectId: string; title: string; subtitle: string; authorName: string; description: string; categorySlug: string; priceCents: number; coverImage: string | null; previewMarkdown: string; manuscriptMarkdown: string; wordCount: number; rightsConfirmed: boolean }

const friendly = (message: string, fallback: string) =>
  /handle is already taken|duplicate key.*username/i.test(message) ? "That store handle is already taken." :
  /cannot be changed/i.test(message) ? "Store handles can't be changed once claimed." :
  /no longer be changed|editorial review/i.test(message) ? "This book is already with the editorial team and can't be changed." : fallback;

export function useVendorActions() {
  const qc = useQueryClient();
  const user = useCurrentUser();
  const refresh = () => { void qc.invalidateQueries({ queryKey: ["vendor-me"] }); void qc.invalidateQueries({ queryKey: ["vendor-submissions"] }); void qc.invalidateQueries({ queryKey: ["vendor-public"] }); };
  const need = () => { if (!user) throw new Error("Please sign in first."); return user.id; };
  return {
    saveProfile: useMutation({
      mutationFn: async ({ input, create }: { input: ProfileInput; create: boolean }) => {
        const userId = need();
        const row = { store_name: input.storeName.trim(), bio: input.bio.trim(), website: input.website.trim(), instagram: input.instagram.trim().replace(/^@/, ""), x_handle: input.xHandle.trim().replace(/^@/, ""), banner_hue: input.bannerHue };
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
        const row = { source_project_id: input.sourceProjectId, title: input.title.trim(), subtitle: input.subtitle.trim(), author_name: input.authorName.trim(), description: input.description.trim(), category_slug: input.categorySlug, price_cents: input.priceCents, cover_image: input.coverImage, preview_markdown: input.previewMarkdown, manuscript_markdown: input.manuscriptMarkdown, word_count: input.wordCount, rights_confirmed: input.rightsConfirmed };
        const { error } = id
          ? await supabase.from("vendor_submissions").update({ ...row, status: "pending_review" }).eq("id", id).eq("user_id", userId)
          : await supabase.from("vendor_submissions").insert({ ...row, user_id: userId });
        if (error) throw new Error(friendly(error.message, "Could not submit this book."));
      },
      onSuccess: () => { refresh(); toast.success("Sent for editorial review."); },
      onError: (e) => toast.error(e instanceof Error ? e.message : "Could not submit this book."),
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
