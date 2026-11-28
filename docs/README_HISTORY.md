# Historical README — superseded release claims

Preserved for continuity. Current submission evidence is in FINAL_VALIDATION.md and SUBMISSION_READINESS.md. Earlier network/build/readiness statements below describe their original point in time.

# whylab-ai
AI-powered interactive STEM laboratory learning platform


Don't Just Measure. Understand Why.

최신 [실환경 준비 현황](docs/REAL_WORLD_READINESS.md): 16–19단계 구현은 검증된 개발 브랜치에 커밋·푸시되었습니다. 실제 AI 호출·실측·배포 검증은 아직 BLOCKED입니다.

Latest [real-world readiness evidence](docs/REAL_WORLD_READINESS.md): Phase16–19 implementation is committed and pushed on a tested development branch. Live inference, genuine physical measurement validation and deployed-site QA remain BLOCKED.

한국어·영어로 사용할 수 있는 실험 학습 플랫폼입니다. 안전교육, 가상 계측기, RC/DC 실험, 측정 오류 탐구, 브레드보드 연습, Pre-Lab Preview와 근거 기반 성찰 튜터를 제공합니다. 가상 계측기의 값은 시뮬레이션이며, My Lab Memory의 사용자 입력 실측값은 별도 출처로 구분합니다. 온라인 AI는 별도의 서버 설정·인증·동의가 필요하며 기본 모드는 오프라인 연습입니다.

A bilingual Korean/English laboratory learning platform with safety lessons, virtual instruments, RC/DC experiments, troubleshooting, breadboard practice, Pre-Lab Preview and grounded Socratic reflection. Virtual instrument readings are simulated; user-entered physical readings in My Lab Memory have a separate declared origin. Live AI requires separate server configuration, authentication and consent; offline practice is the default.

## University lab workflow

The dashboard starts with **Upload My Lab Material**, **Practice a Circuit**, and **Continue My Experiment**. Saved continuation is separate from the safety-first recommendation; empty state never invents activity. In RC/DC learning, write a qualitative prediction before requesting the principle explanation, then record numerical predictions before simulation. RC preparation links to the existing schematic-to-breadboard and instrument workspaces. Analysis links to controlled investigation practice and the same experiment's reflection tutor.

Choose **기초 실험 / Guided Fundamentals** or **실험 응용 / Applied Laboratory** freely. Guidance changes explanation depth and introductory disclosures, preserving all calculations, warnings, controls and progress. New preferences/qualitative notes use separate versioned local keys; student writing is never translated. The original breadboard lesson and integrated experiment records remain independent. A reviewed, supported RC graph can separately prepare imported breadboard practice with confirmed R/C/source settings; it does not overwrite existing experiment records.

See [the university UX engineering review](docs/UNIVERSITY_UX_REVIEW.md) for the five representative tasks, limitations and recommended participant study. This review does not claim actual student usability testing.

## Local development

Node.js 24 LTS and npm 11 (validated toolchain).

```sh
npm ci
npm run dev -- --hostname 0.0.0.0 --port 3000
```

On the managed Cloud workspace, use `npm ci --cache /workspace/.npm-cache` when installing dependencies. No credentials are needed for the homepage or tests. Production: `npm run build`, then `npm run start -- --hostname 0.0.0.0`.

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

Learning: safety → circuit understanding → breadboard → instrument configuration → virtual experiment → analysis → reflection → report. Only implemented routes are offered. Separate 110 V and 220 V conceptual lessons are available; categories never replace nameplate ratings. No real hardware connections, SCPI, live mains wiring guidance, or equipment safety certification.

See [architecture and checklist](docs/ARCHITECTURE.md), [source verification ledger](docs/SOURCES.md), [engineering rules](AGENTS.md), and [progress](PROGRESS.md). Scientific models are pure functions; the LLM cannot fabricate measurements. No manufacturer-specific specifications are implemented yet.


## Main routes and local state

