import { createFileRoute } from "@tanstack/react-router";
import { ForgotPassword } from "@/components/PasswordForms";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/forgot-password")({ head: () => pageHead("Forgot your password?", "Get a link to reset your Eboookly password.", "/forgot-password"), component: ForgotPassword });
