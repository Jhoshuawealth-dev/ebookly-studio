import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { LISTING_SELECT, listingDTO, searchFilter } from "./marketplace";
import type { VendorProfile } from "./vendor-query";

export async function readVendorStore(input: { username: string; query: string; category: string }) {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const db = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (url, init) => { const headers = new Headers(init?.headers); if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization"); headers.set("apikey", key); return fetch(url, { ...init, headers }); } },
  });
  const profileResult = await db.from("vendor_profiles").select("user_id,username,store_name,bio,website,instagram,x_handle,banner_hue,logo_image,banner_image,created_at").eq("username", input.username).maybeSingle();
  if (profileResult.error) throw new Error("This storefront could not be loaded.");
  const r = profileResult.data;
  const profile: VendorProfile | null = r ? { userId: r.user_id, username: r.username, storeName: r.store_name, bio: r.bio, website: r.website, instagram: r.instagram, xHandle: r.x_handle, bannerHue: r.banner_hue, logoImage: r.logo_image, bannerImage: r.banner_image, createdAt: r.created_at } : null;
  let query = db.from("marketplace_listings").select(LISTING_SELECT, { count: "exact" }).eq("vendor_username", input.username).eq("status", "published");
  if (input.query) query = query.or(searchFilter(input.query));
  if (input.category) query = query.eq("category_slug", input.category);
  const result = await query.order("published_at", { ascending: false }).order("id", { ascending: false }).limit(40);
  if (result.error) throw new Error("This storefront's books could not be loaded.");
  const totalResult = await db.from("marketplace_listings").select("id", { count: "exact", head: true }).eq("vendor_username", input.username).eq("status", "published");
  if (totalResult.error) throw new Error("This storefront could not be loaded.");
  return { profile, books: (result.data ?? []).map(listingDTO), count: result.count ?? 0, total: totalResult.count ?? 0 };
}
