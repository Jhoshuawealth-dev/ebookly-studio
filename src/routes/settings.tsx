import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/settings")({ head: () => pageHead("Account settings", "Manage your profile, preferences and notifications.", "/settings"), component: Page });
function Page() { return <ShellPage path="/settings"/>; }
