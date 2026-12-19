import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AuthPortalLayout } from "@/components/AuthPortalLayout";
import { portalDestination, portalSignUp, type AuthPortal } from "@/lib/auth-portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, useCurrentUser } from "@/lib/auth";
import { SocialSignIn } from "@/components/SocialSignIn";

export function SignIn({ portal = "reader" }: { portal?: AuthPortal }) {
  const user = useCurrentUser();
  const vendor = portal === "vendor";
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await signIn(String(f.get("email")), String(f.get("password")));
      await navigate({ to: portalDestination(portal) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthPortalLayout portal={portal} title={vendor ? "Welcome back, storyteller" : "Welcome back, reader"} subtitle={vendor ? "Your books, your storefront and your next big idea. Sign in to your publishing workspace." : "Sign in to discover books, save your favourites and return to your reading library."}>
      {user ? <div className="grid gap-4"><p className="text-sm text-muted-foreground">You’re signed in as {user.email}.</p><Button asChild><Link to={portalDestination(portal)}>{vendor ? "Continue to vendor dashboard" : "Continue to marketplace"}</Link></Button></div> : <>
      <SocialSignIn portal={portal} onDone={() => void navigate({ to: portalDestination(portal) })} />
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
        <Button type="submit" disabled={busy} className="h-11">{busy ? "Signing in…" : vendor ? "Sign in to vendor portal" : "Sign in"}</Button>
        <p className="text-center text-sm text-muted-foreground">
          New to Eboookly? <Link to={portalSignUp(portal)} className="font-medium text-foreground underline">{vendor ? "Create a vendor account" : "Create a reader account"}</Link>
        </p>
      </form>
    </>}
    </AuthPortalLayout>
  );
}
