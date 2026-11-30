import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/legal_/terms")({ head: () => pageHead("Terms of Service", "This policy awaits owner-approved legal text. No final terms are published in this preview.", "/legal/terms"), component: Page });
function Page() { return <ShellPage path="/legal/terms"/>; }
