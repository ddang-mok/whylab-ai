# whylab-ai
AI-powered interactive STEM laboratory learning platform


Don't Just Measure. Understand Why.

한국어·영어로 사용할 수 있는 실험 학습 플랫폼입니다. 안전교육, 가상 계측기, RC/DC 실험, 측정 오류 탐구, 브레드보드 연습, Pre-Lab Preview와 근거 기반 성찰 튜터를 제공합니다. 모든 측정은 시뮬레이션입니다. 온라인 AI는 별도의 서버 설정·인증·동의가 필요하며 기본 모드는 오프라인 연습입니다.

A bilingual Korean/English laboratory learning platform with safety lessons, virtual instruments, RC/DC experiments, troubleshooting, breadboard practice, Pre-Lab Preview and grounded Socratic reflection. Measurements are simulated. Live AI requires separate server configuration, authentication and consent; offline practice is the default.

## Local development

Node.js 24 LTS and npm 11 (validated toolchain).

```sh
npm ci --cache /workspace/.npm-cache
npm run dev -- --hostname 0.0.0.0
```

Outside this cloud machine, omit the cache option if preferred. No credentials are needed for the homepage or tests. Production: `npm run build`, then `npm run start -- --hostname 0.0.0.0`.

## Validation

```sh
npm run check:i18n
npm run lint
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

E2E starts the production server itself; build first and keep port 3000 free. This cloud machine already has Chromium: run `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e` without a download. Managed Playwright downloads were blocked by network policy; the system Chromium path was validated. For managed browser installations use `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright` for installation and execution. OS libraries may require `npx playwright install-deps chromium` on a fresh Linux host.

## Optional AI configuration

See `.env.example`. Put local values in ignored `.env.local` or secure server settings; never commit secrets. API credentials stay server-side. `/reflection/tutor` provides offline practice by default. Online use requires provisioned learner accounts, a signing secret, explicit consent and the configured provider key/model. It can incur provider charges. See [tutor deployment and privacy boundaries](docs/SOCRATIC_TUTOR.md); live provider calls are not part of the credential-free test suite.

## Design and safety

Learning: safety → instruments → virtual experiment → analysis → reflection. The homepage labels future modules honestly. Separate 110 V and 220 V conceptual lessons are available; categories never replace nameplate ratings. No real hardware connections, SCPI, live mains wiring guidance, or equipment safety certification.

See [architecture and checklist](docs/ARCHITECTURE.md), [source verification ledger](docs/SOURCES.md), [engineering rules](AGENTS.md), and [progress](PROGRESS.md). Scientific models are pure functions; the LLM cannot fabricate measurements. No manufacturer-specific specifications are implemented yet.


## Main routes and local state

- `/`: interactive sine-wave preview and learning entry
- `/dashboard`: real local progress and previous self-reflections
- `/safety`: separate 110 V / 220 V concepts, grounding, protection, pre-lab checks
- `/instruments` and `/instruments/[id]`: four generic instrument concepts
- `/lab`: prediction → deterministic ideal DC calculation → experiment record
- `/reflection`: self-reflection writing/history/deletion; `/reflection/tutor` provides source-connected Socratic practice and optional online mode
- `/references`: assumptions, attribution verification status and safety limitations

Theme preference and versioned learning data are stored in the browser. No account sync or real equipment connection. Progress counts six successfully checked safety lessons and three explicitly recorded experiment completions (the original DC activity plus integrated RC/DC); it is not certification or an AI assessment. Local data can be lost when browser storage is cleared; avoid sensitive information. Unknown/corrupt storage versions fall back to empty state. Future migration must be added before changing the storage version.


## Phase 2 safety fundamentals

`/safety` provides **전기전자 실험실 기초 안전교육**, before instrument operation training. Six lessons cover 110 V AC/RMS and DC distinctions; 220 V input compatibility; voltage/frequency/selection/labels; L/N/PE and reference points; equipment protection; pre-lab uncertainty and stored energy.

Each lesson has a visual summary, selectable conceptual map, a realistic scenario, one comprehension question, answer explanation, retry, and persisted **학습 완료** status. The AC/RMS/DC comparison uses a normalized ideal mathematical waveform, not real mains readings. Diagrams are not wiring instructions. Instrument concept pages link back to this prerequisite; authentic operation training is still unimplemented.

Expanded lessons use revision-specific IDs (`*-r2`). Prior Phase 1 safety records remain stored but do not automatically complete these new lessons. Experiment and reflection data are preserved. The dashboard denominator is six safety lessons plus three experiment completions, as made explicit in the Phase 10 interface. Learning completion is never equipment verification, permission to perform an experiment, or safety certification. No live mains probing, outlet rewiring, PE bypass or high-voltage practical procedures are provided.


## Phase 3 knowledge system — verification pending

`src/lib/knowledge` contains typed model/feature mappings, 33 pending specification records, normalized source metadata, evidence validation and a 25-term Korean glossary. Instrument pages show matching knowledge cards; `/references` supports category/status filtering, evidence details and glossary search.

Official Keysight document requests are blocked by managed-network CONNECT 403, so **no model-specific operating range is claimed verified**. Source discovery URLs are explicitly unconfirmed candidates, not citations to documents we have read. DSOX1204G's 1 MΩ/no-native-50-Ω policy is tracked separately as a project constraint. Generator load reference and output impedance remain distinct from scope input impedance.

See [source status and verification workflow](docs/SOURCES.md). Required domain additions were saved to the cloud configuration draft; apply the environment settings and publish before resuming official-source review. This phase's infrastructure works, but the verified technical database is not yet populated.


## Phase 4 instrument safety and pre-lab learning

- `/safety/instruments`: four generic instrument-specific safety modules.
- `/safety/instruments/[id]`: two realistic scenarios per instrument; identify all hazards and explain the mechanism before recording understanding. Feedback, retry and progressive navigation are available.
- `/safety/prelab`: seven self-reported understanding items, experiment-risk notes and instructor questions. Notes stay local and are not sent to instructors.

A deterministic rule engine reports modeled warning absence, potential hazard, missing information or instructor review. Instructor-review conditions override hazards, which override missing information. All applicable messages are retained. Actual evidence comes from virtual scenario facts, never from a correct quiz response or checked box. Unknown model ratings continue to require information even if all seven items are marked understood.

State is independently versioned under `whylab.instrument-safety.v1`: completed scenario IDs, the latest 100 attempt records with hazard/reason selections, checklist answers and notes. Existing fundamentals, experiment and reflection storage is unchanged. Instrument-safety modules report their own progress. The dashboard explicitly labels its separate six-lesson/three-experiment completion scope.

Technical explanations currently distinguish general principles from pending model-specific verification. Official Keysight requests still return managed CONNECT 403; exact equipment ratings and protection behavior remain unverified. No physical wiring instructions, PE bypass, safety certification or device connections are included. See [source status](docs/SOURCES.md).


## Phase 5 virtual teaching instruments

Open `/lab/instruments` from the virtual lab or instrument pages. Four functional generic panels share deterministic physical/measurement models: CV/CC DC supply, sine/square source, scope display/trigger/probe/coupling, and DMM modes/ranges/virtual terminals/2-wire vs 4-wire resistance.

All readings are simulated. Physical values, measurement processing and viewport settings are separated. Invalid settings, power-budget excess, wrong terminals, overrange and energized resistance scenarios produce explicit blocks or warnings.

**Manufacturer reproduction and verified model-specific limits remain unavailable** because official documentation is still blocked. The page uses explicitly identified arbitrary teaching ranges and channel counts; it never claims these are E36312A/DSOX1204G/34461A/33512B specifications. See [model equations, controls and limitations](docs/VIRTUAL_INSTRUMENTS.md) and [source blocker](docs/SOURCES.md). Bench settings are session-local and do not replace persisted learning records.


## Phase 6 integrated experiments

`/lab/experiments` provides two six-step learning journeys:

- RC low-pass filter: complex frequency response, cutoff, gain/phase, time constant, adjustable source/component/scope settings and optional explicit source/probe loading.
- DC power and Ohm's law: shared supply/load/DMM values, setpoint versus output, CV/CC, measurement modes, terminals and ranges.

Predict before running; re-confirm after changing physical conditions. Configuration edits invalidate old runs. Analyze theory, learner predictions and deterministic observations, then save a self-authored reflection. Independent local versioned snapshots support reload/resume without inventing measurements. No artificial noise or discrepancy is added.

See [integrated lab architecture and scientific assumptions](docs/INTEGRATED_LAB.md). These are mathematical teaching experiments; previously pending authentic hardware specifications remain unverified.


## Phase 7 measurement troubleshooting

`/lab/troubleshooting` provides eight working six-stage investigations: probe compensation, source load reference, V/div, time/div, trigger, current limiting, DMM function and RC component tolerances. Symptom-first titles, optional progressive hints and delayed mechanism review avoid revealing explanations before the learner has attempted an investigation.

Students preserve an initial prediction/hypothesis, change one parameter per test, compare physical/readout/display quantities, inspect missing model information and revise their reasoning. Versioned local histories and conclusion revisions survive reload. All values come from deterministic simulation; fixed component deviations change the actual circuit, not an artificial readout offset.

The feedback checks model contrast and selected categories, not free-form prose or actual equipment safety. See [investigation model and limitations](docs/TROUBLESHOOTING.md).


## Phase 8 Socratic reflection tutor

`/reflection/tutor` connects actual recorded RC/DC runs and measurement-investigation history to a Korean five-stage dialogue: observation, interpretation, hypothesis, verification and reflection. Sessions, answers, progressive hints and response provenance persist locally. Missing experiments are not fabricated. The existing self-reflection notebook remains available.

Offline practice works without credentials and explicitly says it is not live AI. Online mode requires provisioned server-side learner authentication, consent, signed session/CSRF protection and per-account limits. The server recomputes context values and accepts only structured, grounded selections from a curated Korean question/feedback bank; it never renders generated measurement/specification prose or writes a finished report. Formative feedback is not an academic grade.

Online environment values are described in `.env.example` and [SOCRATIC_TUTOR.md](docs/SOCRATIC_TUTOR.md). Actual OpenAI calls remain unverified here because credentials are absent; tests use mocks. Network access to api.openai.com was added to the environment draft, not applied/published. Never commit keys or account passwords. This is a single-process private learning MVP; shared rate limiting is required before horizontal deployment.

## Breadboard Tutor and Pre-Lab Preview

- `/lab/breadboard`: photo-inspired dual horizontal breadboard, node highlighting, component/jumper/contact placement, deterministic RC wiring/probe checks, progressive hints and local resume. The 63-column geometry and split-rail continuity are labelled teaching assumptions. LED/SPST placement can be explored; the RC numerical model supports R/C only.
- `/prelab`: upload a PDF/PNG/JPEG/WebP (up to 2 MiB), compare circuit hypotheses, expected behavior, equipment and virtual measurement points, review uncertainty and safety cautions, then continue to supported virtual experiments. Offline mode uses **student-entered observations**, not automatic extraction. Optional authenticated online AI performs constrained visual inference; actual provider operation remains unverified here.

See [models, upload/privacy boundaries and limitations](docs/BREADBOARD_AND_PRELAB.md). No upload is certified as safe, no hardware measurements are invented, and no private file is committed.

## Student-friendly interface

The dashboard now offers a clear next learning action, direct experiment/upload entry, a seven-step learning path and progress derived from existing records. Instruments separate settings from simulated observations, explain key controls and reveal detailed assumptions on request. Breadboard practice supports zoom and spatial keyboard navigation; uploads retain honest uncertainty and request-status feedback. Light/dark, mobile and reduced-motion behavior are documented in [the student UX guide](docs/STUDENT_UX.md). Storage formats and scientific/tutor behavior are preserved.


## Korean and English localization (Phase 11)

Use **한국어 | English** in the global header on desktop or mobile. Switching preserves the current page, instrument settings, drafts and existing learning progress. The selection is saved in a cookie and a separate versioned local-storage preference. A first visit follows the browser's supported language preference; unsupported languages fall back to Korean. Server rendering uses the selected locale, including document language and metadata. All existing route URLs remain unchanged.

Safety lessons, quizzes, instrument controls, explanations, breadboard/upload guidance, warnings, offline tutor questions and formative feedback are available in both languages. Optional online tutoring selects from the same localized, validated question/feedback banks. Student writing is intentionally displayed in its original language. Equations, units, identifiers and scientific values do not change with language. No learning data migration or reset is required.

Translation resources: `src/lib/i18n/messages/ko.json` and `en.json`. `npm run check:i18n` checks key/placeholder parity, missing IDs and uncatalogued Korean copy; it also runs before every production build. See [localization architecture and maintenance](docs/I18N.md). Browser tests cover English routes, accessibility labels, progress/draft preservation, source-connected offline tutoring, tooltips and mobile layouts alongside the Korean regression suite. Live OpenAI operation and independent bilingual educational review are not claimed by automated tests.


## UX, localization and accessibility QA (Phase 12)

The bilingual regression suite now checks Korean and English at 390/768/1440 px, with axe-core WCAG A/AA checks, keyboard/focus/reduced-motion tests, four-instrument language invariance and complete bilingual safety-lesson checks. Safety concept cards retain readable text on mobile; breadboards use roving keyboard focus and row-aware arrows/Home/End. Input/output curves use distinct line styles as well as color. Additional heading/mode translations bring the catalogs to 1,617 entries; the bench waits for client readiness before accepting settings. See [review scope, reproduction and remaining limitations](docs/QA_PHASE12.md) and [executed validation](PROGRESS.md). Automated checks are not a full accessibility conformance certification.


## Final MVP integration and deployment preparation

`/reports` completes the learning journey. Select an actual saved run, investigation or tutor snapshot; write your own reflection; review safety-learning progress, settings, original predictions, recalculated theory/observations, differences, hypotheses, trial history and recorded formative prompts. Missing content stays explicitly absent. Language switching preserves original writing/data; report JSON downloads retain full numerical precision and source provenance. Reports are local snapshots, not equipment approval, grades or cloud-synced academic transcripts.

- [Report architecture, provenance and privacy](docs/REPORTS.md)
- [Local setup, Vercel preparation and release smoke checks](docs/DEPLOYMENT.md)
- [3 minute 50 second truthful demo script](docs/DEMO.md)
- [Executed validation and limitations](PROGRESS.md)

The default Vercel MVP supports the complete **offline** learning workflow without credentials. `vercel.json` provides Next.js/npm build settings; use Node 24. Online AI/upload analysis fail closed on Vercel because shared distributed quotas are not implemented. Do not describe offline practice as live AI. Actual online provider validation, official manufacturer verification and published deployment remain separate release gates. See `.env.example` and deployment documentation before any explicitly reviewed online use on a single-process host.

GitHub Actions configuration runs install, ESLint, strict typecheck, unit tests, build/translation checks and Chromium journeys. ESLint uses Babel's TypeScript parser for compatibility with the existing TypeScript 7 toolchain, applies JavaScript correctness rules, and leaves TypeScript declaration/name semantics to the strict compiler; it is not a new formatting or type-aware lint policy. A remote CI run is not claimed until observed.
