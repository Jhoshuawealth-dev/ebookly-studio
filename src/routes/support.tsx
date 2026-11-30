import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/support")({ head: () => pageHead("We\u2019re here for your next chapter", "Support contact and ticket submission are not connected yet.", "/support"), component: Page });
function Page() { return <ShellPage path="/support"/>; }
