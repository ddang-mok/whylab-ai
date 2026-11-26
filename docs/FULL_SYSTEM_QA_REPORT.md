# WhyLab AI — full-system quality audit

Audit date: 2026-11-25 (Asia/Seoul). Scope: existing university electronics teaching MVP, including the uncommitted Phase 13–15 work. This is an executed engineering/scientific/security/UX review, not a study with recruited students, a real-equipment inspection, a manufacturer certification, or a complete penetration test.

## 1. Executive summary

The implemented **offline teaching workflow** is functional: safety learning, four generic teaching instruments, deterministic RC/DC experiments, validated virtual breadboard assembly, eight investigations, source-connected offline Socratic practice and local reports. Fresh baseline checks passed during this audit; new regressions reproduced defects that the baseline did not cover.

One P1 topology defect and four P2 defects were confirmed and fixed: negative rail markings incorrectly overriding valid RC connectivity, client-side material validation/recovery, missing 120/240 V nominal-mains cautions, wiring diagnostics lacking a direct related-net inspection action, and production origin checks rejecting legitimate public-host requests. P3 documentation inaccuracies were corrected. No P0 defect was confirmed in the exercised scope. The P1 false-positive rail validation was reproduced and repaired. That is not proof that no other defect exists.

Manufacturer-specific verification remains **BLOCKED** by managed-network CONNECT 403 for all four official discovery URLs. All 33 technical facts remain unverified. Live OpenAI/vision quality, provider privacy/retention and target deployment smoke validation were not performed. An offline teaching demo and a public, online, hardware-authentic product are different release scopes.

Final audit rerun: **PASS — 161 unit tests in 24 files and 110 Chromium browser tests, zero failures/skips**. TypeScript, ESLint, 1,755-message localization and production build also exited 0. See section 11; earlier red/intermediate runs are separate evidence.

## 2. Repository, branch and reviewed revision

- Repository: `ddang-mok/whylab-ai`, checkout `/workspace/whylab-ai`.
- Starting branch: `feat/project-foundation`; HEAD `d0d9b4c0389508453e32591b84e2d371f0315e7a` (`feat: integrate learning reports and prepare offline MVP deployment`). Recent prior commits include bilingual QA, localization and student interface work.
- Dedicated audit branch: `audit/full-system-quality`, created from that HEAD **with existing tracked and untracked Phase 13–15 changes preserved**. The reviewed application is HEAD plus those changes and this audit's fixes, not the older clean commit alone.
- Before edits: read AGENTS.md, package/test configurations, README, PROGRESS, model/source/safety architecture and current working-tree status. Baseline patch/status: `/tmp/whylab-full-audit/pre-audit.patch`, `pre-audit-status.txt`.
- No reset, worktree replacement, merge, automatic deployment, real-device connection, or live billable AI call was performed. No remote CI run is inferred from local results.

## 3. Complete feature inventory and traceability

**PASS** below means the stated teaching capability was exercised in this audit, not that every possible state is correct. The fresh baseline is evidence from this audit, not a citation to old PROGRESS entries. All main routes were also opened in the visual matrix. Existing browser suites were rerun; the new audit suite covers the repaired gaps.