- `/`: interactive sine-wave preview and learning entry
- `/dashboard`: real local progress and previous self-reflections
- `/safety`: separate 110 V / 220 V concepts, grounding, protection, pre-lab checks
- `/instruments` and `/instruments/[id]`: four generic instrument concepts
- `/lab`: prediction → deterministic ideal DC calculation → experiment record
- `/reflection`: self-reflection writing/history/deletion; `/reflection/tutor` provides source-connected Socratic practice and optional online mode
- `/prelab`: original-file preview, unavailable-or-candidate analysis, student confirmation and deterministic supported RC handoff
- `/lab/breadboard?import=reviewed`: isolated practice for the confirmed supported RC graph
- `/memory` and `/reflection/memory`: manual readings with explicit origin/reference, local analysis and offline source-bound reflection
- `/references`: assumptions, attribution verification status and safety limitations

Theme preference and versioned learning data are stored in the browser. No account sync or real equipment connection. Progress counts six successfully checked safety lessons and three explicitly recorded experiment completions (the original DC activity plus integrated RC/DC); it is not certification or an AI assessment. Local data can be lost when browser storage is cleared; avoid sensitive information. Recovery is namespace-specific: older learning decoders may project an empty state, while My Lab Memory blocks malformed/unknown data and preserves original bytes for explicit export/recovery. Never erase original data as part of a demo. Future migrations must be deliberate.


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

`/reflection/tutor` connects actual recorded RC/DC runs and measurement-investigation history to a Korean/English five-stage dialogue: observation, interpretation, hypothesis, verification and reflection. Sessions, answers, progressive hints and response provenance persist locally. Missing experiments are not fabricated. The existing self-reflection notebook remains available.

Offline practice works without credentials and explicitly says it is not live AI. Online mode requires provisioned server-side learner authentication, consent, signed session/CSRF protection and per-account limits. The server recomputes context values and accepts only structured, grounded selections from a curated bilingual question/feedback bank; it never renders generated measurement/specification prose or writes a finished report. Formative feedback is not an academic grade.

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

The bilingual regression suite now checks Korean and English at 390/768/1440 px, with axe-core WCAG A/AA checks, keyboard/focus/reduced-motion tests, four-instrument language invariance and complete bilingual safety-lesson checks. Safety concept cards retain readable text on mobile; breadboards use roving keyboard focus and row-aware arrows/Home/End. Input/output curves use distinct line styles as well as color. Phase 12 added heading/mode translations; the current catalogue contains 2,043 matching Korean/English entries; the bench waits for client readiness before accepting settings. See [review scope, reproduction and remaining limitations](docs/QA_PHASE12.md) and [executed validation](PROGRESS.md). Automated checks are not a full accessibility conformance certification.


## Final MVP integration and deployment preparation

`/reports` completes the learning journey. Select an actual saved run, investigation or tutor snapshot; write your own reflection; review safety-learning progress, settings, original predictions, recalculated theory/observations, differences, hypotheses, trial history and recorded formative prompts. Missing content stays explicitly absent. Language switching preserves original writing/data; report JSON downloads retain full numerical precision and source provenance. Reports are local snapshots, not equipment approval, grades or cloud-synced academic transcripts.

- [Report architecture, provenance and privacy](docs/REPORTS.md)
- [Local setup, Vercel preparation and release smoke checks](docs/DEPLOYMENT.md)
- [3 minute 50 second truthful demo script](docs/DEMO.md)
- [Executed validation and limitations](PROGRESS.md)

The default Vercel MVP supports the complete **offline** learning workflow without credentials. `vercel.json` provides Next.js/npm build settings; use Node 24. Online AI/upload analysis fail closed on Vercel because shared distributed quotas are not implemented. Do not describe offline practice as live AI. Actual online provider validation, official manufacturer verification and published deployment remain separate release gates. See `.env.example` and deployment documentation before any explicitly reviewed online use on a single-process host.

GitHub Actions configuration runs install, ESLint, strict typecheck, unit tests, build/translation checks and Chromium journeys. ESLint uses Babel's TypeScript parser for compatibility with the existing TypeScript 7 toolchain, applies JavaScript correctness rules, and leaves TypeScript declaration/name semantics to the strict compiler; it is not a new formatting or type-aware lint policy. A remote CI run is not claimed until observed.

## Full-system quality audit

See [the full-system QA report](docs/FULL_SYSTEM_QA_REPORT.md) for the current audit, independently checked scientific references, upload/breadboard fixes, executable evidence and release boundaries. Browser and server share MIME signature checks; these are not deep image/PDF parsing or circuit extraction. Offline demo readiness is separate from live AI and public deployment validation.

