import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { BookCover } from "@/components/BookCover";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/marketplace")({
  head: () => ({
    meta: [
      { title: "Eboookly Marketplace — Discover ebooks" },
      { name: "description", content: "Browse and buy ebooks from independent authors and publishers on Eboookly." },
      { property: "og:title", content: "Eboookly Marketplace" },
      { property: "og:description", content: "Ebooks from independent authors and publishers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Marketplace,
});

const categories = ["Business", "Self-help", "Cooking", "Technology", "Fiction", "Parenting", "Health"];
const sample = [
  { title: "The Balcony Garden", author: "Amara Osei", price: "$7.99", hue: 140 },
  { title: "Quiet Leadership", author: "Daniel Ferro", price: "$12.00", hue: 250 },
  { title: "Spice Roads", author: "Leila Haddad", price: "$9.50", hue: 40 },
  { title: "Code for Curious Minds", author: "Tomás Reyes", price: "$14.99", hue: 200 },
  { title: "Small Money, Big Plans", author: "Grace Mensah", price: "$6.99", hue: 90 },
];

function Marketplace() {
  return (
    <>
      <PageHeader eyebrow="Eboookly Marketplace" title="Find your next read" description="Ebooks from independent authors, publishers and creators. Store opening in the next phase." />
      <div className="px-5 py-8 md:px-10">
        <div className="relative max-w-xl">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by title, author or keyword" className="pl-9" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c} className="rounded-full border bg-card px-3 py-1 text-sm">{c}</span>
          ))}
        </div>
        <h2 className="mt-10 text-2xl font-semibold">Featured this week</h2>
        <div className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {sample.map((b) => (
            <div key={b.title}>
              <BookCover title={b.title} author={b.author} hue={b.hue} />
              <p className="mt-3 truncate font-medium">{b.title}</p>
              <p className="flex justify-between text-sm text-muted-foreground"><span className="truncate">{b.author}</span><span className="font-medium text-foreground">{b.price}</span></p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
