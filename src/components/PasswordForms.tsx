import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset, setNewPassword } from "@/lib/auth";

export function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try { await requestPasswordReset(String(new FormData(e.currentTarget).get("email"))); setSent(true); }
    catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
  }
  return (
    <AuthCard title="Forgot your password?" subtitle="We'll email you a link to choose a new one.">
      {sent ? <p className="text-sm">If an account exists for that email, a reset link is on its way.</p> : (
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-1.5"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit">Send reset link</Button>
        </form>
      )}
      <Link to="/signin" className="mt-4 inline-block text-sm underline">Back to sign in</Link>
    </AuthCard>
  );
}

export function ResetPassword() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try { await setNewPassword(String(new FormData(e.currentTarget).get("password"))); navigate({ to: "/studio" }); }
    catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
  }
  return (
    <AuthCard title="Choose a new password" subtitle="Use at least 8 characters.">
      <form onSubmit={submit} className="grid gap-4">
        <div className="grid gap-1.5"><Label htmlFor="password">New password</Label><Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" /></div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit">Save password</Button>
      </form>
    </AuthCard>
  );
}
