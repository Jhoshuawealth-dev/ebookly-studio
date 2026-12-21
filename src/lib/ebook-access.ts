import type { AIDraft, SavedOutput } from "./studio-ai";

export const INTRODUCTORY_WORD_LIMIT = 600;
export function isIntroductorySection(title: string, index: number) {
  return index < 2 && ["introduction", "about the book"].includes(title.trim().toLowerCase());
}
export function introductoryFragment(body: string, limit = INTRODUCTORY_WORD_LIMIT) {
  const words = Array.from(body.matchAll(/\S+/g));
  const end = words[Math.max(0, limit) - 1];
  if (limit <= 0) return "";
  return words.length > limit && end ? body.slice(0, (end.index ?? 0) + end[0].length) : body;
}
/** Only introductory text is returned; full outputs stay behind paid RLS. */
export function restrictDraftPreview(draft: AIDraft): AIDraft {
  const results: Record<string, SavedOutput> = { ...draft.results };
  let remaining = INTRODUCTORY_WORD_LIMIT;
  for (const [index, chapter] of draft.outline.entries()) {
    const output = results[chapter.id];
    if (!output) continue;
    const body = isIntroductorySection(chapter.title, index) ? introductoryFragment(output.body, remaining) : "";
    remaining -= body.match(/\S+/g)?.length ?? 0;
    results[chapter.id] = { ideas: [], titles: [], research: "", warnings: [], outline: [], sources: [], body, locked: true };
  }
  if (results["edit"]) results["edit"] = { ideas: [], titles: [], research: "", warnings: [], outline: [], sources: [], body: "", locked: true };
  return { ...draft, results };
}