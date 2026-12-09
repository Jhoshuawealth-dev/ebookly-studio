import { describe, expect, it } from "vitest";
import { mergeOutlineChapters, requireApprovedChapter, safeResearchSources } from "@/lib/studio-ai";

const outline = [{ id: "75f8fb0b-5785-4f36-ae89-810b6ccca4a0", title: "Introduction", description: "First steps", sections: ["Getting started"] }];
describe("Author-controlled AI generation", () => {
  it("requires outline approval before chapter generation", () => {
    expect(() => requireApprovedChapter(outline, false, outline[0]?.id ?? "")).toThrow("Approve your outline");
    expect(requireApprovedChapter(outline, true, outline[0]?.id ?? "").title).toBe("Introduction");
  });
  it("only generates chapters in the approved outline", () => {
    expect(() => requireApprovedChapter(outline, true, "other-chapter")).toThrow("not in your approved outline");
  });
  it("keeps successful chapter output when another outline chapter is added", () => {
    const merged = mergeOutlineChapters([{ id: outline[0]?.id ?? "", title: "Introduction", body: "Already generated content" }], [...outline, { id: "new", title: "Next", description: "", sections: [] }]);
    expect(merged[0]?.body).toBe("Already generated content");
    expect(merged[1]?.body).toBe("");
  });
  it("does not discard existing author writing on outline approval", () => {
    expect(mergeOutlineChapters([{ id: "legacy", title: "My chapter", body: "My own writing" }], outline).find(c => c.id === "legacy")?.body).toBe("My own writing");
  });
  it("preserves chapter recovery history when an outline is approved again", () => {
    const revisions = [{ id: "revision", body: "Earlier author writing", title: "Earlier title", savedAt: 1 }];
    const merged = mergeOutlineChapters([{ id: outline[0]?.id ?? "", title: "Introduction", body: "Current writing", revisions }], outline);
    expect(merged[0]?.revisions).toEqual(revisions);
  });
  it("accepts only actual http sources and removes duplicates", () => {
    expect(safeResearchSources([{ title: "Source", url: "https://example.org/article" }, { title: "Duplicate", url: "https://example.org/article" }, { title: "Unsafe", url: "javascript:alert(1)" }])).toEqual([{ title: "Source", url: "https://example.org/article" }]);
  });
});