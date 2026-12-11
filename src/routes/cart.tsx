import { createFileRoute } from "@tanstack/react-router";
import { CartScreen } from "@/components/marketplace/CartScreen";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/cart")({
  head: () => pageHead("Your basket", "Review the ebooks in your Eboookly basket before checkout.", "/cart"),
  component: CartScreen,
});
