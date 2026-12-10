import { Link } from "@tanstack/react-router";
import { Coins } from "lucide-react";
import { useBillingAccount } from "@/lib/billing-query";
import { useCurrentUser } from "@/lib/auth";

export function CreditBadge() {
  const user = useCurrentUser();
  const billing = useBillingAccount();
  if (!user) return null;
  return <Link to="/pricing/subscription" search={{ plan: "free" }} className="mb-4 flex items-center justify-between gap-2 rounded-md border border-sidebar-border px-3 py-2 text-xs hover:bg-sidebar-accent">
    <span className="flex min-w-0 items-center gap-2"><Coins className="size-4 shrink-0"/><span className="capitalize">{billing.data?.account.plan ?? "Your plan"}</span></span>
    <span>{billing.isPending ? "…" : billing.isError ? "View usage" : `${billing.data?.account.balance ?? 0} credits`}</span>
  </Link>;
}