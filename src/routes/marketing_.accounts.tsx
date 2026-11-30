import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/marketing_/accounts")({ head: () => pageHead("Your connected accounts", "Official account connections with pause and disconnect controls.", "/marketing/accounts"), component: Page });
function Page() { return <ShellPage path="/marketing/accounts"/>; }
