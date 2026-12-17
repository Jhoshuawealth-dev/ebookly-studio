import { createFileRoute } from "@tanstack/react-router";
import { VendorScreen } from "@/components/vendor/VendorScreen";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/reviews")({ head: () => pageHead("Reader feedback", "Ratings and reviews from your readers.", "/vendor/reviews"), component: Page });
function Page() { return <VendorScreen path="/vendor/reviews"/>; }
