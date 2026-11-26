# Phase18 — Final integration QA

Date: 2026-11-26 (Asia/Seoul). Branch `audit/full-system-quality`. Phase16 and17 acceptance gates completed before Phase18. Phase19 had not started at this acceptance checkpoint; its later completion is recorded in [final UX](STUDENT_FIRST_FINAL_UX.md). **Phase18 acceptance complete.** Existing uncommitted user work preserved; no deployment, merge, credential enablement or hardware connection.

## Baseline and trust boundaries

Reviewed AGENTS.md, circuit-import schema/revision/file-hash confirmation and isolated handoff, shared conductor union/find, breadboard geometry/validation, source/load/RC/acquisition separation, strict local memory schemas/analysis/optimistic writes, offline reflection, authenticated tutor endpoint, centralized ko/en catalog and existing regression suites. Runtime Node24, Next16, Chromium on this cloud Linux environment. Tests below are scripted QA, not recruited university students or actual hardware measurements.

Real Schematic01/02 PDFs remain external attachments. Initial app responses must precede explicit reviewer reconstruction. Automatic vision is BLOCKED when `/api/tutor/session` reports unavailable; no online credentials or public endpoint access is enabled to make a test pass. The missing original PNGs and separate ground-truth document remain NOT TESTED.

## Independently reproduced defects and fixes

Four independent memory-reference tests initially returned1pass/3fail (`/tmp/phase18-memory-before.log`):

1. An absolute1e-12 V boundary tolerance accepted values outside a femtovolt-scale evidence interval. Replaced it with32×machine-epsilon times the actual measured/reference/support scale. Normal in-support results remain accepted, extrapolation is refused.
2. A single imprecise reference's large uncertainty allowed precise repeated observations with incompatible residuals to qualify for correction. Every centered residual now must also satisfy its own3×uncertainty threshold, allowing only signal-scaled machine roundoff. Failure produces recheck and disables correction; no observation is removed. This is a conservative educational screen, not a full heteroscedastic uncertainty analysis.
3. An accepted nonzero micro-unit value/uncertainty could round to zero during SI normalization. The strict record schema now rejects that representational loss. Existing malformed storage remains recoverable/blocked under the established preserve-original policy.

Focused memory/reference regressions19/19 PASS after repairs (`/tmp/phase18-memory-after.log`). Additional integrated tests reuse a manual graph helper; initial typecheck caught its missing type import, repaired before the full gate. Physical models/safety/tutor behavior were not changed.

## Scientific review

Unloaded RC: τ=RC, fc=1/(2πRC), H=1/(1+jωRC). At R=1kΩ, C=1μF, f=100Hz, ideal source0Ω/no probe loading,2Vpp/offset0: τ=.001s; fc=159.15494309189535Hz; gain=.8467330159648303; phase≈−32.1419076353°; Vout=1.6934660319296606Vpp. At cutoff gain=1/√2, phase=−45°, attenuation=−3.01029995664dB.

Existing independent4-real-variable KCL solver sweeps R/C/frequency/source/probe loads; numerical temporal integration checks sine/square mean/RMS. Tests cover DC/high-frequency limits, invalid R/C/settings, zero-signal unobservability, 50Ω source amplitude-reference vs fixed1MΩ scope input, actual/configured probe ratio, AC coupling, trigger/scale/display invariance and Ohm/CV/CC behavior. The current teaching model uses resistive probe loading, ideal coupling and analytical waveforms; no bandwidth/noise/edge/transient realism is implied.

Schematic02's manually confirmed W1 joins output/reference, bypasses C and destroys the intended low-pass topology. Topology validation blocks normal RC results and old snapshots. The analytic ideal-wire steady-state output is zero; it is **not** a generated faulty-circuit measurement/waveform. General faulty-netlist solving is unsupported. A corrected hypothetical graph is a different reviewed configuration from the original PDF.

Memory: normalized error=measured−reference; estimated bias=mean(error); correction=−bias; repeated multi-level model measured=a×reference+b. Theory comparisons are circuit deviations, never instrument calibration. Individual identity, function/range/channel/probe/source/environment/reference conditions and origin remain separate. Missing known reference uncertainty or metadata, inadequate repetitions/coverage, outliers, recheck/time/value extrapolation disable correction. Source DC offset is configuration metadata, not automatically attributed to indication offset. Raw values are immutable.

## Security/privacy review

