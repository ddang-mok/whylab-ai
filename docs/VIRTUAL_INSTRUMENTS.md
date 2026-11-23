# Virtual instrument models and scope

## Evidence boundary

`/lab/instruments` operates four **generic teaching instruments**, not authentic emulations of E36312A, DSOX1204G, 34461A or 33512B. Official source access still fails with managed CONNECT 403 and the technical registry has 0 verified facts. `hardwareReadiness` reports missing evidence and always leaves manufacturer reproduction unavailable; there is no implemented verified per-channel/total hardware profile yet. The teaching bounds below are arbitrary, tested educational constraints and must not be cited as manufacturer limits. Completing Phase 5's verified-hardware requirements remains blocked by Phase 3 document verification.

The 1 MΩ scope input is the user-provided project constraint, still pending official-document verification. It has no native 50 Ω selector. The generator's fixed 50 Ω source resistance and 50 Ω display load reference are separate teaching assumptions, never a scope input setting.

## Physical, measurement and display layers

All calculations live in `src/lib/virtual-instruments/models.ts`; React renders outputs and changes model inputs. `src/components/virtual-instruments.tsx` supplies four panels with shared state. Pure functions are deterministic; no LLM supplies measurements.

### DC Power Supply

Two arbitrary teaching channels, each with voltage, current limit, output state and resistance. OFF → zero ideal steady-state output. ON → I = min(Vset/R, Ilimit), V = IR. CV when the requested load current fits the limit; CC otherwise. Readbacks are calculated independently of the setpoints.

Bounds: 0–12 V, 0–0.5 A, positive virtual resistance. Computed channel power above 3 W or aggregate above 4 W blocks output calculation with an explicit error and no stale readings. It does not emulate a particular instrument's protection/trip/dynamic power-sharing behavior. UI and model use two channels only as a teaching abstraction.

### Function Generator

Two independent sine/square (ideal 50% duty) channels. Frequency 10–1000 Hz; entered Vpp 0.1–10 V; offset −5…5 V; joint reference constraint |offset| + Vpp/2 ≤ 5 V. Output disable gives zero. These are pedagogical limits.

The model treats entered Vpp/offset as a target at the chosen reference. High-Z uses that open-circuit target; 50 Ω reference doubles it to obtain the open-circuit source. Changing reference reinterprets the entered values, which may differ from actual hardware's setting-retention semantics. A fixed 50 Ω Thevenin source drives the parallel combination of the virtual load resistor and the selected ideal probe input. Loaded voltage is source voltage × RloadEffective/(50 + RloadEffective). Reference selection does not alter physical source impedance.

Preview: ten periods, 2 V/div, with open-circuit source and loaded-output traces. Source/load values and offset affect physical signals; frequency changes the time axis and frequency/period readings. Ideal square waves have no rise-time/bandwidth model.

### Oscilloscope

CH1/CH2 observe the corresponding source. Fixed scope resistance 1 MΩ; ideal 10:1 probe increases tip resistance to 10 MΩ and attenuates by 10. Correct configured ratio compensates it; mismatch produces a deterministic measurement-scale error. No capacitance, bandwidth or compensation response is simulated.

Coupling DC retains the signal mean; ideal AC removes mean only, without a real high-pass response. Trigger source, level and slope select an ideal crossing. A threshold not crossed or zero AC amplitude yields a clearly labelled free-running fallback, not a fabricated trigger. For square waves the level must be strictly between extrema.

Volts/div and vertical position transform coordinates only. Time/div and horizontal position transform the visible time window only. Readouts use full-period analytical measurements before viewport scaling/clipping: Vpp = 2A; sine AC RMS = A/√2; square AC RMS = A; mean = offset; DC-included RMS = hypot(AC RMS, offset). No oscillation → no frequency/period reading. The physical loaded Vpp is also shown separately from the probe/coupling measurement model.

Finite plotted samples are not an authentic hardware acquisition model and do not demonstrate sampling/aliasing/accuracy specifications. The source-open-circuit input trace and measured-output trace have explicit labels.

### Digital Multimeter

Select a generator load, power-supply load or independent passive resistor. DC voltage/current use mean; AC voltage/current use DC-excluded true RMS. Current is the selected resistor-branch voltage divided by resistance. No burden voltage, extra DMM loading, integration-time or frequency-response behavior is included.

Virtual terminals must match function: VΩ for voltage/2-wire resistance, A for current, conceptual 4W sensing for four-wire resistance. Mismatch blocks readings and explains the risk. Any selected active source or extra stored-energy condition blocks resistance readings. Passive resistor is an explicit unpowered learning scenario.

Two-wire resistance = R + 2Rlead; ideal four-wire = R. Lead resistance remains displayed in the four-wire lesson to show what the ideal model removes. Auto/manual ranges use arbitrary 10,000-count quantization; overrange gives OL. This is not the 34461A resolution, accuracy, fuse or CAT model. No physical connection instructions are given.

## Verification and acceptance status

Every available teaching control has a physical, measurement or display effect checked by unit and/or browser tests. Disabled output still permits setpoint edits for the next enable; an invalid combined setting blocks calculation rather than silently clipping. Channel settings persist while switching panels during the session; new page loads reset the bench. Existing saved learning/experiment/reflection state is untouched.

Remaining required before authentic reference-model emulation: official manual retrieval and exact source attribution; verified channel count; per-channel conditioned limits; shared power constraints; waveform/mode/option applicability; input/probe/connector safety limits; verified range/resolution behavior. Do not enable manufacturer reproduction merely because all current metadata fields have been filled without a complete verified hardware profile and tests.
