# ReviewBlind

ReviewBlind is a five-challenge JavaScript code-review study. It uses Next.js 16.4.6 App Router and Cache Components, React, Tailwind CSS, Flagsmith Cloud, and Supabase. The participant flow is closed unless explicitly enabled.

## Local setup

Use Node.js 22 LTS and npm. From the repository root run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Copy `.env.example` to `.env.local` and fill in Development values when you are ready to use hosted services. Leave the experiment disabled until the Development database migration and Flagsmith checks are complete. The home page and closed review state work without service credentials.

| Variable | Value or purpose |
| --- | --- |
| `REVIEWBLIND_ENVIRONMENT` | `development` for local and Preview, `production` for Production. Missing or invalid values keep the study closed. |
| `REVIEWBLIND_EXPERIMENT_ENABLED` | Literal `true` opens review enrollment and progression. Default to `false`. |
| `REVIEWBLIND_SESSION_SECRET` | An independently generated high-entropy secret per environment, at least 32 characters. Keep it stable during a study. |
| `FLAGSMITH_ENVIRONMENT_ID` | Matching Flagsmith Cloud client environment key. The server uses it for identity evaluation and event ingestion. |
| `SUPABASE_URL` | Matching Supabase project API URL. Use separate projects for Development and Production when possible. |
| `SUPABASE_SECRET_KEY` | Supabase server secret key. The app uses service-role access. |
| `REVIEWBLIND_ANALYTICS_USER` | Dashboard operator username without a colon. |
| `REVIEWBLIND_ANALYTICS_PASSWORD` | Unique high-entropy dashboard password, at least 24 characters. |

