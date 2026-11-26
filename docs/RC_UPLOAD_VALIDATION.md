# Real RC upload and simulation validation

Date: 2026-11-25 (Asia/Seoul). Repository: `ddang-mok/whylab-ai`; branch `audit/full-system-quality`; HEAD `d0d9b4c0389508453e32591b84e2d371f0315e7a` plus preserved existing work/audit changes and this narrow image-access fix. This is a scripted engineering validation with automated reviewer fixtures, not a recruited-student study, actual hardware measurement or equipment-use approval.

> **Schematic 02 follow-up (2026-11-25):** The subsequently supplied PDF has now been tested. Its W1 output-to-ground bypass is independently confirmed and manually reproduced in the breadboard validator. Automatic recognition remains BLOCKED. Sections 1–14 retain the original Schematic 01 audit; see section 15 for the new evidence and current comparison. Earlier “Schematic 02 missing” entries describe the initial audit only.

## 1. Files actually available and tested

| Requested artifact | Status | Actual evidence |
| --- | --- | --- |
| `WhyLab_RC_Schematic_01.pdf` | PASS | Supplied attachment, 45,173 bytes; uploaded through the real Pre-Lab Preview in ko/en at 390/1440px; original blob bytes preserved and new-tab link opened; settled native PDF preview visually inspected at both widths |
| `WhyLab_RC_Schematic_01.png` | BLOCKED | Not attached/found; no claim about testing this original PNG |
| `WhyLab_RC_Schematic_02.pdf` | BLOCKED | Not attached/found; W1 endpoints cannot be inspected |
| `WhyLab_RC_Schematic_02.png` | BLOCKED | Not attached/found |
| `WhyLab_RC_Validation_Ground_Truth.md` | BLOCKED | Not attached/found; it was not read or inferred |
| Additional `derived-schematic01-page1.png` | PASS | Locally rasterized from the supplied PDF using `pdftoppm`; explicitly an additional derivative, not a substitute for the missing original PNG. Uploaded in all four locale/viewport combinations, preview decoded at natural width 1,800px |

Supplied PDF SHA-256: `72798ac32b1d27376e47c7d6b09b9731941658823a8b61b81355920145a54781`. Attachment paths and temporary evidence remain outside the repository. No PDF/diagram binary was copied into Git. In this offline run, “upload” means file selection/local preview through the real UI; no file was sent to an AI server.

## 2. Blind-test order and initial application responses

The original PDF was uploaded **before independent diagram interpretation**. The initial response log was saved before inspecting the PDF text/rasterized diagram. Only then were `pdftotext`, a rendered page and independent calculations used. File discovery checked filenames without reading a ground-truth document. No ground truth became available later, so that comparison remains blocked.

Evidence: `/tmp/whylab-rc-validation/initial-application-observations.json` records four fresh browser contexts, empty student notes and the original file hash. The later reviewer-entered notes/results are separate records, not a rewrite of the initial automatic response.

| Initial check | Status | Actual application behavior |
| --- | --- | --- |
| Real PDF file selection and local preservation | PASS | HTTP 200; selected filename displayed; local blob fetched byte-for-byte equal to supplied PDF |
| Open selected PDF | PASS | Existing native-browser link opened a `blob:` popup at both viewport sizes and languages |
| Visual PDF rendering | PASS for native browser preview | The app has no inline PDF viewer. Its external popup rendered the actual diagram in Chromium at 390/1440px; both settled screenshots were opened and visually inspected. An initial early blank capture and the plugin’s empty DOM are not evidence of rendering failure |
| Automatic circuit analysis | BLOCKED | `/api/tutor/session` returned `onlineAvailable:false`; no live vision request or successful provider response |
| Automatic components/values/topology/nodes | BLOCKED | Initial `prelab-summary` count was zero; no recognized component values, topology, Vin/Vout/GND or uncertainty analysis was produced |
| Honest offline state and caution | PASS | Offline observation mode and educational/non-certification warning were visible; with no notes the student-observation action stayed disabled |
| Page containment | PASS | Document widths were exactly 390/1440px in the corresponding contexts |

