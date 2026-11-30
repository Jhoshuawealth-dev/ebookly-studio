import { createFileRoute } from "@tanstack/react-router";
import { StudioWorkspace } from "@/components/studio/StudioWorkspace";
import { pageHead } from "@/lib/product";
export const Route=createFileRoute("/studio_/create")({head:()=>pageHead("Create an ebook","Start a new Eboookly manuscript project with your idea, audience and tone.","/studio/create"),component:Create});
function Create(){return <StudioWorkspace create/>;}
