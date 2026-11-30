import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/promotions")({ head: () => pageHead("Give your books a boost", "Discounts, book launches and storefront promotions.", "/vendor/promotions"), component: Page });
function Page() { return <ShellPage path="/vendor/promotions"/>; }
