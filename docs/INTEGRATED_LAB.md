# Integrated electronics laboratory

## Routes and learning contract

`/lab/experiments` lists RC Low-pass and DC Ohm's Law. Each `/lab/experiments/[id]` workspace follows learn → predict → configure → run → analyze → reflect. Configuration can be inspected/corrected at any time; an actual run requires finite numeric predictions, a written reason and explicit confirmation for the current physical conditions.

Physical edits invalidate the prediction confirmation. Measurement/display edits retain the physical prediction, but all configuration edits invalidate the old run. Editing predictions also invalidates the run. Run configuration and prediction are cloned and timestamped, so analysis and reflection never silently combine stale observations with new settings. Reflection requires four self-authored fields and records a real run, not AI assessment.

Each experiment persists its current phase, configuration, prediction, run snapshot and reflection draft under `whylab.experiments.v1.<id>`. Results are recomputed deterministically from snapshots rather than saved as unexplained measurements. Unsupported, malformed or invalid stored configurations recover to default state within that namespace. Existing safety and bench/learning namespaces are untouched. Saving reflection adds a self-reflection and exact experiment ID to the existing learning store; duplicate save is disabled for that run. Prior saved self-reflections are retained when starting another run. No server or AI transmission is performed.

## Six simulation layers

1. **Circuit physics** (`circuits.ts`): complex RC transfer functions and theoretical constants.
2. **Signal source** (`source.ts`, shared `generatorSource`): ideal sinusoidal Thevenin voltage, output state, offset and reference interpretation. The source helper is factored out of the existing bench without its resistive-load assumption.
3. **Load** (`loads.ts`): infinite observer or explicit resistive probe input at each RC node. DC uses the selected resistor and shared supply model.
4. **Instrument configuration** (`types.ts`, `run.ts`): source/circuit/settings plus validity and physical-key boundaries. Teaching bounds are not manufacturer limits.
5. **Acquisition/display** (`acquisition.ts`): probe ratio, ideal AC/DC coupling, phase-aware trigger crossing, and time/voltage viewport transforms.
6. **Measurement** (shared `signalMetrics`, `meterReading` orchestrated by `run.ts`): analytical full-period quantities or virtual DMM function/terminal/range/quantization.

## RC equations and nodes

R is series between input node A and output node B. C is shunt from B to the virtual circuit reference. Source resistance Rs precedes A. Rin and Rout model independent probe resistance at A and B. No wiring instructions or protective earth topology are implied by the virtual diagram.

Unloaded, ideal-source reference:

```
tau = R C
fc = 1 / (2 pi R C)
Hout/in = 1 / (1 + j omega R C)
|H| = 1 / sqrt(1 + (omega R C)^2)
phase = -atan(omega R C)
```

Finite-load source-to-output transfer uses conductances Gin = 1/Rin and Gout = 1/Rout:

```
A = (1 + Rs Gin)(1 + R Gout) + Rs Gout
B = omega C ((1 + Rs Gin) R + Rs)
Hout/source = 1 / (A + j B)
Hin/source = Hout/source (1 + R Gout + j omega R C)
Hout/in = 1 / (1 + R Gout + j omega R C)
```

Thus source impedance changes the input node but does not necessarily change output/input gain. Output probe resistance can change that gain. The DC offset uses the same network evaluated at zero frequency; the AC sine uses its complex magnitude and phase. No discrepancy or noise is injected. With infinite loads and zero Rs, theory and observations match to floating-point precision.

The plotted response compares ideal and loaded **RC-input-referenced gain**, not source-referenced gain. It is an analytical curve beyond the operated source frequency and does not claim hardware sweep capability. Theory tau/fc describe the ideal RC; the loaded network's pole/gain may differ.

## Acquisition semantics

The actual probe ratio sets attenuation and, if finite loading is enabled, tip resistance (1 MΩ or ideal 10 MΩ). Configured ratio corrects readings only. Both channels share the selected ratio, so a common ratio error changes their Vpp readings while canceling in output/input gain. DC coupling retains each node's DC value; ideal AC coupling removes it. No filter corner/bandwidth/capacitance compensation is modeled.

Trigger source selects RC input or output. Crossing time is corrected for the actual complex phase. Missing crossings use explicitly labelled free-running display. Volts/div and position affect coordinates only; time/div and horizontal position affect the window only. Full-period frequency, Vpp, RMS and phase are independent of viewport clipping. With source OFF, observed gain and phase are unavailable, not fabricated zero measurements of a transfer function.

## DC semantics

Ideal ON prediction uses Vset and Vset/R. Actual source follows I = min(Vset/R, Ilimit), V = IR, preserving Ohm's law in CV and CC. OFF gives zero ideal steady-state output. Shared supply constraints remain arbitrary teaching limits. The DMM reads the same physical voltage/current through its configured function, virtual terminal and range. Wrong terminals/overrange block the measurement without changing the physical circuit; this is an explicit simplified educational model, not the actual effects of miswiring a meter. DMM burden/loading, real fuse behavior and accuracy are not modeled.

## Bounds and limitations

R: 100–10,000 Ω; C: 10–10,000 nF; source: sine, 10–1000 Hz, 0.1–10 Vpp, −5…5 V offset with |offset| + Vpp/2 ≤ 5 V; source model 0 or arbitrary 50 Ω. Scope uses the prior teaching-profile ranges. DC uses 0–12 V, 0–0.5 A and the shared power-budget guard. Every bound is pedagogical, not a verified reference-model specification.

Linear steady state only: no transient integration, component tolerance, noise, dielectric effects, nonlinear loading, real acquisition/sampling, grounding paths or hardware safety validation. Official manufacturer verification remains pending from Phase 3; no new authentic hardware claims are introduced. All circuit connections remain virtual.

## Scientific validation

Tests check the exact cutoff (1/sqrt(2), −45°, −3.0103 dB), tau, low/high frequency limits, independent complex KCL at both loaded nodes, a separate DC resistive divider, phase-aware triggering, display invariance, causal source/probe loading, common probe error cancellation, OFF observability, V=IR in CV/CC/OFF, correct/incorrect DMM configurations, prediction invalidation and snapshot resume. Numeric zero comparisons use tolerances because IEEE-754 signed zero/roundoff does not imply a physical discrepancy.
