# Measurement investigation system

## Working learning scenarios

`/lab/troubleshooting` provides eight cases under `/case-01` through `/case-08`. Learner-facing titles describe symptoms rather than naming the answer.

| Case | Modeled cause | Controlled variable | Distinction |
| --- | --- | --- | --- |
| 01 | Actual 10:1 probe with 1× display compensation | Configured ratio | Physical voltage unchanged; voltage readings scale; common error may cancel in gain |
| 02 | 50 Ω reference interpreted as a target for an actual RC load | Load reference | Physical source amplitude changes in the teaching model; frequency and input-referenced transfer need not change |
| 03 | Small V/div, clipped viewport | V/div | Display height/clipping changes; physical voltage and whole-period measurements do not |
| 04 | Short Time/div window | Time/div | Period in divisions changes; actual frequency does not |
| 05 | Trigger threshold outside signal extrema | Trigger level | Detection/acquisition reference changes; waveform does not disappear |
| 06 | Current limit below required load current | Current limit | Actual voltage/current change under CV/CC while V=IR remains valid |
| 07 | DC-excluded AC measurement of a DC circuit | DMM function | DCV and ACV measure different components; DCI with unchanged VΩ terminal is blocked, never fabricated |
| 08 | Fixed R +5%, C +10% versus nominal R/C | R deviation or C deviation, one at a time | Actual components enter the circuit equations, affecting time constant/cutoff/gain before measurement |

All observations use the existing `runRC` / `runDC` pipeline. Field summaries, screen-div values and warnings are derived from model outputs and settings. No result offset, injected error or stochastic noise is used. Repeating a parameter history reproduces the same outputs, so no random seed is needed. Case 08 percentages are educational examples, not manufacturer tolerances or a statistical distribution.

## Pedagogy and disclosure

The six stages are predict → observe → compare → hypothesize → investigate → reflect. Numerical results and mechanism explanations are absent from the initial prediction screen. The initial prediction and reason become read-only after observation. Initial hypothesis and reason are frozen when investigation begins; working hypotheses may be revised without overwriting the first explanation.

Comparison separates physical signal, reading and screen quantities. It shows whether fields agree with an explicitly configured reference teaching model; it does not grade free-text predictions. Learners can request three increasingly specific hints. Hint progress persists, and the strongest hint is revealed only on request.

Each experiment edits one allowlisted parameter from the current state. Its parent state is the preceding test, so tolerance tests may change R and then C while preserving a clear single-variable contrast per step. Unchanged values cannot be recorded as new experiments. History records variable/value, hypothesis/reason and time; observations are recomputed, not stored as arbitrary measurements.

The model-information button reveals relevant configured quantities. They are simulation conditions, not real device inspection. A conclusion requires this information check and at least one valid, distinguishable primary observation. A null/blocked DMM reading is not zero and does not establish contrast. Unchanged trigger outcomes similarly do not support a causal conclusion just because a control moved.

## Bounded evidence checks

Conclusion feedback compares:
1. At least one allowed single-variable test with a meaningful initial-versus-test primary observable change.
2. Explicit inspection of model conditions.
3. Selected cause category and support/reject/inconclusive judgment.

It **does not assess the scientific correctness of free-form prose** or claim AI evaluation. Reason, evidence and conclusion are student-authored records. Inconclusive or inconsistent explanations are retained and can be revised. Mechanistic explanation and alternative-hypothesis limitations become available after a conclusion attempt. A prior evidence-consistent conclusion remains part of the historical record even if later reasoning changes.

## Storage and integrity

Namespace: `whylab.investigations.v1.<case-id>`. Stores initial prediction/reason, initial/working hypothesis, staged unlocks, information/hint status, test history and conclusion revisions. Historical attempts include test count and inspected status so evaluation is recomputed against evidence available at that time, not later tests. Decoder rejects out-of-range variables, no-op trials, missing prior stages and forged outcome metadata. Unsupported/corrupt records recover within this namespace; existing learning data is untouched.

Maximum 100 tests and 100 conclusion attempts per case, with explicit UI limits and no silent history truncation. Storage errors are shown. Records are local; they are not sent to instructors or AI, and they do not certify equipment safety.

## Scientific boundaries

Inherited ideal linear steady-state models, whole-period analytic measurements, ideal probe compensation, mean-removal AC coupling and display clipping apply. The load-reference reinterpretation is an explicit teaching rule, not verified actual-instrument setting retention. Finite bandwidth, acquisition noise/aliasing, real component distributions, fuse/protection behavior and real hardware are not modeled. Model-specific official verification remains pending from earlier phases.
