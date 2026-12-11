import { createFileRoute } from "@tanstack/react-router";
import { BookDetail } from "@/components/marketplace/BookDetail";
import { pageHead, titleFromSlug } from "@/lib/marketplace-title";
export const Route = createFileRoute("/book/$slug")({
  head: ({ params }) => pageHead(
    titleFromSlug(params.slug),
    "Book details, reader reviews, an author-supplied preview and the price on the Eboookly Marketplace.",
    `/book/${encodeURIComponent(params.slug)}`,
  ),
  component: Book,
});
function Book() {
  const { slug } = Route.useParams();
  return <BookDetail slug={slug} />;
}
