import { createFileRoute } from "@tanstack/react-router";
import { VendorScreen } from "@/components/vendor/VendorScreen";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/books_/new")({ validateSearch: (s: Record<string, unknown>): { project?: string } => typeof s["project"] === "string" ? { project: s["project"] } : {}, head: () => pageHead("Submit a book", "Upload an existing ebook and cover, add metadata and submit for editorial review.", "/vendor/books/new"), component: Page });
function Page() { const { project } = Route.useSearch(); return <VendorScreen path="/vendor/books/new" {...(project ? { selectedProject: project } : {})}/>; }
