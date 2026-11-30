import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/factory_/research")({ head: () => pageHead("Build a solid foundation", "Research, examples and references with verified sources distinguished from suggestions.", "/factory/research"), component: Page });
function Page() { return <ShellPage path="/factory/research"/>; }
