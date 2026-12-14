<!-- Current development is GitHub/local only. Deployment references below are historical evidence, not active instructions. Retired deployment URLs have been removed. -->

# Devpost project description — reviewable draft

**Title:** WhyLab AI — Understand the Experiment Before the Equipment

**Tagline:** A Korean/English electrical-lab learning workspace connecting reviewed circuits, deterministic virtual experiments and evidence-based reflection.

This is draft text for the five official project-description topics, not a submitted Devpost page. Replace the owner-only fields at the end before posting. Public source/video requirements and any personal eligibility decisions remain pending.

## 1. Who is it for, and why use it?

WhyLab AI is designed for university electrical and electronics students preparing for a lab. A learner can copy the appearance of a circuit and still misunderstand which terminals share a node, what a source setting means, or why a measured-looking number changes. The project gives those questions a practical sequence: identify a circuit, predict an outcome, configure a virtual experiment, compare the modeled result and explain the evidence.

The intended benefit is rehearsal with explicit assumptions before touching real equipment. This is a design goal, not a measured improvement in student achievement; no participant study has been completed. It does not certify wiring or authorize a physical experiment.

## 2. What was built or improved during the event?

The inspected repository history contains implementation commits dated November23–28,2026. It includes safety learning, four generic virtual instruments, RC/DC learning journeys, causal troubleshooting, breadboard node validation, bilingual UI, reviewed circuit import, local lab memory and learning reports. The final reliability fix makes saved observation notes visible again without changing the original text or storage contract.

Concrete evidence is linked in the [development disclosure](DEVELOPMENT_DISCLOSURE.md): reviewed circuit/memory implementation `a33ab91`, localization/accessibility `62905b9`/`eeec9fe`, and observation-note fix `74460e0`. Git timestamps are repository evidence, not independent proof of when ideas or all assets were first created. The participant must confirm any pre-event work and personal/team contributions before submitting.

## 3. How was AI used?

**In the submitted app:** live AI is unavailable in the tested offline release. Server-side OpenAI tutoring/vision adapters and validation contracts exist, but there is no authenticated successful provider response for this submission. PDF inputs are reviewed and entered manually; their values are not automatically recognized. The deterministic engine computes the circuit and refuses unsupported/shorted topology. Offline reflection prompts are explicitly labeled and must not be described as generated live model output.

**During development:** Codex assisted with implementation review, a memory-display correction, test construction, original-file validation and submission drafting. The agent executed203 unit tests,135 existing browser tests and9 additional original-PDF/API checks. A concrete retained change is showing the original selected-record notes as escaped text using the existing locale label, with regression assertions after save, language change and reload. These are machine-run checks; the participant's personal review remains to be completed. No outside AI-quality benchmark or human review is invented. See [AI_DISCLOSURE.md](AI_DISCLOSURE.md).

## 4. How can people access it, and what does it achieve?

Source branch: https://github.com/ddang-mok/whylab-ai/tree/submission/offline-mvp-20261128 — **currently private; do not submit until publicly readable.** Use Node24/npm11, npm ci, then the README build/start commands. Offline operation needs no API key or paid service. Original PDFs are private optional test inputs, supplied through WHYLAB_ORIGINAL_PDF_DIR; they are not part of the repository. Browser data is local to an origin and does not automatically move between localhost and previews.

Optional Preview: [retired deployment URL] — authenticated smoke-tested, anonymous access currently redirects to Vercel login. A hosted app is not required; the actual local project can be demonstrated instead. Do not present this URL as publicly open without rechecking.

| Demonstrated task | Expected and observed result |
|---|---|
| Original PDF01, manually confirmed normal RC | At100Hz and2Vpp: gain0.846733,phase−32.1419°,Vout1.693466Vpp; source=ideal simulation |
| Original PDF02 with manual W1 Vout→GND | Detect joined output/reference and capacitor bypass; block normal RC result |
| Imported board | Review prepared placement, nodes and virtual probes; run the same supported ideal model |
| Memory | Record1.693466V as simulation, retain original bilingual notes, reload/switch language/filter/export |

Local test evidence:203 unit tests/29 files,135 existing browser checks,9 additional original-file/API checks; all executed passes with no skipped cases in those runs. Tested layouts include390/768/1440px in the main regression suite. The report distinguishes mock provider tests, manual review and actual HTTP responses. No percentage AI-recognition accuracy or real-equipment performance is claimed.

## 5. What are the limits and failure behavior?

- Embedded PDF display was blank in tested controlled browsers; use a separate original PDF reader during recording. Upload/manual review and source-hash verification still passed.
- Live AI remains blocked. Offline503 behavior is tested, not a successful inference. Vercel deliberately fails closed because the current quotas are process-local.
- Unknown values/ambiguous topology require explicit review. W1/invalid connections block normal RC; editing invalidates stale numerical results and board handoff.
- Virtual readings are mathematical simulations. Instrument models are generic educational profiles, not verified manufacturer operation. No real equipment/SCPI, calibration certification, live mains guidance or actual student safety approval.
- Windows Turbopack build failed locally; the webpack production build passed. Vercel built the application revision successfully, but the current Preview requires authentication.
- No empirical user study, learning-outcome claim, physical data validation or universally supported browser/device result.

## Links and owner-only fields to complete

- Final public source URL and exact submission commit: **pending public access/final documentation commit**.
- 2–4min actual demonstration URL: **pending recording and YouTube/Vimeo upload**.
- Complete team roster, eligibility and participant form: **owner deferred; not verified**.
- Pre-event work and named personal/team contribution confirmation: **owner deferred**.
- Personal review of AI-created work and third-party/sponsor tools actually used: **owner to confirm**. No sponsor tool use is asserted from absent evidence.

Attach [development disclosure](DEVELOPMENT_DISCLOSURE.md), [AI disclosure](AI_DISCLOSURE.md), [validation](FINAL_VALIDATION.md) and [readiness](SUBMISSION_READINESS.md). Do not copy unresolved owner-only fields as completed achievements.
