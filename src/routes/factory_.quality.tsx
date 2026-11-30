import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/factory_/quality")({ head: () => pageHead("Quality comes first", "Accuracy, completeness, readability, repetition, references and formatting.", "/factory/quality"), component: Page });
function Page() { return <ShellPage path="/factory/quality"/>; }
