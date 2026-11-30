import { createFileRoute, Link } from "@tanstack/react-router";
import { StudioWorkspace } from "@/components/studio/StudioWorkspace";
import { useProjects } from "@/lib/store";
import { pageHead } from "@/lib/product";
import { Button } from "@/components/ui/button";
export const Route=createFileRoute("/studio_/editor/$id")({head:({params})=>pageHead("Manuscript editor","Edit your saved Eboookly manuscript and manage its chapters.",`/studio/editor/${encodeURIComponent(params.id)}`),component:Editor});
function Editor(){const {id}=Route.useParams();const projects=useProjects();if(!projects.some(p=>p.id===id))return <div className="p-10"><h1 className="text-2xl font-bold">Project not found in this browser</h1><Button asChild className="mt-5"><Link to="/studio">All projects</Link></Button></div>;return <StudioWorkspace editorId={id}/>;}
