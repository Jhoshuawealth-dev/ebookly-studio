import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { automaticCoverAction, briefSchema, operationSchema, outlineSchema, savedOutputSchema, requireApprovedChapter, type AIDraft } from "./studio-ai";
import type { Database } from "@/integrations/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { restrictDraftPreview } from "./ebook-access";

type DraftRow = Database["public"]["Tables"]["studio_ai_drafts"]["Row"];
function draftDTO(row: DraftRow): AIDraft {
  return { id: row.id, brief: briefSchema.parse(row.brief), outline: z.array(outlineSchema.element).parse(row.outline),
    approved: row.approved, results: z.record(z.string(), savedOutputSchema).parse(row.results), state: row.state,
    operation: row.operation, error: row.error_message };
}
async function accessibleDraft(db: SupabaseClient<Database>, row: DraftRow): Promise<AIDraft> {
  const draft = restrictDraftPreview(draftDTO(row));
  const { data: full, error } = await db.rpc("has_full_studio_access");
  if (error) throw new Error("Could not verify full-book access. Your saved work is unchanged.");
  if (!full) return draft;
  const { data: chapters, error: readError } = await db.from("studio_chapter_outputs").select("chapter_id,output").eq("draft_id", row.id);
  if (readError) throw new Error("Could not load your complete saved chapters.");
  for (const chapter of chapters) draft.results[chapter.chapter_id] = { ...savedOutputSchema.parse(chapter.output), locked: false };
  const { data: edit, error: editError } = await db.from("studio_edit_outputs").select("output").eq("draft_id", row.id).maybeSingle();
  if (editError) throw new Error("Could not load your editorial suggestion.");
  if (edit) draft.results["edit"] = { ...savedOutputSchema.parse(edit.output), locked: false };
  return draft;
}
const projectInput = z.object({ projectId: z.string().uuid() });
export const getAIDraft = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(input => projectInput.parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("studio_ai_drafts").select("*").eq("user_id", context.userId).eq("project_id", data.projectId).maybeSingle();
    if (error) throw new Error("Could not load saved AI work.");
    return row ? accessibleDraft(context.supabase, row) : null;
  });

export const approveAIOutline = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(input => projectInput.extend({ outline: outlineSchema, brief: briefSchema }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("studio_ai_drafts").update({ outline: data.outline, brief: data.brief, approved: true, updated_at: new Date().toISOString() })
      .eq("user_id", context.userId).eq("project_id", data.projectId).neq("state", "running").select("*").maybeSingle();
    if (error || !row) throw new Error("Wait for the writing attempt to finish before approving your outline.");
    return accessibleDraft(context.supabase, row);
  });

