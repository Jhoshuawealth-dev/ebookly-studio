import { createFileRoute } from "@tanstack/react-router";
import { ReaderLibrary } from "@/components/marketplace/ReaderLibrary";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/library")({
  head: () => pageHead("Your reading library", "The ebooks you own, the books you saved and your receipts, all in one place.", "/library"),
  component: ReaderLibrary,
});
