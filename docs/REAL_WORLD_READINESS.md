# WhyLab AI — Real-world readiness evidence

Review: **2026-11-26, Asia/Seoul**. Scope: the four requested Phase16–19 release requirements. **Overall: BLOCKED.** Code is committed, pushed and locally tested; live inference, genuine physical measurements and deployed-site QA remain unevidenced. This is not physical safety approval or submission acceptance.

요약: 코드 커밋·푸시와 로컬 검사는 완료했습니다. 실제 AI 호출, 실물 계측값 검증, 배포 사이트 검증은 각각 필요한 설정·자료·접근이 없어 BLOCKED입니다. 수동 입력과 시뮬레이션을 실제 AI 인식이나 실측으로 대체하지 않았습니다.

## Four-part evidence matrix

| Requirement | Result | Evidence and limit |
| --- | --- | --- |
| **A. Git commit** | **PASS** | Branch `feat/phase16-19-real-world-readiness-20261126`; implementation SHA `a33ab9130b50fe7a7c4db632b9c20845bebc948a`; actual non-force push succeeded, matching remote SHA verified. A documentation-only follow-up records this review. |
| **B. Live AI inference** | **BLOCKED** | Both actual PDFs upload, but session reports `onlineAvailable:false`; local analysis endpoint returns HTTP503 `ONLINE_UNAVAILABLE`. No provider request, response, request ID, token usage, parsed circuit or automatic handoff exists. |
| **C. Physical measurement** | **BLOCKED — REAL DATA REQUIRED** | No authorized human supplied instrument identity, conditions or raw physical Vin/Vout readings. No actual-data comparison, bias estimate or correction is claimed. |
| **D. Deployment** | **BLOCKED** | No deployed URL/version, hosting-account access or publishing authorization supplied/discovered. Deployed browser tests and deployment runtime logs: **NOT TESTED**. Local build success is separate evidence. |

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

**BLOCKED.** No deployed URL/version or Vercel project binding was found or supplied; hosting-account/CLI access was unavailable. Cloud portal discovery exposes SSH only, no HTTP preview URL. No preview/production publishing, main merge, paid provider activation or public AI enabling occurred. Actual deployment logs, deployment-origin authentication/cookies/API behavior and deployed browser journeys are **NOT TESTED**.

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
4. Obtain explicit deployment authorization/access, deploy an offline preview and perform actual URL/log/browser QA. Production publishing and live AI enabling are separate decisions.

Local evidence supports an honest offline/manual teaching demonstration. **The four-part real-world readiness request is not fully complete.**