Automatic recognition accuracy is **not measurable** here. It is not reported as 100%, 0%, or as a successful analysis of the diagram. Reviewer-entered observations are not computer vision.

## 3. Independent circuit understanding — Schematic 01

Basis: direct reading of page 1 and its line/dot relationships; no ground-truth comparison. These observations were made by the reviewer, not recognized by WhyLab AI.

| Item | Independent reading | Basis |
| --- | --- | --- |
| Circuit type | Series R, shunt C RC low-pass | Continuous conductors, component connections and junctions |
| R1 | 1 kΩ = 1,000 Ω | Printed label |
| C1 | 1 μF = 0.000001 F | Printed label; no polarized capacitor symbol shown |
| Input | Sine, 100 Hz, 2 Vpp, DC offset 0 V | Printed source-settings panel |
| Source/load assumptions | Ideal 0 Ω source, no probe loading | Printed model-assumptions panel; not authentic instrument specifications |
| Vin node | FG1 upper terminal, R1 left terminal, CH1 tip | Connected source-side line and marked junction |
| Vout node | R1 right terminal, C1 upper terminal, CH2 tip, VOUT continuation | Connected output-side line and marked junction |
| GND/reference | FG1 lower return, C1 lower terminal, common-reference symbol | Shared lower conductor |
| Virtual measurement points | CH1: Vin–GND; CH2: Vout–GND | Circuit reference interpretation, not real earth-referenced connection instructions |
| Potential visible wiring problem | No bypass jumper or same-node R/C placement apparent in this supplied diagram | Reviewer visual interpretation only; not verified physical continuity |

Real equipment input ratings, protective-earth topology, probe returns/attenuation and coupling are not fully specified by this drawing. Matched 1× probe correction and DC coupling were explicit simulator choices. Nothing here certifies real wiring or equipment as safe.

## 4. Ground-truth comparison

**BLOCKED.** `WhyLab_RC_Validation_Ground_Truth.md` was not available. There is no claim that the reviewer's topology/value interpretation agrees with a separate authoritative answer sheet. The initial app record and independent reading remain available for comparison after that document is supplied. No wrong automatic inference was silently corrected: there was no automatic inference result.

## 5. Normal-circuit analytical and actual simulation results

Independent reference was calculated using Python complex arithmetic, `H=1/(1+j*2*pi*f*R*C)`, after interpreting the provided PDF. Evidence: `independent-schematic01.json`. The simulator was operated through its real prediction/configure/run/analyze UI in all four ko/en × 390/1440 combinations.

| Quantity | Independent calculation | Actual UI result | Status |
| --- | --- | --- | --- |
| RC time constant | 0.001 s = 1 ms | 1.000000 ms | PASS |
| Ideal cutoff | 159.15494309189535 Hz | 159.154943 Hz | PASS |
| Gain at 100 Hz | 0.8467330159648303 V/V | 0.846733 V/V | PASS |
| Phase at 100 Hz | −32.14190763534206° | −32.1419° | PASS |
| Vout Vpp | 1.6934660319296606 V | 1.693466 V | PASS |
| Gain in dB | −1.4450701162052881 dB | Not asserted as a direct UI dB measurement | NOT TESTED as UI output |

Differences in the first five rows are display rounding, not injected discrepancies. Assertions used 1e−6 for displayed gain/Vpp, 1e−4° for phase and checked the actual tau/cutoff text. No LLM generated a measurement.

The reviewed configuration was R=1,000 Ω; C=1,000 nF; f=100 Hz; Vpp=2 V; offset=0 V; High-Z amplitude reference; ideal source resistance=0 Ω; finite probe loading unchecked; actual/configured probe ratio 1×. These settings happen to match the simulator defaults. They were explicitly inspected/selected by the reviewer — **they were not extracted or imported from the uploaded PDF**. The handoff transports no validated netlist or file component values.

## 6. Physical values, display settings and probe interpretation

