import { describe, expect, it } from "vitest";
import { automaticCoverAction, type AIDraft } from "@/lib/studio-ai";

const draft: AIDraft = {
  id: "draft", brief: { title: "Garden", topic: "Balcony gardening", audience: "Beginners", purpose: "Teach", style: "Guide", tone: "Friendly", language: "English", length: "Short", instructions: "" },
  outline: [], approved: false, results: {}, state: "idle", operation: "", error: "",
};
describe("Automatic book covers", () => {
  it("generates the first cover without requiring an approved outline", () => {
    expect(automaticCoverAction(draft)).toBe("generate");
  });
  it("reuses saved artwork rather than generating and charging again", () => {
    expect(automaticCoverAction({ ...draft, results: { cover: { ideas: [], titles: [], research: "", warnings: [], outline: [], sources: [], body: "data:image/jpeg;base64,abc" } } })).toBe("reuse");
  });
  it("does not replay a failed or interrupted cover attempt", () => {
    expect(automaticCoverAction({ ...draft, state: "failed", operation: "cover" })).toBe("stop");
    expect(automaticCoverAction({ ...draft, state: "running", operation: "cover" })).toBe("stop");
  });
  it("does not overlap another writing operation", () => {
    expect(automaticCoverAction({ ...draft, state: "running", operation: "chapter" })).toBe("stop");
  });
});