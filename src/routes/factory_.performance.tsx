import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/factory_/performance")({ head: () => pageHead("Publishing performance", "Eboookly-owned revenue and sales stay separate from third-party commissions.", "/factory/performance"), component: Page });
function Page() { return <ShellPage path="/factory/performance"/>; }
