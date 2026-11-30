import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/reviews")({ head: () => pageHead("Reader feedback", "Ratings and reviews from your readers.", "/vendor/reviews"), component: Page });
function Page() { return <ShellPage path="/vendor/reviews"/>; }
