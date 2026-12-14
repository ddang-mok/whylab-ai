<!-- Current development is GitHub/local only. Deployment references below are historical evidence, not active instructions. Retired deployment URLs have been removed. -->

## Current submission update — 2026-11-28

The owner authorized submission preparation and an optional Preview deployment. Application commit74460e0 is pushed and its exact Vercel deployment is Ready. Authenticated note/save/locale smoke checks passed; anonymous access is authentication-blocked. Original PDF01/02 are now available and9 original-input/offline-API checks passed locally. Inline PDF display failed in controlled browser captures; live AI remains BLOCKED. Public repository visibility, participant facts, final video and Devpost posting remain pending. See [current readiness](SUBMISSION_READINESS.md) and [validation](FINAL_VALIDATION.md). Earlier statements below are preserved historical records, not the current task scope or a rollback of owner authorization.

---

## 2026-11-28 actual Preview validation and local correction

This entry supersedes the earlier all-BLOCKED Preview snapshot only for the checks listed here. The active executor is local Windows, not a verified latest-published whylab-ai Cloud instance. The saved Cloud configuration is ready/runnable; runtime source version/policy and Cloud network access remain unverified.

- Existing Preview authenticated in the in-app browser. No redeployment, push, main merge, authentication weakening or online AI activation.
- Remote PASS within tested scope: ko/en switching and RC route/result preservation; RC prediction/configuration/run/reload; R=1000 ohm, C=1e-6 F, 100 Hz, 2 Vpp, zero-ohm source/nonloading model produced gain 0.846733, phase -32.1419 degrees and output 1.693466 Vpp. These are simulated values.
- Remote breadboard PASS: node assignment, same-node error feedback, normal R/C/source/probe assembly, modeled RC results, cutoff gain 0.707107 and phase -45.0000 degrees; counterfactual output-ground jumper removed stale results and disabled normal calculation. The QA jumper was removed afterward.
- Remote QA PDF selection/manual workflow PASS: generated QA_RC_FIXTURE.pdf (not original PDF01/02), file metadata and original link, explicit manual topology/source review, confirmation, deterministic RC run and prepared board link. A counterfactual W1 edit invalidated confirmation/results and blocked normal RC. Normal graph restored. Suggested board link creation was checked; imported board navigation/completion was not checked remotely.
- PDF limitations: embedded PDF viewer was blank in this in-app browser. Rendering success is not claimed. Original student PDFs were not available or tested. Actual AI inference BLOCKED: UI states automatic analysis unavailable, and actual session GET document displayed {"onlineAvailable":false}. No provider request or POST status was verified remotely, and no credentials were enabled.
- Remote memory PASS for save/reload/locale/filter/export: QA virtual scope, Vpp=1.693466 V, origin=simulation, no characterized reference/correction. Exported JSON contains the authored bilingual observation notes unchanged. No real measurement was fabricated or existing student record deleted.
- Remote FAIL: saved observation notes were absent from the selected-record details and offline reflection views despite appearing in exported JSON. Minimal local correction displays the selected record's notes in the memory detail card using existing localized mem_notes label, escaped React text, preserved whitespace and wrapping. Storage schema, values, units and user wording unchanged. Reflection UI was not changed.
- Remote responsive checks: 390px Korean RC screenshot and RC scrollWidth 375 <= viewport390; English memory scroll widths 375/753/1425 at 390/768/1440. Korean/English desktop/mobile screenshots inspected in tool traces. These are limited layout checks, not comprehensive accessibility/device certification.
- Remote smoke routes opened with expected headings and no detected error-page text: /dashboard, /safety, /instruments, /lab, /reflection, /reports and /memory. This is not a full remote functional regression.
- Source provenance: 229 files retrieved from dc9cb8a08007fc67321c907abb77cb331002c733 and each exact Git blob SHA verified before editing. Original main and remote branches untouched; local source snapshot has no Git checkout metadata. Review patch against this handover commit.
- Local checks: npm11.6.2 ci using unchanged lockfile PASS (261 packages); i18n2043 PASS; ESLint exit 0; TypeScript exit 0; Vitest203 tests/29 files PASS. Default Turbopack build FAIL in local Windows both inside/outside sandbox (CSS child process exited before connection); webpack build first hit sandbox EPERM, then npm run build -- --webpack outside sandbox PASS. Build command/configuration and dependency versions were not modified.
- Direct local UI verification: imported the exported QA-only record through the application's JSON import control. The selected detail card displayed the original bilingual notes with the localized heading. A subsequent screenshot/language-click attempt hit a browser-control deadline, so that attempted capture is not claimed as successful.
- Local full Playwright suite using installed Chrome and production webpack build: PASS; expected=135, unexpected=0, skipped=0, flaky=0, exit=0. Includes ko/en notes visibility assertions after save and after language switch/reload. This local suite does not establish remote AI/provider, original PDF or Cloud results.
- Fix is LOCAL ONLY. Existing Preview continues serving its previous code and still needs a separately authorized deployment to include the note display correction. No automatic deploy was triggered.