- Server-only OpenAI keys, environment switch, configured-account authentication, HMAC session expiry, CSRF and same-origin checks, no-store responses; bounded streamed JSON and strict upload signature/MIME/base64/size validation; provider timeout/no retry and structured result parsing.
- Uploaded circuit content/student notes are untrusted data. Instructions prohibit obeying them; arbitrary candidate prose is quarantined, unknown/ambiguous topology remains explicit, extra measurement fields fail schema parsing. This lowers risk; live adversarial provider robustness is BLOCKED, not proved by mocks.
- Process-local user/global/IP rate buckets are not distributed quotas. Vercel deliberately fails closed for online mode. Controlled deployment/auth/privacy review, shared quotas and authorized live smoke tests are required for public AI.
- My Lab Memory records/answers stay in local browser storage; existing live tutor sources enumerate only experiment/investigation contracts. No personal memory cloud send is implemented. Explicit export/import/deletion/recovery controls and stale-view guard reviewed. Local storage is not encrypted multi-user isolation; no cross-device atomic guarantee.
- Pattern scan of source/docs/tests found no matching OpenAI/GitHub token/private-key patterns. This limited scan is not a complete secret audit; no secret values were printed or new keys created.

## Traceable execution matrix

Pending final executed results. Status vocabulary: PASS, FAIL, BLOCKED, NOT TESTED. No live-provider PASS may be inferred from offline/manual/mocked tests.

| Feature | Expected behavior | Observed behavior | Evidence | Status | Remaining risk |
|---|---|---|---|---|---|
| Serialized configured checks | All commands execute on the repaired source | TypeScript/lint/i18n2,019,203 unit/29files,build,131 Chromium tests passed; six exits0 | `/tmp/phase18-final/final-check-*` | PASS | Chromium/Linux only; no remote CI |
| Circuit inference | Actual provider identifies nodes/parts before learner edits | Session endpoint unavailable; no automatic summary or successful vision call | `/tmp/whylab-phase18/actual-file-results.json` | BLOCKED | Recognition accuracy is not established |
| Normal manual graph | Confirmed values reach deterministic RC without defaults substitution | Exact normal/nondefault values tested through graph/board; fresh authored prediction required | `phase18-journeys.spec.ts`, circuit-import/confirmation tests | PASS | Human confirmation is not independent electrical verification |
| W1 invalid graph | Output/reference merge clears and blocks normal RC | Existing normal/stale-result regression and manual fault graph reject short/same-node C | import/breadboard/model and browser regressions | PASS | General fault waveforms unsupported |
| Memory integration | Distinct source/origin, theory does not calibrate | Simulation origin retained, no correction, authored offline response restored across locale/reload | `phase18-journeys.spec.ts` ko/en | PASS | Actual physical measurement input not supplied |
| Physical reading comparison | Independently observed real hardware reading | No physical instrument/readout or real student data supplied | No hardware connection | NOT TESTED | Scripted actual-origin entry is only a form test |
| Independent RC/math | Match analytical/KCL/time-domain references, display independent | Existing reference solver/boundary/probe/CV/CC regressions all executed in203-unit suite | `scientific-reference.test.ts`, science/instrument tests | PASS | Teaching assumptions, no instrument fidelity certification |
| Memory mathematics | Mean/SD/SE/error/gain/offset/grouping/raw preservation | Independent expected sample variance and strict extrapolation/underflow/per-point evidence regressions passed | `memory-reference.test.ts`, memory tests | PASS | Reference quality/independence/conditions user-declared |
| Authentication/privacy/safety | No unauthenticated provider send or memory history disclosure | Disabled endpoints/failure paths/malicious schema/upload limits exercised; memory stays local | tutor/prelab unit + browser suites; source review | PASS | Live-provider attack robustness not established; shared quotas absent |
| Bilingual state | Language changes affect copy, preserve values/writing | ko/en integrated journey, instruments, safety, authored reports/reflection persisted | full browser suite | PASS | Reviewer/scripted evaluation, not native-speaker user study |
| Controlled online AI | Authorized live smoke and provider numerical/safety compliance | Not executed; no online credentials enabled | Environment/gate review | BLOCKED | Consent/auth/shared quota/privacy/provider review required |
| Public online deployment | Production auth/privacy/distributed quota review complete | Vercel online intentionally fails closed; no deploy/merge | `onlineConfigured()`, deployment tests | BLOCKED | Offline demo readiness does not establish public AI readiness |
| Original PNG/ground truth | Compare requested original artifacts | Original PNGs and separate ground-truth document unavailable | Attachment inventory | NOT TESTED | PDF-derived images are not originals |

## Scripted university-level UX review (before Phase19)

