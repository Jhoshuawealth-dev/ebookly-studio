# Eboookly — complete product architecture and Phase 1 implementation plan

## Scope and source of truth

Preserve the entire uploaded specification verbatim in `.lovable/knowledge/eboookly-master-specification.txt`. Every requirement remains in the roadmap; deferred does not mean removed.

**Build Phase 1 only after approval:** brand identity, public website, real navigation, responsive layouts and dashboard shells. Keep this stage frontend-only, without an admin area. Preserve existing browser accounts, onboarding, projects, manuscript editing and stored data; do not expand those into later-phase systems.

The official illustration was not attached. Use the written purple/indigo direction for the initial composition, then align with the supplied illustration when available. Exact visual-reference matching cannot be verified without it.

## Phase 1 deliverables

- Purple/indigo/lavender semantic tokens, premium typography, open-book logo, prescribed brand/domain/tagline, controlled accents and soft shadows.
- Studio public homepage at `/`; preserve existing writing desk at `/studio`, storage keys, accounts, onboarding and project/view links.
- Accessible desktop/mobile public navigation and real CTA links.
- Prescribed hero copy, centered realistic laptop showing miniature Studio, all four surrounding product cards, book-themed assets, five benefits and final signup CTA. Real components, not a full-page screenshot; safe stacked mobile composition.
- Separate subscription and commission revenue sections. Exact specified plan prices/features/rights; no invented quotas, unlimited AI or commission discounts.
- How It Works and Pricing; marketplace/book/category/storefront previews; all specified workspace, account, support and legal shells.
- Preserve sample content honestly. No fake recovery emails, live payments, analytics, AI, publishing, legal guarantees or security. Factory is an internal-operation preview, not an admin system.

## Route inventory

Each page has its own route and metadata; typed links never target missing pages.

| Area | Routes |
|---|---|
| Public | `/`, `/how-it-works`, `/marketplace`, `/marketplace/category/$slug`, `/book/$slug`, `/store/$username`, `/pricing`, `/login`, `/signup`, `/forgot-password` |
| Existing compatibility | Keep `/signin` working alongside `/login`; preserve `/onboarding` and existing homepage project/view query links |
| Account and reader | `/dashboard`, `/library`, `/notifications`, `/settings`, `/pricing/subscription` |
| Studio | `/studio`, `/studio/create`, `/studio/editor/$id`, `/studio/my-books`, `/studio/cover-designer` |
| Vendor | `/vendor`, `/vendor/books`, `/vendor/books/new`, `/vendor/orders`, `/vendor/customers`, `/vendor/earnings`, `/vendor/withdrawals`, `/vendor/storefront`, `/vendor/promotions`, `/vendor/reviews`, `/vendor/marketing`, `/vendor/analytics`, `/vendor/settings` |
| Marketing | `/marketing`, `/marketing/articles`, `/marketing/social`, `/marketing/calendar`, `/marketing/campaigns`, `/marketing/accounts` |
| Factory operation previews | `/factory`, `/factory/opportunities`, `/factory/validation`, `/factory/research`, `/factory/projects`, `/factory/production`, `/factory/quality`, `/factory/editorial`, `/factory/publishing`, `/factory/performance` |
| Support | `/help`, `/faq`, `/support`, `/support/tickets` |
| Legal | `/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/legal/subscription-billing`, `/legal/vendor-agreement`, `/legal/buyer-policy`, `/legal/refunds`, `/legal/copyright`, `/legal/acceptable-use`, `/legal/content-moderation` |

Additional URLs cover named interfaces without changing business rules.

## Connected product architecture and journeys

- **Studio:** topic, audience, purpose, style, tone, language, length and instructions → research/titles → author-approved editable outline → incremental chapters → author-controlled editing → cover → formatting/preview → eligible PDF/EPUB exports → optional submission.
- **Marketplace/reader:** search/categories/filters/sorts → details/preview → favourites and multi-vendor cart → verified payment → library, authorized downloads, receipts and reviews. Buyers need no creation subscription.
- **Vendor:** application/profile/payout checks → storefront → external or Studio upload → validation → editorial approve/reject/revise → publication → orders, permitted customer information, earnings, withdrawals, promotions and analytics. Existing-book sellers need no creation subscription; uploads never auto-publish.
- **Marketing:** book-linked articles/social/campaigns → Manual, Approval or Automatic mode → official OAuth → approval/calendar → supported publishing → actual available analytics. Automatic mode has topic restrictions, schedules, limits, approval settings, pause and disconnect.
- **Factory:** discovery → validation → research → incremental production → quality report → mandatory human editorial approval → separate Eboookly-owned publication → marketing/performance. One book every 72 hours is a quality-dependent target, not an automatic publishing deadline.
- **Identity:** one account can hold eligible Reader, Author, Creator, Vendor, Publisher and Editorial Reviewer roles. Onboarding asks create/sell/read/build-business goals; later backend permissions authorize sensitive actions.

