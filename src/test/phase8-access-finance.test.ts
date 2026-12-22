import { describe, expect, it } from "vitest";
import { introductoryFragment, restrictDraftPreview } from "@/lib/ebook-access";
import { financialSale, reverseFinancialSale, verifiedBookPurchase, withdrawalAllowed } from "@/lib/finance";
import { previewProject } from "@/lib/book-production";
import type { AIDraft, SavedOutput } from "@/lib/studio-ai";
import type { Project } from "@/lib/store";
const output = (body: string): SavedOutput => ({body,ideas:[],titles:[],outline:[],research:"",sources:[],warnings:[],original:"private source"});
const draft: AIDraft = { id:"draft",brief:{title:"Book",topic:"Learning",audience:"Readers",purpose:"Teach",style:"Guide",tone:"Friendly",language:"English",length:"Short",instructions:""},
  outline:[{id:"intro",title:"Introduction",description:"",sections:[]},{id:"about",title:"About the Book",description:"",sections:[]},{id:"chapter",title:"Practical techniques",description:"",sections:[]}],approved:true,
  results:{intro:output(Array.from({length:400},(_,i)=>`intro${i}`).join(" ")),about:output(Array.from({length:400},(_,i)=>`about${i}`).join(" ")),chapter:output("SECRET_COMPLETE_CHAPTER"),edit:output("SECRET_EDIT")},state:"idle",operation:"chapter",error:"" };
describe("Phase 8 paid-book rules", () => {
  it("returns at most 600 introductory words combined", () => { const preview=restrictDraftPreview(draft); expect((preview.results["intro"]!.body+" "+preview.results["about"]!.body).split(/\s+/)).toHaveLength(600); expect(preview.results["about"]!.body).not.toContain("about200"); });
  it("never returns later generated chapters or their original text to unpaid creators", () => { const preview=restrictDraftPreview(draft); expect(preview.results["chapter"]!.body).toBe(""); expect(JSON.stringify(preview)).not.toContain("SECRET_COMPLETE_CHAPTER"); expect(JSON.stringify(preview)).not.toContain("private source"); expect(preview.results["chapter"]!.locked).toBe(true); });
  it("does not expose complete saved AI edits in unpaid draft responses", () => { expect(JSON.stringify(restrictDraftPreview(draft))).not.toContain("SECRET_EDIT"); });
  it("does not mutate privately saved originals", () => { const before=JSON.stringify(draft); restrictDraftPreview(draft); expect(JSON.stringify(draft)).toBe(before); });
  it("does not treat an ordinary first chapter as an introductory preview", () => { const project:Project={id:"book",title:"Book",subtitle:"",topic:"",audience:"",tone:"",length:"",status:"Drafting",coverHue:200,updatedAt:1,chapters:[{id:"chapter",title:"Practical techniques",body:"Private text"}]}; expect(previewProject(project).chapters).toEqual([]); });
  it("does not expose revision history in exported preview projects", () => { const project:Project={id:"book",title:"Book",subtitle:"",topic:"",audience:"",tone:"",length:"",status:"Drafting",coverHue:200,updatedAt:1,chapters:[{id:"intro",title:"Introduction",body:"A fragment",revisions:[{id:"v",title:"Old",body:"Private old text",savedAt:1}]}]}; expect(JSON.stringify(previewProject(project))).not.toContain("Private old text"); });
  it("returns no fragment when the shared word budget is exhausted", () => { expect(introductoryFragment("more private words",0)).toBe(""); });
  it("requires a verified live paid purchase for marketplace reading", () => { expect(verifiedBookPurchase({status:"paid",environment:"live",verifiedAt:"2026-12-20",transactionId:"verified"})).toBe(true); });
  it.each(["pending","refunded","disputed","cancelled"])("rejects %s purchase evidence", status => { expect(verifiedBookPurchase({status,environment:"live",verifiedAt:"2026-12-20",transactionId:"verified"})).toBe(false); });
  it("does not unlock books from test payments or an unverified return page", () => { expect(verifiedBookPurchase({status:"paid",environment:"sandbox",verifiedAt:"date",transactionId:"transaction"})).toBe(false); expect(verifiedBookPurchase({status:"paid",environment:"live",verifiedAt:null,transactionId:null})).toBe(false); });
});
describe("Phase 8 historical financial rules", () => {
  it("records the standard $50 sale as $5 commission and $45 vendor earnings", () => { expect(financialSale(5000)).toEqual({gross:5000,commission:500,vendor:4500}); });
  it("charges no commission on free downloads", () => { expect(financialSale(0)).toEqual({gross:0,commission:0,vendor:0}); });
  it("conserves cents when rounding commissions", () => { const sale=financialSale(999); expect(sale).toEqual({gross:999,commission:100,vendor:899}); });
  it("reverses the historical sale, not the current listing price", () => { expect(reverseFinancialSale({gross:5000,commission:500,vendor:4500})).toEqual({gross:-5000,commission:-500,vendor:-4500}); });
  it("does not allow withdrawals while payments are paused", () => { expect(withdrawalAllowed(100,1000,false)).toBe(false); });
  it("does not reserve more than the available balance", () => { expect(withdrawalAllowed(1001,1000,true)).toBe(false); expect(withdrawalAllowed(1000,1000,true)).toBe(true); });
  it("rejects nonpositive or fractional-cent withdrawals", () => { expect(withdrawalAllowed(0,1000,true)).toBe(false); expect(withdrawalAllowed(-1,1000,true)).toBe(false); expect(withdrawalAllowed(1.5,1000,true)).toBe(false); });
});