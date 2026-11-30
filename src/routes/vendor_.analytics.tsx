import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/analytics")({ head: () => pageHead("Your business performance", "Sales, revenue, orders and book views from verified activity.", "/vendor/analytics"), component: Page });
function Page() { return <ShellPage path="/vendor/analytics"/>; }
