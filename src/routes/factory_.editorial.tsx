import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/factory_/editorial")({ head: () => pageHead("A human decision. Always.", "Human editorial approval is mandatory before any Eboookly-owned book is published.", "/factory/editorial"), component: Page });
function Page() { return <ShellPage path="/factory/editorial"/>; }
