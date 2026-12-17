import { createFileRoute } from "@tanstack/react-router";
import { VendorScreen } from "@/components/vendor/VendorScreen";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/settings")({ head: () => pageHead("Vendor settings", "Business profile, storefront preferences and payout details.", "/vendor/settings"), component: Page });
function Page() { return <VendorScreen path="/vendor/settings"/>; }
