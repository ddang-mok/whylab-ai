# Phase 16 — guided import and confirmed simulation handoff

Date: 2026-11-26 (Asia/Seoul). This extends the existing import pipeline on `audit/full-system-quality`; previous user/audit work and learning storage are preserved. This gate completed before sequential Phases17–19; see the [combined result summary](PHASE_16_19_SUMMARY.md) for their subsequent completed gates.

The UI uses Upload → Review → Practice. File requirements, consent/authentication and critical safety warnings remain visible where relevant. Full node/terminal editing, provenance and JSON are available in an advanced disclosure. An image can be enlarged and panned; PDF viewing uses the browser renderer and an original-file new-tab link. Desktop places the source alongside review; smaller viewports stack them. Manual entry is explicitly labeled and supplies no guessed components or values.

`confirmation.ts` provides typed proposed/confirmed graphs, components, terminals, source configuration, node/wire and uncertainty contracts. Approval records the exact canonical graph content and source SHA-256, not a category name or confidence percentage. A graph mutation invalidates that revision. Per-field evidence uses stable component/node IDs; AI-inferred values, unknowns and student-confirmed values remain distinct. No image interpretation is automatically promoted to independently verified truth. Original AI candidates remain separate from student modifications in the existing optional draft record.

Supported confirmed RC graphs can generate **one possible** educational board placement through `handoff.ts`. Suggested R/C/source/virtual probe locations share the existing breadboard connectivity engine. Node highlighting, keyboard navigation, zoom, hints and editing remain available. The generated board has no fabricated student explanation or completion; students must write their reasoning before simulation. It does not verify a real board, hidden continuity or protective earth. The existing split-rail assumption remains explicit.

Handoff uses `whylab.circuit-handoff.v1`; imported practice persists separately in `whylab.import-board.v1`. It never overwrites the default `whylab.breadboard.v1` lesson. The optional `simulateBoard` configuration transfers validated R/C/Vpp/offset/source/load settings into the existing deterministic RC engine; the original two-argument lesson retains 1 kΩ / 1 μF / 2 Vpp defaults. Imported source frequency starts at the confirmed value and remains an explicitly adjustable virtual experiment setting. Placement errors continue to block normal output. Changes to an exported graph revoke its handoff; an open imported board detects changed/revoked confirmation and withholds stale results.

Online recognition remains gated by the existing authenticated server-only adapter, consent, strict output validation, origin/CSRF and quotas. No API credential or public AI access is enabled by this phase. Process-local quotas are not distributed; Vercel continues to fail closed. Prompt/data are not executed. Actual vision success must be evaluated separately from manual or mocked-candidate journeys.

## Validation

**Phase 16 acceptance completed:** TypeScript, localization (1,882 matching messages), ESLint, **183 unit tests/26 files**, production build and **122 Playwright Chromium tests** all passed in the code-frozen serialized final run. All six command exits are 0; no failed/skipped browser cases. The 12-context actual-file evidence consistency check and `git diff --check` also passed. Logs: `/tmp/phase16-final/final-check-exits.tsv`, `final-check-*.log`.

The first complete browser round had **116 passes/6 failures**. Four old audit assertions assumed that optional guidance existed before the upload/review gate or matched duplicate instructor headings without scope; one old login-progress case omitted the now-required upload step. Tests now perform the actual step/disclosure clicks and scope the same assertions to their intended controls. One actual localization defect was fixed: the new step-navigation accessible label was not translated. A source-image CSS text token was corrected to the existing `--ink`. No scientific assertion or warning was removed to obtain a pass. Initial logs remain under `initial-check-*`.

Unit regressions cover exact revision tampering, stable per-field identity after component deletion, W1 rejection, nondefault R/C/Vpp transfer and unchanged lesson defaults. Browser coverage includes a separate imported board, existing-record preservation, reload and cross-tab handoff invalidation. Confirmation replacement/restoration also revokes a mismatched existing handoff.

### Actual files and visual review

The actual supplied Schematic 01 and 02 PDFs were selected through the real UI in **ko/en × 390/768/1440px = 12 contexts** after the final build. In each context original blob bytes matched; initial notes were empty and no automatic summary was produced. Real `/api/tutor/session` returned online unavailable and no vision request was made. **Actual AI recognition: BLOCKED.** Subsequent connections/values were explicitly entered reviewer reconstructions, not recognized by AI.

Confirmed manual Schematic 01 produced gain 0.846733 and output 1.693466 Vpp. Confirmed manual Schematic 02 produced short/same-node issues and withheld numerical output. Evidence: `/tmp/whylab-phase16/actual-file-results.json`, individual initial records, `actual-files.log` and upload/review screenshots. No proprietary user PDF bytes were committed to test fixtures.

Representative English desktop normal simulation and Korean mobile W1 warning screenshots were actually opened and inspected; the native inline PDF renderer showed the original diagram alongside the desktop result. The imported 2.2 kΩ board screenshot was also inspected, confirming separate-context labeling, correct values and visible non-certification/safety cautions. A dense warning stack in the inherited board remains a candidate for the later Phase 19 polish, without hiding any restrictions. This scripted review is not a real student study.

- [Reviewed normal circuit, English desktop](/tmp/whylab-phase16/actual-review-01-en-1440.png)
- [W1 blocked, Korean mobile](/tmp/whylab-phase16/actual-review-02-ko-390.png)
- [Separate imported 2.2 kΩ board](/tmp/phase16-final/imported-board.png)

### Boundaries

Graph revisions are consistency snapshots, not cryptographic signatures or safety approvals. The board suggestion is derived from the supported normalized connectivity, with virtual CH1 Vin–GND and CH2 Vout–GND measurement candidates; it is not autonomous recognition of real probe connections or hidden breadboard wiring. Imported exercises do not automatically populate historical reports or real-measurement records. Existing archived report modelRevision and prior learning namespaces remain unchanged.

No actual student participant study, hardware safety approval, live provider success, public deployment or calibrated AI confidence is claimed.
