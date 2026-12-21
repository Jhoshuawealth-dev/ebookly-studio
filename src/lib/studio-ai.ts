import { z } from "zod";
import type { Chapter, Project } from "./store";

export const briefSchema = z.object({
  title: z.string().max(300),
  topic: z.string().trim().min(3).max(3000),
  audience: z.string().max(500),
  purpose: z.string().max(500),
  style: z.string().max(100),
  tone: z.string().max(100),
  language: z.string().min(2).max(100),
  length: z.string().max(100),
  instructions: z.string().max(3000),
});
export type BookBrief = z.infer<typeof briefSchema>;
export const outlineItemSchema = z.object({
  id: z.string().uuid(), title: z.string().trim().min(1).max(300),
  description: z.string().max(2000), sections: z.array(z.string().max(300)).max(12),
});
export const outlineSchema = z.array(outlineItemSchema).min(1).max(30);
export type OutlineItem = z.infer<typeof outlineItemSchema>;
export const operationSchema = z.enum(["ideas", "titles", "research", "outline", "chapter", "edit", "cover"]);
export type AIOperation = z.infer<typeof operationSchema>;
export const outputSchema = z.object({
  ideas: z.array(z.object({ title: z.string(), angle: z.string(), audience: z.string() })),
  titles: z.array(z.object({ title: z.string(), subtitle: z.string() })),
  research: z.string(),
  warnings: z.array(z.string()),
  outline: z.array(z.object({ title: z.string(), description: z.string(), sections: z.array(z.string()) })),
  body: z.string(),
});
export type AIOutput = z.infer<typeof outputSchema>;
export const sourceSchema = z.object({ title: z.string(), url: z.string().url() });
export const savedOutputSchema = outputSchema.extend({ sources: z.array(sourceSchema), original: z.string().optional(), locked: z.boolean().optional() });
export type SavedOutput = z.infer<typeof savedOutputSchema>;
export type AIDraft = {
  id: string; brief: BookBrief; outline: OutlineItem[]; approved: boolean;
  results: Record<string, SavedOutput>; state: string; operation: string; error: string;
};

// Automatic entry points must never replay a previous cover attempt.
export function automaticCoverAction(draft: AIDraft): "reuse" | "generate" | "stop" {
  if (draft.results["cover"]?.body.startsWith("data:image/")) return "reuse";
  if (draft.state === "running" || draft.operation === "cover") return "stop";
  return "generate";
}

export function projectBrief(project: Project): BookBrief {
  return { title: project.title, topic: project.topic, audience: project.audience,
    purpose: project.purpose ?? "Teach and inform", style: project.style ?? "Practical guide",
    tone: project.tone, language: project.language ?? "English", length: project.length,
    instructions: project.instructions ?? "" };
}

export function requireApprovedChapter(outline: OutlineItem[], approved: boolean, chapterId: string) {
  if (!approved) throw new Error("Approve your outline before generating chapters.");
  const chapter = outline.find(item => item.id === chapterId);
  if (!chapter) throw new Error("This chapter is not in your approved outline.");
  return chapter;
}

export function mergeOutlineChapters(chapters: Chapter[], outline: OutlineItem[]): Chapter[] {
  const planned = outline.map(item => {
    const existing = chapters.find(chapter => chapter.id === item.id);
    return { ...existing, id: item.id, title: item.title, body: existing?.body ?? "" };
  });
  // Never discard an author's existing writing when they accept a new outline.
  const preserved = chapters.filter(chapter => chapter.body.trim() && !outline.some(item => item.id === chapter.id));
  return [...planned, ...preserved];
}

export function safeResearchSources(sources: { title: string; url: string }[]) {
  return sources.filter((source, index) => {
    try {
      const url = new URL(source.url);
      return ["https:", "http:"].includes(url.protocol) && sources.findIndex(s => s.url === source.url) === index;
    } catch { return false; }
  });
}