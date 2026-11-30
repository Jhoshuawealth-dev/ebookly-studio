import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/marketing_/articles")({ head: () => pageHead("Your next great article", "Ideas, research, outlines, SEO titles, keywords, images and book links.", "/marketing/articles"), component: Page });
function Page() { return <ShellPage path="/marketing/articles"/>; }
