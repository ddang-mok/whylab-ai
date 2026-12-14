# WhyLab AI

**Don't Just Measure. Understand Why.** An electrical and electronics education platform combining 3D laboratory simulation and seat-based instrument digital twins with circuit practice, measurement reasoning, and learning feedback. Education is the goal; room management supports learning.

## Current submission status

For ongoing 3D educational development, use **`codex/add-sites-dashboard-20261214`**. The historical submission branch remains `submission/offline-mvp-20261128`; the initial `main` snapshot does not contain the complete application. Application revision: **`74460e0a086ee5ba9e6f5a9d293a5e20b67cfdc9`**. The final submission commit is recorded in the release manifest after it is created. Repository visibility is currently private; the owner will change visibility directly after review. The complete existing history is preserved. When publishing, use the exact submission-branch URL or select that branch as the default; the initial main branch does not contain the complete application.

| Capability | Honest status |
|---|---|
| Safety learning, four generic virtual instruments, RC/DC, investigations, reports | Implemented; 203 unit tests and 144 final local browser checks passed |
| Original PDF01/02 upload and manual node/component review |9 original-input/offline-API cases passed as part of the final 144; not AI recognition |
| Deterministic circuit/board simulation | Computes only supported reviewed topology; shorts/unknowns block normal results |
| Memory | Local original values/units/origins/notes, filters/export; note-display defect corrected |
| Live vision/live tutoring |BLOCKED; provider not successfully called, offline notices retained |
| Inline PDF renderer |Known FAIL in tested controlled browsers; use an external original PDF reader |
| Physical equipment/SCPI/calibration/safety approval |Not implemented or verified |

[Readiness](docs/SUBMISSION_READINESS.md) · [Final validation](docs/FINAL_VALIDATION.md) · [Devpost draft](docs/DEVPOST_SUBMISSION.md) · [AI disclosure](docs/AI_DISCLOSURE.md) · [Development disclosure](docs/DEVELOPMENT_DISCLOSURE.md) · [3:30 demo script](docs/DEMO_VIDEO_SCRIPT.md)

## Technology stack and project structure

| Layer | Technology / purpose |
|---|---|
| Application | Next.js App Router, React and strict TypeScript |
| Interface | Tailwind CSS, Lucide icons, Recharts; next-intl for Korean/English |
| Validation | Zod contracts and deterministic topology/scientific models |
| Optional AI boundary | Server-only OpenAI SDK, session/origin/CSRF/consent and offline gates |
| Quality checks | ESLint, Vitest, Playwright, axe-core; exact dependency versions locked |

```text
src/app/                   Pages and server API routes
src/components/            Learning workspaces, circuit review, instruments, memory
src/lib/experiments/       Deterministic circuit/source/acquisition calculations
src/lib/breadboard/        Virtual connectivity and wiring checks
src/lib/circuit-import/    Reviewed graph validation, provenance and board handoff
src/lib/memory/            Versioned records, comparison and offline reflection
src/lib/ai/                Optional server-only provider adapters
src/lib/tutor/             Tutoring contracts, context and authentication boundary
src/lib/i18n/             Central Korean/English messages and preferences
tests/e2e/, tests/fixtures/ Browser checks and explicitly labeled synthetic fixtures
docs/                     Design, validation, disclosures and demo plan
.github/workflows/ci.yml   Reproducible validation workflow
```

## How AI is used

The tested app release does not successfully call a live model. Its optional server adapters support a reviewed online pathway, but current offline and explicit single-process approval guards keep live inference unavailable. PDF nodes and values are entered manually; math and connectivity engines generate the modeled results. Mock provider responses exist only in tests. None is an actual inference, real reading or recognition-accuracy result.

Codex assisted code review, the observation-note reliability fix, test execution and submission drafting. The participant's personal review and any additional tool/contribution history remain to be confirmed. [AI_DISCLOSURE.md](docs/AI_DISCLOSURE.md) distinguishes development assistance, deterministic offline practice, provider mocks and blocked live integration.

## Install and run without AI credentials

Requirements: Node.js24.x and npm11.x, network for initial dependency installation, a modern browser, localhost3000 free. Offline learning needs no account, API key, real instrument, proprietary manual or paid provider service.

