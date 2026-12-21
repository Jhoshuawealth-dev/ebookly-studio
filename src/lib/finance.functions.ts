import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { financeSummarySchema, PAYMENT_AVAILABILITY } from "./finance";
import { safeReceiptUrl } from "./billing";

const pageInput = z.object({ offset: z.number().int().min(0).max(1000000).default(0) });
export const getVendorFinance = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("vendor_finance_summary");
    if (error) throw new Error("Could not load your financial totals.");
    return financeSummarySchema.parse(data);
  });
export const getFinancialEntries = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(input => pageInput.parse(input))
  .handler(async ({ context, data }) => {
    const { data: entries, error, count } = await context.supabase.from("vendor_financial_entries")
      .select("id,kind,currency,gross_cents,commission_cents,vendor_cents,available_at,created_at,order_item_id,withdrawal_id,item:marketplace_order_items(title,order_id)", { count: "exact" })
      .eq("vendor_id", context.userId).order("created_at", { ascending: false }).order("id", { ascending: false }).range(data.offset, data.offset + 19);
    if (error) throw new Error("Could not load your financial history.");
    return { entries, nextOffset: data.offset + entries.length < (count ?? 0) ? data.offset + entries.length : null };
  });
export const getReaderOrders = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(input => pageInput.parse(input))
  .handler(async ({ context, data }) => {
    const { data: orders, error, count } = await context.supabase.from("marketplace_orders")
      .select("id,status,currency,subtotal_cents,tax_cents,total_cents,receipt_url,created_at", { count: "exact" })
      .eq("buyer_id", context.userId).order("created_at", { ascending: false }).order("id", { ascending: false }).range(data.offset, data.offset + 19);
    if (error) throw new Error("Could not load your orders.");
    return { orders: orders.map(order => ({ ...order, receipt_url: safeReceiptUrl(order.receipt_url) })), nextOffset: data.offset + orders.length < (count ?? 0) ? data.offset + orders.length : null };
  });
export const getWithdrawals = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(input => pageInput.parse(input))
  .handler(async ({ context, data }) => {
    const { data: withdrawals, error, count } = await context.supabase.from("vendor_withdrawals")
      .select("id,amount_cents,currency,status,note,created_at", { count: "exact" }).eq("vendor_id", context.userId)
      .order("created_at", { ascending: false }).order("id", { ascending: false }).range(data.offset, data.offset + 19);
    if (error) throw new Error("Could not load your withdrawal history.");
    return { withdrawals, nextOffset: data.offset + withdrawals.length < (count ?? 0) ? data.offset + withdrawals.length : null };
  });
export const requestWithdrawal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(input => z.object({ amountCents: z.number().int().positive().safe(), currency: z.string().regex(/^[A-Z]{3}$/), requestKey: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: id, error } = await context.supabase.rpc("request_vendor_withdrawal", { _amount_cents: data.amountCents, _currency: data.currency, _request_key: data.requestKey });
    if (error) throw new Error("Withdrawal unavailable. Check that payouts are enabled and the amount is within your available balance.");
    return { id };
  });
export const getBookDelivery = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(input => z.object({ listingId: z.string().uuid(), download: z.boolean().default(false) }).parse(input))
  .handler(async ({ context, data }) => {
    // The asset query itself enforces vendor ownership or a verified live purchase.
    const { data: asset, error } = await context.supabase.from("marketplace_book_assets")
      .select("listing_id,manuscript_markdown,file_path,file_name,vendor_id").eq("listing_id", data.listingId).maybeSingle();
    if (error) throw new Error("Could not verify book access.");
    if (!asset) throw new Error("This complete book requires a verified purchase, or its file is not available yet.");
    let url: string | null = null;
    if (data.download && asset.file_path) {
      if (!asset.file_path.startsWith(`${asset.vendor_id}/`) || !/\.(pdf|epub)$/i.test(asset.file_path)) throw new Error("Book file is unavailable.");
      // Ordinary readers cannot list the vendor's private bucket. Sign only this
      // entitled asset after the caller's RLS read succeeded, with a short expiry.
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: link, error: linkError } = await supabaseAdmin.storage.from("vendor-books").createSignedUrl(asset.file_path, 60, { download: asset.file_name || true });
      if (linkError || !link) throw new Error("Could not prepare this download.");
      url = link.signedUrl;
    }
    return { manuscript: asset.manuscript_markdown, fileName: asset.file_name, hasFile: !!asset.file_path, url };
  });
export const getPurchaseReview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(input => z.object({ listingId: z.string().uuid().optional() }).parse(input))
  .handler(async ({ context, data }) => {
    let ids: string[];
    if (data.listingId) ids = [data.listingId];
    else {
      const { data: basket, error } = await context.supabase.from("cart_items").select("listing_id").eq("user_id", context.userId).limit(101);
      if (error) throw new Error("Could not review your basket.");
      if (basket.length > 100) throw new Error("Review up to 100 books at once.");
      ids = basket.map(line => line.listing_id);
    }
    if (!ids.length) return { books: [], availability: PAYMENT_AVAILABILITY };
    const { data: books, error } = await context.supabase.from("marketplace_listings").select("id,slug,title,author,price_cents,currency,owner_id,description")
      .in("id", ids).eq("status", "published").order("id").limit(100);
    if (error) throw new Error("Could not verify current book prices.");
    return { books: books.map(book => ({ id: book.id, slug: book.slug, title: book.title, author: book.author, priceCents: book.price_cents, currency: book.currency,
      sample: book.owner_id === null, ownBook: book.owner_id === context.userId })), availability: PAYMENT_AVAILABILITY };
  });