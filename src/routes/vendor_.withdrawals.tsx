import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/withdrawals")({ head: () => pageHead("Your payouts", "Payout methods, withdrawal requests and payout history.", "/vendor/withdrawals"), component: Page });
function Page() { return <ShellPage path="/vendor/withdrawals"/>; }
