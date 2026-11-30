import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/factory_/projects")({ head: () => pageHead("Eboookly-owned projects", "Research, outlines, chapters and covers for Eboookly publications.", "/factory/projects"), component: Page });
function Page() { return <ShellPage path="/factory/projects"/>; }
