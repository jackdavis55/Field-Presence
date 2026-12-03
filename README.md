# FieldPresence

FieldPresence is a local demonstration of management field engagement for a fictional high-reliability organisation. Plan visits, record spontaneous or retrospective engagements, share completed learning and track follow-up commitments. The diary, radar and monthly engagement mix use the same underlying records.

## Run locally

Prerequisites are Node.js 22.12 or newer, npm and Docker. The npm lockfile fixes dependency versions. The Supabase CLI is available through the project dependencies.

```sh
npm ci
npx supabase start
npx supabase db reset
npx supabase status
cp .env.example .env.local
npm run dev -- --hostname 127.0.0.1
```

Before starting Next.js, fill in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` from your **local** stack’s API URL and service-role or secret key. The local API defaults to port 56321 to avoid common conflicts with other Supabase projects. Open http://127.0.0.1:3000. The header selector controls attribution for new changes. Keep the key server-side and keep `.env.local` private.

`supabase db reset` replaces this project's **local** database. Use it to restore the initial demo and discard local edits. Import order for an empty database is `supabase/migrations/0001_initial.sql` followed by `supabase/seed.sql`. The seed adds fictional data and can be re-run without duplicating seeded records. A reset recalculates seed dates relative to the reset date.

For an already prepared hosted database, use its project URL and server-side secret or service-role key in `.env.local`. A publishable key cannot read or write this app’s tables. Put only synthetic data in any hosted database and still run the Next.js app locally or behind an independently managed access boundary.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Before Playwright, export `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_ANON_KEY` for the **local** stack into the shell. The browser suite writes test records, refuses non-loopback database URLs and starts a separate Next.js process. The anonymous key enables a direct REST permission check. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` only if reusing a browser installed outside the expected Playwright bundle. Reset the local database after the suite to restore the initial dataset.

Regenerate the database schema types with `npx supabase gen types typescript --local > lib/database.types.ts` when the SQL schema changes.

## Measurement and workflow decisions

- Completed records count by actual local start. Co-managers and observations do not increase engagement counts. An explicitly selected origin distinguishes an arranged engagement from a spontaneous interaction. Host notification is independent.
- A healthy reference is specific to a work group and month. Zero and missing references are displayed explicitly. Both origins contribute equally. Future scheduled coverage includes outstanding planned bookings and any completed activity in that period. Spontaneous future volume is unknown.
- The timezone defaults to Europe/London and is configurable with `FIELD_TIMEZONE`. The clock-change gap is rejected. When a wall-clock time repeats in autumn, the conversion uses the later occurrence.
- The recent seed cohort has 30 engagements, with six full months of supplementary history and a separate forward plan. Local tests are run against disposable synthetic data.
- The migration is intended for fresh databases. An existing earlier FieldPresence schema would require a separate, reviewed upgrade migration.

## Demo boundary

Anyone who reaches this unauthenticated app can edit its records. Identity selection provides unverified attribution. The transactional history is ordinary database history. Database grants and RLS block direct anonymous and authenticated access. The server intentionally acts as the privileged role. Keep deployment private or use a separately managed access boundary.

Use fictional names and details only. Site procedures, authorised personnel and formal reporting systems take precedence. Referrals are recorded manually. Operational rollout requires authentication, role-based access, verified audit attribution, retention and information classification controls, a hosting and security review, and local approval of the guide.

### Verified in this workspace

Lint, strict TypeScript, five unit tests, the production build and five Playwright tests passed. Playwright covered the plan-to-closure journey, a mobile retrospective log, urgent validation, duplicate-submit prevention, stale edits, monthly reference history, keyboard drawer navigation and anonymous API denial. The desktop and mobile dashboard screenshots were reviewed. This was a targeted visual and accessibility check rather than a complete WCAG audit.

The generated seed now includes a small current-month cohort so a demo set up early in the month has completed activity to display. On databases seeded from the earlier file, re-running the current seed adds those examples without duplicating existing records. Existing seeded records and user edits are preserved.
