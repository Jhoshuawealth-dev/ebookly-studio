import { commissionCents, vendorShareCents } from "./marketplace";

/** Vendor rules shared by forms, storefronts and tests. Pure and SSR-safe. */
export type SubmissionStatus = "pending_review" | "changes_requested" | "approved" | "rejected" | "withdrawn";

export const STATUS_LABELS: Record<SubmissionStatus, string> = {
  pending_review: "Awaiting editorial review",
  changes_requested: "Changes requested",
  approved: "Approved",
  rejected: "Not accepted",
  withdrawn: "Withdrawn",
};

export const RESERVED_HANDLES = ["admin", "eboookly", "support", "help", "store", "vendor", "marketplace", "studio", "factory", "api"];

export function normalizeHandle(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
}

/** Returns an error message, or null when the handle may be claimed. */
export function handleError(handle: string): string | null {
  if (handle.length < 3) return "Use at least 3 characters.";
  if (handle.length > 32) return "Use 32 characters or fewer.";
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])$/.test(handle)) return "Use lowercase letters, numbers and single hyphens.";
  if (RESERVED_HANDLES.includes(handle)) return "This handle is reserved.";
  return null;
}

/** Vendors may edit or withdraw only while a submission is still under their control. */
export function canRevise(status: SubmissionStatus): boolean {
  return status === "pending_review" || status === "changes_requested";
}

export function parsePriceCents(input: string): number {
  if (!input.trim()) throw new Error("Enter a book price.");
  const value = Number(input);
  if (!Number.isFinite(value) || value < 0) throw new Error("Enter a price of $0 or more.");
  if (value > 1000) throw new Error("Prices are limited to $1,000.");
  return Math.round(value * 100);
}

export function validateSubmission(input: { title: string; authorName: string; description: string; categorySlug: string; rightsConfirmed: boolean }): string | null {
  if (!input.title.trim()) return "Add a book title.";
  if (!input.authorName.trim()) return "Add the author name readers will see.";
  if (input.description.trim().length < 40) return "Write a description of at least 40 characters.";
  if (!input.categorySlug) return "Choose a category.";
  if (!input.rightsConfirmed) return "Confirm you own the rights to sell this book.";
  return null;
}

/** Preview: first part of the manuscript, cut at a paragraph near the word limit. */
export function previewFromManuscript(markdown: string, wordLimit = 600): string {
  const blocks = markdown.split(/\n\s*\n/).filter((b) => b.trim());
  const out: string[] = [];
  let words = 0;
  for (const block of blocks) {
    const count = block.trim().split(/\s+/).length;
    if (words + count > wordLimit) {
      if (words === 0) out.push(block.trim().split(/\s+/).slice(0, wordLimit).join(" "));
      break;
    }
    out.push(block.trim());
    words += count;
  }
  return out.join("\n\n");
}

/** What a vendor receives from one sale under the single 10% commission. */
export function saleBreakdown(priceCents: number) {
  return { gross: priceCents, commission: commissionCents(priceCents), vendor: vendorShareCents(priceCents) };
}