Next: review/apply the packaged patch; retry the default build in the requested Cloud environment; supply authorized original PDFs and verify PDF rendering with a supported viewer. Online AI remains disabled under existing release gates. Full remote regression and actual AI recognition remain BLOCKED.

---

# WhyLab AI — Real-world readiness evidence

## Current Preview and post-Publish retest —2026-11-27 (Asia/Seoul)

**Deployment: Ready — owner reported. Remote functional verification: BLOCKED by the active cloud network policy.** Use the existing Preview; do not redeploy or enable online AI. Lack of `VERCEL_TOKEN` is not a blocker for testing an accessible public URL.

| Owner-provided deployment metadata | Value |
| --- | --- |
| Team / project | MOKSTUDIO / whylab-ai |
| Dashboard | <[retired deployment URL]> |
| Environment / state | Preview / Ready |
| Branch / commit | `feat/phase16-19-real-world-readiness-20261126` / `8ec78c3` |
| Existing URL | <[retired deployment URL]> |

This metadata is attributed to the owner, not relabelled as independent dashboard/runtime verification. No new deployment was created.

### Network and version checks actually performed

The owner completed adding the Preview domain and Publish. Readback now shows a new configuration draft based on published version ending`6b085ae24ee8819caed2be43b49a3db9`, with the exact Preview hostname present. **Do not repeat Publish or rewrite this correct rule.**

The selected running environment still reports source version ending`6b042a33d708819c9561b62a0af35b28`. Its spec/observed revision is`6`, observations are current, network enforcement is active, but custom allowed hosts remain empty and the Preview hostname is absent. The startup policy also lacks it. These are observed configuration/version differences; a runtime revision change alone does not verify the desired hostname grant.

Fresh requests to `/` and `/api/tutor/session` both failed with curl exit56, proxy CONNECT403, final HTTPS status000 (`server:envoy`). A further homepage probe after a workspace reconnection had the same result. **These are cloud-proxy failures, not Vercel/app HTTP403, a Vercel login diagnosis or an expected offline503.** No application response or student file reached the site; no provider call was made. HTTP headers/results and version evidence are under `/tmp/whylab-publish-retest/`.

The saved environment is named `whylab-ai`. The available tools expose status/draft operations but no live environment-switch/reattach/new-instance operation. Next action is to select/connect an execution environment using the latest published version, or apply the hostname to this current instance through supported runtime settings if offered. Then recheck the live host rule and the same existing URL. No proxy/TLS/protection bypass or additional token is required/requested. Legitimate Preview authentication, if subsequently encountered, must be recorded separately.

| Requested remote check | Result |
| --- | --- |
| Existing website access | **BLOCKED** — actual proxy connection denial |
| Korean/English switching/state | **BLOCKED** — UI not reached |
| Mobile390px / desktop1440px | **BLOCKED** — no layout interaction/screenshot obtained |
| Actual PDF upload/manual confirmation | **BLOCKED** — neither file uploaded to the site |
| Breadboard / RC / W1 / stale-output clearing | **BLOCKED** — no remote simulation executed |
| My Lab Memory save/reload | **BLOCKED** — no record written or physical reading fabricated |
| Actual application API behavior/errors | **BLOCKED; app responses NOT TESTED** — transport denied before app |

Ready and remote functional PASS remain separate. Previous local unit/build/browser results below are historical and were not rerun or counted as remote evidence. No online AI activation or production/main/domain change occurred.

### Owner-browser checks while cloud access is unresolved

