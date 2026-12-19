import { portalSignIn, type AuthPortal } from "./auth-portal";
import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";

// Real accounts on Lovable Cloud. Profile fields live in `profiles`; roles in `user_roles`.
export type Role = "author" | "reader" | "publisher";

export interface User {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  interests: string[];
  goal: string;
  onboarded: boolean;
}

const listeners = new Set<() => void>();
let currentUser: User | null = null;
let started = false;
const emit = () => listeners.forEach((l) => l());

async function load(id: string, email: string): Promise<User> {
  const [{ data: p }, { data: r }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", id).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", id),
  ]);
  return {
    id,
    email,
    name: p?.display_name || email.split("@")[0] || "Author",
    roles: (r ?? []).map((x) => x.role as Role),
    interests: p?.interests ?? [],
    goal: p?.goal ?? "",
    onboarded: p?.onboarded ?? false,
  };
}

async function refresh() {
  const { data } = await supabase.auth.getUser();
  currentUser = data.user ? await load(data.user.id, data.user.email ?? "") : null;
  emit();
  return currentUser;
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  void refresh();
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
      // Defer to avoid calling Supabase inside the auth callback.
      setTimeout(() => void refresh(), 0);
    }
  });
}

export function useCurrentUser(): User | null {
  return useSyncExternalStore(
    (cb) => {
      start();
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => currentUser,
    () => null,
  );
}

export async function signUp(name: string, email: string, password: string, portal?: AuthPortal): Promise<{ needsConfirmation: boolean }> {
  if (password.length < 8) throw new Error("Password must be at least 8 characters.");
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { emailRedirectTo: `${window.location.origin}${portal ? portalSignIn(portal) : "/onboarding"}`, data: { name: name.trim() } },
  });
  if (error) throw new Error(error.message);
  if (data.session) await refresh();
  return { needsConfirmation: !data.session };
}

export async function signIn(email: string, password: string): Promise<User> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) throw new Error(error.message === "Invalid login credentials" ? "Email or password is incorrect." : error.message);
  const u = await refresh();
  if (!u) throw new Error("Could not load your account.");
  return u;
}

export async function signOut() {
  await supabase.auth.signOut();
  currentUser = null;
  emit();
}

export async function requestPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw new Error(error.message);
}

export async function setNewPassword(password: string) {
  if (password.length < 8) throw new Error("Password must be at least 8 characters.");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(error.message);
}

export async function updateCurrentUser(patch: Partial<Pick<User, "name" | "roles" | "interests" | "goal" | "onboarded">>) {
  const me = currentUser;
  if (!me) throw new Error("Please sign in first.");
  const profile: { display_name?: string; interests?: string[]; goal?: string; onboarded?: boolean } = {};
  if (patch.name !== undefined) profile.display_name = patch.name;
  if (patch.interests) profile.interests = patch.interests;
  if (patch.goal !== undefined) profile.goal = patch.goal;
  if (patch.onboarded !== undefined) profile.onboarded = patch.onboarded;
  if (Object.keys(profile).length) {
    const { error } = await supabase.from("profiles").update(profile).eq("id", me.id);
    if (error) throw new Error(error.message);
  }
  if (patch.roles) {
    const remove = me.roles.filter((r) => !patch.roles!.includes(r));
    const add = patch.roles.filter((r) => !me.roles.includes(r));
    if (remove.length) {
      const { error } = await supabase.from("user_roles").delete().eq("user_id", me.id).in("role", remove);
      if (error) throw new Error(error.message);
    }
    if (add.length) {
      const { error } = await supabase.from("user_roles").insert(add.map((role) => ({ user_id: me.id, role })));
      if (error) throw new Error(error.message);
    }
  }
  await refresh();
}
