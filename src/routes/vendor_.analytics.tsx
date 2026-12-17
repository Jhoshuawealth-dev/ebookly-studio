import { createFileRoute } from "@tanstack/react-router";
import { VendorScreen } from "@/components/vendor/VendorScreen";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/analytics")({ head: () => pageHead("Your business performance", "Sales, revenue, orders and book views from verified activity.", "/vendor/analytics"), component: Page });
function Page() { return <VendorScreen path="/vendor/analytics"/>; }
