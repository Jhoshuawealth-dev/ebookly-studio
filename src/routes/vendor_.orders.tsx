import { createFileRoute } from "@tanstack/react-router";
import { VendorScreen } from "@/components/vendor/VendorScreen";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/orders")({ head: () => pageHead("Your orders", "Verified orders and transaction references will appear here.", "/vendor/orders"), component: Page });
function Page() { return <VendorScreen path="/vendor/orders"/>; }
