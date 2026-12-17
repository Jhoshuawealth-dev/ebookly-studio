import { createFileRoute } from "@tanstack/react-router";
import { VendorScreen } from "@/components/vendor/VendorScreen";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/customers")({ head: () => pageHead("Your customers", "Only legally and operationally permitted customer information will be available.", "/vendor/customers"), component: Page });
function Page() { return <VendorScreen path="/vendor/customers"/>; }
