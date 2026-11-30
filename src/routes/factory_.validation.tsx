import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/factory_/validation")({ head: () => pageHead("Validate the idea", "Audience need, usefulness, alternatives and commercial potential.", "/factory/validation"), component: Page });
function Page() { return <ShellPage path="/factory/validation"/>; }
