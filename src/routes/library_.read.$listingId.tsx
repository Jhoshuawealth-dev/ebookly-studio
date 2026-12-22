import { createFileRoute } from "@tanstack/react-router";
import { ReaderBook } from "@/components/finance/ReaderBook";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/library_/read/$listingId")({head:() => pageHead("Read your ebook","Read a complete ebook after verified purchase.","/library"),component:Page});
function Page() { const { listingId } = Route.useParams(); return <ReaderBook listingId={listingId}/>; }