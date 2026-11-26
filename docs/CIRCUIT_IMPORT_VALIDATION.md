# Circuit recognition → reviewed topology → deterministic RC simulation

Date: 2026-11-25 (Asia/Seoul). Repository: `ddang-mok/whylab-ai`, branch `audit/full-system-quality`, with all earlier Phase 13–15 and audit work preserved. This is engineering validation, not a real-student study, physical measurement or equipment-use approval.

## Current result

**The review/validation/simulation pipeline is implemented. Real online vision inference remains BLOCKED in this environment.** A successful deterministic validation after manual entry or a mocked provider response must not be reported as successful image recognition.

| Stage | Implemented behavior | Executed evidence/status |
| --- | --- | --- |
| Actual PDF/image selection | Existing bounded local preview; originals remain unchanged | PASS for both supplied PDFs in ko/en × 390/1440px; image codec fixtures tested separately |
| Authenticated visual inference | Existing server-only Responses adapter now requests a strict candidate node/terminal/wire schema, with unknowns and junction/crossing uncertainty | **BLOCKED live inference:** actual `/api/tutor/session` reports `onlineAvailable:false`; no successful provider call or real recognition result |
| Student review | Original source link/preview, editable nodes/evidence, component kind/terminals/SI values, source settings, roles and ambiguity resolution; written review plus explicit acknowledgement | PASS for manual UI journeys and separately labeled mocked-candidate tests |
| Deterministic connectivity | Explicit conductor merging; checks topology and reference assignments, not the AI circuit-category label | PASS for normal RC, W1 output–GND bypass and listed invalid fixtures |
| Supported simulation handoff | Reviewed R/C/source settings passed into existing `runRC` after validation and a learner-authored prediction | PASS for manual actual-file journeys and automated numerical/browser tests |
| Fault/unsupported outcome | Progressive localized explanations; normal RC simulation unavailable; old output invalidated | PASS for tested W1/unsupported/ambiguous/missing-value cases |

## Architecture and trust boundaries

```mermaid
flowchart TD
    A[Original PDF or image] --> B{Online service available and authenticated?}
    B -->|Consent and explicit request| C[Unverified structured visual candidate]
    B -->|Unavailable| D[Clearly labeled manual entry]
    C --> E[Student edits nodes, terminals, values and uncertainty]
    D --> E
    E --> F[Written review and acknowledgement]
    F --> G[Deterministic node/edge validation]
    G -->|Unresolved, short, open or unsupported| H[Progressive explanation; no normal RC output]
    G -->|Supported reviewed RC| I[Prediction and existing runRC engine]
    I --> J[Labeled theoretical and simulated results]
```

### Visual candidate contract

`src/lib/circuit-import/model.ts` defines version 1 topology:

- Up to 24 bounded ASCII node IDs, display labels, candidate evidence (`label`, `junction-dot`, `wire`, `uncertain`) and uncertainty flags.
- Up to 30 components: stable ID, supported/unknown kind, two nullable node-ID terminals, nullable SI value, optional structured source data and uncertainty. A bypass jumper is a `wire` component, including W1; only conductors merge nodes.
- Nullable input/output/reference role assignments.
- Bounded ambiguity records for crossings, junctions, terminals, values and other uncertainty. Provider-generated ambiguity resolution is rejected; student resolution is a separate review action.
- Source waveform, frequency, Vpp, DC offset, source resistance and amplitude load reference remain unknown unless read or explicitly supplied during review. Missing physical parameters are not filled with simulator defaults.

`visualExtractionSchema` makes `topology` mandatory but nullable for new provider responses; the old generic extraction schema accepts its absence for existing offline/legacy educational contracts. `/api/tutor/prelab` validates actual provider output again. Unexplained global ambiguity cannot bypass detailed uncertainty, and a provider cannot mark an ambiguity as resolved on the student's behalf. A malformed result yields 502 without a fabricated candidate.

The adapter uses the existing server-only model/credentials, timeout, `store:false`, bounded upload, authentication, consent, origin/CSRF checks and quotas. Files/notes are explicitly untrusted user data, never system instructions. The whole original PDF is transmitted only on an authenticated, consented analysis request; first-page interpretation is a prompt instruction, not implemented PDF page extraction.

Provider prose in ambiguity descriptions is retained as untrusted metadata but **not rendered as educational instructions**. The UI renders locally maintained bilingual explanations selected by enum kind. Strict schemas reject extra measurements, safety claims and unsupported response fields. These controls do not prove resistance to all visual prompt injection or wrong inferences; real adversarial vision evaluation remains BLOCKED.

