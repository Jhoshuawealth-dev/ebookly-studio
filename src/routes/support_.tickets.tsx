import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/support_/tickets")({ head: () => pageHead("Your support requests", "Ticket history, replies and status tracking will appear here.", "/support/tickets"), component: Page });
function Page() { return <ShellPage path="/support/tickets"/>; }