**PASS for the tested ideal circuit.** Volts/div was changed to 2 V/div and Time/div to 0.002 s/div, followed by a real rerun. Displayed gain, phase and output Vpp were identical, and the analysis paragraph's physical gain/source-to-output values were unchanged. The new run snapshot retained the same R/C/source/measurement assumptions. Current scientific unit/browser regressions also check physical/display separation.

Both virtual probes used the common reference: CH1 across Vin/GND and CH2 across Vout/GND. The breadboard check rejected a CH2 signal tip placed at Vin instead of Vout and accepted the corrected virtual placement. This does not verify actual scope PE/chassis connections or input/probe ratings.

## 7. Incorrect Schematic 02 and W1

| Check | Status | Reason |
| --- | --- | --- |
| Actual W1 endpoint identification | BLOCKED | Neither Schematic 02 file was supplied |
| Whether actual W1 bypasses R, shorts output to ground, or creates another topology | BLOCKED | These alternatives cannot be distinguished from the filename/request alone |
| Application recognition/detection of actual Schematic 02 | BLOCKED | Missing source image/PDF and unavailable automatic inference |
| Arbitrary faulty-netlist numerical simulation | BLOCKED | Existing experiment engine is a supported RC model, not a general circuit/netlist solver |
| Generic unintended-jumper validation | PASS | A separately constructed **synthetic Vin–Vout jumper**, explicitly not Schematic 02/W1, merged the two modeled nodes and bypassed R. The breadboard validator reported short/same-node faults, cleared old results and disabled RC calculation |

No voltage, gain, phase or current is invented for the unseen W1 circuit. A user selecting “RC low-pass” after an upload does not prove the uploaded circuit is an RC low-pass. The current numerical engine would compute the chosen supported model, not validate arbitrary image wiring. The source diagram/netlist is necessary before diagnosing W1 or teaching the specific lost mechanism.

## 8. Breadboard teaching validation

Executed in ko/en at 390/1440px using actual placement controls. These are scripted reviewer fixtures, not real student activity.

- PASS: assign distinct Vin/Vout/GND roles, highlight the five-hole group, preserve central-gap separation.
- PASS: R terminals in the same node are explained and highlighted; correction removes that fault.
- PASS: missing C leaves an open path; adding C between output/reference permits progression.
- PASS: virtual generator and CH1 reference placement; wrong CH2 tip is detected and correction accepted.
- PASS: correct modeled R/C assembly gives gain 0.846733 at 100 Hz.
- PASS: the added generic input/output jumper merges nodes, identifies the mechanism, clears stale numbers and blocks further RC output; no fake fault waveform appears.
- PASS: 150% board zoom, arrow-key selection, bounded local panning, authored explanation and raw board-state persistence after reload.

The explanations are suitable for university-level node reasoning: electrical connectivity determines correctness rather than coordinates or rail markings. A physical photo/breadboard's hidden continuity and equipment grounding are not verified. The large board still requires local panning on mobile; this was a viewport/keyboard test, not a study with touch-device or screen-reader participants.

## 9. Korean and English

**PASS for the executed journey.** The same original PDF and derivative image were used in both languages. Offline/student-observation provenance, uncertainty questions, equipment/reference cautions and the corrected image action were localized. Language switching preserved the raw experiment storage string and unchanged gain; original reviewer-authored text remained unchanged. Numerical values and equations were not translated.

Translation parity is not independent linguistic certification. There were no real student participants and no live AI-language evaluation. The app's offline guided summary was explicitly labeled as student observations, even when the reviewer provided correct circuit information.

## 10. Mobile/desktop visual and file UX