### Deterministic connectivity reuse

`conductorConnectivity` is extracted from the existing breadboard union/find model into a shared ideal-conductor helper. The Breadboard Tutor still maps its existing five-hole strips/split rails/closed contacts into that helper. Import validation maps explicit node IDs and wire edges into the same helper. Existing board coordinates, part shapes, local storage and safety rules are unchanged.

The import validator checks unique IDs and existing terminal references before merging; incomplete/open endpoints; unresolved ambiguity; distinct input/output/reference nets; same-node R/C/source terminals; required R/C/source counts; R between input/output; C between output/reference; source signal/reference orientation; isolated extra nets; supported waveform/kinds; known values; and existing teaching-engine parameter ranges. Wires are not resistance or capacitor branches. The AI's `circuit` category is never used to approve a topology.

A short reports the **actual merged pair** and related wire IDs. With the manually reconstructed Schematic 02, that is Vout/GND/W1 (or N2/N3/P4 in the manual editor, with readable node labels shown). C1 also becomes same-node. The normal RC model is blocked rather than used to fabricate a faulty waveform.

### Simulation and storage

This handoff calls the **existing deterministic `runRC`** from the import review panel. It does not automatically place breadboard components or silently overwrite an existing experiment workspace/archive. Review, parameter mapping and numerical evaluation are separate stages. `validateConfig` checks limits before running; `simulateConfirmedTopology` revalidates the graph on execution.

Supported import: one resistor, one nonpolar capacitor, one sine source and ideal wires forming an RC low-pass circuit. Current teaching ranges include R 100–10,000 Ω, C 10 nF–10 μF, f 10–1,000 Hz, Vpp 0.1–10 V, offset −5–5 V with the existing combined amplitude constraint, and source resistance 0/50 Ω. Values outside these ranges are rejected, not clamped. These are teaching-model limits, not manufacturer-authenticated specifications.

Source load reference remains distinct from oscilloscope input impedance. Imported calculations explicitly assume no probe loading, matched 1× probe settings and DC coupling. Source resistance/load reference are supplied explicitly; a square-wave import is marked unsupported rather than simulated as a sine wave. Existing instrument panels retain their functions.

Editing graph values, terminals, uncertainty, review confirmation or prediction invalidates displayed results. Faults, instructor-review conditions, file replacement/removal and unsupported topology prevent normal numerical output. No faulty-circuit 0 V waveform, undefined phase or fabricated measurement is generated.

Optional explicit draft save uses **`whylab.circuit-import.v1`** with SHA-256 file identity, original candidate, manual/vision-candidate provenance, edited graph, original review text and prediction. Restoring requires the same file bytes and requires fresh confirmation. Numerical outputs, approval and completion are not persisted. Existing experiment, breadboard, learning, locale and reflection namespaces are not migrated or reset. A malformed/mismatched draft yields a recoverable message. This draft is not an archived experiment/tutor/report source; no fake progress or AI feedback is added.

## Actual Schematic 01 and 02 tests

Both PDFs were already independently examined in the prior audit. In this task each actual file was selected first with empty notes, no imported topology and no generated summary. The subsequent topology inputs were **explicit manual reviewer reconstructions** from that earlier examination, not new automatic interpretations.

| Artifact | Bytes / SHA-256 | Initial actual recognition | Manual reviewed-graph result |
| --- | --- | --- | --- |
| `WhyLab_RC_Schematic_01.pdf` | 45,173 / `72798ac32b1d27376e47c7d6b09b9731941658823a8b61b81355920145a54781` | BLOCKED | PASS: supported R Vin–Vout / C Vout–GND / source Vin–GND |
| `WhyLab_RC_Schematic_02.pdf` | 45,349 / `84b77f1b3235835320f3e59b1e7472e1d374c5aca2cc248641026cf11eb0a84b` | BLOCKED | PASS: W1 Vout–GND merges output/reference and bypasses C; numerical handoff blocked |

Actual-file matrix: **2 files × ko/en × 390/1440px = 8 contexts**. Original local PDF bytes matched, no automatic summary existed and initial notes were empty. After manual review, Schematic 01 gave gain 0.846733 and simulated output 1.693466 Vpp at R=1 kΩ, C=1 μF, sine 100 Hz, input 2 Vpp, offset 0 V, ideal 0 Ω source/no probe load. High-Z was an explicit reviewer-chosen amplitude-reference assumption for the stated ideal source, not an extracted equipment setting. Schematic 02 generated `short` and `same` issues with no numerical fault output. No `/api/tutor/prelab` request occurred in these offline contexts.

