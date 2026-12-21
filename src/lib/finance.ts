import { z } from "zod";
import { commissionCents } from "./marketplace";

export const PAYMENT_AVAILABILITY = "Payments are not connected. No charges, purchases or payouts can be completed.";
const amount = z.coerce.number().int().safe();
export const financeSummarySchema = z.object({
  withdrawalsEnabled: z.boolean(),
  balances: z.array(z.object({ currency: z.string(), lifetime_gross: amount, lifetime_commission: amount,
    net_balance: amount, available_balance: amount, pending_balance: amount, reserved_balance: amount })),
});
export function financialSale(priceCents: number) {
  if (!Number.isSafeInteger(priceCents) || priceCents < 0) throw new Error("Invalid sale amount.");
  const commission = commissionCents(priceCents);
  return { gross: priceCents, commission, vendor: priceCents - commission };
}
/** Refunds negate the actual original entry, never today's book price/rate. */
export function reverseFinancialSale(original: { gross: number; commission: number; vendor: number }) {
  return { gross: -original.gross, commission: -original.commission, vendor: -original.vendor };
}
export function withdrawalAllowed(amountCents: number, availableCents: number, enabled: boolean) {
  return enabled && Number.isSafeInteger(amountCents) && amountCents > 0 && amountCents <= availableCents;
}
export function verifiedBookPurchase(evidence: { status: string; environment: string | null; verifiedAt: string | null; transactionId: string | null } | null) {
  return !!evidence && evidence.status === "paid" && evidence.environment === "live" && !!evidence.verifiedAt && !!evidence.transactionId;
}
export function formatFinancialMoney(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}