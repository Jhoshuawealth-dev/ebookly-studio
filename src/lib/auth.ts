import { useSyncExternalStore } from "react";

// Browser-only demo accounts: stored in localStorage, never sent anywhere.
export type Role = "author" | "reader" | "publisher";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  roles: Role[];
  interests: string[];
  goal: string;
  onboarded: boolean;
  createdAt: number;
}

const USERS = "eboookly.users.v1";
const SESSION = "eboookly.session.v1";
const listeners = new Set<() => void>();
let cachedUser: User | null | undefined;

function users(): User[] {
  try {
    return JSON.parse(localStorage.getItem(USERS) ?? "[]") as User[];
  } catch {
    return [];
  }
}

function saveUsers(list: User[]) {
  localStorage.setItem(USERS, JSON.stringify(list));
  cachedUser = undefined;
  listeners.forEach((l) => l());
}

function current(): User | null {
  if (cachedUser !== undefined) return cachedUser;
  const id = localStorage.getItem(SESSION);
  cachedUser = users().find((u) => u.id === id) ?? null;
  return cachedUser;
}

export function useCurrentUser(): User | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    current,
    () => null,
  );
}

async function hash(pw: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pw));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

function setSession(id: string | null) {
  if (id) localStorage.setItem(SESSION, id);
  else localStorage.removeItem(SESSION);
  cachedUser = undefined;
  listeners.forEach((l) => l());
}

export async function signUp(name: string, email: string, password: string): Promise<User> {
  const e = email.trim().toLowerCase();
  if (password.length < 8) throw new Error("Password must be at least 8 characters.");
  const list = users();
  if (list.some((u) => u.email === e)) throw new Error("An account with this email already exists.");
  const user: User = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: e,
    passwordHash: await hash(password),
    roles: [],
    interests: [],
    goal: "",
    onboarded: false,
    createdAt: Date.now(),
  };
  saveUsers([...list, user]);
  setSession(user.id);
  return user;
}

export async function signIn(email: string, password: string): Promise<User> {
  const e = email.trim().toLowerCase();
  const h = await hash(password);
  const user = users().find((u) => u.email === e && u.passwordHash === h);
  if (!user) throw new Error("Email or password is incorrect.");
  setSession(user.id);
  return user;
}

export function signOut() {
  setSession(null);
}

export function updateCurrentUser(patch: Partial<Omit<User, "id" | "email" | "passwordHash">>) {
  const me = current();
  if (!me) return;
  saveUsers(users().map((u) => (u.id === me.id ? { ...u, ...patch } : u)));
}
