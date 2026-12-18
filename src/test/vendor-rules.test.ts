import { describe, expect, it } from "vitest";
import { canRevise, handleError, normalizeHandle, parsePriceCents, previewFromManuscript, saleBreakdown, validateSubmission, type SubmissionStatus } from "@/lib/vendor";
import { effectivePlan, exportRights } from "@/lib/billing";

const valid = { title: "The Balcony Garden", authorName: "Author Name", description: "A practical guide to growing a thriving garden in a small space.", categorySlug: "lifestyle", rightsConfirmed: true };
describe("Vendor publishing rules", () => {
  it("keeps valid unique storefront handles readable", () => { expect(normalizeHandle("  Grace Mensah  ")).toBe("grace-mensah"); expect(handleError("grace-mensah")).toBeNull(); });
  it("does not allow reserved product handles", () => { expect(handleError("eboookly")).toBe("This handle is reserved."); expect(handleError("admin")).not.toBeNull(); });
  it("rejects invalid and too-short storefront handles", () => { expect(handleError("ab")).not.toBeNull(); expect(handleError("-author")).not.toBeNull(); expect(handleError("My Author")).not.toBeNull(); });
  it("requires the author's rights confirmation before submission", () => { expect(validateSubmission({ ...valid, rightsConfirmed: false })).toBe("Confirm you own the rights to sell this book."); expect(validateSubmission(valid)).toBeNull(); });
  it("requires book metadata before submission", () => { expect(validateSubmission({ ...valid, title: " " })).not.toBeNull(); expect(validateSubmission({ ...valid, description: "Short" })).not.toBeNull(); expect(validateSubmission({ ...valid, categorySlug: "" })).not.toBeNull(); });
  it.each<SubmissionStatus>(["pending_review", "changes_requested"])("allows author revisions while %s", status => expect(canRevise(status)).toBe(true));
  it.each<SubmissionStatus>(["approved", "rejected", "withdrawn"])("prevents changing final editorial state %s", status => expect(canRevise(status)).toBe(false));
  it("applies the same 10% commission to a $50 sale", () => expect(saleBreakdown(5000)).toEqual({ gross: 5000, commission: 500, vendor: 4500 }));
  it("charges no commission on a free download", () => { expect(parsePriceCents("0")).toBe(0); expect(saleBreakdown(0)).toEqual({ gross: 0, commission: 0, vendor: 0 }); });
  it("stores dollar prices as whole cents and rejects invalid prices", () => { expect(parsePriceCents("9.99")).toBe(999); expect(() => parsePriceCents("-1")).toThrow(); expect(() => parsePriceCents("bad")).toThrow(); expect(() => parsePriceCents("")).toThrow(); });
  it("keeps only a short excerpt public, not the complete manuscript", () => { const text = Array.from({ length: 650 }, (_, i) => `word${i}`).join(" "); expect(previewFromManuscript(text).split(/\s+/)).toHaveLength(600); expect(previewFromManuscript(text)).not.toContain("word600"); });
  it("does not treat an unverified plan as commercial-use rights", () => expect(exportRights(effectivePlan(null))).toBe("preview"));
  it("keeps personal exports distinct from commercial Studio publishing", () => { expect(exportRights("personal")).toBe("personal"); expect(exportRights("business")).toBe("commercial"); expect(exportRights("creator")).toBe("commercial"); });
});