1. Open the existing URL and home/dashboard/pre-lab/lab/memory routes. Record protection/login pages separately from application errors.
2. Switch 한국어↔English; save a clearly labelled QA note and reload. Route, selected language, authored text and scientific values must persist as applicable.
3. Inspect390px mobile and1440px desktop widths for clipped controls/page-wide overflow, usable menu/keyboard focus, PDF original view/zoom and contained board scrolling. These are proposed checks, not executed results.
4. Upload original PDF01 and PDF02; inspect their originals, keep AI unavailable, and manually confirm explicit topology/values/source conditions. Manual entries are not image-recognition results. Normal QA topology: R1=1000ohm Vin→Vout, C1=1e-6F Vout→GND, source Vin→GND, sine100Hz/2Vpp/offset0V, labelled ideal0ohm source/no probe loading. High-Z is an explicit QA amplitude-reference assumption, not a verified equipment setting.
5. Under those ideal assumptions, expect fc≈159.154943Hz, gain≈0.846733, Vout≈1.693466Vpp; all are simulated. Prepare/open the imported board and inspect virtual Vin/Vout/GND/probes. Enter PDF02's W1 Vout→GND and reconfirm: normal output must be blocked. Adding that wire to a previously run virtual normal graph should clear stale numeric results; label that edit counterfactual and leave the original file unchanged.
6. Register a clearly named synthetic QA scope, copy the actual displayed simulated Vpp into memory with **simulation** origin/functionVpp/unitV, notes and no characterized reference. Save/reload/switch language; preserve raw values/writing. Delete only dedicated QA records if testing deletion; never clear existing student data or label synthetic values actual.
7. Open `/api/tutor/session`: expected200 JSON `onlineAvailable:false`. Same-origin no-file `POST /api/tutor/prelab` and `POST /api/tutor` are expected503 `ONLINE_UNAVAILABLE` in offline mode. These expected503s are not application defects; record actual results, unexpected500/HTML/console errors and sanitized hosting logs. Do not enable AI or share credentials/cookies.

### Workspace continuity

During this follow-up the selected filesystem was observed as a clean initial checkout on branch`work`, commit`2a6d4b6`; previous uncommitted reports/templates, attachments, dependency caches and artifacts were not present. No agent deletion/reset was performed. The requested remote branch still held`8ec78c3`; fetched it and safely checked out the exact requested branch. The first automatic tracking attempt failed; checking out the verified remote reference without tracking succeeded, with a clean tree. The full committed Phase16–19 application is recovered unchanged. Earlier uncommitted artifacts are not claimed restored. This current note and progress entry are newly recorded; prior task logs referenced below are not available in this fresh workspace and are not new-run evidence.

---

## Historical local review —2026-11-26

Review: **2026-11-26, Asia/Seoul**. Scope: the four requested Phase16–19 release requirements. **Overall: BLOCKED.** Code is committed, pushed and locally tested; live inference, genuine physical measurements and deployed-site QA remain unevidenced. This is not physical safety approval or submission acceptance.

요약: 코드 커밋·푸시와 로컬 검사는 완료했습니다. 실제 AI 호출, 실물 계측값 검증, 배포 사이트 검증은 각각 필요한 설정·자료·접근이 없어 BLOCKED입니다. 수동 입력과 시뮬레이션을 실제 AI 인식이나 실측으로 대체하지 않았습니다.

## Four-part evidence matrix

| Requirement | Result | Evidence and limit |
| --- | --- | --- |
| **A. Git commit** | **PASS** | Branch `feat/phase16-19-real-world-readiness-20261126`; implementation SHA `a33ab9130b50fe7a7c4db632b9c20845bebc948a`; actual non-force push succeeded, matching remote SHA verified. A documentation-only follow-up records this review. |
| **B. Live AI inference** | **BLOCKED** | Both actual PDFs upload, but session reports `onlineAvailable:false`; local analysis endpoint returns HTTP503 `ONLINE_UNAVAILABLE`. No provider request, response, request ID, token usage, parsed circuit or automatic handoff exists. |
| **C. Physical measurement** | **BLOCKED — REAL DATA REQUIRED** | No authorized human supplied instrument identity, conditions or raw physical Vin/Vout readings. No actual-data comparison, bias estimate or correction is claimed. |
| **D. Deployment / remote verification** | **Ready — owner reported; remote QA BLOCKED** | Owner supplied the existing Preview URL and reported commit`8ec78c3`; current live network policy denies that host. Actual deployed functionality/logs remain NOT TESTED. See current update above; no new deployment/token is required for public URL checks. |

