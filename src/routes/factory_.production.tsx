import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/factory_/production")({ head: () => pageHead("From outline to publication", "Incremental production with successful chapters retained.", "/factory/production"), component: Page });
function Page() { return <ShellPage path="/factory/production"/>; }
