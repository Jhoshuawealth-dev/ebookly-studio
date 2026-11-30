import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route=createFileRoute("/marketing")({head:()=>pageHead("Marketing Studio","Book-linked articles, social content, campaigns and a publishing calendar in Eboookly.","/marketing"),component:Marketing});
function Marketing(){return <ShellPage path="/marketing"/>;}