## Reviewed PDF/image circuit import

In Pre-Lab Preview, review candidate nodes, component terminals, junction uncertainty, SI values and source settings before a virtual calculation. The authenticated server-side adapter requests structured visual candidates; the current offline environment clearly reports automatic analysis unavailable and permits explicit manual entry. Reviewed topology is checked using the shared ideal-conductor engine; only supported RC circuits reach the existing deterministic model. A W1 output–GND short blocks normal results. Optional drafts preserve original candidates and student edits separately without replacing prior learning records.

See [implementation and actual-file validation](docs/CIRCUIT_IMPORT_VALIDATION.md). Live vision accuracy and public online release remain unvalidated; no credentials or public AI access were enabled.

## Phase 16: guided circuit review and imported breadboard practice

Pre-Lab Preview now presents Upload → Review → Practice. Original PDF/image review stays available alongside the interpretation on desktop; full node tables and provenance are expandable. Explicit confirmation binds the exact graph revision and file identity. A supported RC graph can prepare a separate, editable educational breadboard suggestion with its reviewed R/C/source settings, leaving the original fixed-value lesson and saved work intact. Graph changes revoke that handoff and stale imported outputs are withheld. This is not verification of physical wiring or equipment safety. Live vision remains unavailable in this environment; manual and mocked inference tests are distinguished in the evidence.

See [Phase 16 pipeline and validation](docs/CIRCUIT_IMPORT_PIPELINE.md). Imported board storage is local and separate from the existing lesson; no credentials, public online AI access or deployment were enabled.

## My Lab Memory (Phase 17)

`/memory` records user-entered physical readings separately from simulations, predictions and synthetic data. Register a local physical instrument, record the raw value and reference in three steps, and expand advanced conditions/statistics only when needed. Comparable characterized-reference data can support limited empirical estimates; theory differences alone never become an instrument correction. Raw values remain unchanged. Export/import, confirmed deletion/recovery and a separately labeled synthetic analysis mode are local-first.

Selected records can open clearly labeled offline scientific reflection at `/reflection/memory`. Personal history is not silently transmitted to AI. On shared computers use a private browser profile and export/delete your data. See [data contracts, methods, evidence criteria and limitations](docs/MY_LAB_MEMORY.md); live memory-aware AI and certified calibration are not claimed.

### Student-first learning flow (Phase19)

Start at `/`: upload a circuit, open the RC virtual experiment, or continue validated existing learning. Waveform exploration and the instrument directory are optional. The dashboard retains real progress and a direct `/memory` entry. Learning pages distinguish essential inputs, contextual explanations and advanced controls; safety/uncertainty warnings remain visible.

In `/memory`, record raw readings with an explicit origin and reference. The record action guides first-time users to register their physical instrument label. Detailed analysis and data import/export/delete are available on demand; no fake history or automatic calibration is supplied. See [circuit import](docs/CIRCUIT_IMPORT_PIPELINE.md), [measurement memory](docs/MY_LAB_MEMORY.md), [integration QA](docs/FINAL_INTEGRATION_QA.md) and [final UX](docs/STUDENT_FIRST_FINAL_UX.md) for executed evidence and limits.

[Phases16–19 result summary / 단계별 결과 요약](docs/PHASE_16_19_SUMMARY.md) records the completed sequential gates, final203-unit/135-browser results, actual-PDF manual evidence and live-AI/public-release limitations. No deployment or merge is implied.

## International hackathon demo and submission gate

See [final demo readiness and 3 minute 50 second English outline](docs/FINAL_DEMO_READINESS.md) for the executed checks, actual-file journey, current working-tree versus commit boundary, security/privacy review and exact remaining submission steps. Imported-board and My Lab Memory reflections use their own records; they are not automatically aggregated into `/reports`.

The available demo path is manual circuit confirmation plus deterministic simulation and explicitly offline reflection. It is **not** demonstrated live AI circuit recognition. Live vision uses a server-side structured OpenAI adapter only on an already reviewed/authenticated/consented configured host; live memory-aware AI is not implemented. Vercel intentionally keeps online AI disabled. Bring a genuinely observed, independently documented physical reading for the manual-real-measurement demo step; otherwise leave that step incomplete or use an explicitly simulation-origin record. Never relabel generated values as real.
