<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Manuscript projects still persist in localStorage via src/lib/store.ts until the Studio data phase moves them to Lovable Cloud.
- AppShell wraps the root Outlet and chooses public or workspace navigation by pathname; keep one shared layout so product navigation stays connected.
- Accounts use Lovable Cloud auth via src/lib/auth.ts (email/password, Google, Lovable); profile fields in public.profiles, roles in public.user_roles (reader/author/publisher, no admin) — Phase 2 approved a backend; roles never live on profiles to avoid escalation.
- Preserve the verbatim product reference under `.lovable/knowledge/eboookly-master-specification.txt` and keep phase-scoped plans separate from it, so implementation does not silently discard deferred requirements.

- Use un-nested route filenames for full-page subviews and the shared page catalog for deferred workspace shells, so each URL has its own content and metadata without hiding children behind a parent page.
- Keep reusable sign-in and Studio UI outside route modules, so automatic route code splitting preserves shared components.
- Centralize plan data and page metadata in src/lib/product.ts, so prices and canonical URLs stay consistent across public pages.
- Studio AI uses authenticated server functions and the AI Gateway SDK; saved AI drafts belong to the signed-in author, while manuscript projects remain browser-persisted until the production data phase.
- Store author-approved outlines and individual AI outputs separately from manuscript text; drafting requires approval and inserting output is explicit, so AI never replaces author writing automatically.
- Use a persisted per-draft writing lock and conditional revision updates; never automatically replay an interrupted inference, because its billing outcome may be unknown.
- Keep manuscript bodies as Markdown shared by the rich editor and exporters; optional formatting, cover and revision fields preserve older browser projects.
- Generate book previews client-side with bundled Unicode fonts and EPUB packaging, and keep complete exports unavailable until verified paid entitlements exist.
- AI edits and cover artwork reuse owner-scoped draft storage and the persisted inference lock; applying suggestions is explicit and auxiliary operations do not invalidate approved outlines.
