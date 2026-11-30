import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/legal_/acceptable-use")({ head: () => pageHead("Acceptable Use Policy", "This policy awaits owner-approved legal text. No final terms are published in this preview.", "/legal/acceptable-use"), component: Page });
function Page() { return <ShellPage path="/legal/acceptable-use"/>; }
