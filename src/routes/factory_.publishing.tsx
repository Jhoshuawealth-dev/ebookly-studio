import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/factory_/publishing")({ head: () => pageHead("Eboookly publications", "Approved books are published under Eboookly\u2019s own identity.", "/factory/publishing"), component: Page });
function Page() { return <ShellPage path="/factory/publishing"/>; }
