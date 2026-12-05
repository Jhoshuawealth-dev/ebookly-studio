import { useSyncExternalStore } from "react";

export type ProjectStatus = "Idea" | "Outlining" | "Drafting" | "Ready";

export interface Chapter {
  id: string;
  title: string;
  body: string;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  topic: string;
  audience: string;
  tone: string;
  length: string;
  purpose?: string;
  style?: string;
  language?: string;
  instructions?: string;
  status: ProjectStatus;
  coverHue: number;
  chapters: Chapter[];
  updatedAt: number;
}

const KEY = "eboookly.projects.v1";
const EMPTY: Project[] = [];
let cache: Project[] | null = null;
const listeners = new Set<() => void>();

function read(): Project[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Project[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: Project[]) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function useProjects(): Project[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => EMPTY,
  );
}

export function createProject(
  input: Pick<Project, "title" | "topic" | "audience" | "tone" | "length"> & Partial<Pick<Project, "purpose" | "style" | "language" | "instructions">>,
): Project {
  const now = Date.now();
  const project: Project = {
    ...input,
    id: crypto.randomUUID(),
    subtitle: "",
    status: "Idea",
    coverHue: Math.floor(Math.random() * 360),
    chapters: [
      { id: crypto.randomUUID(), title: "Introduction", body: "" },
      { id: crypto.randomUUID(), title: "Chapter 1", body: "" },
    ],
    updatedAt: now,
  };
  write([project, ...read()]);
  return project;
}

export function updateProject(id: string, patch: Partial<Project>) {
  write(read().map((p) => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p)));
}

export function deleteProject(id: string) {
  write(read().filter((p) => p.id !== id));
}
