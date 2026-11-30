import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/marketing")({ head: () => pageHead("Grow your publishing audience", "Connect your books to Marketing Studio.", "/vendor/marketing"), component: Page });
function Page() { return <ShellPage path="/vendor/marketing"/>; }