Representative mobile screenshots actually inspected during Phase18: Korean normal reviewed RC result, imported-board result and instrument entry. Scientific units/results and educational/simulation warnings are readable, with no clipped controls. The review also identified a presentation limitation for Phase19: repeated assumption/provenance paragraphs and the full guidance selector push the main task far down mobile pages; empty memory has repeated empty-state cards. These are cognitive-load findings from an engineering walkthrough, not observed student usability outcomes. Critical uncertainty, unverified specifications and safety warnings must remain visible during polish.

### Final-build responsive/accessibility evidence

`/tmp/whylab-phase18/views-results.json`: ko/en ×390/768/1440 ×light/dark ×6 major views (dashboard, pre-lab, breadboard, virtual instruments, RC experiment, memory) =**72 executed view states**. All returned200, no page-level horizontal overflow or page errors;72 scoped main-content axe WCAG2A/AA/2.1AA scans reported zero detected violations.72 screenshots captured. Also inspected Korean desktop dark breadboard and English mobile dark RC workflow, in addition to the screenshots listed above and English desktop actual-PDF review. Keyboard/focus/reduced-motion/roving-hole navigation and four-instrument behavior were exercised in the full131-case suite. These scans and Chromium emulated widths do not establish physical touch-device, assistive-technology-user or WCAG certification results.

JourneyC's real browser import/selection/filter/export/confirmed-deletion path executed in ko/en using19 **explicit synthetic** records in three distinct6-observation groups plus a simulation/theory comparison. Each group kept n=6 and excluded13; instrument B and100V range estimates stayed separate from A10V. Export retained5.018 raw; confirmed deletion left18 records and reload preserved them, with zero provider calls. Evidence `/tmp/whylab-phase18/memory-results.json`. No real calibration certificate or user measurement history is involved.

### Actual-PDF integrated journeys — final results

Both real PDFs ×ko/en ×390/768/1440 ×light/dark =**24 completed contexts**, all manual-path assertions PASS. Original bytes/SHA-256 matched; original notes empty and no automatic summary before reconstruction; actual availability remainedfalse and vision calls0. File01:45,173bytes/SHA72798ac32b1d27376e47c7d6b09b9731941658823a8b61b81355920145a54781. File02:45,349bytes/SHA84b77f1b3235835320f3e59b1e7472e1d374c5aca2cc248641026cf11eb0a84b.

Normal graph yields gain.846733/output1.693466Vpp. W1, manually represented asP4, merges namedVout/GND and bypasses capacitorP2; short/same-node feedback displayed, no normal numeric result/run action. Removing that wire from a clearly labeled hypothetical corrected graph permits normal calculation again; original PDF is unchanged. Each supported reviewed configuration opened an isolated imported board with exact values, an authored explanation and deterministic result; explanation survived reload. A separately entered **simulation-origin** theory comparison then persisted in memory without correction, and an authored offline reflection survived locale change/reload. No physical reading was relabeled as real or invented to complete JourneyA.

96 actual-flow screenshots captured (upload/review/board/memory per context). Representative final English desktop original-PDF/normal review and Korean mobile fault explanation were inspected, alongside the views listed above. First external harness round waited for an edit button not present in the fault-review step; stopped that harness, fixed its visibility condition/timeout and reran all24 contexts successfully. This was a QA harness defect, not a product recognition success.

Memory analysis/reflection visual matrix rerun against this repaired build:12 ko/en ×390/768/1440 ×light/dark contexts/48 captures; raw synthetic5.018 readings preserved, no page overflow/errors or provider calls. Inspected final English mobile dark analysis/correction. Evidence `/tmp/whylab-phase18/memory/visual-results.json`.

## Release decision and next phase

- **PASS — offline educational demonstration**, within the documented ideal models, manual circuit confirmation and local browser data limitations. No formal metrology/safety certification.
- **BLOCKED — controlled online AI validation**: real vision/tutor smoke and adversarial-provider behavior not executed in an authorized configured environment.
- **BLOCKED — public online release**: distributed quotas/auth/privacy/provider and official hardware-profile verification remain required. No deployment or merge performed.
- **NOT TESTED**: real equipment observations, real student usability, physical touch devices/assistive-technology users, original PNGs and absent ground-truth document.

Phase18 implementation-defect repairs and executed validation are complete. Phase19 student-first polish begins only after this acceptance. Three confirmed numerical defects fixed; no confirmed unresolved product failure in the executed offline scope. Remaining blocked/untested capabilities above remain explicit.
