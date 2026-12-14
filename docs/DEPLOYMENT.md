# WhyLab AI: local setup and release validation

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

## Current development workflow

The repository is the source of truth. Use the reviewed development branch, run the root Next.js server, and open `/lab/digital-twin`. No external deployment is configured or required. Do not use static export because locale cookies and API routes require a server runtime. Verify the education routes, configurable 3D layout, seat measurement workflows, locale switching and preservation of original records. Browser storage remains local to its origin.

## Online AI boundary

The process-local quota maps cannot enforce distributed limits. Online AI is disabled unless both WHYLAB_SINGLE_PROCESS_ONLINE and ENABLE_AI_REFLECTION are explicitly true and the existing credential/session/account requirements are met. Keep both false for routine development and demos. Only an explicitly reviewed single-process host may enable this mode. Distributed rate limits, authentication, privacy/safety review, and a real provider smoke test remain prerequisites for wider release. Never commit real credentials or treat mocks as live inference.

## Release acceptance

Run lint, typecheck, unit tests, production build and browser tests. Historical deployment checks are not evidence for this revision. Preserve existing measurement records and avoid destructive demo steps.

## Scientific and third-party references

- `INTEGRATED_LAB.md`, `VIRTUAL_INSTRUMENTS.md`, `TROUBLESHOOTING.md`: equations, source/probe loading, acquisition assumptions and deterministic models.
- `SOURCES.md`, `/references`: official Keysight document links, model/feature mappings and verification status. All 33 model-specific facts remain unverified; teaching ranges are not manufacturer specifications. No endorsement is implied or proprietary manual redistributed.
- `SOCRATIC_TUTOR.md`, `BREADBOARD_AND_PRELAB.md`: AI selector/schema/grounding, offline provenance, upload limitations and privacy.
- `REPORTS.md`: report snapshots, numerical provenance, student-written content, export and persistence.
- `package.json`/lockfile: Next.js, React, next-intl, Tailwind, Recharts, Lucide, OpenAI SDK, Zod and test/lint dependencies. Package licenses remain their respective authors' licenses; this repository's application code remains UNLICENSED.

## Phases16–19 submission snapshot

Phase16–19 implementation is committed at `a33ab9130b50fe7a7c4db632b9c20845bebc948a` and pushed to `feat/phase16-19-real-world-readiness-20261126`; a documentation-only follow-up records the release gates. Select the reviewed branch/commit, verify `git status` and the local application revision. Keep `.env.example` credentials empty and uploads/local records/build outputs excluded. No actual preview or production deployment has been performed. A passing local build does not verify a deployed site; actual URL/log/browser QA remains BLOCKED. See [current real-world evidence](REAL_WORLD_READINESS.md); the [earlier demo review](FINAL_DEMO_READINESS.md) retains its historical pre-commit state.
