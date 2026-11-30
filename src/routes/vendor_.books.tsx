import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/books")({ head: () => pageHead("Your marketplace books", "Manage book metadata, covers, prices and editorial feedback.", "/vendor/books"), component: Page });
function Page() { return <ShellPage path="/vendor/books"/>; }
