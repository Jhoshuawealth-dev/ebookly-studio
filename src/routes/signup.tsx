import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/lib/product";
import { signUp } from "@/lib/auth";
import { SocialSignIn } from "@/components/SocialSignIn";

export const Route = createFileRoute("/signup")({
  head: () => pageHead("Create your account", "Create your Eboookly account and start your publishing journey.", "/signup"),
  component: SignUp,
});

function SignUp() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const email = String(f.get("email"));
      const { needsConfirmation } = await signUp(String(f.get("name")), email, String(f.get("password")));
      if (needsConfirmation) setSentTo(email);
      else navigate({ to: "/onboarding" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (sentTo) {
    return (
      <AuthCard title="Check your email" subtitle={`We sent a confirmation link to ${sentTo}.`}>
        <p className="text-sm text-muted-foreground">Open the link to confirm your account, then you'll continue to setup.</p>
        <Link to="/signin" className="mt-4 inline-block text-sm font-medium underline">Back to sign in</Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Create your account" subtitle="One account for Studio, Marketplace and Marketing.">
      <SocialSignIn onDone={() => navigate({ to: "/onboarding" })} />
      <form onSubmit={submit} className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="name">Your name</Label>
          <Input id="name" name="name" required autoComplete="name" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={busy} className="bg-accent text-accent-foreground hover:bg-accent/90">
          Create account
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account? <Link to="/signin" className="font-medium text-foreground underline">Sign in</Link>
        </p>
      </form>
    </AuthCard>
  );
}
