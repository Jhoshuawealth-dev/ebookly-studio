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
- Accounts use Lovable Cloud auth via src/lib/auth.ts (email/password, Google, Lovable); profile fields in public.profiles, roles in public.user_roles (reader/author/publisher) — Phase 2 approved a backend; roles never live on profiles to avoid escalation.
- Preserve the verbatim product reference under `.lovable/knowledge/eboookly-master-specification.txt` and keep phase-scoped plans separate from it, so implementation does not silently discard deferred requirements.

- Use un-nested route filenames for full-page subviews and the shared page catalog for deferred workspace shells, so each URL has its own content and metadata without hiding children behind a parent page.
- Keep reusable sign-in and Studio UI outside route modules, so automatic route code splitting preserves shared components.
- Centralize plan data and page metadata in src/lib/product.ts, so prices and canonical URLs stay consistent across public pages.
- Studio AI uses authenticated server functions and the AI Gateway SDK; saved AI drafts belong to the signed-in author, while manuscript projects remain browser-persisted until the production data phase.
- Store author-approved outlines and individual AI outputs separately from manuscript text; drafting requires approval and inserting output is explicit, so AI never replaces author writing automatically.
- Use a persisted per-draft writing lock and conditional revision updates; never automatically replay an interrupted inference, because its billing outcome may be unknown.
- Keep manuscript bodies as Markdown shared by the rich editor and exporters; optional formatting, cover and revision fields preserve older browser projects.
- Generate books client-side with bundled Unicode fonts and EPUB packaging; full export preparation and download must recheck server-verified live paid entitlements, because client plan flags are not evidence of payment.
- AI edits and cover artwork reuse owner-scoped draft storage and the persisted inference lock; edits and manual cover changes are explicit, while new signed-in projects automatically attach their first cover without replacing an existing image.
- Automatic covers run only on project creation, reuse saved artwork and never replay a prior attempt; this prevents page loads or ambiguous failures from charging twice.
- Store subscriptions and credit ledgers as owner-readable, service-write-only data; only verified provider events may activate paid access, because authors cannot grant themselves plans or balances.
- Reserve AI credits and monthly AI-enabled project slots atomically after acquiring the draft lock; refund only confirmed unstarted calls and never replay unknown outcomes, to prevent concurrent overspending and duplicate billing.
- Keep plan allowances and action costs configurable in protected database configuration; manuscript projects stay browser-local and project quotas govern AI-enabled projects per billing period until the Studio data phase.
- Keep billing UI outside route modules and preserve the existing subscription URL alongside its account alias, so route splitting and shared navigation stay connected.
- Marketplace listings, categories, reviews, favourites, basket and library live in Lovable Cloud; listings and library ownership are service-write-only, so books cannot be self-published or self-granted without editorial approval or a verified purchase.
- Public marketplace reads use the browser client under RLS; reader actions use authenticated server functions, with pure rules in src/lib/marketplace.ts so they stay testable.
- Render marketplace cover_url through the shared BookCover everywhere, and render previews with raw HTML disabled, so storefronts, baskets and libraries retain consistent safe book presentation.

- Keep vendor storefront setup and submissions under RLS; private PDF/EPUB files use owner-prefixed storage paths, and only service-write editorial decisions create listings, so vendors cannot self-approve.
- Vendor dashboards use security-invoker aggregate counts and public storefront loaders use anon-safe server reads; never infer historical earnings from current prices or report untracked activity.

- Planned admin permissions must be protected separately from self-service account roles and checked server-side, so vendors cannot grant themselves book-approval access.
