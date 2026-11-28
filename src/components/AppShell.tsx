import { Link } from "@tanstack/react-router";
import { BookOpen, Megaphone, PenLine, Store } from "lucide-react";
import type { ReactNode } from "react";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Logo";

const nav = [
  { to: "/", label: "Studio", hint: "Write & design", icon: PenLine },
  { to: "/marketplace", label: "Marketplace", hint: "Sell & discover", icon: Store },
  { to: "/marketing", label: "Marketing Studio", hint: "Promote your books", icon: Megaphone },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="hidden flex-col bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-screen">
        <div className="px-5 pb-6 pt-6 text-sidebar-accent-foreground">
          <Logo />
        </div>
        <nav className="flex flex-col gap-1 px-3" aria-label="Main">
          {nav.map(({ to, label, hint, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-sidebar-accent data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground"
            >
              <Icon className="size-4 shrink-0 group-data-[status=active]:text-sidebar-primary" />
              <span className="min-w-0">
                <span className="block text-sm font-medium">{label}</span>
                <span className="block text-xs opacity-60">{hint}</span>
              </span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-sidebar-border p-4">
          <AccountMenu />
          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed opacity-60">
            <BookOpen className="mt-0.5 size-3.5 shrink-0 text-sidebar-primary" />
            Accounts and projects are saved in this browser only.
          </p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-sidebar px-4 py-3 text-sidebar-accent-foreground md:hidden">
          <Logo />
          <AccountMenu compact />
        </header>
        <main className="pb-24 md:pb-0">{children}</main>
        <nav
          aria-label="Main mobile"
          className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t bg-card md:hidden"
        >
          {nav.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex flex-col items-center gap-1 py-2.5 text-xs text-muted-foreground data-[status=active]:text-accent"
            >
              <Icon className="size-5" />
              {label.replace(" Studio", "")}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
