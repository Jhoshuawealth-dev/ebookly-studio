import { createFileRoute } from "@tanstack/react-router";
import { VendorScreen } from "@/components/vendor/VendorScreen";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/books")({ head: () => pageHead("Your marketplace books", "Manage book metadata, covers, prices and editorial feedback.", "/vendor/books"), component: Page });
function Page() { return <VendorScreen path="/vendor/books"/>; }