## A. Reproducible Git snapshot

Starting branch: `audit/full-system-quality`; HEAD `d0d9b4c0389508453e32591b84e2d371f0315e7a`; 38 modified and 50 untracked files, no staged changes. Inspected AGENTS/progress/recent commits, implementation entry points and regression coverage. Preserved all existing work in a new branch. The original audit branch still points to its starting HEAD.

Fetched remote HEAD `2a6d4b656a960e41142fdf1a4253ba7b41dfc890`, verified as an ancestor of starting local HEAD. Remote default branch is `main`; it was not changed. No pull/rebase/merge, worktree, force push or deployment was performed.

The implementation commit contains **88 changed files, 6,503 insertions and 512 deletions**, including existing source, tests and phase documentation. All 227 reviewed project-file fingerprints stayed unchanged through the six fresh checks and before staging. This is a nonempty reproducible implementation snapshot. Git identity was already configured; origin/credentials were not changed. Push dry run and actual Git push succeeded; `git ls-remote` verified the implementation SHA. Separately, `gh api` REST access returned `Forbidden`; that did not establish Git write failure. No PR was created or remote CI observed.

Review/create a PR: <https://github.com/ddang-mok/whylab-ai/pull/new/feat/phase16-19-real-world-readiness-20261126>. The application revision tested is the implementation SHA above; the follow-up documentation commit changes no application code.

### Implementation verified in source and executed tests

| Phase | Working implementation | Boundary |
| --- | --- | --- |
| 16 | Original-file preview; server vision adapter; graph/value/source review and correction; file-hash/graph-revision confirmation; shared conductor connectivity; supported RC model and isolated editable breadboard handoff; stale-output invalidation. | Real visual inference BLOCKED. Explicitly entered topology is required without AI. Confirmation is learner review, not independently verified wiring/safety. Shorts/unsupported graphs cannot run normal RC. |
| 17 | `/memory`, instrument profiles, immutable raw records, actual/simulation/prediction/synthetic/unknown origins, reference/condition metadata, export/import/recovery/delete, concurrent-write protection, guarded correction estimates and source-bound offline reflection. | Physical data not supplied. Live memory-aware tutoring is not implemented. Theory/simulation agreement is not calibration evidence. |
| 18 | Independent nodal/transfer/waveform/source/probe/CV-CC/statistics regressions, invalid inputs, provider trust boundaries, persistence and integration journeys. | Automated software QA is not physical validation, security certification or a participant usability study. |
| 19 | Task-first start/continuation, free guidance modes, progressive controls/theory, one passive-placement task, honest empty states, bilingual warnings and responsive/accessibility refinements. | Real mobile devices, Safari/Firefox and observed student use remain NOT TESTED. |

Executed tests exercise confirmed normal RC, W1 fault blocking/recovery, wrong terminals, missing values/ambiguous junctions, unsupported components, malformed provider output, prompt injection, storage/language preservation and learner-authored reflection. Provider-success/error fixtures are **MOCK**, not real inference. Existing dated phase reports retain their historical results; none substitutes for this execution.

## B. Actual PDF upload and live-AI gate

| Supplied file | Bytes / SHA-256 | Actual result |
| --- | --- | --- |
| `WhyLab_RC_Schematic_01.pdf` | 45,173 / `72798ac32b1d27376e47c7d6b09b9731941658823a8b61b81355920145a54781` | Upload **PASS**, ko/en × 390/1440 px; original blob bytes preserved; no automatic summary. Local analysis POST503; live inference **BLOCKED**. |
| `WhyLab_RC_Schematic_02.pdf` | 45,349 / `84b77f1b3235835320f3e59b1e7472e1d374c5aca2cc248641026cf11eb0a84b` | Same four-context upload **PASS** and unchanged original bytes. Local POST503; live inference **BLOCKED**. No automatic W1 detection claimed. |

Eight actual-file browser contexts ran against the production build: empty initial notes, zero automatic summaries and zero browser requests to the vision endpoint. Separate same-origin diagnostic POSTs supplied each actual PDF to the local application endpoint; both returned unavailable before provider dispatch. These are **application responses, not provider responses**. Recognition accuracy, incorrectly inferred components, missing edges and provider uncertainty: **NOT TESTED**, because no candidate was produced. Provider metadata/request ID/usage/parsed circuit: none.