| Feature | Test | Result | Evidence | Remaining Risk |
| --- | --- | --- | --- | --- |
| A. Landing | Navigation, sine preview controls, both languages/viewports | PASS | `foundation.spec.ts`, `phase1.spec.ts`, visual `landing` | Mathematical illustration, no physical acquisition |
| B. Dashboard | Honest zero state, validated resume, safety recommendation, optional guidance, reload | PASS | `student-ux.spec.ts`, `university-journeys.spec.ts`, `learning/journey.test.ts` | No cloud sync; resume is not chronological cross-device activity |
| C. Safety Academy | All six bilingual quizzes, retry, diagrams, completion, separate 110/220 lessons | PASS | `safety.spec.ts`, `bilingual-qa.spec.ts`, final integration | Conceptual learning never verifies equipment or grants clearance |
| D. Instrument Academy | Four destinations, knowledge/glossary filtering, source status, prerequisite links | PASS | `knowledge.spec.ts`, `phase1.spec.ts`, instrument safety suites | Authentic hardware operation/ranges remain unverified |
| E. Four virtual instruments | Every exposed category/control: supply channels/CV/CC/budgets, source/load reference, scope/trigger/probe/coupling, DMM modes/terminals/ranges | PASS | `virtual-instruments.spec.ts`, model tests, visual `bench-0..3` | Arbitrary two-channel teaching profile; bench settings are session-local, not persisted hardware presets |
| F. Breadboard Tutor | Geometry/strips/gap/rails, bridges, removal, eight good/bad assembly cases, probes, zoom, keyboard, resume, related-net action | PASS | `breadboard.spec.ts`, `model.test.ts`, new `full-system-audit.spec.ts` Journey A and bilingual diagnosis tests | Photo-inspired continuity assumptions, no physical-board verification; LED/SPST placement has no RC numerical support; no undo/reset feature is claimed |
| G. Pre-Lab Preview — offline | PDF/image selection, sizes/signatures, corrupted image recovery, student observations/questions/confirmation, supported handoff | PASS | `prelab.spec.ts`, `prelab/*.test.ts`, new audit upload tests and Journey D | No automatic offline extraction; PDF contents/encryption/pages are not locally parsed |
| G. Automatic vision extraction | Real RC/divider/LED/DC image interpretation and first-page-only provider behavior | BLOCKED | Provider tests use mocks; no live call attempted | Real provider accuracy, hallucination/ambiguity handling and PDF page adherence unvalidated |
| H. Virtual laboratory | RC/DC predict/configure/run/analyze/reflect, snapshots, invalid input recovery | PASS | `experiments.spec.ts`, independent reference tests, Journeys A/D | Linear steady-state mathematics; source-off observability explicitly unavailable |
| I. Troubleshooting | All eight six-stage cases, one-variable trials, hints, revised reasoning, reload | PASS | `investigations.spec.ts`, `investigations.test.ts`, final integration | Controlled modeled cases; not automatic diagnosis of arbitrary circuits |
| J. Offline Socratic tutor | Actual run/trial context, five stages, hints, claims versus deterministic evidence, persistence, Korean/English | PASS | `tutor.spec.ts`, `localization.spec.ts`, final integration | Curated practice/feedback, not live AI or an academic grade |
| J. Tutor security/provider boundaries | Origin/authentication/CSRF/expiry/limits/body bounds, structured grounding, invalid provider output | PASS | `tutor/api.test.ts`, `tutor.test.ts`, provider mocks, pre-lab API tests | Mock tests do not establish production auth, deployed proxy behavior, provider safety or distributed quotas |
| K. Learning reports | Actual source snapshots, original predictions/writing, absent data, local archive/export/reopen, provenance | PASS | `final-integration.spec.ts`, `reports/model.test.ts` | Local data only; no fabricated reflection or automatic linking of separate activities |
| L. Korean/English | Catalog gate, main routes, warnings, locale restoration, unchanged measurements/settings/writing | PASS | 1,755 matching catalog entries; localization/bilingual/university/audit suites | No independent professional translation or learner study performed |
| M. Persistence | Versioned decode/recovery, local resume, corrupt/unknown records, no cross-language reset | PASS | storage/experiment/investigation/tutor/report tests; browser reloads | Browser quota/clearing and different origins; no cloud sync or user identity binding for local notes |
| Official model specifications | Official documentation and exact model range verification | BLOCKED | Four current curl failures, section 5 | 33 pending facts must not be promoted |
| Real hardware/SCPI | Physical equipment use | NOT TESTED | Explicitly excluded from MVP; no connection attempted | Not implemented or authorized by this application |

## 4. Electrical and scientific validation

