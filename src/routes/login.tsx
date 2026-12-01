import { createFileRoute } from "@tanstack/react-router";
import { SignIn } from "@/components/SignInForm";
import { pageHead } from "@/lib/product";
export const Route=createFileRoute("/login")({head:()=>pageHead("Account login","Continue to your browser-only Eboookly demo account.","/login"),component:SignIn});