Captured all eight contexts. Inspected representative Korean 390 px Schematic02 and English 1440 px Schematic01 screenshots. Immediate initial captures showed dark native-PDF surfaces; scrolling the viewer into view and waiting three seconds for native painting resolved this in repeated captures. Inspected the rendered mobile W1 diagram, desktop normal diagram and Schematic01's larger original-blob viewer in a new tab. No application code change was needed for this timing diagnostic. Eight contexts had no page overflow. Mobile fine reading can use the original-view link/native zoom; real-device behavior remains untested.

Sanitized local runtime probes:

| Request | Actual response |
| --- | --- |
| `GET /api/tutor/session` | 200, `onlineAvailable:false`, `Cache-Control:no-store` |
| Same-origin `POST /api/tutor/prelab`, actual PDF01 and PDF02 | 503, `ONLINE_UNAVAILABLE`, `Cache-Control:no-store` |
| Cross-origin `POST /api/tutor/prelab` | 403, `ORIGIN_REJECTED` |
| Same-origin `POST /api/tutor` | 503, `ONLINE_UNAVAILABLE` |

Exact blockers: neither server provider-key alternative is present; `ENABLE_AI_REFLECTION` is not true; no qualifying `TUTOR_SESSION_SECRET` or configured `TUTOR_USERS_JSON` accounts exist. Root environment files contain only blank-credential `.env.example`. Current cloud status shows zero secret bindings and an enforced restricted host list without `api.openai.com`. Credentials, access policy and authentication were not bypassed. Provider quotas and live schema compatibility cannot be verified without approved configuration. No secret values were printed.

The implemented adapter uses OpenAI Responses with strict structured candidates, timeout 20 s, no retries and `store:false`. Schema/semantic tests reject invented measurement fields and provider-confirmed ambiguities; uploaded instructions/student notes are untrusted data. These provider tests use **MOCK** responses. The entire selected PDF would be transmitted after authenticated consent; a first-page-only instruction does not minimize transmitted bytes. Provider privacy/retention requires review before sending actual student material.

### Scientific reference, without physical-measurement claims

For the manually reviewed ideal normal circuit: `R=1000 ohm`, `C=1e-6 F`, sine 100 Hz, 2 Vpp, offset 0 V, ideal 0 ohm source, no probe loading:

| Quantity | Origin / analytical value |
| --- | --- |
| `tau = RC` | **THEORETICAL** 0.001 s |
| `fc = 1/(2πRC)` | **THEORETICAL** 159.15494309189535 Hz |
| `abs(H) = 1/sqrt(1+(2πfRC)^2)` | **THEORETICAL** 0.8467330159648303 |
| `phase = -atan(2πfRC)` | **THEORETICAL** approximately −32.141908° |
| Output Vpp | **THEORETICAL** 1.6934660319296606 Vpp; matching **SIMULATED** output is exercised by numerical/browser regressions. |

These are not OCR/AI results or actual readings. Source amplitude reference must be confirmed; unknown source conditions are not silently supplied. Volts/div and Time/div do not change physical circuit values. A manually entered W1 Vout–GND edge merges those nodes and bypasses C; graph/breadboard tests detect it and block stale normal results. This demonstrates deterministic validation **after explicit connectivity entry**, not autonomous PDF fault detection. General numerical simulation of arbitrary faulty circuits remains unsupported.

## C. Genuine physical-measurement gate

**BLOCKED — REAL DATA REQUIRED.** No authorized operator dataset was supplied by review completion. Instrument identity, measured R/C, measurement timestamp, raw Vin/Vout, phase and conditions remain unknown. No actual-physical record was entered. Automated fixtures retain synthetic/simulation provenance; they do not validate physical instruments.

Required human evidence:

- Date/time/timezone; actual instrument identifiers/models.
- Independently measured R and C if known, distinct from nominal labels.
- Generator waveform/frequency/Vpp/DC offset, output-load reference and known source impedance.
- Probe attenuation and configured attenuation, channels, coupling/scales/reference points and relevant loading.
- Raw measured Vin Vpp and Vout Vpp, optional phase, repeats/uncertainties if known, and operator notes.

Preserve originals and unknowns. Compare under matched explicit assumptions. A theory/measurement difference is not automatically instrument offset. Correction estimates require characterized independent references and comparable conditions. No real hardware connection, physical safety inspection or safety certification was performed.

## D. Deployment, security and privacy

