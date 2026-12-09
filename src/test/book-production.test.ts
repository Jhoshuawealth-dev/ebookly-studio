import { describe, expect, it } from "vitest";
import { moveChapter, previewProject, qualityReport, restoreRevision, saveRevision, wordCount } from "@/lib/book-production";
import { savedOutputSchema } from "@/lib/studio-ai";
import type { Project } from "@/lib/store";
const project: Project = { id: "book", title: "My book", subtitle: "", topic: "Gardening", audience: "Beginners", tone: "Friendly", length: "Short", coverHue: 120, status: "Drafting", updatedAt: 1, chapters: [{ id: "a", title: "Introduction", body: "An existing manuscript." }, { id: "b", title: "Next chapter", body: "Keep this chapter." }] };
describe("Ebook production", () => {
  it("caps Free export previews at 600 words", () => {
    const long = { ...project, chapters: [{ id: "a", title: "Long chapter", body: Array.from({ length: 800 }, (_, i) => `word${i}`).join(" ") }] };
    expect(wordCount(previewProject(long).chapters[0]?.body ?? "")).toBe(600);
    expect(previewProject(long).chapters[0]?.body).not.toContain("word600");
  });
  it("never exports the complete manuscript in a Free preview", () => {
    expect(previewProject(project).chapters.map(c => c.id)).toEqual(["a"]);
    expect(previewProject(project).chapters.some(c => c.body.includes("Keep this chapter"))).toBe(false);
  });
  it("does not mutate the author's original text when previewing", () => {
    const original = JSON.stringify(project); previewProject(project); expect(JSON.stringify(project)).toBe(original);
  });
  it("preserves chapter bodies when changing their order", () => {
    expect(moveChapter(project.chapters, "b", -1).map(c => [c.id, c.body])).toEqual([["b", "Keep this chapter."], ["a", "An existing manuscript."]]);
  });
  it("saves current writing before restoring an earlier version", () => {
    const current = saveRevision({ id: "a", title: "Chapter", body: "Old writing" }); const id = current.revisions?.[0]?.id;
    if (!id) throw new Error("Missing revision");
    const restored = restoreRevision({ ...current, body: "New author writing" }, id);
    expect(restored.body).toBe("Old writing"); expect(restored.revisions?.some(r => r.body === "New author writing")).toBe(true);
  });
  it("flags an empty chapter as incomplete", () => {
    expect(qualityReport({ ...project, chapters: [{ id: "a", title: "Empty", body: "" }] }).find(r => r.id === "completeness")?.ok).toBe(false);
  });
  it("does not count formatting syntax or image URLs as manuscript words", () => {
    expect(wordCount("## Heading\n\n**Two words**\n\n![caption](data:image/png;base64,abcdef)")).toBe(3);
  });
  it("persists the original selection with a saved AI suggestion", () => {
    const output = savedOutputSchema.parse({ ideas: [], titles: [], outline: [], research: "", warnings: [], body: "Suggested edit", original: "Author writing", sources: [] });
    expect(output.original).toBe("Author writing"); expect(output.body).toBe("Suggested edit");
  });
});