Reviewed `simulation`, `virtual-instruments/models.ts`, `experiments/{circuits,source,loads,acquisition,run}.ts`, investigation models and report/tutor recomputation.

- DC: `I=min(Vset/R,Ilimit)`, `V=IR`, `P=VI`; CV/CC and OFF; channel and total modeled power budgets; voltage/current/resistance function, terminals, overrange and quantization. CC does not break Ohm's law. Source-enabled resistance measurement is blocked.
- Ideal RC: `tau=RC`, `fc=1/(2*pi*RC)`, `H=1/(1+j*w*RC)`. Cutoff reference: **159.15494309189535 Hz** for 1 kΩ/1 μF, gain **0.7071067811865476**, **−3.010299956639812 dB**, phase **−45°**.
- New independently tabulated low/cutoff/high reference cases plus a separate Gaussian-elimination nodal solver compare the production complex network at **54 R/C/frequency/probe combinations** with finite source resistance and unequal node loads. Existing independent KCL residual and DC-divider checks remain enabled.
- Sine/square RMS and mean were checked using 20,000 temporal midpoint samples, not only reusing production analytical formulas. Vpp, frequency/period, zero-signal observability and total RMS including DC are tested.
- Source/load reference: independent 50 Ω Thevenin load calculation; 1 MΩ scope loading is separate from generator amplitude reference. Probe configuration scales readings while actual probe loading can change physical values when explicitly enabled.
- Volts/div, Time/div, positions and trigger alter display/acquisition, not physical RC values. Ideal AC coupling removes DC only; no authentic coupling corner or compensated probe capacitance is claimed.
- Source OFF gives zero waveform with **unavailable** gain/phase/frequency where unobservable. An enabled **0 Vpp setpoint is intentionally unsupported** by the documented 0.1–10 Vpp teaching control; tested as rejected, not silently substituted. Pure zero-signal metrics and disabled output are tested separately.
- Boundaries/invalid values are rejected by model/UI/schema guards. No random noise or arbitrary discrepancies were introduced. Source/component changes invalidate confirmed predictions; display-only changes preserve physics but invalidate stale run snapshots as documented.

RC/DC numerical equations, units and archived report `teaching-v1` interpretation are unchanged. Board topology validation was deliberately corrected in QA-00: electrically equivalent role mappings are accepted regardless of rail markings. Reports do not archive board configurations. Existing board storage shape/IDs remain compatible; previously valid circuits retain their results, and the new diagnostic metadata is not persisted.

## 5. Instrument verification status

All four official candidate URLs were retried during this audit:

| Model | Official discovery URL requested | Result |
| --- | --- | --- |
| E36312A | `https://www.keysight.com/us/en/product/E36312A.html` | BLOCKED: curl exit 56, CONNECT tunnel 403, HTTP 000 |
| DSOX1204G | `https://www.keysight.com/us/en/product/DSOX1204G.html` | BLOCKED: same |
| 34461A | `https://www.keysight.com/us/en/product/34461A.html` | BLOCKED: same |
| 33512B | `https://www.keysight.com/us/en/product/33512B.html` | BLOCKED: same |

Evidence: `/tmp/whylab-full-audit/official-{0,1,2,3}.headers` and request outputs. These are proxy failures, not proof of a manufacturer-page error, document revision or fact verification. No proprietary manual was imported. Existing discovery dates/statuses were not promoted to read-document evidence.

Generic public branding, pending ledger, disabled hardware readiness and non-endorsement notices remain. DSOX1204G **1 MΩ/no native 50 Ω toggle** is maintained as a project policy with pending official verification. The simulator's two-channel limits are explicitly pedagogical; they are not asserted to reproduce any of the four reference models.

## 6. Electrical safety review

Reviewed canonical bilingual fundamentals, scenarios, source-based constraints, deterministic instrument rules and checklist behavior. L/N/PE purposes remain distinct; neutral is not guaranteed touch-safe and never substitutes for PE. Chassis/signal/circuit reference distinctions and distribution variability remain explicit. Input nameplates, accessories, DMM terminals/fuses/categories, uncertain references, output polarity/limits and stored energy are covered.

