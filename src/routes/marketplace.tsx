import { createFileRoute } from "@tanstack/react-router";
import { MarketplacePreview } from "@/components/site/MarketplacePreview";
import { pageHead } from "@/lib/product";
export const Route=createFileRoute("/marketplace")({head:()=>pageHead("Marketplace — Discover ebooks","Explore sample books and independent author storefronts in Eboookly Marketplace.","/marketplace"),component:MarketplacePreview});
