import { z } from "zod";

export const planSchema = z.enum(["free", "personal", "business", "creator"]);
export type PlanId = z.infer<typeof planSchema>;
export const billingAccountSchema = z.object({
  plan: planSchema, status: z.string(), balance: z.number().int().nonnegative(),
  allowance: z.number().int().nonnegative(), periodStart: z.string(), periodEnd: z.string(),
  projectLimit: z.number().int().positive(), projectsUsed: z.number().int().nonnegative(),
  fullExports: z.boolean(), rights: z.enum(["preview", "personal", "commercial"]), cancelAtPeriodEnd: z.boolean(),
});
export type BillingAccount = z.infer<typeof billingAccountSchema>;
export type SubscriptionEvidence = {
  plan: string; status: string; verified_at: string | null; provider_subscription_id: string | null;
  payment_environment: string | null; period_start: string | null; period_end: string | null;
};
export function effectivePlan(subscription: SubscriptionEvidence | null, now = Date.now()): PlanId {
  if (!subscription || subscription.status !== "active" || !subscription.verified_at ||
    !subscription.provider_subscription_id || subscription.payment_environment !== "live" ||
    !subscription.period_start || !subscription.period_end ||
    !(Date.parse(subscription.period_start) <= now && Date.parse(subscription.period_end) > now)) return "free";
  const result = planSchema.safeParse(subscription.plan);
  return result.success ? result.data : "free";
}
export function exportRights(plan: PlanId) {
  return plan === "free" ? "preview" : plan === "personal" ? "personal" : "commercial";
}
export function safeReceiptUrl(value: string | null) {
  if (!value) return null;
  try { const url = new URL(value); return url.protocol === "https:" ? url.href : null; } catch { return null; }
}