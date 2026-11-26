# Breadboard Tutor and Pre-Lab Preview

## Breadboard Tutor — `/lab/breadboard`

The user-provided photograph informed the **two stacked horizontal boards**, outside rails and central rails. No original photograph or private document is committed. Each teaching board has 63 columns with a–e and f–j five-hole groups. A/B boards, the centre channel, top/bottom rails and positive/negative rail labels are separate. **The 63-column count and rail break between columns 31–32 are explicit teaching assumptions, not verified continuity of the photographed hardware.** Real board wiring needs its own documentation and instructor review.

A deterministic union-find model merges jumper wires and closed two-terminal SPST contacts only. Resistors, capacitors, source and probe terminals do not become ideal wires. Markers label input/output/reference; they never generate voltage. Endpoint occupancy prevents physically stacking multiple terminals in one hole. Cross-board wires work electrically and are identified in the endpoint list; line overlays are drawn within each individual board.

The five-stage learner flow is node identification → R/C assembly → virtual source → probes → personal explanation/model comparison. Hints reveal concepts progressively, not a prescribed set of hole coordinates. Checks explain same-node placement, open paths, bypass shorts, isolated reference-rail segments, reversed source/probe reference positions and LED polarity relative to the lesson's nodes. Node highlighting reveals electrically connected holes. Removing parts, changing a contact or placement invalidates displayed numerical results.

The polished numerical activity is **one 1 kΩ series R, one 1 μF nonpolar shunt C**, one 2 Vpp sinusoidal virtual source and two virtual probes. The source signal goes to IN; both probes reference the same GND; CH1 observes IN and CH2 observes OUT. A complete validated topology and a student-written explanation are required before calculations are available. The existing pure `rcTransfer` function supplies:

- H(jω) = 1/(1+jωRC)
- fc = 1/(2πRC), τ = RC
- |H| = 1/√(1+(ωRC)²), phase = −atan(ωRC)

Assumptions: ideal wires/components, zero-ohm source, nonloading probes, sinusoidal steady state; no parasitics, contact resistance, LED current model or four-pin physical button layout. LED and simplified SPST placement are functional topology exercises; they are explicitly excluded from the RC numerical model. This is a bounded RC topology validator, not a general netlist solver. Actual oscilloscope ground connections and device ratings are not simulated or certified. The integrated RC lab remains available for explicit source/probe loading models.

Versioned local state is isolated in `whylab.breadboard.v1`. Only validated schema/unique terminal occupancy restores. Board state, explanation, stage and hint progression persist; computed observations are recomputed and are not falsely restored as measured hardware results.

## Pre-Lab Preview — `/prelab`

Accepts PDF, PNG, JPEG and WebP up to **2 MiB**. Upload bytes remain browser-local until an authenticated learner explicitly consents and requests online analysis. PDF preview uses the browser's own viewer. Images display as the original upload, never an annotated or verified reconstruction. SVG, empty/oversize files and unsupported MIME types are rejected. The server independently checks bounded request bytes, strict schema, canonical base64 and file signatures. It does not claim to be an antivirus or full PDF parser.

Two honest modes:

1. **Student direct observation:** available without credentials. The learner selects a circuit hypothesis and writes observations; deterministic educational guidance is provided. No OCR, image recognition or automatic extraction runs in this mode.
2. **Online AI visual inference:** optional server-only OpenAI Responses request after provisioned account authentication, CSRF/origin checks and explicit consent. The file and notes are untrusted inputs. Structured output is restricted to supported circuit/component candidates, numeric visible markings, candidate-node-label flags, structured unverified node/terminal/wire topology, uncertainty, high-energy concern and question IDs. Arbitrary operating instructions, specifications and fabricated measurements cannot be rendered by this contract. Output is schema-validated; provider/rate/invalid-output failures show an error and produce no made-up analysis.

The adapter requests inspection of the first PDF page; **the entire original PDF is transmitted**, and no programmatic page extraction is claimed. Use a simple single-page, single-circuit document. Encrypted, complex or multipage documents may fail or remain ambiguous. Provider interpretation is not reliable OCR or electrical continuity verification, even when an output flag is confident. A breadboard image cannot prove hidden connections, values, protective earth integrity or ratings.

Supported educational hypotheses: RC low-pass, resistor divider, LED plus resistor, DC source plus resistive load; unknown is a first-class result. Expected behavior, equations, equipment candidates, virtual measurement points and follow-up questions come from a reviewed fixed catalogue. Numeric markings are observations requiring confirmation, never verified specifications or measurements. No numerical circuit simulation is performed directly from an inferred value. The new connectivity review requires correction of unknowns, explicit student review and deterministic supported-topology validation before passing confirmed SI values to the existing RC model.

Known mains/high-energy keywords in learner notes and the provider concern flag trigger deterministic instructor-review messaging. All results retain rating/reference/stored-energy cautions. These rules cannot identify every hazard. No result grants equipment approval or provides live mains instructions, wiring procedures or protective-earth bypass advice.

Learners compare the hypothesis and missing-information questions before opening RC Breadboard Tutor or the RC/DC virtual experiments. Divider and LED guidance explicitly says dedicated simulators are not implemented. Unverified uploads never become trusted tutor context: the student runs an actual deterministic virtual experiment before using its recorded data in `/reflection/tutor`.

## Configuration and privacy

Reuse the authenticated tutor configuration from `.env.example` and `SOCRATIC_TUTOR.md`. `OPENAI_VISION_MODEL` optionally selects a Responses model with image/PDF and strict-schema support; otherwise `OPENAI_MODEL` / `gpt-4.1-mini` is used. No new client credential or public secret is introduced. Online mode is not enabled automatically.

The inline upload goes to `/api/tutor/prelab` so the existing HttpOnly cookie path and signed/CSRF-protected identity apply. Account/global quotas are shared with reflection requests; an additional per-address preview quota applies. Requests are bounded below three MB, below the common 4.5 MB serverless request ceiling. Provider calls have a 20-second timeout, no automatic retries and `store:false`. Application code does not store uploaded files or inference results on the server; provider data policies still apply. Avoid confidential documents or identifying information. The existing process-memory limiter remains unsuitable for distributed/serverless online deployment without a shared limiter.

Actual credentialed image/PDF provider calls remain **unverified in this environment**. Unit and browser tests use explicit provider/network mocks. Configuring a model/key is not evidence of working live analysis.

## Audit clarifications (2026-11-25)

The browser checks the first 12 bytes against the declared PDF/PNG/JPEG/WebP container signature before creating a preview; the server repeats the same MIME-specific check after bounded canonical base64 validation. Browser image decode failures clear the preview and report a recoverable localized error. The server signature check is not a full image decoder, PDF parser, malware scan, or extraction guarantee. 120 V and 240 V descriptions join the recognized nominal-mains caution cases; absence of a recognized description still gives no equipment-use permission.

Wiring diagnostics can highlight related modeled nets using the current issue anchors. This does not propose exact component coordinates or verify physical wiring. Missing unassigned nodes cannot be highlighted until the learner assigns them. Diagnostic highlighting is transient and clears on edits; prior board storage is unchanged.

## Reviewed circuit import

Pre-Lab Preview now provides node/component/source correction and deterministic connectivity validation. It shares the ideal-conductor connectivity core with Breadboard Tutor and calls the existing RC engine for supported reviewed circuits. Shorts and unsupported graphs block normal output. Optional draft storage is isolated and file-hash-bound; previous workspaces and archives are not overwritten. Real online recognition remains unavailable in the current validated environment. See [circuit import architecture, actual-file tests and limitations](CIRCUIT_IMPORT_VALIDATION.md).
