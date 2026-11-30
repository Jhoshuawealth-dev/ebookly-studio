import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/library")({ head: () => pageHead("Your reading library", "Purchased books, favourites, downloads and receipts will appear here.", "/library"), component: Page });
function Page() { return <ShellPage path="/library"/>; }
