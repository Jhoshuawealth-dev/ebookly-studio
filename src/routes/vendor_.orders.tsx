import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/orders")({ head: () => pageHead("Your orders", "Verified orders and transaction references will appear here.", "/vendor/orders"), component: Page });
function Page() { return <ShellPage path="/vendor/orders"/>; }
