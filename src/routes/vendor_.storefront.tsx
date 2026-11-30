import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/storefront")({ head: () => pageHead("Your author storefront", "Logo, banner, biography, social links and your published ebooks.", "/vendor/storefront"), component: Page });
function Page() { return <ShellPage path="/vendor/storefront"/>; }
