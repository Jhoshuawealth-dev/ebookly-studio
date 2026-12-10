import { Link } from "@tanstack/react-router";
import { Coins } from "lucide-react";
import { useBillingAccount } from "@/lib/billing-query";
import type { AIOperation } from "@/lib/studio-ai";

export function AIUsage({ operation }: { operation?: AIOperation }) {
  const billing = useBillingAccount();
  if (!billing.data) return null;
  const { account, costs } = billing.data;
  const cost = costs.find(item => item.operation === operation)?.credits;
  const low = account.balance < (cost ?? 5);
  return <div className="flex flex-wrap items-center justify-between gap-2 border-y py-3 text-xs">
    <p className={`flex items-center gap-2 ${low ? "text-destructive" : "text-muted-foreground"}`}><Coins className="size-4 shrink-0"/>{account.balance} AI credits remaining{cost !== undefined ? ` · ${cost} per attempt` : ""}{low ? " · Low balance" : ""}</p>
    <Link to="/pricing/subscription" search={{ plan: "free" }} className="text-primary underline underline-offset-4">View usage</Link>
  </div>;
}