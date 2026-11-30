import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/marketing_/social")({ head: () => pageHead("Stories worth sharing", "Platform-adapted captions, hashtags, carousels, graphics and video scripts.", "/marketing/social"), component: Page });
function Page() { return <ShellPage path="/marketing/social"/>; }
