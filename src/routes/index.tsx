import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Homepage } from "@/components/site/Homepage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/")({
 validateSearch: (search: Record<string,unknown>): { view?: "grid" | "list" | undefined; project?: string | undefined } => ({...(search["view"] === "list" ? {view:"list" as const}:{}),...(typeof search["project"] === "string" ? {project:search["project"]}:{})}),
 head: ()=>pageHead("Eboookly Studio — Create. Publish. Sell. Grow.","Turn your ideas into professional ebooks with AI. Discover Eboookly Studio, Marketplace, Marketing Studio and AI Ebook Factory.","/"), component: Home,
});
function Home() { const search=Route.useSearch(); if(search.project || search.view) return <Navigate to="/studio" search={search} replace/>; return <Homepage/>; }
