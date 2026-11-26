# Architecture and development plan

## Boundaries

- `src/app`: App Router pages and server API routes. Six main routes plus instrument details and references are available. The homepage includes an interactive mathematical waveform preview.
- `src/components`: reusable presentation components as lessons emerge.
- `src/lib/i18n`: Korean copy catalog, future locale boundary.
- `src/lib/simulation`: pure, deterministic SI-unit models with explicit assumptions and domain checks. No React or provider dependencies.
- `src/lib/ai`: server-only tutoring adapter. It consumes observations and asks reflection questions; it never produces instrument measurements.
- `tests/e2e`: production-server browser and API smoke tests. Vitest tests live beside models.
- Recharts renders deterministic sine samples from the simulation layer; charts never own the physics.

## Current contracts

`idealCurrent(voltageV, resistanceOhm) → currentA`: ideal DC resistor, finite voltage and positive finite resistance, rejects numerical overflow. No noise, thermal effects, uncertainty, instrument limits, or mains model. The DC experiment uses this primitive through simulateDC; settings are pedagogical ranges, not hardware specifications.

`POST /api/reflection` accepts `{ observation: string }` (1–2000 characters), returns `{ question: string }`. Stable error codes: REFLECTION_DISABLED (503), AI_NOT_CONFIGURED (503), INVALID_JSON / INVALID_OBSERVATION (400), PAYLOAD_TOO_LARGE (413), AI_UNAVAILABLE (502). Default disabled. Provider errors and credentials are not sent to clients. Model selection uses OPENAI_MODEL; measurements must remain outside this API. No persistence. `store: false` requests no response storage; a full privacy and provider retention review is still required before student use. Add bounded streaming body reads / gateway request limits before deployment; the current post-read length check is not a transport memory cap.

## Scientific and source policy

No manufacturer-specific specifications have been implemented or verified in this foundation. Do not infer limits from model names. Before each instrument module, obtain the applicable official user guide/datasheet, record official URL, document title, revision/date, page/section, reviewed date, and the exact supported claim in `docs/SOURCES.md`. Only publish reviewed claims. Do not commit private reference documents. Generic public branding must not imply endorsement.

## Milestones / checklist

- [x] Strict typed application, Korean roadmap, responsive baseline, accessible semantic structure
- [x] Deterministic model boundary and unit tests
- [x] Server-only AI adapter with disabled-by-default endpoint
- [ ] Separate 110 V and 220 V conceptual lessons with educator review
- [ ] L/N/PE, chassis and signal ground, nameplate and measurement protection lessons
- [ ] Official instrument reference verification and attribution ledger
- [ ] Generic instrument learning modules with explicitly supported controls
- [ ] Virtual low-voltage DC experiment with prediction and deterministic observations
- [ ] Model-driven Recharts plots, result comparison, assumptions and uncertainty
- [ ] AI reflection UI, authentication, rate limits, bounded request parsing, safety evaluations, privacy and consent
- [ ] Keyboard/screen reader audit, responsive browser coverage, CI and localization expansion

No real hardware transport, SCPI, safety certification, or live mains wiring is planned for MVP.


## Phase 1 application architecture

`src/lib/domain.ts` defines LabModule, InstrumentDefinition, InstrumentConfiguration, SafetyLesson, ExperimentDefinition, SimulationInput, SimulationResult, StudentPrediction, ReflectionSession. `registry.ts` registers electrical learning modules by subject and canonical route; add future subjects without coupling physical models to the navigation shell.

`LearningProvider` hydrates validated version-1 learning state before writes. `storage.ts` is the schema/serialization boundary; missing, malformed and unsupported versions return empty state. Storage access failures show a warning. Cross-device sync, cross-tab reconciliation and migration from future schemas are not implemented. Keys: `whylab.learning.v1` and `whylab.theme`. Completion requires a correct concept response or an explicit experiment record. Self-reflection is never scored or represented as AI-generated.

