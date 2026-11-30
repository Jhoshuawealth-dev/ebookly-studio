import { createFileRoute } from "@tanstack/react-router";
import { StudioWorkspace } from "@/components/studio/StudioWorkspace";
import { pageHead } from "@/lib/product";
export const Route=createFileRoute("/studio")({validateSearch:(search:Record<string,unknown>):{view?:"grid"|"list"|undefined;project?:string|undefined}=>({...search["view"]==="list"?{view:"list" as const}:{},...typeof search["project"]==="string"?{project:search["project"]}:{}}),head:()=>pageHead("Your writing desk","Create, edit and save ebook projects in your browser with Eboookly Studio.","/studio"),component:StudioWorkspace});
