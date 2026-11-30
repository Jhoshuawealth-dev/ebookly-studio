import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/notifications")({ head: () => pageHead("Your notifications", "Account, book, order and publishing updates.", "/notifications"), component: Page });
function Page() { return <ShellPage path="/notifications"/>; }
