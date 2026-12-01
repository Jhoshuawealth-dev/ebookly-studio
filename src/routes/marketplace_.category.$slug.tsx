import { createFileRoute } from "@tanstack/react-router";
import { MarketplacePreview } from "@/components/site/MarketplacePreview";
import { pageHead, categories, categorySlug } from "@/lib/product";
export const Route=createFileRoute("/marketplace_/category/$slug")({head:({params})=>pageHead(`${categories.find(name=>categorySlug(name)===params.slug) ?? "Unavailable category"} ebooks`,"Discover ebooks by category in the Eboookly sample catalogue.",`/marketplace/category/${encodeURIComponent(params.slug)}`),component:Category});
function Category(){const {slug}=Route.useParams();return <MarketplacePreview category={slug}/>;}
