import { describe, expect, it } from "vitest";
import { MARKETPLACE_COMMISSION_PERCENT, plans } from "@/lib/product";
describe("Official subscription rules",()=>{
 it("Free is $0 per month",()=>expect(plans.find(p=>p.name==="Free")?.price).toBe(0));
 it("Personal is $9.99 per month",()=>expect(plans.find(p=>p.name==="Personal")?.price).toBe(9.99));
 it("Business is $15.99 per month",()=>expect(plans.find(p=>p.name==="Business")?.price).toBe(15.99));
 it("Creator is $29.99 per month",()=>expect(plans.find(p=>p.name==="Creator")?.price).toBe(29.99));
 it("Free does not include complete ebook exports",()=>expect(plans.find(p=>p.name==="Free")?.exports).toBe(false));
 it("Personal includes ebook exports",()=>expect(plans.find(p=>p.name==="Personal")?.exports).toBe(true));
 it("all eligible marketplace sales use the standard 10% rate",()=>expect(MARKETPLACE_COMMISSION_PERCENT).toBe(10));
});
