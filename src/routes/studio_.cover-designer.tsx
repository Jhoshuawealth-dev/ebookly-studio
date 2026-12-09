import { createFileRoute } from "@tanstack/react-router";
import { CoverDesigner } from "@/components/studio/CoverDesigner";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/studio_/cover-designer")({ validateSearch: (search: Record<string, unknown>): { project?: string | undefined } => typeof search["project"] === "string" ? { project: search["project"] } : {}, head: () => pageHead("Cover designer", "Design your Eboookly ebook cover with saved artwork, typography, author details and an interactive 3D book preview.", "/studio/cover-designer"), component: CoverDesigner });
