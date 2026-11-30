import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/books_/new")({ head: () => pageHead("Submit a book", "Upload an existing ebook and cover, add metadata and submit for editorial review.", "/vendor/books/new"), component: Page });
function Page() { return <ShellPage path="/vendor/books/new"/>; }
