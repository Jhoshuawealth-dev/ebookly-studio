import { createFileRoute } from "@tanstack/react-router";
import { SignUpForm } from "@/components/SignUpForm";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/signup")({
  head: () => pageHead("Vendor registration", "Join Eboookly as an author or publisher, create your storefront and submit ebooks for review.", "/vendor/signup"),
  component: () => <SignUpForm portal="vendor" />,
});
