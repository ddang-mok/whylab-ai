# WhyLab AI

**Don't Just Measure. Understand Why.** A Korean/English electrical and electronics learning workspace for predicting, reviewing circuits, practicing virtual experiments and explaining evidence.

한국어·영어로 회로를 검토하고 결정론적 가상 실험을 수행하는 오프라인 학습 MVP입니다. 실제 AI 회로 인식·실측·장비 안전 인증을 완료한 서비스로 설명하지 않습니다.

## Current submission status

Use branch **`submission/offline-mvp-20261128`**, not the initial `main` snapshot. Application revision: **`74460e0a086ee5ba9e6f5a9d293a5e20b67cfdc9`**. The final documentation commit is recorded in the release manifest after it is created. Repository visibility is currently private; public-source submission remains pending owner confirmation. The complete existing history is preserved.

| Capability | Honest status |
|---|---|
| Safety learning, four generic virtual instruments, RC/DC, investigations, reports | Implemented;203 unit and135 existing browser checks passed locally |
| Original PDF01/02 upload and manual node/component review |9 further original-input/offline-API checks passed; not AI recognition |
| Deterministic circuit/board simulation | Computes only supported reviewed topology; shorts/unknowns block normal results |
| Memory | Local original values/units/origins/notes, filters/export; note-display defect corrected |
| Live vision/live tutoring |BLOCKED; provider not successfully called, offline notices retained |
| Inline PDF renderer |Known FAIL in tested controlled browsers; use an external original PDF reader |
| Physical equipment/SCPI/calibration/safety approval |Not implemented or verified |

[Readiness](docs/SUBMISSION_READINESS.md) · [Final validation](docs/FINAL_VALIDATION.md) · [Devpost draft](docs/DEVPOST_SUBMISSION.md) · [AI disclosure](docs/AI_DISCLOSURE.md) · [Development disclosure](docs/DEVELOPMENT_DISCLOSURE.md) · [3:30 demo script](docs/DEMO_VIDEO_SCRIPT.md)

## Install and run without AI credentials

Requirements: Node.js24.x and npm11.x, network for initial dependency installation, a modern browser, localhost3000 free. Offline learning needs no account, API key, real instrument, proprietary manual or paid provider service.

```sh
git clone https://github.com/ddang-mok/whylab-ai.git
cd whylab-ai
git switch submission/offline-mvp-20261128
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000 . Development mode is convenient but the validated build below is a production build. On the tested Windows runtime, default Turbopack failed in CSS subprocess startup; the following supported webpack command passed:

```sh
npm run build -- --webpack
npm run start -- --hostname 127.0.0.1 --port 3000
```

Vercel built the application revision successfully with the existing configuration. Optional Preview: https://whylab-4v3u9d8e9-mokstudio.vercel.app . Authenticated smoke checks passed; a cookie-free request returned302 to login. **Do not treat this as a publicly open app.** Local and different Preview origins have separate browser storage.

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

See FINAL_VALIDATION.md for required filenames/sizes/hashes, exact observed responses, test scope and known failures. Provider mocks in tests are not live AI quality evidence. Local tests are not universal device, physical hardware or human-usability certification.

## Main workflow

1. Start at Dashboard, choose a guidance level, review safety concepts.
2. Upload an original file or start an RC/DC task. Manually confirm explicit components/nodes/values/source conditions; do not infer hidden facts.
3. Predict before running. Supported normal RC can prepare a separate imported board; default breadboard and integrated experiment records remain independent.
4. Inspect deterministic results and modeled waveforms, test one change at a time, explain the evidence.
5. Record a value with its actual declared origin and units. Save original notes, reflect offline and export local records/reports.

Useful routes: `/dashboard`, `/safety`, `/instruments`, `/lab/instruments`, `/lab/breadboard`, `/lab/experiments/rc-low-pass`, `/lab/troubleshooting`, `/prelab`, `/memory`, `/reflection/tutor`, `/reports`, `/references`. Registry-supported routes are authoritative; invalid IDs return404.

## Environment and data boundaries

No environment file is needed for offline use. `.env.example` has blank key/signing/account settings and ENABLE_AI_REFLECTION=false. If separately reviewing online use, put actual values only in ignored .env.local or secure server settings; never NEXT_PUBLIC secrets. OPENAI_MODEL=gpt-4.1-mini in the example is configuration, not evidence of a live call. The vision-model override is optional.

Do not enable keys for the submission demo. Vercel intentionally fails closed while quotas are process-local. Shared budgets, authentication/provisioning, consent/privacy/safety and a real provider smoke test are prerequisites for any later serverless activation. The app cannot generate actual measurements or certify safety. See [deployment](docs/DEPLOYMENT.md).

Records and authored text stay in local browser storage and are not automatically synced. Keep sensitive information out of shared-device data; use the explicit export/recovery tools. Never erase existing student data as a demo step. Private PDF originals, personal records, environment secrets, builds and dependencies are not committed.

## Scientific and third-party scope

RC/DC equations and acquisition/display assumptions are in [INTEGRATED_LAB.md](docs/INTEGRATED_LAB.md), [VIRTUAL_INSTRUMENTS.md](docs/VIRTUAL_INSTRUMENTS.md), and [CIRCUIT_IMPORT_PIPELINE.md](docs/CIRCUIT_IMPORT_PIPELINE.md). For the stated1kΩ/1µF/100Hz/2Vpp ideal RC, Vout≈1.693466Vpp and phase≈−32.1419°. Every value is simulated. Manufacturer-specific33 specification records remain unverified; generic controls are not endorsed replicas of Keysight hardware.

Next.js, React, TypeScript, next-intl, Tailwind, Recharts, Lucide, Zod, OpenAI SDK, Vitest, Playwright and axe-core are third-party dependencies with their own licenses. Exact versions are locked. App code remains UNLICENSED; no new open-source license has been assigned. [Architecture](docs/ARCHITECTURE.md), [sources](docs/SOURCES.md), [engineering rules](AGENTS.md), [historical README](docs/README_HISTORY.md).
