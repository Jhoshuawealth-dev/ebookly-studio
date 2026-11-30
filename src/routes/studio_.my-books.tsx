import { createFileRoute } from "@tanstack/react-router";
import { StudioWorkspace } from "@/components/studio/StudioWorkspace";
import { pageHead } from "@/lib/product";
export const Route=createFileRoute("/studio_/my-books")({head:()=>pageHead("My ebook projects","Your saved Eboookly manuscripts and writing projects.","/studio/my-books"),component:StudioWorkspace});