Six conceptual lessons retain separate 110 V and 220 V categories, RMS/AC/DC distinctions, compatibility uncertainty and instructor-review limitations. Neither language permits live-mains probing, outlet rewiring, PE bypass or real high-voltage procedures. Quiz completion and checklist understanding never mean equipment approval.

Confirmed gap: literal **120 V / 240 V** notes did not reach the pre-lab instructor-review branch. They now do, in either language and common `VAC` notation; the supported-simulation handoff remains hidden for those notes. This is a conservative text rule, **not a detector of every voltage/hazard**. Unknown or unmentioned hazards cannot be inferred, and absence of a match never grants permission.

## 7. Breadboard and circuit upload review

### Breadboard

The 1,764-hole dual-board model uses five-hole groups, a central gap, separated boards and explicitly split rails. Only wires/closed modeled contacts merge nets; resistors/capacitors do not become ideal wires. Tests cover correct RC placement and same-node R, open C, jumper short, wrong ground, split rail, swapped roles and wrong probe. Cross-board bridges, component removal, LED polarity/unsupported topology, keyboard/zoom/local scrolling and reload are exercised.

The audit also repaired a scientific validation false positive: a minus-labelled rail can be the virtual IN node when the topology is correct. The reference-rail diagnostic now evaluates intended capacitor/source/probe reference endpoints, not every minus-labelled conductor. An independent equivalent-topology regression demonstrates identical RC output; incorrect split reference cases still fail.

The audit adds transient related-hole anchors to existing diagnostics and an accessible **Examine the nodes involved** action. Dashed outlines and underlined labels supplement color. The action focuses the first existing related hole so the affected net scrolls into view and its accessible description is available; it does not propose a new placement. The existing connectivity function determines highlighted nets; it does not invent suggested holes or certify a physical board. Edits clear stale diagnostic highlights. Unassigned/missing nodes cannot be highlighted until a learner assigns them; progressive hints remain available.

### Upload input matrix and boundaries

| Input | Executed coverage | Result/limit |
| --- | --- | --- |
| Clear RC schematic | Actual screenshot of RC schematic uploaded; student notes/confirmation → run/reflection | PASS for offline student-observation workflow; automatic extraction BLOCKED |
| Divider / LED+R / DC load | Curated behavior/equations/equipment mappings and strict circuit enums tested; DC full workflow separately exercised | PASS for those tested conceptual mappings; live image recognition NOT TESTED; divider/LED numerical engines not implemented |
| Ambiguous image / missing values | Unknown/ambiguous schema, follow-up questions, student confirmation and no fabricated imported values | PASS for deterministic/UI contracts; live visual interpretation BLOCKED |
| Invalid/unsupported/oversized file | Browser spoofed PNG/JPEG/WebP/PDF, unsupported SVG, empty/type/size guards, 2 MiB bounds and server canonical base64/signatures | PASS after repair |
| Truncated PNG with valid magic bytes | Reproduced `naturalWidth=0`; new browser decode-error recovery regression | PASS in final full rerun |
| JPEG / WebP codec fixtures | Real browser-encoded fixture accepted/displayed; no circuit recognition claimed | PASS in final full rerun |
| Two-page PDF with untrusted instructions | Genuine generated xref/page structure; offline download/notes, no extraction/provider call or invented 999-valued result | PASS for offline handling; no PDF parser or semantic page inspection claimed |
| Malicious provider output | Mocked schema/enum/citation/numeric/prose rejection | PASS for structured validation; live model prompt resistance NOT TESTED |

