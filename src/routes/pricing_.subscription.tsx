import { createFileRoute } from "@tanstack/react-router";
import { BillingScreen } from "@/components/billing/BillingScreen";
import { pageHead } from "@/lib/product";
import { planSchema } from "@/lib/billing";
export const Route = createFileRoute("/pricing_/subscription")({
  validateSearch: (search: Record<string, unknown>) => ({ plan: planSchema.catch("free").parse(search["plan"]) }),
  head: () => pageHead("Subscription & usage", "View your Eboookly subscription, monthly AI credits, usage history and verified export rights.", "/pricing/subscription"), component: Page,
});
function Page() { const { plan } = Route.useSearch(); return <BillingScreen selectedPlan={plan}/>; }
