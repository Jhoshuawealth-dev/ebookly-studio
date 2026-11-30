import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/marketing_/calendar")({ head: () => pageHead("Your publishing calendar", "Daily, weekly and monthly views for drafts, approvals, scheduled and published content.", "/marketing/calendar"), component: Page });
function Page() { return <ShellPage path="/marketing/calendar"/>; }