Browser and server share PDF/PNG/JPEG/WebP signature checks; the server also bounds decoded bytes and canonical base64. Browser image load errors clear material/results with a localized recovery message. Signature checks are not a malware scan or full PDF/image parser. PDF review remains a local original-document download in offline mode. Online requests send the entire original PDF with first-page-only instructions; adherence is not programmatically verified. Complex/encrypted PDF interpretation is unsupported.

Files stay in local object URLs until explicitly consented/authenticated online transmission; object URLs are revoked. File bytes are not put in learning localStorage. No uncertain connectivity/visible values are automatically turned into simulator inputs. A student's selected circuit hypothesis is not extracted or verified connectivity.

## 8. AI grounding and security review

- Provider credentials are server-side (`server-only` adapters); default public app is offline. Client chunk inspection found no server credential configuration identifiers. Actual production HTTP checks exposed QA-04; a new production-server regression now checks legitimate versus cross-site requests. Trusted ingress must preserve the original Host and correctly represent the request scheme; proxy deployment remains unvalidated. Pattern scan found no high-confidence key/private-key matches in the inspected source set; this is not a universal secret-absence guarantee.
- Requests use same-origin checks, configured accounts, signed expiring HttpOnly/SameSite cookies, CSRF, request-byte limits and per-account/global/address quotas. Unit/API tests exercise unauthorized requests, bad CSRF/signatures, expiry, oversized JSON, quota limits and fail-closed Vercel configuration. The retired unstructured endpoint remains unavailable.
- The server validates input and recomputes simulation facts. Student numbers/reasoning remain claims. Provider output is a strict curated-ID schema; unknown measurement prose, unverified reference IDs, unsupported specifications, wrong stages/hints and premature feedback are rejected. Fallback provenance is explicitly offline.
- Mock provider tests cover invalid structured responses, false scientific assertions, attempts to invent measurements/references, injection-shaped content, failures/429 and localized fallback. The new PDF fixture contains untrusted instruction text but is exercised **offline**, not as a successful live prompt-injection defense. Direct HTTP smoke results after the origin fix are in `origin-after.json`: legitimate requests reach 503 `ONLINE_UNAVAILABLE`; cross-site requests remain 403.
- No real provider calls or credential provisioning were performed. Real model quality, provider retention/privacy, operational credential rotation/session revocation, and deployed proxy configuration remain outside the demonstrated evidence. Process-local quotas are unsuitable for horizontal deployment; `VERCEL=1` fails closed for tutor and vision routes.

## 9. Korean/English coverage

1,755 matching centralized message IDs; placeholder/source checks, localized safety and accessibility labels, errors/loading/empty states. New file errors and wiring diagnosis controls have both translations. UI language changes preserve route, current configurations, numerical results, saved progress, original predictions and student writing. Fresh bilingual browser tests exercised safety, all instruments, actual experiment/tutor/report data, locale reload and recovery.

Scientific IDs/units/equations/values and learner-authored text are not translated. There was no data migration. Independent bilingual technical/safety editorial review is still recommended; parity checks and scripted English journeys are not proof of perfect natural-language quality.

## 10. University usability, accessibility and visual review

Second-year walkthrough: clear start → schematic/qualitative prediction → safety → virtual breadboard → same-node mistake/related-net inspection/correction → instruments → numerical prediction → RC run → comparison/reflection/reload. Third-year walkthroughs exercise near-cutoff and display/probe/source-loading investigations, controlled evidence, revised reasoning and source-connected Socratic reflection. Foundation/applied guidance changes explanation disclosure, never physics/safety access or records.

Eighty representative screenshots were captured in **four combinations**: ko/390/light, en/1440/light, en/390/dark, ko/1440/dark; 20 pages/states each, including all four instrument panels. Contact indexes for all 80 were visually inspected (20 contact sheets). Raw full-size captures remain available; selected full-size bench, recovery, diagnostic and active journey/report states were also inspected separately. `/tmp/whylab-full-audit/visual-matrix.json` records HTTP 200, expected language/theme, document width within viewport and no captured page errors for this matrix. It is not a screenshot of every possible state or every locale/width/theme cross-product.