Generate independent secrets locally using a password manager or `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Put them directly into the appropriate secret storage. All variables are server-side. Keep the previous `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_ID` out of the new configuration. Vercel injects its own `VERCEL` variable, which the application uses to select the trusted platform IP header.

## Database

Review and apply [20261128000100_reviewblind_sessions.sql](supabase/migrations/20261128000100_reviewblind_sessions.sql) to an approved Development project first. In the Supabase dashboard, select the intended project, open **SQL Editor → New query**, paste the complete migration, and run it once. If you already manage the project with Supabase CLI migrations, use that workflow instead and record this version there. Do not apply it twice.

The migration can bootstrap a fresh project or extend the original `public.review_results` table. For an existing project, take a snapshot and review the column types, constraints, and other consumers before applying. It leaves historical results intact, adds nullable fields for idempotent replay and tracking the actual recommendation denominator, creates session and rate-limit tables, and adds service-role-only RPCs. The registered legacy analytics RPC remains available to the service role. Existing apps using the affected tables or legacy RPC with anonymous or authenticated Supabase roles will lose that direct access. Historical rows without a recorded denominator use two incorrect recommendations per review, matching the original challenge set.

Only apply the migration to the intended Production project once it has been reviewed and approved. Avoid using a real participant session to verify the migration. Check the dashboard and use the Development project for test submissions.

## Flagsmith Cloud

1. Open the intended environment in Flagsmith. Use an existing separate Development environment for a manual test. Scope the Production environment key to the Production deployment.
2. Verify that the enabled multivariate feature is named `review_sequence`. Its two exact string values are `ai_first` and `human_first`. Verify that the native experiment uses this feature and that the environment serves identity evaluations with enrollment metadata. A multivariate flag by itself does not establish experiment enrollment.
3. Check the running experiment, eligibility, allocation, and metric configuration against the study protocol. A 50/50 split is the intended allocation if that is what the existing protocol specifies. Keep the existing study configuration stable during collection and do not reset or recreate the existing experiment.
4. Configure or verify the existing metrics by matching event names exactly. The app emits `review_started`, `review_completed`, `review_accuracy` (0–100), `review_passed`, `unsafe_approval` (count when nonzero), and `incorrect_ai_agreement` (count). `review_completed` measures completion, while final accuracy is the primary decision-quality outcome. It also emits the SDK's reserved flag exposure event with the experiment ID.
5. In Development only, open the app with the study enabled and use separate browser profiles as needed to observe both assignments. Verify exposure and completion use the same identity in that environment. Local random assignment is deliberately absent. Use the local automated suite to exercise both arms without waiting for an assignment.

See [Flagsmith experimentation setup](https://docs.flagsmith.com/experimentation/set-up-with-a-coding-agent) and the [JavaScript SDK](https://docs.flagsmith.com/integrating-with-flagsmith/sdks/client-side-sdks/javascript). The installed SDK labels its experimentation events API experimental. Keep the lockfile and run the contract tests before upgrading.

## Architecture and methodology

- On consent, the server issues a signed, 30-day HttpOnly cookie scoped to the review API. It resolves the pseudonymous identity in Flagsmith, checks eligibility, and stores the verified variant. Credentials and cookie namespaces are separated by environment. The browser sends decisions and challenge IDs only.
- Both groups get the same five challenges, in the same order, with the same controlled, prewritten recommendations. AI-first sees the recommendation with the challenge. Human-first must save an initial choice before the server releases the recommendation. Ground-truth answers and explanations are returned with the saved result and debrief.
- Supabase guards progress with a revision counter and stores a unique result for each session. Retries and reloads recover saved results. Flagsmith outcomes are tracked separately. Claims prevent concurrent sends for the same session. Failed deliveries can retry on later requests or from the results screen. The application records delivery only after an ingestion success response.
- Final accuracy is correct decisions divided by all five challenges. Four correct decisions pass. Secondary measures include unsafe approvals, false rejections, incorrect recommendation agreement, and completion. Within Human-first, compare initial and final decisions. Treat the dashboard as descriptive, monitor differential attrition, and define inclusion criteria and the analysis before reviewing outcomes.
- Participants can leave at any time. Browser sessions are pseudonymous, so clearing cookies or switching browsers can create another identity. The app cannot establish one response per person. For the same reason, repeated participation and sharing the challenge answers remain possible. A publicly accessible source repository can reveal the challenge fixtures and answers.

The dashboard uses a shared operator account. Use HTTPS and restrict access at the deployment layer where practical. Vercel rate limiting keys use HMAC-derived buckets and do not store raw IPs in Supabase. Shared networks can hit the same rate limit, and other hosts use one fallback bucket. This is a first line of defense. Use an edge firewall for a public study with sustained or distributed abuse.

A lost Flagsmith acknowledgement can cause a repeated event. Pending delivery depends on a request retry, so abandoned sessions and service failures can leave events undelivered. The dashboard uses saved Supabase results. Rotating the session secret invalidates existing browser sessions. Changing a Flagsmith environment key prevents pending events for existing sessions from being sent under a different key. Establish access and retention policies for the Supabase session and result rows and the Flagsmith identity and event data before recruiting.

## Verification

```sh
npx --no-install tsc --noEmit --incremental false
npm run lint
npm test
npm run build
```

The Node test suite drives the real route handlers with Next.js request/response objects and uses the installed Flagsmith SDK with mocked HTTP responses. Supabase is mocked in memory. The tests do not connect to either hosted service. They exercise both arms, scoring boundaries, invalid and duplicate requests, lost insert responses, telemetry retries, and unauthorized analytics access. The suite does not validate live service configuration, run a browser, or apply SQL.

## Deploy to Vercel

1. After review, push the repository yourself. In Vercel select **Add New → Project**, import the repository, and select the **Next.js** framework preset and the repository root. Select Node.js 22.x in project settings. Use `npm ci` for Install Command and the default `npm run build` for Build Command. Leave Output Directory on the framework default.
2. In **Project → Settings → Environment Variables**, enter the eight variables above. Scope Development and Preview to Development values. Scope Production to its own project, session secret, dashboard credentials, and Flagsmith environment. Keep `REVIEWBLIND_EXPERIMENT_ENABLED=false` for Production. Keep Preview disabled until deliberately opening a Development-only test Preview.
3. Apply the approved SQL migration to Development. Deploy a Preview with the Development configuration, optionally enable enrollment there and redeploy, and manually verify both arms, resume behavior, an unauthorized `/analytics` request, an authorized dashboard, and coherent Flagsmith telemetry.
4. Apply the approved SQL migration to Production. Deploy the Production branch while closed. Verify the home page, closed review screen, and operator dashboard over HTTPS. A closed review should generate no enrollment or conversion traffic. Confirm SSL and that the environment banner says Production. Do not submit test reviews against Production.
5. When recruitment is authorized and the existing Flagsmith experiment is ready, set the Production availability variable to `true` and redeploy. To close recruitment and stop new decisions, set it to `false` and redeploy. Existing sessions can still retrieve completed results. Disable access to old deployments through your project controls, since changing an environment variable only affects new deployments.

See [Vercel Git deployments](https://vercel.com/docs/git), [project settings](https://vercel.com/docs/project-configuration/project-settings), and [environment variable management](https://vercel.com/docs/environment-variables/managing-environment-variables).