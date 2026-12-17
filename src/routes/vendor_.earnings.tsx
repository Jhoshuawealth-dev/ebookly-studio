import { createFileRoute } from "@tanstack/react-router";
import { VendorScreen } from "@/components/vendor/VendorScreen";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/earnings")({ head: () => pageHead("Your earnings", "Gross sales, 10% commission, fees, refunds, pending and available balances.", "/vendor/earnings"), component: Page });
function Page() { return <VendorScreen path="/vendor/earnings"/>; }
