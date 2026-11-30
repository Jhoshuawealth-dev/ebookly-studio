import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/studio_/cover-designer")({ head: () => pageHead("A cover that tells your story", "Title, subtitle, genre, style, colors, typography, author name, images and 3D preview.", "/studio/cover-designer"), component: Page });
function Page() { return <ShellPage path="/studio/cover-designer"/>; }
