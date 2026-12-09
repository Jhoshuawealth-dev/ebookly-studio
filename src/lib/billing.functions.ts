import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { billingAccountSchema, effectivePlan, exportRights, safeReceiptUrl } from "./billing";

export const getBillingAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // Privileged initialization is limited to this authenticated caller's Free
    // account/monthly allowance. No caller-supplied plan or user ID is accepted.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("ensure_billing_account", { _user_id: context.userId });
    if (error) throw new Error("Could not load your credit allowance. Please try again.");
    const account = billingAccountSchema.parse(data);
    const [history, invoices, costs] = await Promise.all([
      context.supabase.from("credit_transactions").select("id,operation,amount,balance_after,state,created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(50),
      context.supabase.from("billing_invoices").select("id,amount_cents,currency,status,receipt_url,created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(25),
      context.supabase.from("ai_credit_costs").select("operation,credits").order("operation"),
    ]);
    if (history.error || invoices.error || costs.error) throw new Error("Could not load your billing history.");
    return { account, history: history.data, invoices: invoices.data.map(item => ({ ...item, receipt_url: safeReceiptUrl(item.receipt_url) })), costs: costs.data };
  });

export const getPlanAllowances = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicPlans } = await import("./billing.server");
  return getPublicPlans();
});

export const authorizeFullExport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("user_subscriptions")
      .select("plan,status,verified_at,provider_subscription_id,payment_environment,period_start,period_end")
      .eq("user_id", context.userId).maybeSingle();
    if (error) throw new Error("Could not verify your export access. Your manuscript is unchanged.");
    const plan = effectivePlan(data);
    if (plan === "free") throw new Error("Complete PDF and EPUB exports require a verified active paid subscription.");
    const { data: configured, error: planError } = await context.supabase.from("subscription_plans").select("full_exports").eq("plan", plan).single();
    if (planError || !configured?.full_exports) throw new Error("Complete exports are not available for this plan.");
    return { plan, rights: exportRights(plan) };
  });