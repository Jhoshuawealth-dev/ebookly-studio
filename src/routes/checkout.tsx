import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { PurchaseReview } from "@/components/finance/PurchaseReview";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/checkout")({ validateSearch: z.object({ book: z.string().optional() }), head: () => pageHead("Review your books", "Review current ebook prices before supported payments are connected.", "/checkout"), component: Page });
function Page() { const { book } = Route.useSearch(); return <PurchaseReview {...(book ? { listingId: book } : {})}/>; }