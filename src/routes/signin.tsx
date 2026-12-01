import { createFileRoute } from "@tanstack/react-router";
import { SignIn } from "@/components/SignInForm";
import { pageHead } from "@/lib/product";
export const Route=createFileRoute("/signin")({head:()=>pageHead("Sign in","Sign in to your browser-only Eboookly demo account.","/signin"),component:SignIn});
