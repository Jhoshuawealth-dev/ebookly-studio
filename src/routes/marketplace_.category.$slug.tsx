import { createFileRoute } from "@tanstack/react-router";
import { MarketplaceBrowser } from "@/components/marketplace/MarketplaceBrowser";
import { pageHead, categories, categorySlug } from "@/lib/product";
export const Route = createFileRoute("/marketplace_/category/$slug")({
  head: ({ params }) => pageHead(
    `${categories.find((name) => categorySlug(name) === params.slug) ?? "Unavailable category"} ebooks`,
    "Discover ebooks in this category from independent authors and publishers on Eboookly.",
    `/marketplace/category/${encodeURIComponent(params.slug)}`,
  ),
  component: Category,
});
function Category() {
  const { slug } = Route.useParams();
  return <MarketplaceBrowser category={slug} />;
}
