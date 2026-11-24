# Build WhyLab AI virtual lab with grounded Socratic reflection

The repository began with only a README and ignore rules. It now offers a bilingual Korean/English Next.js learning application with responsive light/dark UI, safety fundamentals, instrument-safety scenarios, a pre-lab learning checklist, four deterministic teaching instruments, integrated RC/DC experiment journeys and eight measurement investigations. Predictions, controlled tests, original/revised reasoning and reflections persist locally without fabricated completion or measurements.

The central reflection tutor connects actual run/history snapshots to a five-stage Socratic conversation. Offline practice is explicitly labelled. Optional online OpenAI use requires server-side learner authentication, signed/CSRF-protected sessions, consent and per-account limits. Strict schemas and server-recomputed context constrain output to curated bilingual question/feedback and grounded evidence IDs; numerical cards come only from simulation functions. Invalid/provider-failed output falls back to offline with preserved provenance. No grades, complete discussion reports, secrets in client code or unsupported instrument claims are generated.

Validation: 103 unit tests; all 51 browser checks passed, with five affected tutor checks rerun after final guards; strict typecheck and production build passed. Tests cover scientific equations, display invariance, instrument configuration, full student journeys, persistence, hallucinated measurements/specifications, provider failures, input/output contracts, authentication, quotas and privacy consent. Real OpenAI calls remain unrun because credentials are absent; provider tests use mocks.

Current scope remains mathematical teaching models and a single-server-process tutor MVP. Official manufacturer sources remain externally blocked, so authentic reference-model profiles and 33 technical facts are pending. Online activation needs secure server settings and the saved api.openai.com network draft applied/published. No real-device/SCPI connections, live mains procedures or equipment-safety certification are included.

## Breadboard and pre-lab learning extension

Adds `/lab/breadboard`: photo-inspired dual horizontal virtual boards, graph-based node/rail continuity, R/C assembly validation, functional jumper/SPST placements, progressive hints, probe-reference checks, local resume and ideal RC calculations only after topology validation and a student explanation. The photographed hardware's actual continuity is not asserted; geometry/rail breaks are labelled teaching assumptions.

Adds `/prelab`: bounded PDF/image upload, optional authenticated server-side constrained visual inference, explicit offline student-observation mode, four circuit hypotheses, uncertainty/follow-up questions, deterministic safety cautions and supported virtual-lab handoff. Unverified uploads never become trusted numerical tutor context. New modules appear in the registry/dashboard/lab navigation. No hardware safety certification or real mains procedures are introduced.

Current validation: strict typecheck and production build passed, 120 unit tests and the complete 58-test Chromium suite passed, browser bundles contain no server credential configuration markers, and `git diff --check` passed. Actual credentialed OpenAI image/PDF calls remain unverified. Details and limitations: `docs/BREADBOARD_AND_PRELAB.md`.

## Student UX refinement

The student dashboard now exposes a meaningful next action, experiment/upload shortcuts, seven implemented learning steps and actual saved activity. Its explicitly scoped progress includes the original and integrated experiment completion IDs without changing stored data. Instrument pages add control explanations, current-setting summaries, semantic setting groups and expandable technical details while retaining functioning controls and simulated readings. Navigation, responsive typography, light/dark surfaces, focus/reduced-motion handling, breadboard zoom/spatial keyboard interaction and upload processing feedback are refined.

Validation: 123 unit tests, the complete 63-test Chromium suite, strict typecheck, production build and diff checks passed. Existing science, safety, AI and storage contracts remain unchanged. Core text-token contrast was checked in both themes; a full WCAG/student usability audit remains outside this phase.


## Korean and English localization

Adds next-intl request/provider integration with centralized matching catalogs, localized safety/lesson/scenario content, instrument controls, warnings, accessibility labels, tooltips and Socratic banks. The global native-language switcher preserves the current route, configurations, drafts, student answers and all versioned learning records. Saved preference precedes browser negotiation; server-rendered language and metadata match the page. Unsupported language falls back to Korean.

Missing translation/key/placeholder checks now gate production builds. English reasoning and deterministic pre-lab caution recognition extend the existing safety/tutoring rules without duplicating physical models. A structural comparison confirmed unchanged numerical calculation logic in the RC/DC circuit, run, acquisition, instrument and Ohm's-law modules after message extraction.

Final Phase 11 validation: reproducible npm ci, strict typecheck, 130 unit tests across 18 files, all 71 Chromium tests, production build and 1,568-message translation coverage passed. English mobile safety-title overflow was fixed. Tests cover all implemented English routes, bilingual state/draft preservation, actual RC-data tutor context, misconceptions, browser/saved preferences, chart tooltips and mobile/tablet/desktop layouts alongside the existing Korean suite. Live provider operation and independent bilingual editorial review remain unverified; no credentials or deployments were enabled. See docs/I18N.md.


## Bilingual UX and accessibility QA

Fixes mobile concept text that scaled to roughly 6px, excessive breadboard Tab stops, font-dependent arrow glyphs, color-only waveform distinctions, 49 untranslated secondary labels and an initial-hydration slider interaction race. Native controls now wait for client readiness; physical models, safety rules, tutor grounding, numerical values and learning storage remain unchanged.

Adds bilingual 390/768/1440px route/axe checks, delayed-script hydration regression, roving keyboard/focus and reduced-motion checks, full bilingual safety quizzes, four-panel language/measurement invariance and localized 429/503 tutor fallback tests. Translation coverage now includes English JSX leaves and ambiguous canonical meanings.

Final validation: strict typecheck, 130 unit tests, all 89 Chromium tests, 102 automated WCAG A/AA scans with zero detected violations, 1,617-message coverage gate, production build and diff checks passed. Ten final screenshots were captured and opened for inspection. No lint script is configured. Full accessibility conformance, actual screen-reader user trials, live OpenAI operation, manufacturer verification and deployment are not claimed. See docs/QA_PHASE12.md and PROGRESS.md.