```sh
git clone https://github.com/ddang-mok/whylab-ai.git
cd whylab-ai
git switch codex/add-sites-dashboard-20261214
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000 . Development mode is convenient but the validated build below is a production build. On the tested Windows runtime, default Turbopack failed in CSS subprocess startup; the following supported webpack command passed:

```sh
npm run build -- --webpack
npm run start -- --hostname 127.0.0.1 --port 3000
```

Current development uses GitHub and a local Next.js server; no hosted deployment is required or configured in this branch. Historical deployment checks are not evidence for the current revision. Browser storage is origin-specific.

## Reproduce the checks

```sh
npm run check:i18n
npm run lint
npm run typecheck
npm test
npm run build -- --webpack
npx playwright install chromium
npm run test:e2e -- --workers=2
```

The runner starts its own production server on3000. If using installed Chrome/Chromium, set PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH to its actual executable. The9 extra checks include8 optional original-file cases: without authorized original PDFs those8 are **skipped, not passed**. The executed validation had both originals and all9 passed.

PowerShell example for authorized originals (use your actual path; originals are not included or regenerated):

```powershell
$env:WHYLAB_ORIGINAL_PDF_DIR='C:\path\to\authorized-originals'
npm run test:e2e -- original-pdfs.spec.ts --workers=2
```

See [FINAL_VALIDATION.md](docs/FINAL_VALIDATION.md) for required filenames/sizes/hashes, exact observed responses, test scope and known failures. Provider mocks in tests are not live AI quality evidence. Local tests are not universal device, physical hardware or human-usability certification.

## Main workflow

1. Start at Dashboard, choose a guidance level, review safety concepts.
2. Upload an original file or start an RC/DC task. Manually confirm explicit components/nodes/values/source conditions; do not infer hidden facts.
3. Predict before running. Supported normal RC can prepare a separate imported board; default breadboard and integrated experiment records remain independent.
4. Inspect deterministic results and modeled waveforms, test one change at a time, explain the evidence.
5. Record a value with its actual declared origin and units. Save original notes, reflect offline and export local records/reports.

Useful routes: `/dashboard`, `/safety`, `/instruments`, `/lab/instruments`, `/lab/breadboard`, `/lab/experiments/rc-low-pass`, `/lab/troubleshooting`, `/prelab`, `/memory`, `/reflection/tutor`, `/reports`, `/references`. Registry-supported routes are authoritative; invalid IDs return404.

## Environment and data boundaries

No environment file is needed for offline use. `.env.example` has blank key/signing/account settings and ENABLE_AI_REFLECTION=false. If separately reviewing online use, put actual values only in ignored .env.local or secure server settings; never NEXT_PUBLIC secrets. OPENAI_MODEL=gpt-4.1-mini in the example is configuration, not evidence of a live call. The vision-model override is optional.

Do not enable keys for the submission demo. Online AI is disabled unless an explicitly reviewed single-process host is selected using WHYLAB_SINGLE_PROCESS_ONLINE=true; the default is false. Shared budgets, authentication/provisioning, consent/privacy/safety and a real provider smoke test are prerequisites for any later serverless activation. The app cannot generate actual measurements or certify safety. See [deployment](docs/DEPLOYMENT.md).

Records and authored text stay in local browser storage and are not automatically synced. Keep sensitive information out of shared-device data; use the explicit export/recovery tools. Never erase existing student data as a demo step. Private PDF originals, personal records, environment secrets, builds and dependencies are not committed.

## Scientific and third-party scope

RC/DC equations and acquisition/display assumptions are in [INTEGRATED_LAB.md](docs/INTEGRATED_LAB.md), [VIRTUAL_INSTRUMENTS.md](docs/VIRTUAL_INSTRUMENTS.md), and [CIRCUIT_IMPORT_PIPELINE.md](docs/CIRCUIT_IMPORT_PIPELINE.md). For the stated1kΩ/1µF/100Hz/2Vpp ideal RC, Vout≈1.693466Vpp and phase≈−32.1419°. Every value is simulated. Manufacturer-specific33 specification records remain unverified; generic controls are not endorsed replicas of Keysight hardware.

Next.js, React, TypeScript, next-intl, Tailwind, Recharts, Lucide, Zod, OpenAI SDK, Vitest, Playwright and axe-core are third-party dependencies with their own licenses. Exact versions are locked. App code remains UNLICENSED; no new open-source license has been assigned. [Architecture](docs/ARCHITECTURE.md), [sources](docs/SOURCES.md), [engineering rules](AGENTS.md), [historical README](docs/README_HISTORY.md).

## 3D laboratory digital twin / 3D 실험실 디지털 트윈

In the current PR branch, run the root Next.js app and open `/lab/digital-twin`. The former standalone dashboard is served from `public/digital-twin/` on the same origin; no separate server or install is needed. The landing page and navigation link to it. The CSS 3D room supports 1–4 rows and 1–4 columns, adjustable viewing angle, and a 2D alternative. Each numbered seat has four individually tracked instruments. Layout changes preserve stored records; inactive seat numbers become visible when the layout expands. Original measurement values, condition-separated offset/drift, actions and reports remain local to the browser. The dashboard itself is currently Korean; the surrounding Next.js navigation is bilingual. This is a manually populated virtual model, not real-time instrumentation or a calibrated physical simulation. Existing teaching routes and historical submission evidence are retained. Browser storage from a different deployment origin does not migrate automatically.

Run `npm run test:digital-twin` for calculation and layout tests; the root `npm test` also includes them.
