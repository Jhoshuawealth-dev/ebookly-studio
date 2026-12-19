import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, BookOpen, Check, Feather, Store } from "lucide-react";
import { Logo } from "./Logo";
import type { AuthPortal } from "@/lib/auth-portal";

export function AuthPortalLayout({ portal, title, subtitle, children }: { portal: AuthPortal; title: string; subtitle: string; children: ReactNode }) {
  const vendor = portal === "vendor";
  return <div className="min-h-screen bg-background">
    <header className="flex items-center justify-between gap-4 border-b px-5 py-5 sm:px-10">
      <Link to="/" aria-label="Eboookly home"><Logo /></Link>
      <Link to={vendor ? "/marketplace" : "/"} className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm"><ArrowLeft className="size-4" />{vendor ? "Explore the marketplace" : "Back to Eboookly"}</Link>
    </header>
    <main className={vendor ? "auth-vendor-grid mx-auto grid max-w-7xl lg:grid-cols-2" : "mx-auto max-w-lg px-5 py-10 sm:py-16"}>
      {vendor && <aside className="vendor-auth-story relative m-4 overflow-hidden rounded-3xl bg-sidebar p-7 text-sidebar-foreground sm:m-6 sm:p-10 lg:m-8 lg:mr-0">
        <p className="relative flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-sidebar-primary"><Feather className="size-4" />Eboookly for authors & publishers</p>
        <h2 className="relative mt-7 max-w-sm text-4xl font-bold leading-tight text-sidebar-accent-foreground sm:text-5xl">Your words.<br />Your world.<br /><span className="text-sidebar-primary">Your storefront.</span></h2>
        <p className="relative mt-5 max-w-sm text-sm leading-7">Give your books a home. Build your author presence and connect your next chapter with curious readers.</p>
        <div className="relative my-8 flex items-center justify-center gap-5" aria-hidden="true">
          <div className="auth-display-book -rotate-6 rounded-r-xl border-l-8 border-sidebar-primary bg-sidebar-accent px-6 py-8 text-sidebar-accent-foreground shadow-page"><Feather className="size-7 text-sidebar-primary" /><p className="mt-6 text-xs uppercase tracking-widest">The next chapter</p><p className="mt-3 font-display text-2xl font-bold">A world<br />of your own.</p><div className="mt-7 h-px bg-sidebar-border" /><p className="mt-3 text-xs">Your story starts here</p></div>
          <div className="rounded-2xl border border-sidebar-border bg-sidebar-accent/70 p-5"><Store className="size-6 text-sidebar-primary" /><p className="mt-3 text-sm font-semibold">Made for<br />independent voices.</p><p className="mt-3 text-xs opacity-70">Create. Publish. Grow.</p></div>
        </div>
        <ul className="relative grid gap-3 text-sm">{["Your own public author storefront", "Sell existing ebooks without a creation subscription", "Keep 90% of eligible sales, before adjustments"].map(text => <li key={text} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sidebar-primary" /><span>{text}</span></li>)}</ul>
        <p className="relative mt-6 border-t border-sidebar-border pt-5 text-xs leading-6 opacity-75">Every book receives editorial review. Checkout and payouts are not active yet.</p>
      </aside>}
      <section className={vendor ? "flex flex-col justify-center px-6 py-10 sm:px-12 lg:py-16" : "rounded-2xl border bg-card p-6 shadow-page sm:p-9"}>
        <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">{vendor ? <Store className="size-4" /> : <BookOpen className="size-4" />}{vendor ? "Vendor portal" : "Reader space"}</p>
        <h1 className="text-3xl font-bold">{title}</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">{subtitle}</p>
        <div className="mt-7">{children}</div>
        <div className="mt-7 border-t pt-5 text-sm text-muted-foreground">{vendor ? "Here to discover and read books?" : "An author or publisher?"}<Link to={vendor ? "/signin" : "/vendor/signin"} className="mt-2 flex items-center gap-2 font-semibold text-primary">{vendor ? "Go to reader sign in" : "Enter the vendor portal"}<ArrowUpRight className="size-4" /></Link></div>
        <p className="mt-5 text-xs leading-5 text-muted-foreground">One Eboookly account works across both spaces. No separate password needed.</p>
      </section>
    </main>
    <footer className="px-5 py-6 text-center text-xs text-muted-foreground">© 2026 Eboookly · <Link to="/legal/privacy" className="underline">Privacy</Link> · <Link to="/legal/terms" className="underline">Terms</Link></footer>
  </div>;
}
