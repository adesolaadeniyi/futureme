# Engineering, privacy and release operations

## Architecture

| Layer | v0.1 | Launch direction |
| --- | --- | --- |
| Frontend | Next.js App Router, React and TypeScript. Inputs and charts run in the browser. | Responsive web remains the main acquisition and validation channel. |
| Model | Shared deterministic monthly simulation. Code and outputs versioned with the release. | Add sensitivity analysis, independent math review and backward-compatible processing of saved cases. |
| Backend | Optional local POST /api/simulate, same model and validation as the UI. JSON body capped at 8 KB, responses uncached. | Use versioned API contracts and rate limits before exposing the API publicly. |
| Database and authentication | Draft Supabase migration for owner-scoped scenarios. Anonymous prototype requires no account. | Supabase Auth with email OTP or magic links and first-party server-side sessions. Use authenticated user context for scenario CRUD. |
| Hosting | Local Next.js production build and independently runnable HTML. | Deploy from an owner-controlled private GitHub repository to an owner-controlled Vercel project once an eligible plan and spending limits are approved. |

The JSON contract accepts `{kind, inputs, years}` with `kind` one of `career`, `move` or `housing`. Output is a month-zero-to-horizon series plus end difference (alternative minus baseline) and the first month the alternative catches up after being behind. Bad inputs return 400, wrong content type 415 and large bodies 413. Example values and bounds are defined by `lib/model.ts`.

## Financial model conventions

Career uses a common effective deduction rate and annual salary growth for both paths. The new role begins after the selected pay gap, and training costs occur at month zero. Relocation treats pay as take-home and flat, inflates monthly expenses at each year boundary and charges moving costs at month zero. These two outputs are cumulative dollar flows, with no investment growth or inflation discount.

Housing uses a fixed-rate amortization schedule, financed principal equal to price less down payment and end-of-month investment deposits. Annual effective home appreciation and investment return are compounded monthly, while rent changes once per year. The renter invests the cash a buyer spends up front. Both alternatives invest any monthly savings relative to the more expensive path. At each point, the buyer's total reflects net sale proceeds plus invested savings. Taxes on investments, personal tax benefits, variable ownership costs, opportunity costs outside the modeled investment and lender eligibility are outside scope. Catch-up is a first crossing and can be followed by another reversal.

## Data and security

The UI stores entered data in memory with zero analytics, cookies or storage. It never calls the simulation API. The offline file blocks connections with a content security policy; the Next.js version includes anti-framing, no-referrer and no-index headers. Indexing directives do not enforce access control.

The draft schema links each scenario to a Supabase Auth user, provides owner-only row-level security for all CRUD actions and deletes scenarios on account deletion. Before launching saved scenarios, test anonymous denial and two-user isolation, deploy migrations in staging, implement secure session refresh and same-origin mutations, reject unsafe redirects, and exclude scenario values and credentials from logs or vendor analytics. Keep privileged keys server-side and limit billing webhook credentials by environment.

Publish an accurate privacy notice before collecting personal data. Implement authenticated export and account deletion, define retention and backup expiry, and verify backup restore, billing-data separation, vendor agreements and incident response. Classify scenario financial inputs as private. Keep MFA and recovery ownership in the founder's accounts. Run accessibility, dependency and security checks against the deployed build. Review request throttling, timeouts, privacy-safe observability, production CSP, and error handling before public release. See [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) and [Supabase user management](https://supabase.com/docs/guides/auth/managing-user-data).

## Deployment and ownership

Use the pinned npm lockfile and Git tags to reproduce each release. Pull requests should pass tests, TypeScript and a production build. After owner authorization, use separate staging and production Supabase projects and configure a protected Vercel preview with synthetic data. Verify domain/DNS ownership, admin access, migration roll-forward and rollback, environment isolation and billing budgets. Keep company-owned Git, DNS, Supabase, Vercel and future store accounts, and maintain backups and an offboarding runbook. A standard Node build allows movement to another host. Vercel's Hobby plan is limited to personal or noncommercial use. Confirm plan and preview-protection terms before any hosted commercial pilot. See [Vercel terms](https://vercel.com/legal/terms) and [Next.js deployment options](https://nextjs.org/docs/app/getting-started/deploying).

## Future iOS and Android

Use responsive web first to validate device use and repeat engagement. Evaluate Expo/React Native after the private beta. Extract the dependency-free TypeScript model into a shared workspace package, retain versioned API schemas, and rebuild responsive controls with native accessibility. Use OS secure storage for tokens, deep links for auth, explicit consent for cloud sync, and keep offline cases local until users choose to sync. Before TestFlight or Play closed testing, verify account deletion, store disclosures, subscriptions, offline sync and platform accessibility with owner-controlled developer accounts.
