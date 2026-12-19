import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { portalSignIn, portalSignUp } from "@/lib/auth-portal";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut, useCurrentUser } from "@/lib/auth";

export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const { pathname } = useLocation();
  const portal = pathname.startsWith("/vendor") ? "vendor" : "reader";
  const user = useCurrentUser();
  const navigate = useNavigate();
  if (!user) {
    return (
      <div className={compact ? "flex gap-2" : "grid gap-2"}>
        <Button asChild size="sm" className="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90">
          <Link to={portalSignUp(portal)}>Create account</Link>
        </Button>
        <Button asChild size="sm" variant="ghost" className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
          <Link to={portalSignIn(portal)}>Sign in</Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
        {user.name.charAt(0).toUpperCase()}
      </span>
      {!compact && (
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-sidebar-accent-foreground">{user.name}</span>
          <span className="block truncate text-xs capitalize opacity-60">{user.roles.join(" · ") || "Setting up"}</span>
        </span>
      )}
      <Button size="icon" variant="ghost" aria-label="Sign out" className="size-8 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        onClick={async () => { await signOut(); navigate({ to: portalSignIn(portal), replace: true }); }}>
        <LogOut />
      </Button>
    </div>
  );
}