Independent baseline reference (from the previous documented audit): τ=1 ms, fc=159.15494309189535 Hz, gain=0.8467330159648303, phase=−32.14190763534206°, output=1.6934660319296606 Vpp. The new handoff uses the unchanged model and agrees within displayed rounding. Additional unit validation uses nondefault R/C/frequency/Vpp/offset and explicit 50 Ω source/reference behavior, including an independent unloaded Thevenin output-amplitude equation.

**Connectivity accuracy:** deterministic results are correct for the executed confirmed-graph fixtures. Recognition accuracy of nodes, values, dots and W1 in actual images is **not measured**; no percentage or autonomous-detection claim is made. Separate Ground Truth and original PNG files remain unavailable. An original PDF is not an original PNG; unit/browser image codec fixtures are identified separately.

## Validation cases and provenance

| Case | Status and actual scope |
| --- | --- |
| Normal RC graph and exact parameter handoff | PASS: unit, manual actual-file UI and mocked-candidate browser tests |
| Confirmed W1 Vout–GND short | PASS: unit, manual actual-file UI, mocked candidate and existing board regressions |
| Incorrect inferred terminal | PASS: explicit mocked candidate blocked until corrected; unit invalid-reference/open cases |
| Ambiguous junction/crossing | PASS: unresolved ambiguity blocks; explicit correction/resolution required; **not real junction recognition** |
| Missing component/source values | PASS: null fields block; no silent defaults |
| Unsupported LED/button/extra topology/square wave | PASS for automated fixture coverage; no substituted simulation |
| Offline AI | PASS for honest unavailable UI; **actual inference BLOCKED** |
| Invalid provider output/API failure | PASS for mocked adapter/API/UI cases, with no invented extraction |
| Uploaded-material prompt injection | PASS for tested untrusted-input/schema/UI boundaries; **live adversarial vision NOT TESTED** |
| Student corrections/original candidate preservation | PASS: UI edit, confirm, save; original W1 candidate kept separately from corrected graph |
| Locale/current writing/previous learning storage | PASS for automated ko/en switching, draft/reload and unchanged earlier experiment record |
| 390px/1440px | PASS for executed actual-file/editor/result states; no page-level horizontal overflow |

Provider API/unit tests use test-only credentials with a **mocked OpenAI adapter**, and browser candidate tests are explicitly named `MOCKED`. They do not establish a successful live API call. Actual attachment bytes stay outside repository test fixtures.

## Problems found and fixed

1. **Missing machine-readable connectivity:** prior extraction carried only a circuit category and candidate-node booleans. Added strict topology candidates and student correction before deterministic model mapping.
2. **No value-bearing simulation handoff:** earlier links opened unrelated simulator defaults. New reviewed imports pass exact known R/C/source parameters into `runRC` without changing earlier workspace data. Legacy conceptual-practice links remain for the earlier observation-only path but are suppressed while a graph review is active.
3. **Potential stale normal results:** edits/faults invalidate the review result; shorted/unsupported circuits expose no normal RC run action. Original candidates are retained separately from edits.
4. **Duplicate unsupported warnings during development:** an LED substitution produced two warnings for the same unsupported condition. Consolidated that case; the focused test now asserts a single unambiguous warning without weakening the electrical block.
5. **Provider prose/global uncertainty boundary:** free-form ambiguity descriptions are not shown as teaching instructions; enum-based bilingual guidance is used instead. Provider-resolved ambiguities and unexplained global ambiguity are rejected.

Testing corrections, not product defects: the first focused run had 4 passes/1 failure due to the duplicate warning above. After correction 5 focused tests passed. The first expanded full run had 120 passes/1 failure because a new test's broad `role=alert` selector also matched Next.js's route announcer; it now selects the specifically named pre-lab alert while preserving the full message assertion. That failure and intermediate code revisions are retained in separate logs rather than counted as final acceptance.

## Tests executed and evidence

Final code-frozen, serialized acceptance — **all six commands exited 0**:

| Executed command | Actual final result |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm run check:i18n` | PASS — **1,836 matching ko/en messages** |
| `npm run lint` | PASS |
| `npm test` | PASS — **180 tests / 25 files** |
| `npm run build` | PASS |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e -- --workers=2` | PASS — **121 tests**, no failed/skipped cases |

