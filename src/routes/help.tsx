import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/help")({ head: () => pageHead("How can we help?", "Find answers about creating, reading, selling and promoting ebooks.", "/help"), component: Page });
function Page() { return <ShellPage path="/help"/>; }
