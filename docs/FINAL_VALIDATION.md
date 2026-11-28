# Final validation — observed results and boundaries

Date: 2026-11-28 Asia/Seoul. Application revision `74460e0a086ee5ba9e6f5a9d293a5e20b67cfdc9`; source branch `submission/offline-mvp-20261128`. Documentation/test additions after this revision do not alter production app behavior. PASS = an actual successful check; FAIL = observed unmet behavior; BLOCKED = an unavailable prerequisite; NOT TESTED = no executed evidence.

## Inputs: original files, never regenerated

| Original | Bytes | SHA-256 |
|---|---:|---|
| WhyLab_RC_Schematic_01.pdf | 45173 | 72798ac32b1d27376e47c7d6b09b9731941658823a8b61b81355920145a54781 |
| WhyLab_RC_Schematic_02.pdf | 45349 | 84b77f1b3235835320f3e59b1e7472e1d374c5aca2cc248641026cf11eb0a84b |

Both files were read directly from the owner-supplied Downloads paths, inspected as one-page originals and rendered for visual review. Hashes match the earlier handover and were checked before/after browser tests. The PDF originals, extracted private content and captures are excluded from Git. Paths are supplied only through `WHYLAB_ORIGINAL_PDF_DIR` at test time.

## Functional matrix

| Check | Actual observation | Result |
|---|---|---|
| PDF01 upload | Correct original accepted; saved SHA matches original | PASS local |
| PDF02 upload | Correct original accepted; saved SHA matches original | PASS local |
| Live AI connectivity | No configured credentials; session200 onlineAvailable:false; actual local POST503 ONLINE_UNAVAILABLE | BLOCKED for live inference; PASS offline guard |
| Automatic component/node/edge recognition | No provider result, request ID, usage or inferred graph | BLOCKED |
| Manual component/node/edge review | R=1000ohm Vin→Vout; C=1e-6F Vout→GND; source Vin→GND; manually traced against original | PASS local; not recognition accuracy |
| Original PDF02 W1 | Manual W1 Vout→GND merges output/reference and bypasses C; short/same-node feedback, no normal run/result | PASS local |
| Original PDF01 normal RC |100Hz,2Vpp,0V offset,0ohm source/no probe loading: gain0.846733,phase−32.1419°,Vout1.693466Vpp | PASS local |
| Imported breadboard | Prepared normal layout, four learning-stage checks, authored explanation and identical RC output | PASS local |
| Stale results | Graph edits require reconfirmation, normal outputs withheld for W1; existing regression also exercises independent old board state | PASS local |
| Waveforms/instrument controls | Existing integrated RC/DC and virtual-instrument suites passed; actual measured hardware behavior not tested | PASS modeled local / NOT TESTED physical |
| ko/en and 390/1440px originals | Each of2 PDFs ×2 languages ×2 widths =8 checks, zero AI analysis requests | PASS local |
| Embedded PDF page rendering | Blank iframe in headless/in-app controlled captures | FAIL for these browser modes |
| Original file in external PDF reader | Python renderer showed correct schematic; app's external-open link exists, but cross-browser external-viewer success not established | NOT TESTED as a general browser fallback |
| Memory original notes | JSON kept original notes; UI defect corrected; ko/en persistence checks and new authenticated Preview save/reload passed | PASS |
| Vercel new application | Ready and exact source SHA shown in dashboard, homepage and memory smoke accessible with owner session | PASS authenticated smoke |
| Anonymous Preview | Cookie-free GET returned302 to Vercel authentication | BLOCKED public access |
| Remote POST status contract | Not executed through authenticated transport | NOT TESTED; local contract separately verified |

High-Z is a manual QA amplitude-reference assumption, not an equipment setting automatically read from the PDF. The original explicitly states zero-ohm source/no probe loading. For R=1kΩ,C=1µF,fc=1/(2πRC)≈159.154943Hz andτ=RC=0.001s. The board at cutoff returned gain0.707107,phase−45.0000°; all are ideal simulations. No fabricated physical readings, calibration factors or faulty-circuit waveform.

## Executed local gates

| Gate | Result |
|---|---|
| npm11.6.2 ci, unchanged lockfile | PASS;261 packages installed |
| npm run check:i18n | PASS;2043 matching resources |
| npm run lint | PASS |
| npm run typecheck | PASS |
| npm test | PASS;203 tests/29 files |
| npm run build (Turbopack, Windows) | FAIL; CSS child process exited before connection, reproduced outside sandbox |
| npm run build -- --webpack (outside sandbox) | PASS;42 page generation completed |
| Full existing npm run test:e2e | PASS;135 tests,0 failures,0 skips,0 flaky,13.6min, installed Chrome, local production build |
| original-pdfs.spec.ts with authorized originals | PASS;9 tests,0 failures,0 skips,0 flaky,1.7min |
| Lint/typecheck after original-input test addition | PASS |

The extra test file is optional-input validation: its8 original-PDF cases explicitly skip when originals are not supplied. That skip is never PASS. The executed local run had the originals and zero skips. Mocked provider tests in the135-test suite remain MOCK; none establishes a live AI result. These suites do not constitute human usability research or universal accessibility certification.

## Deployment and source evidence

- Preserved prior chain `8ec78c3` → `dc9cb8a` → `74460e0a086ee5ba9e6f5a9d293a5e20b67cfdc9` without force/reset/main merge.
- Dashboard: https://vercel.com/mokstudio/whylab-ai/FX9uuMaKPs7W3Et2mT45cEZettks
- Unique application Preview: https://whylab-4v3u9d8e9-mokstudio.vercel.app; deployment `dpl_FX9uuMaKPs7W3Et2mT45cEZettks`, Ready,39-second reported build. Current public reachability still authentication-blocked.
- Authenticated new-Preview checks: homepage, simulation memory record, literal bilingual notes after reload/locale switch; memory page widths375/1425 at390/1440, no page overflow; session document displayed onlineAvailable:false. Not a full remote regression.
- The latest-published Codex Cloud runtime remains unverified; actual executor was local Windows.

## Security and privacy review

Reviewed all5 branch heads in the20-commit ancestry and532 unique reachable blobs. No matched OpenAI/GitHub/AWS/private-key patterns, actual dotenv files or PDF/key bundle paths. Blank .env.example and server-only configuration were reviewed; client-side/public keys were not introduced. Browser records remain local; exported QA-only JSON was not committed. This scan cannot guarantee the absence of all confidential prose or unknown key formats. Git commit author names/emails are metadata and require owner awareness before public history exposure.

See [submission evidence](evidence/submission-validation.json). Code and history are preserved privately; no public GitHub access, recorded video, participant eligibility or Devpost posting is claimed.


## GitHub-hosted application validation

The workflow for exact application commit74460e0a086ee5ba9e6f5a9d293a5e20b67cfdc9 completed with conclusion success: https://github.com/ddang-mok/whylab-ai/actions/runs/46128459220 . This verifies the reported workflow conclusion; local203/135/9 counts are independent evidence and are not invented remote log counts.