export const generateStudioAI = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(input => projectInput.extend({ brief: briefSchema, operation: operationSchema, automaticCover: z.boolean().default(false), chapterId: z.string().default(""), replace: z.boolean().default(false), editText: z.string().max(12000).default(""), editAction: z.enum(["Improve readability", "Correct grammar", "Expand", "Shorten", "Rewrite", "Change tone"]).default("Improve readability") }).parse(input))
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    const { error: insertError } = await db.from("studio_ai_drafts").upsert({ user_id: context.userId, project_id: data.projectId, brief: data.brief }, { onConflict: "user_id,project_id", ignoreDuplicates: true });
    if (insertError) throw new Error("Could not save the book brief. No writing attempt was started.");
    const { data: row, error } = await db.from("studio_ai_drafts").select("*").eq("user_id", context.userId).eq("project_id", data.projectId).single();
    if (error || !row) throw new Error("Could not load your book brief.");
    const draft = await accessibleDraft(db, row);
    if (data.automaticCover) {
      if (data.operation !== "cover") throw new Error("Automatic cover requests must generate cover artwork.");
      const action = automaticCoverAction(draft);
      if (action === "reuse") return { draft, error: "" };
      if (action === "stop") throw new Error("A previous AI attempt exists. Check saved artwork in Cover Designer; no new attempt was started.");
    }
    if (data.operation === "edit" && !data.editText.trim()) throw new Error("Select a passage before asking for an edit.");
    if (data.operation === "edit") {
      const { data: full, error: accessError } = await db.rpc("has_full_studio_access");
      if (accessError || !full) throw new Error("AI passage editing requires verified active paid access. No credits were charged.");
    }
    if (row.state === "running") throw new Error("A writing attempt is already running. Check its saved results before starting another.");
    if (data.operation === "chapter") {
      requireApprovedChapter(draft.outline, draft.approved, data.chapterId);
      if (JSON.stringify(draft.brief) !== JSON.stringify(data.brief)) throw new Error("The brief changed. Approve the outline again before drafting chapters.");
      if (!data.replace && draft.results[data.chapterId]) return { draft, error: "" };
    }
    const requestId = crypto.randomUUID();
    const { data: lock, error: lockError } = await db.from("studio_ai_drafts").update({ state: "running", operation: data.operation, request_id: requestId, error_message: "", updated_at: new Date().toISOString() })
      .eq("id", row.id).eq("updated_at", row.updated_at).neq("state", "running").select("id").maybeSingle();
    if (lockError || !lock) throw new Error("Your AI work changed in another window. Refresh before starting an attempt.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: creditError } = await supabaseAdmin.rpc("reserve_ai_credits", {
      _user_id: context.userId, _project_id: data.projectId, _request_id: requestId, _operation: data.operation,
    });
    if (creditError) {
      await db.from("studio_ai_drafts").update({ state: "idle", error_message: "", updated_at: new Date().toISOString() }).eq("id", row.id).eq("request_id", requestId);
      const known = ["Not enough AI credits.", "Monthly AI project allowance reached.", "This AI attempt was already charged."];
      const message = known.some(prefix => creditError.message.startsWith(prefix)) ? creditError.message : "Could not reserve AI credits. No generation was started.";
      throw new Error(message);
    }
    const { writeWithAI, writingError } = await import("./studio-ai.server");
    let outputReceived = false;
    try {
      const output = await writeWithAI(data.operation, data.brief, draft.outline, data.chapterId, draft.results["research"]?.research ?? "", data.editText, data.editAction);
      outputReceived = true;
      const key = data.operation === "chapter" ? data.chapterId : data.operation;
      const nextOutline = data.operation === "outline" ? output.outline.map(item => ({ ...item, id: crypto.randomUUID() })) : draft.outline;
      const auxiliary = data.operation === "edit" || data.operation === "cover";
      const changedBrief = !auxiliary && JSON.stringify(draft.brief) !== JSON.stringify(data.brief);
      let saved: DraftRow | null = null;
      if (data.operation === "chapter" || data.operation === "edit") {
        const { error: privateError } = data.operation === "chapter"
          ? await supabaseAdmin.rpc("save_private_ai_chapter", { _draft_id: row.id, _user_id: context.userId, _request_id: requestId, _chapter_id: data.chapterId, _output: output })
          : await supabaseAdmin.rpc("save_private_ai_edit", { _draft_id: row.id, _user_id: context.userId, _request_id: requestId, _output: output });
        if (privateError) throw new Error("Writing completed but could not be saved. Check saved results before starting another attempt.");
        const refreshed = await db.from("studio_ai_drafts").select("*").eq("id", row.id).eq("request_id", requestId).single();
        if (refreshed.error) throw new Error("Your output was saved but could not be loaded. Check saved results; do not repeat the attempt.");
        saved = refreshed.data;
      } else {
      const { data: next, error: saveError } = await db.from("studio_ai_drafts").update({
        brief: auxiliary ? draft.brief : data.brief, outline: nextOutline, approved: data.operation === "outline" || changedBrief ? false : draft.approved,
        results: { ...draftDTO(row).results, [key]: output }, state: "idle", error_message: "", updated_at: new Date().toISOString(),
      }).eq("id", row.id).eq("request_id", requestId).select("*").single();
      if (saveError || !next) throw new Error("Writing completed but could not be saved. Check saved results before starting another attempt.");
      saved = next;
      }
      if (!saved) throw new Error("Could not load saved writing.");
      await supabaseAdmin.from("credit_transactions").update({ state: "completed" }).eq("user_id", context.userId).eq("request_id", requestId);
      return { draft: await accessibleDraft(db, saved), error: "" };
    } catch (error) {
      const { GatewayError } = await import("@lovable.dev/ai-gateway");
      if (error instanceof GatewayError && error.outcome === "not_started") {
        await supabaseAdmin.rpc("refund_ai_reservation", { _user_id: context.userId, _request_id: requestId });
      } else {
        await supabaseAdmin.from("credit_transactions").update({ state: outputReceived ? "completed" : "unknown" }).eq("user_id", context.userId).eq("request_id", requestId);
      }
      const message = writingError(error);
      await db.from("studio_ai_drafts").update({ state: "failed", error_message: message, updated_at: new Date().toISOString() }).eq("id", row.id).eq("request_id", requestId);
      return { draft: { ...draft, state: "failed", error: message }, error: message };
    }
  });