**Current update:** the owner has completed a Ready Preview and supplied its URL/project/branch/commit. Creating a deployment is no longer pending. Remote functional QA is blocked by this instance's hostname policy/version binding. The original audit lacked a URL; that historical limitation has been resolved. Actual app responses/logs remain NOT TESTED; lack of management credentials does not prohibit testing an accessible public website. No redeployment or online AI activation occurred.

Local deployment preparation **PASS**: production build, Node24/npm11 constraints, Next.js/Vercel install/build configuration, blank `.env.example`, bilingual and responsive regressions. The local production server on port 3000 is not a deployment.

Reviewed controls: server-only keys; signed expiring HttpOnly sessions; origin/CSRF checks; bounded JSON and 2 MiB file/MIME/signature restrictions; authenticated consent; explicit unavailable/error responses; local export/recovery/deletion. Quotas are process-local: **`VERCEL=1` deliberately disables online mode even if credentials are set**. Public/serverless online use requires shared atomic quotas/budgets and reviewed authentication/privacy/safety. Do not bypass this guard for a demonstration.

At implementation commit, scanned 227 current files and all 17 reachable commits/519 blobs for recognized OpenAI/GitHub/AWS token/private-key patterns, non-example env files, binary/private-document candidates and exact supplied-PDF identities: zero findings. Source excludes uploads, screenshots, raw browser records, secrets and generated builds. Pattern/signature scanning cannot prove absence of arbitrary confidential prose. Browser records are local, not encrypted cloud backups/sync; different origins have separate storage. All 33 manufacturer-specific facts remain unverified: generic teaching profiles are not verified authentic hardware.

After explicit hosting authorization/access, use [deployment instructions](DEPLOYMENT.md), choose the reviewed branch/SHA and leave AI disabled. Record actual preview URL/version and sanitized hosting logs. At 390/1440 px in ko/en test home→upload→confirmation→breadboard→RC→memory→reflection, then reload/error recovery and deployed runtime APIs. This remains pending.

## Fresh checks and changes

| Executed command/check | Result |
| --- | --- |
| `npm run typecheck` | **PASS**, exit0 |
| `npm run lint` | **PASS**, exit0 |
| `npm run check:i18n` | **PASS**, 2,043 matching ko/en messages, placeholders/source references checked, exit0 |
| `npm test` | **PASS**, 203 tests / 29 files, exit0 |
| `npm run build` | **PASS**, production build including localization prebuild, exit0 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e -- --workers=2` | **PASS**, 135 Chromium tests, 3.8 minutes, exit0, no failed/skipped cases |
| Actual supplied-PDF UI | **PASS** upload/manual entry availability in 8 contexts; **BLOCKED** real inference |
| Five local runtime probes | **PASS** unavailable/origin guards; no provider dispatch |
| `git diff --check`, fingerprints, key/document scan | **PASS** within stated scope |

Evidence: `/tmp/whylab-real-world/`, including six `final-check-*.log` files/exit table, `CHECK_RESULTS.json`, actual-upload results/screenshots, native-PDF diagnostic, sanitized configuration/runtime observations, security scan and baseline hashes. Dependencies were already installed; `npm ci` was not rerun. Actual iOS/Android, Safari/Firefox, remote CI and participant testing are not claimed.

No new P0/P1 application defect was reproduced; no application/dependency/storage/safety change was needed. Corrected release documentation that otherwise left the previous uncommitted snapshot looking current. Retained dated audit history with a link to this update. No live-AI, physical or deployed success was fabricated.

Remaining steps:

1. Review the pushed commits, create the PR and observe remote CI; no PR/merge success claimed.
2. In a separately authorized authenticated host, provision secure settings and approved provider access/quotas/privacy. Execute actual inference on both PDFs, preserve original candidates/sanitized metadata, then test confirmation/handoff separately. Live inference stays **BLOCKED** until evidenced.
3. Obtain genuine operator readings/conditions, preserve their provenance and compare with theory. Until then **BLOCKED — REAL DATA REQUIRED**; no correction without characterized-reference evidence.
4. Connect an execution environment using the latest published configuration, or apply the exact host to the current runtime through supported settings, then validate the existing Preview. Do not redeploy or ask for another Publish/token merely to test a public URL. Production publishing and live AI enabling remain separate decisions.

Local evidence supports an honest offline/manual teaching demonstration. **The four-part real-world readiness request is not fully complete.**