The automated bilingual suite additionally covers **768px**, keyboard focus/navigation, reduced motion, diagrams/curve distinctions, labels, dark contrast and selected axe WCAG A/AA checks. Native controls, status messages, accessible chart/diagram names and roving breadboard focus are retained. No manual screen-reader-user test, real touch-device study, exhaustive visual diff, complete WCAG certification, or measured educational outcome is claimed. Full-size breadboards and wide scientific tables intentionally pan inside bounded regions on small screens. The representative atlas was captured during the audit; final focus/origin/topology regressions were independently rerun against the final build.

### Complete journeys

| Journey | Result | Evidence and qualification |
| --- | --- | --- |
| A. Beginner RC lab | PASS | New `journey A` includes first entry, six safety lessons, schematic reasoning, actual assembly/mistake/correction/probes, bench setting, prediction/run/analysis/student reflection and reopening; screenshots `journey-A-*` |
| B. Advanced RC analysis | PASS | Additional actual scripted browser walkthrough `journey-b.mjs` / `journey-B.json`: configure 160 Hz, predict/run, 10× probe mismatch, correction, separate controlled investigation/revision, five-stage English offline tutor with actual 160 Hz context and unchanged archive after reload. The practice case is explicitly a separate source, not silently merged |
| C. DC measurement | PASS | Existing full DC journey and all supply/DMM control tests execute CV → CC, wrong terminals, corrected readings, analysis/reflection |
| D. Pre-lab upload | PASS | New `journey D` uses a real RC diagram image and explicitly student-supplied information → confirmation → supported experiment → run/reflection/reload. No automatic extraction claim |
| E. International student | PASS | English final integration and localization suites execute lesson/controls/results/tutor/report and language-switch/reload invariance; new bilingual upload/diagnosis tests |

## 11. Automated execution evidence

All logs below are from **this audit** under `/tmp/whylab-full-audit/`. Older Phase 9/12/13–15 results were inspected as background but are not counted as current execution.

| Executed command | Exit | Passed / failed / skipped | Evidence |
| --- | --- | --- | --- |
| `npm ci --cache /workspace/.npm-cache` | 0 | Installed 260 packages | `install.log`; npm warned two dependency install scripts are not allowlisted; installation/build still succeeded without changing policy |
| Baseline `npm run typecheck`, `npm run lint`, `npm run check:i18n`, `npm test`, `npm run build` | 0 each | 142 unit tests in 21 files; 0 failed, 0 skipped | `baseline-*.log` |
| Baseline `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e -- --workers=2` | 0 | 99 / 0 / 0 | `baseline-e2e.log`, 3.5m |
| Red rule regression `npm test -- src/lib/prelab/audit.test.ts` before fix | 1 (expected) | 0 / 4 / 0 | `reproduced-rule.log` |
| Red new browser regressions against old production build | 1 (expected) | 0 / 4 / 0 | `reproduced-browser.log`; both defects in both languages |
| Fixed pre-lab unit subset | 0 | 9 / 0 / 0 | `fixed-unit.log` |
| Independent scientific references | 0 | 8 / 0 / 0 | `reference-unit.log` |
| Fixed upload/student UX browser subset | 0 | 13 / 0 / 0 | `fixed-e2e.log` |
| Breadboard unit subset | 0 | 7 / 0 / 0 | `board-unit.log` |
| Audit journeys + breadboard browser subset | 0 | 10 / 0 / 0 | `journeys-e2e.log` |
| First complete fixed-state check chain | 0 each | 156 unit tests, 107 browser tests; 0 failed/skipped | `final-exits.tsv`, `final-*.log`; before final corrupt-image recovery refinement |
| Final serialized typecheck/lint/localization/unit/build/browser chain | 0 each | 161 unit tests in 24 files; 110 browser tests; 0 failed, 0 skipped | `audited-exits.tsv`, `audited-*.log` |
| `npm audit --omit=dev --json` and `npm audit --json` | 0 each | 0 reported advisories | `dependency-audit*.json`; snapshot of registry advisories, not a supply-chain guarantee |
| Official-source curl requests | 56 each | BLOCKED, not a passing test | `official-*.headers`; CONNECT 403 |
| Visual navigation matrix | 0 | 80 page/state captures; 0 bad status/width/locale/theme entries | `visual-capture.log`, `visual-matrix.json`, `screens/` |

