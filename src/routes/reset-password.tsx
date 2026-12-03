import { createFileRoute } from "@tanstack/react-router";
import { ResetPassword } from "@/components/PasswordForms";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/reset-password")({ head: () => pageHead("Reset password", "Choose a new password for your Eboookly account.", "/reset-password"), component: ResetPassword });