- PASS: upload controls, source labels, warning content and page containment at 390/1440px in ko/en.
- PASS: supplied PDF selection, unchanged local bytes and the original-PDF browser link.
- PASS: settled native PDF browser previews visibly rendered the supplied circuit at 390/1440px. No embedded app PDF parser/viewer was added or claimed; the mobile fit-to-width diagram remains small.
- Confirmed UX defect: the dense landscape diagram shrank to small component text in the 390px image thumbnail, with no explicit full-size access.
- FIXED: added **Open selected image at full size (new tab)** / **선택한 이미지 크게 보기 (새 탭)** using the existing local object URL. Real browser testing verified natural width 1,800px, full-size access/native image zoom and no loss of notes. The source remains local; the action does not send anything to AI.
- Screenshots were captured and representative PDF, image, normal-run and breadboard/fault views inspected. Initial full-page captures can include focus/scroll artifacts; they are retained as raw evidence. The settled PDF captures visibly show the circuit. The native PDF plugin exposes an empty document DOM, so visual evidence was checked directly instead of inferring failure from DOM text. Normal-run screenshot filenames use the starting locale; the displayed locale is the opposite after the language-switch assertion.

## 11. Defects discovered and actual corrections

| Finding | Classification | Correction/result |
| --- | --- | --- |
| No explicit way to read a dense image at full size on mobile | P2 UX; reproduced using the derivative of the supplied PDF | Added one localized image action without changing file, scientific, safety or storage contracts; two focused bilingual browser regressions |
| Automatic image/PDF recognition unavailable | BLOCKED capability, not a successful recognition | No credentials enabled, no fake recognition/measurement, no unrelated AI feature implementation |
| Early PDF capture/empty native-plugin DOM could be mistaken for preview failure | Validation timing/interpretation, not a confirmed product defect | Settled 390/1440px screenshots were actually inspected and show the diagram; native preview PASS, app inline viewer remains unimplemented |
| Three circuit files and answer document missing | BLOCKED input | No guessed files, W1 connections or ground-truth results |

A pre-existing codec regression also read `naturalWidth=0` before a new image decoded. Its exact 4px and complete-image assertions now use a retrying wait; the check was not weakened. The first full run recorded 111 passed/1 failed and is retained separately.

Two temporary harness assumptions were corrected: a PDF link opens a new tab rather than a download event, and locale refresh must be awaited before asserting the HTML language. They are not reported as application defects or successful earlier runs. Final scoped browser results are separate from the immutable initial observation log.

## 12. Tests actually executed in this task

Evidence directory: `/tmp/whylab-rc-validation/`. Previous full-system QA results were inspected as background and are not substituted for this task's execution.

