import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/faq")({ head: () => pageHead("Frequently asked questions", "Straightforward answers for your publishing journey.", "/faq"), component: Page });
function Page() { return <ShellPage path="/faq"/>; }