API/integration tests are included in Vitest; there is no separate `test:integration` script and none was falsely reported executed. The Chromium suite includes axe checks; other browsers were not run. A subsequent complete run with corrupt-image/codec/multipage tests also passed (156 unit / 108 browser tests, `release-exits.tsv` and `release-*.log`). The later HTTP smoke uncovered QA-04; its pre-fix evidence is `origin-before.json` / `http-smoke.json`, and the final verified chain includes its correction. `origin-red.log` records two expected origin failures; `origin-fixed-unit.log` records eight passing origin/API tests.

After adding focus-to-net feedback, a later browser run overlapped an incorrectly started rebuild: `complete-e2e.log` reported 107 passed/2 failed while assets were being replaced. Another launch (`audit-final-e2e.log`) exited 1 because port 3000 was still occupied. These mixed-build/port-conflicted executions are **not** accepted as product verification. The report retains their logs; the final serialized `audited-*` run after the rail fix passed all 161 unit/110 browser tests; no output is hidden or counted as passed. `rail-red.log` has one expected equivalence failure before repair.

Exit manifests distinguish deliberate red regressions from repaired/current runs. Repeated subsets are not additional unique full-suite cases.

## 12. Confirmed defects and corrections

| ID | Severity | Reproduction/root cause | Actual correction | Retest |
| --- | --- | --- | --- | --- |
| QA-00 | P1 | A correct RC assembly with IN on `A.TN5` was rejected because the generic rail rule treated every minus-labelled rail as ground. Rail names are labels, not voltage sources; topology was electrically equivalent. | Determine intended reference endpoints from RC component roles and connectivity, not rail markings. Existing split-reference rail warnings remain. No numerical transfer equation or persisted schema changed. | Red equivalence test (`rail-red.log`), 8 passing board unit tests after repair (`rail-fixed-unit.log`); final full browser regression passed |
| QA-01 | P2 | HTML bytes labelled PNG accepted offline; server signature guard was not shared by browser. Valid PNG magic with truncated payload left a broken image (`naturalWidth=0`). | Shared browser-safe MIME signature utility; bounded prefix read/localized error; browser decode error clears material/results; valid upload recovery preserved. | Bilingual red→green MIME tests and final truncated-image/codec/multipage tests passed |
| QA-02 | P2 | `120 V AC` / `240 V AC` notes received only generic missing-information output and could reveal handoff after confirmation. Existing warnings still denied equipment-use permission. | Include 120/240 notation in deterministic caution rule; instructor-review branch withholds experiment handoff. | Four unit cases and bilingual browser regression passed |
| QA-03 | P2 | Wiring checker explained the fault but offered no direct action to inspect the affected nets. | Existing issue anchors + transient related-net button, dashed/underlined highlighting, clears on edits; no circuit math or coordinates invented. | Eight assembly cases (one correct + seven incorrect), bilingual highlight/correction and complete assembly journey passed |
| QA-04 | P2 | Actual server bound to `0.0.0.0`: browser Origin `http://127.0.0.1:3000` was rejected with 403, while internal `http://0.0.0.0:3000` reached the offline gate. `request.url` used Next's bind address. | Compare exact Origin to validated HTTP Host with the request scheme; malformed/cross-site origins still rejected; ignore forwarded headers as an allowlist. Authentication/CSRF/quotas remain required. | Two red unit cases plus actual HTTP evidence; four origin unit checks and existing tutor/pre-lab API tests passed; full production-server regression and direct HTTP retest passed (`origin-after.json`) |
| QA-05 | P3 | README described the tutor bank/dialogue as Korean-only and retained an outdated current catalog count. | Narrow bilingual/count correction plus audit link; upload/diagnostic boundaries documented. | Catalog check and code/document comparison |