The shared shell supplies responsive navigation, skip link, active route semantics and persisted theme. Waveform controls are generic mathematical parameters. Instrument detail pages show concepts and an explicit hardware-fidelity limitation. References expose verification status without claiming unverified citations.

Phase 1 implements introductory safety concepts, generic instrument pages, prediction-based ideal DC experiment, local result comparison and self-reflection UI. Educator review, verified instrument specs, model uncertainty, authentic controls, AI discussion, authentication and public deployment hardening remain pending.


## Phase 2 safety course

Safety content is isolated in `src/lib/safety.ts` and re-exported through the existing registry. SafetyLesson adds visual summary, scenario and selectable concepts. `gradeSafetyAnswer` accepts only valid integer answer indices; `safetyCompletion` counts only current revision lesson IDs. The version-1 storage envelope remains unchanged, preserving other records and historical IDs without treating old short checks as expanded lesson completion.

`SafetyAcademy` separates current response/feedback from persisted completion. An incorrect answer does not add completion; retry resets response state and leaves existing earned records intact. Previous/next controls follow the six-lesson order without blocking review. `SafetyDiagram` renders conceptual role maps with keyboard-operable selectors; the 110 V lesson also compares normalized AC, RMS and DC representations using deterministic sine samples. These are never practical connection diagrams. `SafetyPrerequisite` appears on the instrument academy and all detail pages, including direct links; it distinguishes the current concept introductions from unimplemented operation training. No actual operation workflow exists to unlock or certify.

Validation covers all six scenarios, individual diagram selections, quiz option bounds, explicit safety warnings, retry, reload persistence, prior-record compatibility and mobile layout. Educator review and model-specific manufacturer verification remain required for later authentic instrument training.


## Phase 3 knowledge boundary

The knowledge subsystem is independent of physical simulations and AI. Reference-model-specific feature unions prevent crossing generator load-reference features into the scope profile. Normalized `SourceRecord` entries connect to technical facts by source ID; each fact has its own page/section locator, conditions and simulation limitations. Unverified facts cannot carry numerical values or verification dates. Verified values support numeric, conditioned range, choice-list and text representations.

`hasVerifiedEvidence` checks metadata completeness, official HTTPS host, model membership, document versus discovery kind, exact fact locator, dates and numerical validity. The DSOX1204G input policy is checked independently. This is a publication guard for manually reviewed source facts, not an automatic document verifier. Synthetic metadata fixtures in tests are not part of the registry or UI.

The current registry has 33 unverified items because official document access is externally blocked. No model-specific ranges are imported into the simulation or exposed as controls. Candidate document metadata remains null. Public source/status cards and Korean glossary explanations are available on references and instrument routes. The next required step is enabling official-document network access and reviewing exact sources before promoting facts or implementing authentic controls.


## Phase 4 instrument safety architecture

`src/lib/instrument-safety` contains domain types, four module definitions/eight scenarios, a seven-item checklist, deterministic rule evaluation and versioned storage. `gradeScenario` requires an exact nonduplicate hazard set and correct reason ID; a correct guess on only one part cannot complete a scenario. Attempts capture the student's selections and result, with a 100-record retention cap. Retry does not revoke already-earned learning completion.

`evaluateSafety` consumes virtual observations and evidence availability independently of quiz/checklist completion. Outcome precedence: instructor review > potential hazard > additional information > no modeled warning. It preserves all matched messages and always states that results are not actual safety verification or permission. Missing verified evidence defaults to true; empty or unknown observations cannot yield warning absence. The no-modeled-warning outcome is strictly a bounded-model result, not operating clearance. The checklist never supplies physical evidence: seven understood responses still report additional information while actual ratings are unverified; uncertainty or instructor questions escalate to review.

Routes add a module hub, four statically generated training pages and a pre-lab page. The existing safety academy, instrument prerequisite and virtual lab link to them. Understanding state has a separate validated namespace and does not modify existing learning records. The UI retains Korean WhyLab branding and explicitly distinguishes current general explanations from the blocked official-source verification task.

