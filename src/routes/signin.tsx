import { createFileRoute } from "@tanstack/react-router";
import { SignIn } from "@/components/SignInForm";
import { pageHead } from "@/lib/product";
export const Route=createFileRoute("/signin")({head:()=>pageHead("Reader sign in","Sign in to discover books and return to your Eboookly reading library.","/signin"),component:SignIn});
