import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/forgot-password")({ head: () => pageHead("Forgot your password?", "Email-based password recovery requires a connected account service.", "/forgot-password"), component: Page });
function Page() { return <ShellPage path="/forgot-password"/>; }
