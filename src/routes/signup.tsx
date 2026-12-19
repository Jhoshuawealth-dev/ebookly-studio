import { createFileRoute } from "@tanstack/react-router";
import { SignUpForm } from "@/components/SignUpForm";
import { pageHead } from "@/lib/product";

export const Route = createFileRoute("/signup")({
  head: () => pageHead("Reader registration", "Join Eboookly to discover books, save favourites and build your reading library.", "/signup"),
  component: SignUpForm,
});

