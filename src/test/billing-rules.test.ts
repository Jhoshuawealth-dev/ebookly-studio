import { describe, expect, it } from "vitest";
import { effectivePlan, exportRights, type SubscriptionEvidence } from "@/lib/billing";
const now = Date.parse("2026-12-09T00:00:00Z");
const paid: SubscriptionEvidence = { plan: "personal", status: "active", verified_at: "2026-12-01T00:00:00Z", provider_subscription_id: "verified-subscription", payment_environment: "live", period_start: "2026-12-01T00:00:00Z", period_end: "2027-01-01T00:00:00Z" };
describe("Phase 5 subscription entitlements", () => {
  it("keeps Free preview-only", () => expect(exportRights(effectivePlan(null, now))).toBe("preview"));
  it("grants Personal personal-use rights", () => expect(exportRights(effectivePlan(paid, now))).toBe("personal"));
  it("grants Business applicable commercial-use rights", () => expect(exportRights(effectivePlan({ ...paid, plan: "business" }, now))).toBe("commercial"));
  it("does not grant paid exports without verification", () => expect(effectivePlan({ ...paid, verified_at: null }, now)).toBe("free"));
  it("does not grant production access from test payments", () => expect(effectivePlan({ ...paid, payment_environment: "sandbox" }, now)).toBe("free"));
  it("expires access at the paid period end", () => expect(effectivePlan(paid, Date.parse("2027-01-01T00:00:00Z"))).toBe("free"));
  it("rejects past-due billing", () => expect(effectivePlan({ ...paid, status: "past_due" }, now)).toBe("free"));
});