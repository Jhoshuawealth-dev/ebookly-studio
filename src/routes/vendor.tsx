import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor")({ head: () => pageHead("Your publishing business", "Independent authors can sell existing ebooks without a creation subscription.", "/vendor"), component: Page });
function Page() { return <ShellPage path="/vendor"/>; }
