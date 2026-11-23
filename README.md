# whylab-ai
AI-powered interactive STEM laboratory learning platform


Don't Just Measure. Understand Why.

한국어 중심의 AI 실험 학습 플랫폼입니다. 현재는 **프로젝트 기반과 학습 로드맵**만 구현되어 있습니다. 수업, 가상 계측기, 결과 분석 및 AI 성찰 UI는 다음 단계입니다.

## Local development

Node.js 24 LTS and npm 11 (validated toolchain).

```sh
npm ci --cache /workspace/.npm-cache
npm run dev -- --hostname 0.0.0.0
```

Outside this cloud machine, omit the cache option if preferred. No credentials are needed for the homepage or tests. Production: `npm run build`, then `npm run start -- --hostname 0.0.0.0`.

## Validation

```sh
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

E2E starts the production server itself; build first and keep port 3000 free. This cloud machine already has Chromium: run `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e` without a download. Managed Playwright downloads were blocked by network policy; the system Chromium path was validated. For managed browser installations use `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright` for installation and execution. OS libraries may require `npx playwright install-deps chromium` on a fresh Linux host.

## Optional AI configuration

See `.env.example`. Put local values in ignored `.env.local`; never commit secrets. OPENAI_API_KEY stays server-side. The API is disabled by default and no AI calls are needed for validation. Do not enable ENABLE_AI_REFLECTION for student/public access until authentication, rate limits and safety/privacy checks are complete. Enabling the adapter can incur provider charges. There is no reflection UI yet.

## Design and safety

Learning: safety → instruments → virtual experiment → analysis → reflection. The homepage labels future modules honestly. Separate 110 V and 220 V conceptual lessons are planned; categories never replace nameplate ratings. No real hardware connections, SCPI, live mains wiring guidance, or equipment safety certification.

See [architecture and checklist](docs/ARCHITECTURE.md), [source verification ledger](docs/SOURCES.md), [engineering rules](AGENTS.md), and [progress](PROGRESS.md). Scientific models are pure functions; the LLM cannot fabricate measurements. No manufacturer-specific specifications are implemented yet.
