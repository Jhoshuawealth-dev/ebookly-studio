import { describe, expect, it } from "vitest";
import { portalDestination, portalSignIn, portalSignUp } from "@/lib/auth-portal";
describe("separate account entry points", () => {
  it("sends readers to Marketplace", () => { expect(portalDestination("reader")).toBe("/marketplace"); });
  it("sends vendors to their workspace", () => { expect(portalDestination("vendor")).toBe("/vendor"); });
  it("keeps reader registration and confirmation in the reader portal", () => { expect(portalSignUp("reader")).toBe("/signup"); expect(portalSignIn("reader")).toBe("/signin"); });
  it("keeps vendor registration and confirmation in the vendor portal", () => { expect(portalSignUp("vendor")).toBe("/vendor/signup"); expect(portalSignIn("vendor")).toBe("/vendor/signin"); });
});
