import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AuthPortalLayout } from "./AuthPortalLayout";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { signUp, useCurrentUser } from "@/lib/auth";
import { portalDestination, portalSignIn, type AuthPortal } from "@/lib/auth-portal";
import { SocialSignIn } from "./SocialSignIn";

export function SignUpForm({ portal = "reader" }: { portal?: AuthPortal }) {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const vendor = portal === "vendor";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError("");
    try {
      const email = String(f.get("email"));
      const { needsConfirmation } = await signUp(String(f.get("name")), email, String(f.get("password")), portal);
      if (needsConfirmation) setSentTo(email);
      else await navigate({ to: portalDestination(portal) });
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  return <AuthPortalLayout portal={portal} title={sentTo ? "Check your email" : vendor ? "Start your publishing journey" : "Find your next favourite book"} subtitle={sentTo ? `We sent a confirmation link to ${sentTo}.` : vendor ? "Create your account, set up your storefront and submit your first ebook." : "Create a reader account to save books and build your personal library. No creation subscription required."}>
    {sentTo ? <div className="grid gap-4"><p role="status" className="text-sm leading-6 text-muted-foreground">Open the link to confirm your email, then sign in to continue to {vendor ? "your vendor workspace" : "the marketplace"}.</p><Button asChild variant="outline"><Link to={portalSignIn(portal)}>Back to sign in</Link></Button></div> : user ? <div className="grid gap-4"><p className="text-sm text-muted-foreground">You’re signed in as {user.email}.</p><Button asChild><Link to={portalDestination(portal)}>{vendor ? "Continue to vendor dashboard" : "Continue to marketplace"}</Link></Button></div> : <>
      <SocialSignIn portal={portal} onDone={() => void navigate({ to: portalDestination(portal) })} />
      <form onSubmit={submit} className="grid gap-4">
        <div className="grid gap-1.5"><Label htmlFor="name">Your name</Label><Input id="name" name="name" required autoComplete="name" /></div>
        <div className="grid gap-1.5"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>
        <div className="grid gap-1.5"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" /><p className="text-xs text-muted-foreground">At least 8 characters.</p></div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={busy} className="h-11">{busy ? "Creating account…" : vendor ? "Create vendor account" : "Create reader account"}</Button>
        <p className="text-center text-sm text-muted-foreground">Already have an account? <Link to={portalSignIn(portal)} className="font-medium text-primary underline">Sign in</Link></p>
      </form>
    </>}
  </AuthPortalLayout>;
}
