import { Link, useLocation } from "@tanstack/react-router";
import { BookOpen, Factory, Home, LayoutDashboard, Megaphone, Menu, PenLine, ShoppingBasket, Store, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Logo";
import { Button } from "./ui/button";
import { PublicLayout } from "./site/PublicLayout";
import { CreditBadge } from "./billing/CreditBadge";
const nav = [
 {to:"/dashboard",label:"Overview",icon:LayoutDashboard}, {to:"/studio",label:"Eboookly Studio",icon:PenLine}, {to:"/marketplace",label:"Marketplace",icon:Store}, {to:"/vendor",label:"Vendor Dashboard",icon:Store}, {to:"/marketing",label:"Marketing Studio",icon:Megaphone}, {to:"/library",label:"Reading Library",icon:BookOpen}, {to:"/cart",label:"Basket",icon:ShoppingBasket}, {to:"/factory",label:"AI Ebook Factory",icon:Factory},
] as const;
export function AppShell({ children }: { children: ReactNode }) {
 const { pathname } = useLocation();
 const [open,setOpen] = useState(false);
 const workspace = ["/dashboard","/studio","/vendor","/marketing","/factory","/library","/settings","/notifications","/onboarding","/pricing/subscription","/account/subscription"].some(path=>pathname===path || pathname.startsWith(path+"/"));
 if (["/signin", "/signup", "/login", "/vendor/signin", "/vendor/signup"].includes(pathname)) return <>{children}</>;
 if (!workspace) return <PublicLayout>{children}</PublicLayout>;
 const links = <nav className="grid gap-1 px-3" aria-label="Workspace navigation">{nav.map(({to,label,icon:Icon}) => <Link key={to} to={to} onClick={()=>setOpen(false)} activeOptions={{exact:to==="/dashboard"}} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground"><Icon className="size-4 shrink-0"/>{label}</Link>)}</nav>;
 return <div className="min-h-screen bg-background md:grid md:grid-cols-[248px_minmax(0,1fr)]"><aside className="hidden flex-col bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-screen"><div className="px-5 py-7 text-sidebar-accent-foreground"><Link to="/"><Logo className="[&_svg]:text-sidebar-primary"/></Link></div>{links}<div className="mt-auto border-t border-sidebar-border p-4"><CreditBadge/><AccountMenu/><p className="mt-4 text-xs leading-5 opacity-65">Manuscripts are saved in this browser. Your account and AI usage are saved online.</p><Button asChild variant="ghost" size="sm" className="mt-3 w-full justify-start hover:bg-sidebar-accent"><Link to="/"><Home/>Back to homepage</Link></Button></div></aside><div className="min-w-0"><header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b bg-card px-4 py-3 md:hidden"><Link to="/"><Logo/></Link><Button variant="ghost" size="icon" aria-label={open?"Close workspace menu":"Open workspace menu"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</Button></header>{open && <div className="fixed inset-x-0 top-[65px] z-30 max-h-[calc(100dvh-65px)] overflow-auto border-b bg-sidebar py-4 text-sidebar-foreground md:hidden">{links}<div className="px-6 pt-4"><CreditBadge/><AccountMenu compact/></div></div>}<main>{children}</main></div></div>;
}
