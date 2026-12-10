import { createFileRoute } from "@tanstack/react-router";
import { BillingScreen } from "@/components/billing/BillingScreen";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/account_/subscription")({
  head: () => pageHead("Account billing", "Manage your Eboookly plan, credit allowance, usage history and billing records.", "/account/subscription"),
  component: BillingScreen,
});