"use client";

import { WaveformSettingsHelp } from "./circuit-understanding";
import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import {
  InstrumentGuide,
  EngineeringTerms,
  controlHelp,
} from "./instrument-guide";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { instruments } from "@/lib/registry";
import {
  teachingProfile,
  hardwareReadiness,
  supplyReadings,
  generatorSignals,
  signalMetrics,
  signalAt,
  scopeView,
  meterReading,
  defaultSupplies,
  defaultGenerators,
  defaultScope,
  type ScopeChannel,
  type Trigger,
  type MeterSettings,
  type Signal,
  type MeterMode,
} from "@/lib/virtual-instruments/models";
function Parameter({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label>
      <LocaleText>{label}</LocaleText>
      <output>
        <LocaleText>{value}</LocaleText>
      </output>
      <LocaleText>
        {controlHelp[label] && (
          <small className="control-help">
            <LocaleText>{controlHelp[label]}</LocaleText>
          </small>
        )}
      </LocaleText>
      <LocaleAttributes>
        <input
          aria-label={label}
          type="range"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </LocaleAttributes>
    </label>
  );
}
function Capture<T>({
  compute,
  children,
}: {
  compute: () => T;
  children: (v: T) => React.ReactNode;
}) {
  try {
    return children(compute());
  } catch (error) {
    return (
      <LocaleAttributes>
        <p role="alert" aria-label={canonical("m0795")} className="notice">
          <LocaleText>
            {error instanceof Error ? error.message : canonical("m0279")}
          </LocaleText>
          <LocaleText>{canonical("m0796")}</LocaleText>
        </p>
      </LocaleAttributes>
    );
  }
}
function Metrics({ metrics }: { metrics: ReturnType<typeof signalMetrics> }) {
  return (
    <dl className="virtual-metrics">
      <div>
        <dt>
          <LocaleText>{canonical("m0797")}</LocaleText>
        </dt>
        <dd data-testid="vpp">
          <LocaleText>{metrics.vpp.toFixed(4)}</LocaleText> V
        </dd>
      </div>
      <div>
        <dt>
          <LocaleText>{canonical("m0798")}</LocaleText>
        </dt>
        <dd data-testid="vrms">
          <LocaleText>{metrics.vrms.toFixed(4)}</LocaleText> V
        </dd>
      </div>
      <div>
        <dt>
          <LocaleText>{canonical("m0799")}</LocaleText>
        </dt>
        <dd data-testid="mean">
          <LocaleText>{metrics.mean.toFixed(4)}</LocaleText> V
        </dd>
      </div>
      <div>
        <dt>
          <LocaleText>{canonical("m0800")}</LocaleText>
        </dt>
        <dd>
          <LocaleText>
            {metrics.frequency === null
              ? canonical("m0801")
              : `${metrics.frequency} Hz`}
          </LocaleText>
        </dd>
      </div>
      <div>
        <dt>
          <LocaleText>{canonical("m0802")}</LocaleText>
        </dt>
        <dd>
          <LocaleText>
            {metrics.period === null
              ? canonical("m0413")
              : `${(metrics.period * 1000).toFixed(3)} ms`}
          </LocaleText>
        </dd>
      </div>
    </dl>
  );
}
function Plot({
  points,
  label,
}: {
  points: {
    timeMs: number;
    input: number;
    output: number;
  }[];
  label: string;
}) {
  return (
    <>
      <LocaleAttributes>
        <div className="virtual-plot" role="img" aria-label={label}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" />
              <XAxis
                type="number"
                dataKey="timeMs"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(n) => Number(n).toFixed(1)}
                unit="ms"
                tick={{
                  fontSize: 10,
                  fill: "var(--muted)",
                }}
              />
              <YAxis
                type="number"
                domain={[-4, 4]}
                allowDataOverflow
                unit="div"
                ticks={[-4, -2, 0, 2, 4]}
                tick={{
                  fontSize: 10,
                  fill: "var(--muted)",
                }}
              />
              <Line
                dataKey="input"
                strokeDasharray="7 4"
                stroke="#9470bd"
                dot={false}
                strokeWidth={1.5}
                isAnimationActive={false}
              />
              <Line
                dataKey="output"
                stroke="var(--accent)"
                dot={false}
                strokeWidth={2}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </LocaleAttributes>
      <p className="caption">
        <LocaleText>{canonical("m0803")}</LocaleText>
      </p>
    </>
  );
}
export function VirtualInstruments() {
  const [interactiveReady, setInteractiveReady] = useState(false);
  useEffect(() => setInteractiveReady(true), []);
  const [tab, setTab] = useState("dc-power-supply");
  const [supplies, setSupplies] = useState(defaultSupplies);
  const [supplyChannel, setSupplyChannel] = useState<0 | 1>(0);
  const [generators, setGenerators] = useState(defaultGenerators);
  const [generatorChannel, setGeneratorChannel] = useState<0 | 1>(0);
  const [scopes, setScopes] = useState<ScopeChannel[]>([
    {
      ...defaultScope,
    },
    {
      ...defaultScope,
    },
  ]);
  const [scopeChannel, setScopeChannel] = useState<0 | 1>(0);
  const [trigger, setTrigger] = useState<Trigger>({
    source: 0,
    level: 1,
    slope: "rising",
  });
  const [meter, setMeter] = useState<MeterSettings>({
    mode: "DCV",
    terminal: "VΩ",
    range: "auto",
    wires: 2,
    leadOhm: 1,
    energized: false,
  });
  const [meterSource, setMeterSource] = useState("generator-1");
  const [resistor, setResistor] = useState(1000);
  const supply = supplies[supplyChannel];
  const generator = generators[generatorChannel];
  const scope = scopes[scopeChannel];
  const updateSupply = (patch: Partial<typeof supply>) =>
    setSupplies((s) =>
      s.map((c, i) =>
        i === supplyChannel
          ? {
              ...c,
              ...patch,
            }
          : c,
      ),
    );
  const updateGenerator = (patch: Partial<typeof generator>) =>
    setGenerators((s) =>
      s.map((c, i) =>
        i === generatorChannel
          ? {
              ...c,
              ...patch,
            }
          : c,
      ),
    );
  const updateScope = (patch: Partial<ScopeChannel>) =>
    setScopes((s) =>
      s.map((c, i) =>
        i === scopeChannel
          ? {
              ...c,
              ...patch,
            }
          : c,
      ),
    );
  const readiness = hardwareReadiness(tab);
  function meterInput() {
    if (meterSource === "resistor")
      return {
        signal: {
          shape: "sine",
          frequency: 0,
          peak: 0,
          offset: 0,
        } as Signal,
        resistance: resistor,
        energized: meter.energized,
      };
    const i = meterSource.endsWith("1") ? 0 : 1;
    if (meterSource.startsWith("supply")) {
      const r = supplyReadings(supplies)[i];
      return {
        signal: {
          shape: "sine",
          frequency: 0,
          peak: 0,
          offset: r.voltage,
        } as Signal,
        resistance: supplies[i].loadOhm,
        energized: meter.energized || supplies[i].enabled,
      };
    }
    return {
      signal: generatorSignals(generators[i], scopes[i].actualProbe).loaded,
      resistance: generators[i].loadOhm,
      energized: meter.energized || generators[i].enabled,
    };
  }
  return (
    <fieldset
      className="instrument-readiness"
      disabled={!interactiveReady}
      aria-busy={!interactiveReady}
    >
      <legend className="sr-only">
        <LocaleText>{canonical("qa0041")}</LocaleText>
      </legend>
      <div className="page-label">
        {" "}
        <LocaleText>{canonical("qa0041")}</LocaleText>{" "}
      </div>
      <h1>
        <LocaleText>{canonical("m0804")}</LocaleText>
      </h1>
      <div className="notice">
        <strong>
          <LocaleText>{canonical("m0805")}</LocaleText>
        </strong>
        <p>
          <LocaleText>{canonical("m0806")}</LocaleText>
          <LocaleText> </LocaleText>
          <LocaleText>{readiness.missing.length}</LocaleText>
          <LocaleText>{canonical("m0807")}</LocaleText>
        </p>
        <Link className="text-link" href="/references">
          <LocaleText>{canonical("m0808")}</LocaleText>
        </Link>
        <LocaleText> </LocaleText>·<LocaleText> </LocaleText>
        <Link className="text-link" href="/safety/prelab">
          <LocaleText>{canonical("m0069")}</LocaleText>
        </Link>
      </div>
      <EngineeringTerms />
      <LocaleAttributes>
        <nav className="scenario-tabs" aria-label={canonical("m0809")}>
          <LocaleText>
            {instruments.map((i) => (
              <button
                key={i.id}
                aria-pressed={tab === i.id}
                onClick={() => setTab(i.id)}
              >
                <LocaleText>{i.name}</LocaleText>
              </button>
            ))}
          </LocaleText>
        </nav>
      </LocaleAttributes>
      <LocaleText>
        {tab === "dc-power-supply" && (
          <LocaleAttributes>
            <section aria-label={canonical("m0810")}>
              <h2>DC Power Supply</h2>
              <InstrumentGuide
                id="dc-power-supply"
                settings={canonical("m0811", {
                  p0: supplyChannel + 1,
                  p1: supply.voltage,
                  p2: supply.currentLimit,
                  p3: supply.enabled ? canonical("m0812") : canonical("m0813"),
                })}
              />
              <div className="lab-grid instrument-layout">
                <div className="card instrument-settings">
                  <h3>
                    <LocaleText>{canonical("m0814")}</LocaleText>
                  </h3>
                  <label>
                    <LocaleText>{canonical("m0815")}</LocaleText>
                    <LocaleAttributes>
                      <select
                        aria-label={canonical("m0815")}
                        value={supplyChannel}
                        onChange={(e) =>
                          setSupplyChannel(Number(e.target.value) as 0 | 1)
                        }
                      >
                        <option value="0">
                          <LocaleText>{canonical("m0816")}</LocaleText>
                        </option>
                        <option value="1">
                          <LocaleText>{canonical("m0817")}</LocaleText>
                        </option>
                      </select>
                    </LocaleAttributes>
                  </label>
                  <Parameter
                    label={canonical("m0818")}
                    value={supply.voltage}
                    min={0}
                    max={12}
                    step={0.1}
                    onChange={(v) =>
                      updateSupply({
                        voltage: v,
                      })
                    }
                  />
                  <Parameter
                    label={canonical("m0819")}
                    value={supply.currentLimit}
                    min={0}
                    max={0.5}
                    step={0.001}
                    onChange={(v) =>
                      updateSupply({
                        currentLimit: v,
                      })
                    }
                  />
                  <Parameter
                    label={canonical("m0820")}
                    value={supply.loadOhm}
                    min={1}
                    max={5000}
                    onChange={(v) =>
                      updateSupply({
                        loadOhm: v,
                      })
                    }
                  />
                  <button
                    className="button"
                    aria-pressed={supply.enabled}
                    onClick={() =>
                      updateSupply({
                        enabled: !supply.enabled,
                      })
                    }
                  >
                    <LocaleText>{canonical("m0821")}</LocaleText>
                    <LocaleText>{supply.enabled ? "ON" : "OFF"}</LocaleText>
                  </button>
                </div>
                <div className="card instrument-reading">
                  <h3>
                    <LocaleText>{canonical("m0822")}</LocaleText>
                  </h3>
                  <Capture compute={() => supplyReadings(supplies)}>
                    {(r) => (
                      <>
                        <span className="eyebrow">
                          {" "}
                          <LocaleText>{canonical("qa0042")}</LocaleText>{" "}
                          <LocaleText>{supplyChannel + 1}</LocaleText>
                        </span>
                        <dl className="virtual-metrics">
                          <div>
                            <dt>
                              <LocaleText>{canonical("m0823")}</LocaleText>
                            </dt>
                            <dd data-testid="supply-voltage">
                              <LocaleText>
                                {r[supplyChannel].voltage.toFixed(4)}
                              </LocaleText>{" "}
                              V
                            </dd>
                          </div>
                          <div>
                            <dt>
                              <LocaleText>{canonical("m0824")}</LocaleText>
                            </dt>
                            <dd data-testid="supply-current">
                              <LocaleText>
                                {r[supplyChannel].current.toFixed(6)}
                              </LocaleText>{" "}
                              A
                            </dd>
                          </div>
                          <div>
                            <dt>
                              <LocaleText>{canonical("m0825")}</LocaleText>
                            </dt>
                            <dd data-testid="supply-state">
                              <LocaleText>{r[supplyChannel].state}</LocaleText>
                            </dd>
                          </div>
                          <div>
                            <dt>
                              <LocaleText>{canonical("m0826")}</LocaleText>
                            </dt>
                            <dd>
                              <LocaleText>
                                {r.reduce((a, b) => a + b.power, 0).toFixed(4)}
                              </LocaleText>{" "}
                              W
                            </dd>
                          </div>
                        </dl>
                        <p>
                          <LocaleText>{canonical("m0827")}</LocaleText>
                        </p>
                      </>
                    )}
                  </Capture>
                  <details className="model-details">
                    <summary>
                      <LocaleText>{canonical("m0828")}</LocaleText>
                    </summary>
                    <p className="caption">
                      <LocaleText>{canonical("m0829")}</LocaleText>
                    </p>
                  </details>
                </div>
              </div>
            </section>
          </LocaleAttributes>
        )}
      </LocaleText>
      <LocaleText>
        {tab === "function-generator" && (
          <LocaleAttributes>
            <section aria-label={canonical("m0830")}>
              <h2>Function Generator</h2>
              <InstrumentGuide
                id="function-generator"
                settings={`CH${generatorChannel + 1} · ${generator.frequency} Hz · ${generator.vpp} Vpp · ${generator.enabled ? canonical("m0812") : canonical("m0813")}`}
              />
              <div className="lab-grid instrument-layout">
                <div className="card instrument-settings">
                  <h3>
                    <LocaleText>{canonical("m0814")}</LocaleText>
                  </h3>
                  <label>
                    <LocaleText>{canonical("m0831")}</LocaleText>
                    <LocaleAttributes>
                      <select
                        aria-label={canonical("m0831")}
                        value={generatorChannel}
                        onChange={(e) =>
                          setGeneratorChannel(Number(e.target.value) as 0 | 1)
                        }
                      >
                        <option value="0">
                          <LocaleText>{canonical("m0816")}</LocaleText>
                        </option>
                        <option value="1">
                          <LocaleText>{canonical("m0817")}</LocaleText>
                        </option>
                      </select>
                    </LocaleAttributes>
                  </label>
                  <fieldset className="settings-group">
                    <legend>
                      <LocaleText>{canonical("m0832")}</LocaleText>
                    </legend>
                    <label>
                      <LocaleText>{canonical("m0833")}</LocaleText>
                      <LocaleAttributes>
                        <select
                          aria-label={canonical("m0833")}
                          value={generator.shape}
                          onChange={(e) =>
                            updateGenerator({
                              shape: e.target.value as "sine" | "square",
                            })
                          }
                        >
                          <option value="sine">
                            <LocaleText>{canonical("g0004")}</LocaleText>
                          </option>
                          <option value="square">
                            <LocaleText>{canonical("m0834")}</LocaleText>
                          </option>
                        </select>
                      </LocaleAttributes>
                    </label>
                    <Parameter
                      label={canonical("m0835")}
                      value={generator.frequency}
                      min={10}
                      max={1000}
                      step={10}
                      onChange={(v) =>
                        updateGenerator({
                          frequency: v,
                        })
                      }
                    />
                    <Parameter
                      label={canonical("m0836")}
                      value={generator.vpp}
                      min={0.1}
                      max={10}
                      step={0.1}
                      onChange={(v) =>
                        updateGenerator({
                          vpp: v,
                        })
                      }
                    />
                    <Parameter
                      label={canonical("m0837")}
                      value={generator.offset}
                      min={-5}
                      max={5}
                      step={0.1}
                      onChange={(v) =>
                        updateGenerator({
                          offset: v,
                        })
                      }
                    />
                  </fieldset>
                  <fieldset className="settings-group">
                    <legend>
                      <LocaleText>{canonical("m0838")}</LocaleText>
                    </legend>
                    <label>
                      <LocaleText>{canonical("m0839")}</LocaleText>
                      <LocaleAttributes>
                        <select
                          aria-label={canonical("m0839")}
                          value={generator.loadReference}
                          onChange={(e) =>
                            updateGenerator({
                              loadReference: e.target.value as
                                "high-z" | "50-ohm",
                            })
                          }
                        >
                          <option value="high-z">
                            <LocaleText>{canonical("m0840")}</LocaleText>
                          </option>
                          <option value="50-ohm">
                            <LocaleText>{canonical("m0841")}</LocaleText>
                          </option>
                        </select>
                      </LocaleAttributes>
                      <small className="control-help">
                        <LocaleText>
                          {controlHelp[canonical("m0839")]}
                        </LocaleText>
                      </small>
                    </label>
                    <Parameter
                      label={canonical("m0842")}
                      value={generator.loadOhm}
                      min={100}
                      max={1000000}
                      step={100}
                      onChange={(v) =>
                        updateGenerator({
                          loadOhm: v,
                        })
                      }
                    />
                    <button
                      className="button"
                      aria-pressed={generator.enabled}
                      onClick={() =>
                        updateGenerator({
                          enabled: !generator.enabled,
                        })
                      }
                    >
                      <LocaleText>{canonical("m0843")}</LocaleText>
                      <LocaleText>
                        {generator.enabled ? "ON" : "OFF"}
                      </LocaleText>
                    </button>
                  </fieldset>
                </div>
                <div className="card instrument-reading">
                  <h3>
                    <LocaleText>{canonical("m0822")}</LocaleText>
                  </h3>
                  <Capture
                    compute={() =>
                      generatorSignals(
                        generator,
                        scopes[generatorChannel].actualProbe,
                      )
                    }
                  >
                    {(s) => (
                      <>
                        <Metrics metrics={signalMetrics(s.loaded)} />
                        <Plot
                          label={canonical("m0844")}
                          points={Array.from(
                            {
                              length: 401,
                            },
                            (_, i) => ({
                              timeMs: (i / (generator.frequency * 40)) * 1000,
                              input:
                                signalAt(
                                  s.source,
                                  i / (generator.frequency * 40),
                                ) / 2,
                              output:
                                signalAt(
                                  s.loaded,
                                  i / (generator.frequency * 40),
                                ) / 2,
                            }),
                          )}
                        />
                        <p>
                          <LocaleText>{canonical("m0845")}</LocaleText>
                        </p>
                      </>
                    )}
                  </Capture>
                  <details className="model-details">
                    <summary>
                      <LocaleText>{canonical("m0828")}</LocaleText>
                    </summary>
                    <p className="caption">
                      <LocaleText>{canonical("m0846")}</LocaleText>
                    </p>
                  </details>
                  <details className="model-details">
                    <summary>
                      <LocaleText>{canonical("m0828")}</LocaleText>
                    </summary>
                    <p className="caption">
                      <LocaleText>{canonical("m0847")}</LocaleText>
                    </p>
                  </details>
                </div>
              </div>
            </section>
          </LocaleAttributes>
        )}
      </LocaleText>
      <LocaleText>
        {tab === "oscilloscope" && (
          <LocaleAttributes>
            <section aria-label={canonical("m0848")}>
              <h2>Oscilloscope</h2>
              <InstrumentGuide
                id="oscilloscope"
                settings={`CH${scopeChannel + 1} · ${scope.voltsDiv} V/div · ${scope.timeDiv * 1000} ms/div · ${scope.coupling}`}
              />
              <WaveformSettingsHelp />
              <div className="lab-grid instrument-layout">
                <div className="card instrument-settings">
                  <h3>
                    <LocaleText>{canonical("m0814")}</LocaleText>
                  </h3>
                  <label>
                    <LocaleText>{canonical("m0849")}</LocaleText>
                    <LocaleAttributes>
                      <select
                        aria-label={canonical("m0849")}
                        value={scopeChannel}
                        onChange={(e) =>
                          setScopeChannel(Number(e.target.value) as 0 | 1)
                        }
                      >
                        <option value="0">
                          <LocaleText>{canonical("m0850")}</LocaleText>
                        </option>
                        <option value="1">
                          <LocaleText>{canonical("m0851")}</LocaleText>
                        </option>
                      </select>
                    </LocaleAttributes>
                  </label>
                  <fieldset className="settings-group">
                    <legend>
                      <LocaleText>{canonical("m0852")}</LocaleText>
                    </legend>
                    <label>
                      Volts/div
                      <LocaleAttributes>
                        <select
                          aria-label="Volts/div"
                          value={scope.voltsDiv}
                          onChange={(e) =>
                            updateScope({
                              voltsDiv: Number(e.target.value),
                            })
                          }
                        >
                          <LocaleText>
                            {[0.1, 0.2, 0.5, 1, 2, 5].map((v) => (
                              <option key={v} value={v}>
                                <LocaleText>{v}</LocaleText> V/div
                              </option>
                            ))}
                          </LocaleText>
                        </select>
                      </LocaleAttributes>
                      <small className="control-help">
                        <LocaleText>{controlHelp["Volts/div"]}</LocaleText>
                      </small>
                    </label>
                    <label>
                      Time/div
                      <LocaleAttributes>
                        <select
                          aria-label="Time/div"
                          value={scope.timeDiv}
                          onChange={(e) =>
                            updateScope({
                              timeDiv: Number(e.target.value),
                            })
                          }
                        >
                          <LocaleText>
                            {[
                              0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.005, 0.01,
                            ].map((v) => (
                              <option key={v} value={v}>
                                <LocaleText>{v * 1000}</LocaleText> ms/div
                              </option>
                            ))}
                          </LocaleText>
                        </select>
                      </LocaleAttributes>
                      <small className="control-help">
                        <LocaleText>{controlHelp["Time/div"]}</LocaleText>
                      </small>
                    </label>
                    <Parameter
                      label={canonical("m0853")}
                      value={scope.verticalPosition}
                      min={-4}
                      max={4}
                      step={0.25}
                      onChange={(v) =>
                        updateScope({
                          verticalPosition: v,
                        })
                      }
                    />
                    <Parameter
                      label={canonical("m0854")}
                      value={scope.horizontalPosition * 1000}
                      min={-10}
                      max={10}
                      step={0.5}
                      onChange={(v) =>
                        updateScope({
                          horizontalPosition: v / 1000,
                        })
                      }
                    />
                  </fieldset>
                  <fieldset className="settings-group">
                    <legend>
                      <LocaleText>{canonical("m0855")}</LocaleText>
                    </legend>
                    <label>
                      <LocaleText>{canonical("m0856")}</LocaleText>
                      <LocaleAttributes>
                        <select
                          aria-label={canonical("m0856")}
                          value={trigger.source}
                          onChange={(e) =>
                            setTrigger((s) => ({
                              ...s,
                              source: Number(e.target.value) as 0 | 1,
                            }))
                          }
                        >
                          <option value="0">CH1</option>
                          <option value="1">CH2</option>
                        </select>
                      </LocaleAttributes>
                      <small className="control-help">
                        <LocaleText>
                          {controlHelp[canonical("m0856")]}
                        </LocaleText>
                      </small>
                    </label>
                    <Parameter
                      label={canonical("m0857")}
                      value={trigger.level}
                      min={-10}
                      max={10}
                      step={0.1}
                      onChange={(v) =>
                        setTrigger((s) => ({
                          ...s,
                          level: v,
                        }))
                      }
                    />
                    <label>
                      <LocaleText>{canonical("m0858")}</LocaleText>
                      <LocaleAttributes>
                        <select
                          aria-label={canonical("m0858")}
                          value={trigger.slope}
                          onChange={(e) =>
                            setTrigger((s) => ({
                              ...s,
                              slope: e.target.value as "rising" | "falling",
                            }))
                          }
                        >
                          <option value="rising">
                            <LocaleText>{canonical("m0210")}</LocaleText>
                          </option>
                          <option value="falling">
                            <LocaleText>{canonical("m0211")}</LocaleText>
                          </option>
                        </select>
                      </LocaleAttributes>
                      <small className="control-help">
                        <LocaleText>
                          {controlHelp[canonical("m0858")]}
                        </LocaleText>
                      </small>
                    </label>
                  </fieldset>
                  <fieldset className="settings-group">
                    <legend>
                      <LocaleText>{canonical("m0859")}</LocaleText>
                    </legend>
                    <label>
                      <LocaleText>{canonical("m0860")}</LocaleText>
                      <LocaleAttributes>
                        <select
                          aria-label={canonical("m0860")}
                          value={scope.coupling}
                          onChange={(e) =>
                            updateScope({
                              coupling: e.target.value as "DC" | "AC",
                            })
                          }
                        >
                          <option>DC</option>
                          <option>AC</option>
                        </select>
                      </LocaleAttributes>
                      <small className="control-help">
                        <LocaleText>
                          {controlHelp[canonical("m0860")]}
                        </LocaleText>
                      </small>
                    </label>
                    <label>
                      <LocaleText>{canonical("m0861")}</LocaleText>
                      <LocaleAttributes>
                        <select
                          aria-label={canonical("m0861")}
                          value={scope.actualProbe}
                          onChange={(e) =>
                            updateScope({
                              actualProbe: Number(e.target.value) as 1 | 10,
                            })
                          }
                        >
                          <option value="1">1:1</option>
                          <option value="10">10:1</option>
                        </select>
                      </LocaleAttributes>
                      <small className="control-help">
                        <LocaleText>
                          {controlHelp[canonical("m0861")]}
                        </LocaleText>
                      </small>
                    </label>
                    <label>
                      <LocaleText>{canonical("m0862")}</LocaleText>
                      <LocaleAttributes>
                        <select
                          aria-label={canonical("m0862")}
                          value={scope.configuredProbe}
                          onChange={(e) =>
                            updateScope({
                              configuredProbe: Number(e.target.value) as 1 | 10,
                            })
                          }
                        >
                          <option value="1">1×</option>
                          <option value="10">10×</option>
                        </select>
                      </LocaleAttributes>
                      <small className="control-help">
                        <LocaleText>
                          {controlHelp[canonical("m0862")]}
                        </LocaleText>
                      </small>
                    </label>
                  </fieldset>
                </div>
                <div className="card instrument-reading">
                  <h3>
                    <LocaleText>{canonical("m0822")}</LocaleText>
                  </h3>
                  <Capture
                    compute={() =>
                      scopeView(generators, scopes, scopeChannel, trigger)
                    }
                  >
                    {(v) => (
                      <>
                        <p data-testid="trigger-status">
                          <LocaleText>
                            {v.triggered
                              ? canonical("m0233")
                              : canonical("m0863")}
                          </LocaleText>
                        </p>
                        <Plot label={canonical("m0864")} points={v.points} />
                        <p data-testid="scope-center">
                          <LocaleText>{canonical("m0865")}</LocaleText>
                          <LocaleText>
                            {v.center.output.toFixed(4)}
                          </LocaleText>{" "}
                          div
                        </p>
                        <Metrics metrics={v.metrics} />
                        <p>
                          <LocaleText>{canonical("m0866")}</LocaleText>
                          <LocaleText>{v.physical.vpp.toFixed(4)}</LocaleText>
                          <LocaleText>{canonical("m0867")}</LocaleText>
                        </p>
                        <LocaleText>
                          {v.probeMismatch && (
                            <LocaleAttributes>
                              <p
                                role="status"
                                aria-label={canonical("m0868")}
                                className="notice"
                              >
                                <LocaleText>{canonical("m0869")}</LocaleText>
                              </p>
                            </LocaleAttributes>
                          )}
                        </LocaleText>
                      </>
                    )}
                  </Capture>
                  <details className="model-details">
                    <summary>
                      <LocaleText>{canonical("m0828")}</LocaleText>
                    </summary>
                    <p className="caption">
                      <LocaleText>{canonical("m0870")}</LocaleText>
                    </p>
                  </details>
                </div>
              </div>
            </section>
          </LocaleAttributes>
        )}
      </LocaleText>
      <LocaleText>
        {tab === "digital-multimeter" && (
          <LocaleAttributes>
            <section aria-label={canonical("m0871")}>
              <h2>Digital Multimeter</h2>
              <InstrumentGuide
                id="digital-multimeter"
                settings={canonical("m0872", {
                  p0: meter.mode,
                  p1: meter.terminal,
                  p2: meter.range,
                })}
              />
              <div className="lab-grid instrument-layout">
                <div className="card instrument-settings">
                  <h3>
                    <LocaleText>{canonical("m0814")}</LocaleText>
                  </h3>
                  <label>
                    <LocaleText>{canonical("m0873")}</LocaleText>
                    <LocaleAttributes>
                      <select
                        aria-label={canonical("m0873")}
                        value={meterSource}
                        onChange={(e) => setMeterSource(e.target.value)}
                      >
                        <option value="generator-1">
                          <LocaleText>{canonical("m0874")}</LocaleText>
                        </option>
                        <option value="generator-2">
                          <LocaleText>{canonical("m0875")}</LocaleText>
                        </option>
                        <option value="supply-1">
                          <LocaleText>{canonical("m0876")}</LocaleText>
                        </option>
                        <option value="supply-2">
                          <LocaleText>{canonical("m0877")}</LocaleText>
                        </option>
                        <option value="resistor">
                          <LocaleText>{canonical("m0878")}</LocaleText>
                        </option>
                      </select>
                    </LocaleAttributes>
                  </label>
                  <label>
                    <LocaleText>{canonical("m0879")}</LocaleText>
                    <LocaleAttributes>
                      <select
                        aria-label={canonical("m0879")}
                        value={meter.mode}
                        onChange={(e) =>
                          setMeter((s) => ({
                            ...s,
                            mode: e.target.value as MeterMode,
                            range: "auto",
                          }))
                        }
                      >
                        <LocaleText>
                          {(["DCV", "ACV", "DCI", "ACI", "RES"] as const).map(
                            (m) => (
                              <option key={m} value={m}>
                                <LocaleText>
                                  {
                                    {
                                      DCV: canonical("qa0019"),
                                      ACV: canonical("qa0021"),
                                      DCI: canonical("qa0020"),
                                      ACI: canonical("qa0022"),
                                      RES: canonical("qa0023"),
                                    }[m]
                                  }
                                </LocaleText>
                              </option>
                            ),
                          )}
                        </LocaleText>
                      </select>
                    </LocaleAttributes>
                    <small className="control-help">
                      <LocaleText>{controlHelp[canonical("m0879")]}</LocaleText>
                    </small>
                  </label>
                  <label>
                    <LocaleText>{canonical("m0880")}</LocaleText>
                    <LocaleAttributes>
                      <select
                        aria-label={canonical("m0880")}
                        value={meter.terminal}
                        onChange={(e) =>
                          setMeter((s) => ({
                            ...s,
                            terminal: e.target
                              .value as MeterSettings["terminal"],
                          }))
                        }
                      >
                        <option value="VΩ">VΩ</option>
                        <option value="A">A</option>
                        <option value="4W">
                          <LocaleText>{canonical("m0881")}</LocaleText>
                        </option>
                      </select>
                    </LocaleAttributes>
                    <small className="control-help">
                      <LocaleText>{controlHelp[canonical("m0880")]}</LocaleText>
                    </small>
                  </label>
                  <label>
                    <LocaleText>{canonical("m0882")}</LocaleText>
                    <LocaleAttributes>
                      <select
                        aria-label={canonical("m0882")}
                        value={meter.range}
                        onChange={(e) =>
                          setMeter((s) => ({
                            ...s,
                            range:
                              e.target.value === "auto"
                                ? "auto"
                                : Number(e.target.value),
                          }))
                        }
                      >
                        <option value="auto">
                          <LocaleText>{canonical("m0219")}</LocaleText>
                        </option>
                        <LocaleText>
                          {(meter.mode === "RES"
                            ? [100, 1000, 10000, 100000]
                            : meter.mode.endsWith("I")
                              ? [0.001, 0.01, 0.1, 1]
                              : [1, 10, 100]
                          ).map((v) => (
                            <option value={v} key={v}>
                              <LocaleText>{v}</LocaleText>
                              <LocaleText> </LocaleText>
                              <LocaleText>
                                {meter.mode === "RES"
                                  ? "Ω"
                                  : meter.mode.endsWith("I")
                                    ? "A"
                                    : "V"}
                              </LocaleText>
                            </option>
                          ))}
                        </LocaleText>
                      </select>
                    </LocaleAttributes>
                    <small className="control-help">
                      <LocaleText>{controlHelp[canonical("m0882")]}</LocaleText>
                    </small>
                  </label>
                  <LocaleText>
                    {meter.mode === "RES" && (
                      <>
                        <label>
                          <LocaleText>{canonical("m0883")}</LocaleText>
                          <LocaleAttributes>
                            <select
                              aria-label={canonical("m0883")}
                              value={meter.wires}
                              onChange={(e) =>
                                setMeter((s) => ({
                                  ...s,
                                  wires: Number(e.target.value) as 2 | 4,
                                }))
                              }
                            >
                              <option value="2">
                                <LocaleText>{canonical("qa0043")}</LocaleText>
                              </option>
                              <option value="4">
                                <LocaleText>{canonical("qa0044")}</LocaleText>
                              </option>
                            </select>
                          </LocaleAttributes>
                        </label>
                        <Parameter
                          label={canonical("m0884")}
                          value={meter.leadOhm}
                          min={0}
                          max={5}
                          step={0.1}
                          onChange={(v) =>
                            setMeter((s) => ({
                              ...s,
                              leadOhm: v,
                            }))
                          }
                        />
                        <details className="model-details">
                          <summary>
                            <LocaleText>{canonical("m0828")}</LocaleText>
                          </summary>
                          <p className="caption">
                            <LocaleText>{canonical("m0885")}</LocaleText>
                            <LocaleText>{2 * meter.leadOhm}</LocaleText>
                            <LocaleText>{canonical("m0886")}</LocaleText>
                          </p>
                        </details>
                        <LocaleText>
                          {meterSource === "resistor" && (
                            <Parameter
                              label={canonical("m0887")}
                              value={resistor}
                              min={1}
                              max={10000}
                              step={1}
                              onChange={setResistor}
                            />
                          )}
                        </LocaleText>
                        <label className="option">
                          <input
                            type="checkbox"
                            checked={meter.energized}
                            onChange={(e) =>
                              setMeter((s) => ({
                                ...s,
                                energized: e.target.checked,
                              }))
                            }
                          />
                          <LocaleText>{canonical("m0888")}</LocaleText>
                        </label>
                      </>
                    )}
                  </LocaleText>
                </div>
                <div className="card instrument-reading">
                  <h3>
                    <LocaleText>{canonical("m0822")}</LocaleText>
                  </h3>
                  <Capture
                    compute={() => {
                      const s = meterInput();
                      return meterReading(s.signal, s.resistance, {
                        ...meter,
                        energized: s.energized,
                      });
                    }}
                  >
                    {(r) => (
                      <>
                        <span className="eyebrow">
                          <LocaleText>{canonical("qa0045")}</LocaleText>
                        </span>
                        <p
                          className="meter-display"
                          data-testid="meter-reading"
                        >
                          <LocaleText>
                            {r.value === null
                              ? canonical("m0261")
                              : r.value.toPrecision(6)}
                          </LocaleText>
                          <LocaleText> </LocaleText>
                          <LocaleText>{r.unit}</LocaleText>
                        </p>
                        <p>
                          <LocaleText>{canonical("m0889")}</LocaleText>
                          <LocaleText>{meter.mode}</LocaleText>
                          <LocaleText>{canonical("m0890")}</LocaleText>
                          <LocaleText>{meter.terminal}</LocaleText>
                          <LocaleText>{canonical("m0891")}</LocaleText>
                          <LocaleText> </LocaleText>
                          <LocaleText>
                            {r.range ?? canonical("m0892")}
                          </LocaleText>{" "}
                          <LocaleText>{r.unit}</LocaleText>
                        </p>
                        <LocaleText>
                          {r.warning && (
                            <LocaleAttributes>
                              <p
                                role="status"
                                aria-label={canonical("m0893")}
                                className="notice"
                              >
                                <LocaleText>{r.warning}</LocaleText>
                                <LocaleText>{canonical("m0894")}</LocaleText>
                              </p>
                            </LocaleAttributes>
                          )}
                        </LocaleText>
                      </>
                    )}
                  </Capture>
                  <details className="model-details">
                    <summary>
                      <LocaleText>{canonical("m0828")}</LocaleText>
                    </summary>
                    <p className="caption">
                      <LocaleText>{canonical("m0895")}</LocaleText>
                    </p>
                  </details>
                  <details className="model-details">
                    <summary>
                      <LocaleText>{canonical("m0828")}</LocaleText>
                    </summary>
                    <p className="caption">
                      <LocaleText>{canonical("m0896")}</LocaleText>
                    </p>
                  </details>
                </div>
              </div>
            </section>
          </LocaleAttributes>
        )}
      </LocaleText>
      <section className="notice">
        <strong>
          <LocaleText>{canonical("m0897")}</LocaleText>
        </strong>
        <p>
          <LocaleText>{canonical("m0898")}</LocaleText>
        </p>
      </section>
    </fieldset>
  );
}
