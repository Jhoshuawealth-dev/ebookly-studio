import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/marketing_/campaigns")({ head: () => pageHead("Make your next launch count", "Book launches, discounts, author branding and audience growth.", "/marketing/campaigns"), component: Page });
function Page() { return <ShellPage path="/marketing/campaigns"/>; }
