# WhyLab AI: local setup and Vercel deployment

This release is deployable as an **offline educational MVP**. All virtual-instrument readings are mathematical simulations. Separately entered physical readings in My Lab Memory are user declarations, not authenticated hardware acquisition. Korean and English share the same functionality. The live OpenAI connection and official manufacturer facts remain unverified; do not represent them as verified demo capabilities.

## Local production preview

Use Node.js 24 and npm 11. The repository includes strict TypeScript, ESLint correctness checks, translation coverage, Vitest and Playwright.

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run start -- --hostname 0.0.0.0 --port 3000
```

Open `http://localhost:3000`. No environment credentials are needed. Development: `npm run dev -- --hostname 0.0.0.0 --port 3000`. On the managed workspace, `npm ci --cache /workspace/.npm-cache` uses the writable cache. Browser tests require port 3000 free and a completed build; the test runner starts/stops its own server:

```sh
npx playwright install chromium
npm run test:e2e
```

This cloud machine uses `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e`. GitHub CI installs Chromium and its system dependencies itself. The CI workflow is supplied, but a remote GitHub Actions run is not claimed unless actually observed.

## Vercel import

1. Import `ddang-mok/whylab-ai` into Vercel and select the reviewed feature branch for a preview deployment. Root directory: repository root; framework: Next.js; Node runtime: 24.x.
2. `vercel.json` supplies `npm ci` and `npm run build`. Use Next.js's default output detection. Do not enable static export: locale cookies require dynamic server rendering, and APIs require a server runtime.
3. Leave all API keys, accounts and signing secrets unset. Keep `ENABLE_AI_REFLECTION=false`. No `NEXT_PUBLIC_` secret is allowed.
4. Deploy the preview through your Vercel account. This task prepares configuration; it does not create an account, claim a published URL or deploy production.
5. On the actual preview URL, verify `/`, `/dashboard`, `/safety`, all four instrument links, `/prelab`, `/lab/breadboard?import=reviewed` after confirmation, `/lab/instruments`, RC/DC experiments, `/lab/troubleshooting`, `/memory`, `/reflection/memory` with a selected local record, `/reflection/tutor`, `/reports` and `/references` at mobile/desktop widths. Switch language, reload, and confirm progress/student writing remain. Complete a real virtual run before expecting a report source.
6. Export a report JSON, verify the original student text and numerical facts against the screen, and confirm offline practice is explicitly labelled. An empty browser correctly starts with no completed lessons or reports.

Do not globally cache localized HTML across users/languages or change versioned learning namespaces. Local progress is origin-specific: localhost, preview subdomains and production each have separate browser storage. Previewing a different origin will not carry earlier progress automatically. Exported reports are local files, not an import/migration or cloud-sync feature.

## Online AI boundary

The current account/address/global quota maps are process-local and cannot enforce distributed limits across Vercel instances. `onlineConfigured()` therefore **fails closed when `VERCEL=1`**, even if provider credentials are accidentally set. Both tutoring and PDF/image analysis use this same gate; offline workflows remain available. This is intentional deployment protection, not a claim that serverless online mode is complete.

For an explicitly reviewed single-process host, optional online settings are documented in `.env.example` and `SOCRATIC_TUTOR.md`: server-only provider key/model, unique signing secret, provisioned pseudonymous accounts, authentication, origin/CSRF checks, quotas, explicit learner consent and privacy/safety evaluation. Never commit real credentials. Run an actual credentialed smoke test before showing live AI in a demo; automated provider tests use mocks. Do not set `VERCEL` to evade the guard on Vercel.

Before enabling online use on a horizontally scaled/serverless host, implement an atomic shared limiter/account budget, evaluate authentication/account provisioning and provider retention/privacy, validate live model/schema behavior and perform safety review. No automatic runtime enabling is part of deployment preparation.

## Release acceptance and rollback

Use the checks in `PROGRESS.md` and CI. Local tests verify code and simulated flows; they do not prove Vercel connectivity or live provider operation. After an actual deployment, record the URL, commit and smoke results separately. If a preview fails, retain the previous deployment and inspect sanitized build/runtime logs; do not add client-side keys or bypass guards to make a demo appear online.

## Scientific and third-party references

- `INTEGRATED_LAB.md`, `VIRTUAL_INSTRUMENTS.md`, `TROUBLESHOOTING.md`: equations, source/probe loading, acquisition assumptions and deterministic models.
- `SOURCES.md`, `/references`: official Keysight document links, model/feature mappings and verification status. All 33 model-specific facts remain unverified; teaching ranges are not manufacturer specifications. No endorsement is implied or proprietary manual redistributed.
- `SOCRATIC_TUTOR.md`, `BREADBOARD_AND_PRELAB.md`: AI selector/schema/grounding, offline provenance, upload limitations and privacy.
- `REPORTS.md`: report snapshots, numerical provenance, student-written content, export and persistence.
- `package.json`/lockfile: Next.js, React, next-intl, Tailwind, Recharts, Lucide, OpenAI SDK, Zod and test/lint dependencies. Package licenses remain their respective authors' licenses; this repository's application code remains UNLICENSED.

## Phases16–19 submission snapshot

Phase16–19 implementation is committed at `a33ab9130b50fe7a7c4db632b9c20845bebc948a` and pushed to `feat/phase16-19-real-world-readiness-20261126`; a documentation-only follow-up records the release gates. Select the reviewed branch/commit, verify `git status` and check the actual hosting deployment revision. Keep `.env.example` credentials empty and uploads/local records/build outputs excluded. No actual preview or production deployment has been performed. A passing local build does not verify a deployed site; actual URL/log/browser QA remains BLOCKED. See [current real-world evidence](REAL_WORLD_READINESS.md); the [earlier demo review](FINAL_DEMO_READINESS.md) retains its historical pre-commit state.
