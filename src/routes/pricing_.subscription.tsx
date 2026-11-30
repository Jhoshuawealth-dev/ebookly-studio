import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/pricing_/subscription")({ head: () => pageHead("Your subscription", "Plans, billing history and usage will appear here.", "/pricing/subscription"), component: Page });
function Page() { return <ShellPage path="/pricing/subscription"/>; }
