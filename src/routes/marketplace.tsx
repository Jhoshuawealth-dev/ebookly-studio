import { createFileRoute } from "@tanstack/react-router";
import { MarketplaceBrowser } from "@/components/marketplace/MarketplaceBrowser";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/marketplace")({
  head: () => pageHead("Marketplace — Discover ebooks", "Browse, search and filter ebooks from independent authors and publishers in the Eboookly Marketplace.", "/marketplace"),
  component: () => <MarketplaceBrowser />,
});
