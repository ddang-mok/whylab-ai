# Submission readiness — WhyLab AI

Updated 2026-11-28 (Asia/Seoul). **Technical offline MVP: usable with documented limits. Submission package: NOT READY for final submission yet.** No Devpost submission, public visibility change or video upload is claimed.

## Deadline and controlling sources

Deadline: **2026-11-29 08:00 KST**, equivalent to **2026-11-28 15:00 PST**. Public source access, a project description, both disclosures, a 2–4 minute demonstration and participant information are required. Live AI and a hosted web app are optional. Verify the linked rules immediately before submitting. [Official rules](https://global-ai-builders-challenge.devpost.com/rules) · [Event page](https://global-ai-builders-challenge.devpost.com/).

## Must finish before submitting

| Requirement | State | Action |
|---|---|---|
| Complete public GitHub source | BLOCKED / owner action | Source is preserved in private `submission/offline-mvp-20261128`; owner will change visibility directly, then verify logged-out access to this branch. Do not submit initial `main` as the finished app. |
| README and reproducible setup | PASS, drafted | Follow README; Node24/npm11, offline needs no key. Default local Windows Turbopack failure is documented; webpack build passed. |
| Devpost description | PASS, draft only | Use DEVPOST_SUBMISSION.md; owner reviews and completes personal facts before posting. |
| AI/development disclosures | PASS, drafts only | Facts and unknowns are explicit. Owner must confirm pre-existing work, contributions and human review. |
| Actual demo video and playable URL | NOT TESTED | Record the 3:30 script; upload to YouTube/Vimeo, allow embedding, verify while logged out, paste final URL. Script is not a video. |
| Participant eligibility, team roster and private form | NOT TESTED / owner deferred | Owner completes these later; do not infer eligibility or publish contact information. |
| Final commit recorded | Application PASS; final documentation revision pending | Application `74460e0a086ee5ba9e6f5a9d293a5e20b67cfdc9` is pushed. The final full submission SHA is recorded in the external release manifest after the documentation commit exists. |

## Technical acceptance

| Area | State | Evidence and limits |
|---|---|---|
| Existing functionality regression | PASS locally | 203 unit tests/29 files; 135 Chromium browser tests, no skips/flaky/failures. |
| Original PDF01/PDF02 | PASS for upload/manual review | Exact size/hash; 8 language/viewport cases plus actual offline API case = 9 extra passes. Files unchanged and not committed. |
| Automatic vision/component/node recognition | BLOCKED | No successful provider call; manually transcribed topology is not AI recognition. |
| Normal/short circuit distinction | PASS, manual topology | Normal RC simulates; original PDF02 W1 joins Vout to GND and blocks normal RC. No fault waveform invented. |
| Embedded PDF display | FAIL in tested browser modes | Blank iframe in controlled captures. Show original in a separate PDF reader during the demo. Do not advertise universal inline PDF rendering. |
| Breadboard/physics/instruments | PASS locally | Imported normal board, node checks, 100Hz RC results; existing suites cover source/probe/display effects and instrument guidance. Generic teaching profiles only. |
| Memory note defect | PASS, fixed | Original notes now shown; saved text/value/origin survives reload and language change, including on new Preview. |
| Vercel deployment | PASS control plane and authenticated smoke | Ready deployment, exact application SHA observed; anonymous HTTP302 means public access BLOCKED. No production promotion. |
| Live AI | BLOCKED | Offline session and503 gates observed; no credentials enabled and no live quality/accuracy claim. |
| Secret-pattern scan | PASS within stated scope | 20 commits/5 heads/532 blobs, zero recognized key patterns/sensitive file paths. Not a confidentiality certificate; Git author metadata becomes public with history. |

## Submission positioning

Submit as a bilingual, deterministic, offline electrical-lab learning MVP with AI-assisted development. Do not claim autonomous schematic recognition, live AI tutoring, real equipment acquisition, calibration or manufacturer-verified operation. Optional hosting/AI limitations do not replace the mandatory public source/video requirements.

Known PDF rendering failure must remain visible in the limitations. The alternative recording workflow must show the actual original file and actual app operations; no regenerated substitute, fake result or unlabeled accelerated typing. There is no empirical user study or measured learning-outcome improvement.

## Final owner checklist

- Confirm eligibility/roster/private participant form and any pre-event assets (deferred, not verified).
- Review code diff, six documents and final application behavior personally; agent-run tests are not evidence of human review.
- Make source publicly readable; confirm full source branch and README from a logged-out browser.
- Record actual 2–4 minute video, identify manual/offline/simulated work, and check video embedding and logged-out playback.
- Enter the five-question description, both disclosures and correct links; submit before the deadline.

See [FINAL_VALIDATION.md](FINAL_VALIDATION.md) and [sanitized evidence](evidence/submission-validation.json).

## Final GitHub publication preparation — 2026-11-29

The owner will change visibility directly. No repository visibility, default-branch or main-history setting was changed by the agent.

- Source: all238 expected project files are present, including runtime code, lockfile, configuration, tests, six submission documents and .env.example. No original PDFs, actual dotenv files, node_modules, builds, hosting bindings, test captures or temporary deliverables are included.
- Main comparison: main is the initial2-file snapshot. At1e45e4c, the submission branch was20 commits ahead and0 behind. Follow-up preparation commits preserve that ancestry; final branch/commit proof is in the external release manifest. Use the exact submission-branch URL or make it the default before giving judges the repository root.
- Final fresh checks: all recorded script exits0;203 unit tests passed; webpack production build passed. The full local browser suite was rerun with authorized originals: **144 passed,0 failed,0 skipped,0 flaky**. Duration 7.74minutes. This combines the existing135 and9 original-input/API cases in one actual run.
- Final production src files are byte-identical to application commit74460e0; later changes are documentation, test/validation support and ignore rules. No features or scientific values were changed to pass checks.
- History/security:545 unique reachable blobs through the documentation commit were checked, extending the earlier20-commit/532-blob audit. No known key/private-key/credential-assignment patterns. Two email-like strings were classified as intentional test userinfo/URL cases. Git author names/emails remain normal history metadata; no history rewrite was performed.
- Built client JavaScript: 61 files scanned, no matched key patterns. Current source snapshot was scanned too. These are bounded scans, not a guarantee about unknown formats or all private prose.
- .gitignore behavior was executed against exact NUL-delimited paths: actual dotenv files, .vercel, node_modules, .next, private PDF names, outputs/work/test reports were ignored; .env.example, package-lock.json and src/app/page.tsx remained included. The example has blank credentials and offline defaults.
- Remaining release limits remain explicit: embedded PDF viewer FAIL in controlled modes; live AI BLOCKED; anonymous Preview BLOCKED by authentication; no physical measurements or manufacturer-verified device operation. These are not hidden by passing local tests.

Publication assessment: no blocking secret or missing required source file was found in the reviewed scope. The code snapshot is prepared for owner-managed public access. This is not full hackathon-submission completion: the owner deferred personal/eligibility facts and still needs an actual video URL and Devpost posting. No such completion is claimed.
