import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/factory")({ head: () => pageHead("Eboookly AI Ebook Factory", "Eboookly-owned publishing operations, separate from independent vendor books.", "/factory"), component: Page });
function Page() { return <ShellPage path="/factory"/>; }
