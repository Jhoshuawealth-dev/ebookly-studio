import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/factory_/opportunities")({ head: () => pageHead("Discover the next opportunity", "Trends, audience problems, demand, competition and content gaps.", "/factory/opportunities"), component: Page });
function Page() { return <ShellPage path="/factory/opportunities"/>; }