The separate near-cutoff walkthrough logged 1.410464 Vpp → 14.104641 Vpp → 1.410464 Vpp with gain 0.705232 unchanged, followed by five saved tutor answers at 160 Hz and reload preservation. These are actual deterministic browser outputs and explicitly automated learner fixtures, not real student work or hardware measurements.

No tests were removed, skipped, or weakened to obtain green results. Tests for new defects failed against old behavior before fixes. The final decoder-recovery case and origin/rail counterexamples were separately reproduced; their final full-suite status is recorded above.

## 13. Remaining limitations

1. Official document access is blocked; no exact manufacturer model limits/capabilities were newly verified. Never relabel the teaching controls as authentic hardware.
2. Real OpenAI/vision quality, image recognition of each supported circuit, ambiguous/complex/first-page PDF behavior and real provider injection robustness remain untested. Do not present offline observations or mocked provider responses as live AI.
3. PDF parsing/encryption/page counting, malware scanning, cloud progress sync and generalized circuit-to-netlist extraction are not implemented. Divider/LED numerical simulations are not implemented; guidance remains conceptual.
4. Breadboard/image-to-experiment topology transfer is not automatic. Local qualitative notes are separate from archived report sources. Bench settings are session-local; persisted experiments/reports use their existing versioned contracts.
5. Local browser data is origin-specific, can hit quota or be cleared, and is not a formal academic record. No physical safety verification, real hardware or SCPI operation is supported.
6. Automated accessibility/localization/viewport results do not replace screen-reader/touch-user studies, independent bilingual educational review, broad browser coverage, real-device performance profiling or load testing. No performance SLA is asserted.
7. No Vercel deployment/remote CI result was observed. Online distributed quota/auth/privacy operations need review before wider use.

## 14. Release-readiness assessment

| Release category | Assessment | Reason / gate |
| --- | --- | --- |
| READY FOR OFFLINE DEMO | PASS — ready for the stated local offline teaching demo | All final serialized repaired-state checks passed. Retain simulation/offline/unverified-spec labels, use non-sensitive fixture data, and follow the existing demo script |
| READY FOR CONTROLLED ONLINE TESTING | BLOCKED | No authorized configured live smoke evidence or provider/privacy/safety evaluation in this audit; process-local operational limits require a single-process reviewed host |
| READY FOR PUBLIC DEPLOYMENT | BLOCKED | Target-runtime/preview smoke and operational/privacy/editorial release review unexecuted. Online Vercel remains deliberately disabled; no public deployment or hardware-authentic claim is approved by this report |

Offline demo scope requires keeping simulation/source limitations and offline labels visible, avoiding real hardware claims, and using non-sensitive test data. Existing `docs/DEPLOYMENT.md` and `.env.example` remain the setup contract. This audit does not merge or publish the application.

## 15. Recommended next actions

1. Retain the completed regression logs and this report with the exact reviewed branch/dirty-state evidence.
2. Run moderated studies with second-/third-year and international students, plus keyboard/screen-reader/touch users, against these same scripted tasks; record actual task success/errors and reasoning.
3. Obtain official-document access, review each fact with title/revision/section/date and independent technical review, then deliberately add authentic profiles if authorized. Do not fill gaps from memory.
4. Before online testing, complete provider privacy/retention and grounding/safety evaluation, secure account/session operations, and explicitly authorized live vision/tutor smoke tests. Add shared atomic quotas before horizontal deployment.
5. Before any public release, obtain an explicitly authorized target preview, execute bilingual offline smoke/exports/persistence on that actual origin, review privacy/accessibility/editorial limitations, and record the deployed URL/revision separately.