Source limitations: the module links scenario topics to existing knowledge feature IDs. Those IDs are checked against the matching model; an unavailable or unverified fact keeps the evidence warning active. These links do not themselves verify the explanation against a manual. Official manual review and educator review remain necessary before claiming model-specific verified guidance.


## Phase 5 model-driven teaching bench

The virtual-instrument model layer contains validated supply channels, a Thevenin source/load model, ideal signal metrics, scope acquisition/display transforms and DMM readout processing. The bench maintains independent channel state while sharing source signals across generator, scope and meter. UI-only changes do not alter physical quantities; physical/probe loading and measurement errors have separate outputs. Combined invalid settings and power-budget errors suppress readbacks rather than displaying stale data.

No verified manufacturer profile is created: `hardwareReadiness` exposes missing registry evidence and keeps authentic emulation unavailable. Arbitrary teaching constraints are documented in docs/VIRTUAL_INSTRUMENTS.md. A future hardware adapter must verify channel-specific and aggregate conditioned limits and extract a complete profile before enabling authentic capabilities; a metadata status alone is insufficient.


## Phase 6 integrated journeys

`src/lib/experiments` separates complex circuit physics, source, load, instrument configuration, acquisition and measurement orchestration. RC node values are solved analytically with optional source/probe loading; DC reuses the existing source and DMM models. A common source-only helper now lets the standalone bench and integrated circuit share generator behavior without incorrectly applying a resistive-only load to the RC circuit.

Each experiment has a versioned local phase/config/prediction/run/reflection snapshot. Explicit physical-condition keys gate prediction confirmation; display-only settings do not rewrite physical predictions. Configuration/prediction edits invalidate stale runs. Analysis uses fixed run settings. Saving a real run's reflection integrates with the existing self-reflection store and completion IDs, while preserving old progress denominators and records. Configuration remains reachable for invalid-parameter recovery. Detailed equations, conditions and limitations: docs/INTEGRATED_LAB.md.


## Phase 7 investigation system

`src/lib/investigations` defines eight symptom-driven cases, bounded test controls, model adapters and versioned investigation records. `observeCase` calls the shared RC/DC simulators before deriving physical, reading and display summaries. `applyTrial` permits exactly one registered variable change; immutable test history reconstructs every parent/child condition. Fixed actual R/C deviations are solved by the physical model without noise or arbitrary discrepancies.

The six-stage UI delays result/mechanism disclosure, freezes original prediction/hypothesis, supports optional progressive hints and preserves revised reasoning. Evidence checks require model information and an actual observable contrast. Null readings do not count as zero or evidence. This bounded check does not validate student prose. Decode re-evaluates historical conclusion outcomes using the recorded test prefix and inspected state. Namespace isolation preserves earlier modules. Detailed pedagogy/equations boundaries: docs/TROUBLESHOOTING.md.


## Phase 8 Socratic tutor

`src/lib/tutor` separates strict request/decision contracts, curated Korean questions/feedback, validated simulation context, Socratic progression, source extraction, persistent local sessions and server-only HTTP authentication/limits. `src/lib/ai/reflection.ts` is the server-only OpenAI Responses adapter with configurable model, strict JSON schema, store:false and bounded timeout/no retries.

The authenticated API accepts source configurations/history rather than client-computed values. It recomputes facts, filters officially verified references and treats student claims as untrusted. Online generation is restricted to bank identifiers and evidence/reference IDs; invalid or unsupported output falls back to explicitly offline practice. Only deterministic facts populate numerical cards. Empty areas cannot receive premature assessment and hints obey the requested sequence.

Signed stateless sessions work across independent route bundles; process-global per-account/address/global quotas are suitable for a single Node process, not distributed deployment. Origin/CSRF checks and explicit consent gate external requests. Local tutor conversations retain per-response provenance and cannot be mistaken for live AI after fallback. Earlier notebook/learning namespaces remain unchanged. See docs/SOCRATIC_TUTOR.md for contracts, privacy, configuration, limits and the unrun actual-provider validation.
