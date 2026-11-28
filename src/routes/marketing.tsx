import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, FileText, Megaphone, Share2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/marketing")({
  head: () => ({
    meta: [
      { title: "Eboookly Marketing Studio — Promote your books" },
      { name: "description", content: "Plan articles, social posts and campaigns to promote your ebooks with Eboookly." },
      { property: "og:title", content: "Eboookly Marketing Studio" },
      { property: "og:description", content: "Articles, social posts and campaigns for your ebooks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Marketing,
});

const tools = [
  { icon: FileText, title: "Article writer", text: "Draft blog posts and SEO articles about your book." },
  { icon: Share2, title: "Social posts", text: "Create posts for Instagram, LinkedIn, X, TikTok and more." },
  { icon: Megaphone, title: "Campaigns", text: "Bundle content into launch campaigns with goals." },
  { icon: CalendarDays, title: "Content calendar", text: "Plan and schedule everything in one view." },
];

function Marketing() {
  return (
    <>
      <PageHeader eyebrow="Marketing Studio" title="Get your book noticed" description="Tools to write, plan and schedule promotion for your ebooks. Arriving in a later phase." />
      <div className="grid gap-4 px-5 py-8 sm:grid-cols-2 md:px-10 xl:grid-cols-4">
        {tools.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-xl border bg-card p-5">
            <Icon className="size-5 text-accent" />
            <h3 className="mt-4 text-lg font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            <span className="mt-4 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">Coming soon</span>
          </div>
        ))}
      </div>
    </>
  );
}
