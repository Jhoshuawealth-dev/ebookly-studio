import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/dashboard")({ head: () => pageHead("Your publishing home", "Create, discover, sell and grow.", "/dashboard"), component: Page });
function Page() { return <ShellPage path="/dashboard"/>; }