| Check | Status | Evidence |
| --- | --- | --- |
| Original PDF upload / blob equality / popup: ko/en × 390/1440 | PASS | `initial-application-observations.json`, `initial-upload.mjs` |
| Independent document reading/calculation | PASS for reviewer reference | `schematic01-text.txt`, rendered derivative, `independent-schematic01.json`; not automatic app extraction or ground-truth verification |
| Settled native PDF viewing | PASS, visually inspected at both widths | `pdf-viewer.json`, `pdf-viewer-settled-{390,1440}.png` |
| Final derivative image → explicitly entered observations → confirmed supported model → run/analyze/locale/board | PASS in four combinations | `expanded-results.json`, `expanded-final-run.log`, `validate.mjs` |
| Ground truth and original Schematic 02 | BLOCKED | Files absent; no comparison performed |
| `npm run typecheck` | PASS | `final-check-typecheck.log`, exit 0 |
| `npm run check:i18n` | PASS — 1,756 matching ko/en messages | `final-check-localization.log`, exit 0 |
| `npm run lint` | PASS | `final-check-lint.log`, exit 0 |
| `npm test` | PASS — 161 tests, 24 files | `final-check-unit.log`, exit 0 |
| `npm run build` | PASS | `final-check-build.log`, exit 0 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e -- --workers=2` | PASS — 112 tests, 3.5m | `final-check-e2e.log`, exit 0 |

The new repository test source `tests/e2e/rc-upload-validation.spec.ts` uses a self-contained codec fixture rather than copying the user's PDF into the repository. It verifies full-size link/new-tab behavior, exact original bytes, preserved writing, no invented summary, removal and zero vision requests in both languages. These are functional access tests, not circuit-recognition tests. Final checks ran sequentially with the application code frozen; `final-check-exits.tsv` records six zero exits. The earlier 111-pass/1-failure codec-timing run remains recorded, not counted as a passing run. Dependency installation was unnecessary: installed dependencies and the existing production application were available; no new dependency was introduced.

## 13. Remaining limitations

- No automatic recognition score, component detection accuracy or image-derived node-verification result can be claimed with vision unavailable.
- No separate ground truth was read; Schematic 01 interpretation is a reviewer observation and analytic/model comparison, not answer-sheet confirmation.
- Missing Schematic 02 prevents the requested real W1 investigation. Generic short validation is not a substitute.
- PDF rendering relies on an external browser viewer; no local PDF page extraction/zoom UI is implemented. Image full-size access works, but native physical-mobile pinch gestures were not tested.
- Uploaded image topology/component values are not automatically linked into the simulator or breadboard. Manual confirmation is not electrical verification.
- Numerical results are ideal steady-state simulations. Real ratings, PE integrity, physical wiring safety and real hardware measurements are not established.

## 14. Recommended next actions

1. Supply the three missing circuit files and `WhyLab_RC_Validation_Ground_Truth.md`; preserve the recorded blind initial responses, then compare independently before correcting any inference.
2. On an explicitly authorized, configured online test environment, validate real vision results against these exact artifacts, including unknown values/connections and schema/prompt-injection failures. Offline observations must remain separately labeled.
3. Consider a bounded, local PDF-page preview with accessible zoom and explicit uncertainty. Test mobile diagram reading with actual second-/third-year students.
4. If arbitrary fault analysis is added later, require confirmed node/edge data and supported-topology validation before numerical simulation. Do not make a circuit-type label stand in for W1 connectivity.
5. Retain generic instrument branding, model assumptions, safety limitations and the current storage/report provenance contracts. Do not deploy or certify actual equipment based on this validation.


## 15. Schematic 02 follow-up — actual supplied PDF

Date: 2026-11-25 (Asia/Seoul). This follow-up preserves the original blind Schematic 01 record and the earlier missing-file findings as historical evidence. `WhyLab_RC_Schematic_02.pdf` is now available; the requested original PNG files and separate Ground Truth document are still unavailable. No ground-truth document was read. No PDF-internal instructions were treated as task instructions.

### 15.1 Actual upload before independent reading

The actual attachment was selected through the running production application's `/prelab` file input in fresh **ko/en × 390/1440px** browser contexts. No student observations were entered during this initial test. Only after saving the initial responses was the PDF text extracted and its circuit visually examined.

- File: `WhyLab_RC_Schematic_02.pdf`, **45,349 bytes**.
- SHA-256: `84b77f1b3235835320f3e59b1e7472e1d374c5aca2cc248641026cf11eb0a84b`.
- Evidence: `/tmp/whylab-rc02-validation/initial-application-observations.json`, `initial-upload.log`, `initial-{ko,en}-{390,1440}.png`, `pdf-popup-{ko,en}-{390,1440}.png`.
- PASS: actual file selection, unchanged blob bytes, opened native PDF preview link, HTTP 200, exact page widths 390/1440px. Settled representative English desktop and Korean mobile PDF screenshots were visually inspected.
- **BLOCKED: actual AI image/PDF recognition.** Every real `/api/tutor/session` response was `{"onlineAvailable":false}`. Initial notes were empty; automatic summary count was zero. No recognized R/C values, W1 endpoints, topology or fault explanation was returned. No live provider call was made.
- Upload in this offline run means local file selection/preview. It does not establish successful server upload or vision processing.

### 15.2 Independent circuit interpretation — not an application recognition result

The supplied PDF was read visually after the initial upload record. R1=1 kΩ, C1=1 μF; FG1 is sine 100 Hz, 2 Vpp, DC offset 0 V. The drawing states ideal 0 Ω source/no probe loading. The line and junction dots establish:

| Node/part | Independently observed connectivity |
| --- | --- |
| Vin | FG1 upper terminal, R1 left terminal, CH1 tip |
| Intended Vout | R1 right terminal, C1 upper terminal, CH2 tip, VOUT continuation, **W1 upper endpoint** |
| Common GND | FG1 return, C1 lower terminal, ground symbol, **W1 lower endpoint** |
| W1 | A continuous jumper from Vout directly to GND with junction dots at both endpoints |

**PASS for manual interpretation: W1 merges Vout and GND and bypasses C1.** It does not directly bypass R1: Vin remains a distinct node and R1 lies between the source and the merged output/reference node.

In the stated ideal-wire steady-state model, `Vout − VGND = 0`, so both capacitor terminals have equal potential. This removes the intended frequency-dependent RC voltage division. The remaining source is loaded through R1 to the common reference. The normal transfer function `1/(1+jωRC)` is no longer the transfer function of this faulty topology. For a nonzero input the ideal transfer magnitude is zero; a phase shift or output frequency for a zero-amplitude waveform is undefined, not 0°/100 Hz.

This is an **independent analytical conclusion**, not an application-generated faulty-circuit measurement. The application did not numerically simulate this short or report 0 V. Real contact resistance, source limits and transients are outside that ideal statement. No safety approval or physical connection instructions are inferred.

### 15.3 Actual deterministic breadboard validation

After the document reading, the topology was **manually mapped**, not imported from the PDF. In each language/viewport context, a correct control board was assembled using real placement controls, run once, then the actual interpreted W1 connection was added:

- Vin: `A.a5`; Vout: `A.a12`; GND: `A.BN5`.
- R: `A.b5`–`A.a12`; C: `A.b12`–`A.BN1`.
- Generator: `A.c5`–`A.BN2`; CH1: `A.d5`–`A.BN3`; CH2: `A.c12`–`A.BN4`.
- **W1 equivalent: `A.e12`–`A.BN6` (Vout–GND)**. These are virtual test coordinates, not prescribed physical construction instructions.

| Check | Actual result | Status |
| --- | --- | --- |
| Correct control before W1 | Gain 0.846733, phase −32.1419°, output 1.693466 Vpp | PASS |
| Output/reference merge | Deterministic validator reports `short-circuit` | PASS |
| C bypass | Reports `same-node` for C; explanation says equal terminal voltages remove its intended function | PASS |
| Affected modeled net inspection | 36 holes highlighted: 5-hole output strip plus the modeled 31-hole ground rail segment | PASS |
| Numerical result after W1 | Old normal result cleared; RC comparison disabled; no fabricated replacement value | PASS |
| Persistence and recovery | Authored explanation persists; fault remains after reload; removing W1 clears faults and restores the normal control gain | PASS |
| Automatic PDF-to-board import | No netlist/placement import exists; all endpoints above were entered manually | BLOCKED / unsupported |
| Numerical simulation of arbitrary faulty topology | Not supported by the fixed RC teaching engine; no fault voltage/waveform generated | BLOCKED / unsupported |

Evidence: `board.mjs`, `board.log`, `board-results.json` in `/tmp/whylab-rc02-validation/`. This is the actual **output–ground** bypass reconstructed from Schematic 02, unlike the prior audit's generic **input–output** jumper. The normal result is a control/recovery result and must not be attributed to the faulty circuit.

### 15.4 Korean/English explanations and visual review

PASS in the four executed browser combinations:

- Korean short explanation: “입력·출력·기준 중 서로 다른 노드가 도선으로 합쳐졌습니다. 저항이나 커패시터가 우회되는 경로를 살펴보세요.”
- English counterpart: “Different input, output or reference nodes have been joined by conductors. Look for a path bypassing the resistor or capacitor.”
- Both languages explicitly explain that the capacitor's terminals lie on the same node and its intended function is lost. Related-node inspection is interactive; mistakes can be corrected and rerun. Explanations are generic and progressive, not an automatic W1 diagnosis from the image.
- Later reviewer-authored notes explicitly mention W1 and are labeled “student direct observation · not AI analysis.” The offline summary still shows the manually selected RC candidate with uncertainty questions; it does not parse these notes into a verified fault/netlist.
- Screenshots captured: `manual-guidance-*`, `w1-fault-*`, `w1-highlight-*`, `initial-*`, `pdf-popup-*`. Visually inspected representative English desktop and Korean mobile fault messages, PDF previews and manual-guidance views. Warnings retain educational/non-certification meaning. Page containment remained 390/1440px; the full board still requires local panning on mobile.
- No real student, physical touch-device or screen-reader participant testing claimed.

Representative screenshots opened and inspected:

- [Actual Schematic 02 PDF, English desktop](/tmp/whylab-rc02-validation/pdf-popup-en-1440.png)
- [Actual Schematic 02 PDF, Korean mobile](/tmp/whylab-rc02-validation/pdf-popup-ko-390.png)
- [Manually reconstructed W1 fault, English desktop](/tmp/whylab-rc02-validation/w1-fault-en-1440.png)
- [Manually reconstructed W1 fault, Korean mobile](/tmp/whylab-rc02-validation/w1-fault-ko-390.png)
- [Explicit manual observation provenance, English desktop](/tmp/whylab-rc02-validation/manual-guidance-en-1440.png)

### 15.5 Defects, changes and executed regression checks

No new confirmed application defect was found in the executed deterministic validation/recovery path. Offline recognition and missing PDF-to-netlist import are documented capability limitations; they were not “fixed” by fabricating recognition or adding unrelated features. **No production, scientific, AI, safety, translation or storage logic changed in this follow-up.**

Added a focused unit regression proving that W1 merges only output/reference, makes C same-node, blocks `simulateBoard`, leaves the control state unchanged and recovers after removal. Added two real UI browser regressions (ko/en) for the same output-ground fault, translated mechanisms, stale-value clearing, reload persistence and repair. User PDF bytes were not copied into repository fixtures.

Final serialized checks executed for this follow-up (all six exit 0):

| Command | Actual result |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm run check:i18n` | PASS — 1,756 matching ko/en messages |
| `npm run lint` | PASS |
| `npm test` | PASS — **162 tests / 24 files** |
| `npm run build` | PASS |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e -- --workers=2` | PASS — **114 tests** |

No failures/skips in the final full suite. Logs: `/tmp/whylab-rc02-validation/final-check-exits.tsv`, `final-check-*.log`. Actual attachment/browser walkthroughs and the evidence-consistency check were executed separately. Prior audit successes are not substituted for this follow-up's execution. `git diff --check` also passed. Dependencies were already installed; no installation was necessary.

### 15.6 Schematic 01 vs 02 — current capability verdict

| Aspect | Schematic 01 | Schematic 02 |
| --- | --- | --- |
| Independent topology reading | R Vin–Vout, C Vout–GND, no bypass seen | Same R/C plus W1 Vout–GND; C bypassed |
| Automatic recognition from real PDF | BLOCKED: AI unavailable | BLOCKED: AI unavailable |
| Manual deterministic board validation | Correct assembly accepted | W1 output–ground short and same-node C rejected |
| Actual numerical app result | Normal RC values match independent calculation | Fault output withheld; no numerical fault result |
| Manual intervention required | Yes, values/topology/settings | Yes, W1 endpoints explicitly reconstructed |

**WhyLab AI is not currently demonstrated capable of detecting this wiring mistake from an uploaded schematic without manual intervention.** It can identify and explain the electrical fault once a person maps the connectivity into the existing breadboard model. Recognition, import, connectivity validation and numerical simulation are distinct stages; success at the third stage does not prove the first two work.

Recommended next step: evaluate real vision only in a separately configured/authorized environment, retain unknown/ambiguous endpoints, and require confirmed machine-readable connectivity before handoff. A circuit-type label or manual checkbox must not stand in for an electrically validated netlist. The separate Ground Truth comparison remains BLOCKED until that document is supplied.
