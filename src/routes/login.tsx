import { createFileRoute } from "@tanstack/react-router";
import { SignIn } from "@/components/SignInForm";
import { pageHead } from "@/lib/product";
export const Route=createFileRoute("/login")({head:()=>pageHead("Account login","Sign in to your Eboookly account.","/login"),component:SignIn});