## Technical design

### Frontend now

Keep React, TypeScript, TanStack Start/Router and Tailwind v4. Shared public/workspace layouts wrap an Outlet at the root. Preserve browser stores and empty server snapshots. Phase 1 adds no Cloud, backend, private keys or financial integrations.

Reuse existing accessible UI components. Homepage modules: EboooklyLogo, NavigationBar, HeroSection, LaptopShowcase, four product feature cards, RevenueStreams, BenefitsSection, FinalCTA and Footer. Centralize metadata, pricing and shell definitions. Use project asset pointers for media; social image tags require an actual hosted cover URL.

### Future backend, authentication and storage

After separate approval, Lovable Cloud supplies PostgreSQL, verified auth and private storage, with TanStack server functions/routes using the supported runtime. Replace demo accounts through a deliberate migration that preserves local projects. Support verified sessions, email verification/recovery, profiles, multiple roles and isolated private data. Authorized downloads and server-enforced entitlements, AI usage and configurable project/storage/social-account limits are mandatory. Phase 1 offers no frontend-only security guarantees.

### Future normalized data areas

- Identity: profiles, user_roles, creator_profiles, vendor_profiles, vendor_stores.
- Books: books, book_chapters, book_files, book_versions, book_categories, book_listings, book_references.
- Reviews/workflow: book_reviews, book_approvals, book_quality_reports.
- Commerce: orders, order_items, payments, subscriptions, subscription_plans, plan_entitlements.
- AI/jobs: usage_credits, ai_jobs, ai_job_outputs.
- Finance: marketplace_commission_settings, vendor_earnings, financial_ledger, vendor_payouts, refunds.
- Marketing: articles, social_accounts, social_posts, content_schedules, marketing_campaigns, marketing_analytics.
- Factory: ebook_factory_projects, ebook_factory_reviews; separate ownership/publisher and revenue classifications.
- Communication: notifications, support_tickets, audit_logs.

Apply foreign keys, indexes, constraints, transactions and narrow access policies. Snapshot commission per purchase; use an auditable ledger and idempotent transaction identifiers. No schema is created in Phase 1.

### AI, background work and commerce later

OpenAI is the intended primary provider, accessed server-side through the supported AI gateway. Never expose keys. Jobs retain queued/processing/completed/failed/cancelled states, incremental successes, safe retries and cancellation. Separate verified research from suggestions; originality indicators do not guarantee legal clearance.

Evaluate Paystack and Flutterwave for country/currency availability, international/card payments, recurring billing, refunds, payouts, settlement, webhooks and supported methods. Use a provider abstraction, signed webhooks, server verification and idempotency. Allocate order items by owner; eligible $50 third-party sales yield $5 commission and $45 vendor proceeds before adjustments. Free downloads generate no commission; reverse refunds/chargebacks and preserve historical rates. Keep subscriptions, third-party commission and owned-book revenue separate.

Use official social OAuth, secure tokens and supported publishing only; analytics must be real. Notifications cover all specified account, AI, editorial, finance and publishing events with preferences. Support tickets have tracking; email and external integrations are later dependencies.

## Risks and decisions requiring later confirmation

- Missing illustration prevents exact reference matching; use the written direction meanwhile.
- No backend/AI/payment/social/email integration is connected. Preview screens cannot imply live service, private storage or real finance.
- Before finance: confirm jurisdiction, payout eligibility, settlement timing, taxes and provider capabilities.
- Usage quotas are unspecified: keep configurable, never invent allowances. AI cost, research reliability, copyright and legal review need safeguards.
- OAuth review and platform restrictions may limit publishing; promise supported capabilities only.
- Legal/refund text and permitted customer information need approved policies. Real Factory editorial permissions need backend authorization.

## Development sequence and testing

Preserve all 12 phases, each requiring approval: (1) brand/public pages/shells; (2) verified identity/roles/backend; (3) AI ideas/research/outlines/chapters; (4) editor/covers/formatting/export/QA; (5) plans/billing/entitlements; (6) marketplace/library/cart; (7) vendors/uploads/approval; (8) verified finance/commission/ledger/payouts/refunds; (9) marketing generation; (10) official social/scheduling; (11) Factory production/approval; (12) security/performance/SEO/legal/support/launch.

Phase 1: route tests and concrete price/commission tests; desktop/tablet/mobile navigation and CTA flows; every route; no overflow, overlap, broken images or new console/build errors. Verify existing project create/edit/reload and demo accounts. Every content route gets unique metadata; configure canonical URLs, sitemap and robots without claiming domain connection.

Later: outline/editorial gates, upload validation, incremental job retries, export rights, role/data isolation, authorized downloads, webhook signatures/replays, commission/refund reversals, ledger separation, OAuth pause/disconnect, scheduling and actual analytics.

Report working controls separately from previews, dependencies and approval decisions. Phase 1 is not production readiness or authorization for Phase 2.
