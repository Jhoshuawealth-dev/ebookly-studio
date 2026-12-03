import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/lib/auth";
import { SocialSignIn } from "@/components/SocialSignIn";

export function SignIn() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const u = await signIn(String(f.get("email")), String(f.get("password")));
      navigate({ to: u.onboarded ? "/studio" : "/onboarding" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to your Eboookly account.">
      <SocialSignIn onDone={() => navigate({ to: "/studio" })} />
      <form onSubmit={submit} className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required autoComplete="current-password" />
        </div>
        <Link to="/forgot-password" className="text-xs text-primary underline">Forgot password?</Link>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={busy}>Sign in</Button>
        <p className="text-center text-sm text-muted-foreground">
          New to Eboookly? <Link to="/signup" className="font-medium text-foreground underline">Create an account</Link>
        </p>
      </form>
    </AuthCard>
  );
}
