import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/legal_/cookies")({ head: () => pageHead("Cookie Policy", "This policy awaits owner-approved legal text. No final terms are published in this preview.", "/legal/cookies"), component: Page });
function Page() { return <ShellPage path="/legal/cookies"/>; }
