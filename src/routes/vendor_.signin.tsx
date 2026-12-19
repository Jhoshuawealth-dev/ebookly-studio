import { createFileRoute } from "@tanstack/react-router";
import { SignIn } from "@/components/SignInForm";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/signin")({
  head: () => pageHead("Vendor sign in", "Sign in to your Eboookly author storefront and manage your ebook submissions.", "/vendor/signin"),
  component: () => <SignIn portal="vendor" />,
});