The final build includes the last provider/global-ambiguity boundary and localized ambiguity guidance. Both actual-file manual matrices were repeated against this same final build; an evidence-consistency check asserted all eight cases, empty initial notes, no automatic summaries/calls, correct normal output, correct fault blocking and exact viewport containment. `git diff --check` passed. Dependencies were already installed; no new package/install was needed. Earlier 179/180 unit rounds, focused 5-test results and intermediate full results are not substituted for this final hardened state.

Evidence directory: `/tmp/whylab-circuit-import/`:

- `actual-files.mjs`, `actual-file-results.json`, individual immutable initial records, upload/review screenshots and explicit manual reconstruction/source labels.
- `final-check-exits.tsv` and `final-check-*.log` for the all-fix final checks.
- `intermediate-check-*` (120 passes/1 selector failure), `pre-hardening-check-*` (121 passes before the last guard), focused build/browser logs and unit-hardening logs retain earlier results separately. Initial actual-file artifacts before the last refinements are preserved under `pre-hardening-actual/`.

Final-build representative screenshots were opened and visually inspected: English desktop normal result and W1 diagnostics, Korean mobile normal result and W1 diagnostics, and English mobile automatic-unavailable entry. There were no clipped controls or page-level horizontal overflow in the inspected states. Original English reviewer-authored writing remains unchanged on Korean pages by design. The source uses the existing native PDF preview; no new inline PDF renderer or touch-zoom claim is made.

- [Original-file upload / unavailable recognition, English mobile](/tmp/whylab-circuit-import/actual-upload-01-en-390.png)
- [Reviewed Schematic 01 normal result, English desktop](/tmp/whylab-circuit-import/actual-review-01-en-1440.png)
- [Reviewed Schematic 01 normal result, Korean mobile](/tmp/whylab-circuit-import/actual-review-01-ko-390.png)
- [Reviewed Schematic 02 fault, English desktop](/tmp/whylab-circuit-import/actual-review-02-en-1440.png)
- [Reviewed Schematic 02 fault, Korean mobile](/tmp/whylab-circuit-import/actual-review-02-ko-390.png)

## Changed-file map

| Scope | Files |
| --- | --- |
| Review UI / integration | `src/components/circuit-import-review.tsx`, `src/components/prelab-preview.tsx`, import-only rules in `src/app/globals.css` |
| Shared connectivity / import contracts | `src/lib/circuit-import/{connectivity,model}.ts`, minimal connectivity-core substitution in `src/lib/breadboard/model.ts` |
| Provider / API | `src/lib/prelab/model.ts`, `src/lib/ai/prelab.ts`, `src/app/api/tutor/prelab/route.ts` |
| Localization | `src/lib/i18n/messages/{ko,en}.json` — 80 new matched messages |
| Tests | `src/lib/circuit-import/model.test.ts`, `src/lib/prelab/{api,provider}.test.ts`, `tests/e2e/circuit-import.spec.ts`, explicitly manual `tests/fixtures/circuit-topologies.ts` |
| Documentation | This report, `PROGRESS.md`, `README.md`, `docs/BREADBOARD_AND_PRELAB.md`, `docs/I18N.md` |

Existing RC/DC equations, instrument specifications, safety-rule logic, learning namespaces, archived report interpretation and provider/public enablement settings were not changed. Pre-existing unrelated user/audit changes remain preserved.

## Remaining limitations and next work

- **Real visual recognition is BLOCKED:** online configuration is unavailable. The authenticated adapter/schema is implemented, but no real node/value/junction-recognition success is claimed.
- Existing quotas are shared across tutor/preview routes **within one process**, not distributed across instances. Public online mode was not enabled. Vercel continues to fail closed; authentication, consent/privacy review, distributed rate limiting and live safety/adversarial evaluation remain prerequisites for public AI access.
- No general SPICE/netlist solver, fault waveform generator, source-aware arbitrary circuit analysis, multipage PDF extractor, overlaid terminal coordinate annotation or physical continuity verification was added.
- Imported results remain in the review panel and are not silently seeded into an existing workspace, physical breadboard layout or archived AI reflection/report. Drafts are local, explicit and separate from validated historical experiment sources.
- Real touch gestures, screen-reader-user sessions, a recruited-student usability study, independent bilingual editorial certification, manufacturer-specification verification and deployment were not performed.
- Next: run an authorized live-provider benchmark on these exact PDFs and ambiguous/adversarial cases, compare raw candidates before student edits, then consider explicit archived import runs/provenance and coordinate overlays. Never infer recognition accuracy from manual corrections or generic circuit labels.
