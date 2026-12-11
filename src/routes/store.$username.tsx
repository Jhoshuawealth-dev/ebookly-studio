import { createFileRoute } from "@tanstack/react-router";
import { StorefrontScreen } from "@/components/marketplace/StorefrontScreen";
import { pageHead, titleFromSlug } from "@/lib/marketplace-title";
export const Route = createFileRoute("/store/$username")({
  head: ({ params }) => pageHead(
    `${titleFromSlug(params.username)} — Vendor storefront`,
    "Explore the published ebooks in this independent vendor's Eboookly storefront.",
    `/store/${encodeURIComponent(params.username)}`,
  ),
  component: Storefront,
});
function Storefront() {
  const { username } = Route.useParams();
  return <StorefrontScreen username={username} />;
}
