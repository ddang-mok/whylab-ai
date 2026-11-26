"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import type { ExperimentConfig, ExperimentId } from "@/lib/experiments/types";
import type { MeterMode } from "@/lib/virtual-instruments/models";
function Range({
  name,
  value,
  min,
  max,
  step = 1,
  change,
}: {
  name: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  change: (v: number) => void;
}) {
  return (
    <label>
      <LocaleText>{name}</LocaleText>
      <output>
        <LocaleText>{value}</LocaleText>
      </output>
      <LocaleAttributes>
        <input
          type="range"
          aria-label={name}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => change(Number(e.target.value))}
        />
      </LocaleAttributes>
    </label>
  );
}
export function ExperimentControls({
  id,
  c,
  change,
}: {
  id: ExperimentId;
  c: ExperimentConfig;
  change: (patch: Partial<ExperimentConfig>) => void;
}) {
  return (
    <div className="grid two">
      <section className="card">
        <h2>
          <LocaleText>{canonical("m0183")}</LocaleText>
        </h2>
        <p className="control-effect"><LocaleText>{canonical("p19_physical")}</LocaleText></p>
        {id==="rc-low-pass" && <p className="caption"><LocaleText>{canonical("p19_source_summary",{p0:c.frequency,p1:c.vpp,p2:c.offset,p3:c.sourceResistance,p4:c.loadReference==="high-z"?"High-Z":"50 Ω"})}</LocaleText></p>}
        <Range
          name={canonical("m0184")}
          value={c.resistance}
          min={100}
          max={10000}
          step={100}
          change={(v) =>
            change({
              resistance: v,
            })
          }
        />
        <LocaleText>
          {id === "rc-low-pass" ? (
            <>
              <Range
                name={canonical("m0185")}
                value={c.capacitance * 1e9}
                min={10}
                max={10000}
                step={10}
                change={(v) =>
                  change({
                    capacitance: v * 1e-9,
                  })
                }
              />
              <Range
                name={canonical("m0133")}
                value={c.frequency}
                min={10}
                max={1000}
                step={10}
                change={(v) =>
                  change({
                    frequency: v,
                  })
                }
              />
              <Range
                name={canonical("m0186")}
                value={c.vpp}
                min={0.1}
                max={10}
                step={0.1}
                change={(v) =>
                  change({
                    vpp: v,
                  })
                }
              />
              <details data-testid="experiment-source-advanced"><summary><LocaleText>{canonical("p19_source_advanced")}</LocaleText></summary><Range
                name={canonical("m0187")}
                value={c.offset}
                min={-5}
                max={5}
                step={0.1}
                change={(v) =>
                  change({
                    offset: v,
                  })
                }
              />
              <label>
                <LocaleText>{canonical("m0188")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0188")}
                    value={c.loadReference}
                    onChange={(e) =>
                      change({
                        loadReference: e.target
                          .value as ExperimentConfig["loadReference"],
                      })
                    }
                  >
                    <option value="high-z">High-Z</option>
                    <option value="50-ohm">
                      <LocaleText>{canonical("m0189")}</LocaleText>
                    </option>
                  </select>
                </LocaleAttributes>
              </label>
              <label>
                <LocaleText>{canonical("m0190")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0190")}
                    value={c.sourceResistance}
                    onChange={(e) =>
                      change({
                        sourceResistance: Number(e.target.value) as 0 | 50,
                      })
                    }
                  >
                    <option value="0">
                      <LocaleText>{canonical("m0191")}</LocaleText>
                    </option>
                    <option value="50">
                      <LocaleText>{canonical("m0192")}</LocaleText>
                    </option>
                  </select>
                </LocaleAttributes>
              </label>
              <label className="option">
                <input
                  type="checkbox"
                  checked={c.scopeLoading}
                  onChange={(e) =>
                    change({
                      scopeLoading: e.target.checked,
                    })
                  }
                />
                <LocaleText>{canonical("m0193")}</LocaleText>
              </label>
              <p className="caption">
                <LocaleText>{canonical("m0194")}</LocaleText>
              </p></details>
            </>
          ) : (
            <>
              <Range
                name={canonical("m0195")}
                value={c.voltage}
                min={0}
                max={12}
                step={0.1}
                change={(v) =>
                  change({
                    voltage: v,
                  })
                }
              />
              <Range
                name={canonical("m0196")}
                value={c.currentLimit}
                min={0}
                max={0.5}
                step={0.001}
                change={(v) =>
                  change({
                    currentLimit: v,
                  })
                }
              />
              <p className="caption">
                <LocaleText>{canonical("m0197")}</LocaleText>
              </p>
            </>
          )}
        </LocaleText>
        <button
          type="button"
          className="button"
          aria-pressed={c.enabled}
          onClick={() =>
            change({
              enabled: !c.enabled,
            })
          }
        >
          <LocaleText>{canonical("m0198")}</LocaleText>
          <LocaleText>{c.enabled ? "ON" : "OFF"}</LocaleText>
        </button>
      </section>
      <section className="card">
        <h2>
          <LocaleText>
            {id === "rc-low-pass" ? canonical("m0199") : canonical("m0200")}
          </LocaleText>
        </h2>
        <LocaleText>
          {id === "rc-low-pass" ? (
            <>
              <p className="control-effect"><LocaleText>{canonical("p19_display")}</LocaleText></p>
              <label>
                <LocaleText>{canonical("m0201")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0201")}
                    value={c.scope.voltsDiv}
                    onChange={(e) =>
                      change({
                        scope: {
                          ...c.scope,
                          voltsDiv: Number(e.target.value),
                        },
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
              </label>
              <label>
                <LocaleText>{canonical("m0202")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0202")}
                    value={c.scope.timeDiv}
                    onChange={(e) =>
                      change({
                        scope: {
                          ...c.scope,
                          timeDiv: Number(e.target.value),
                        },
                      })
                    }
                  >
                    <LocaleText>
                      {[0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.005, 0.01].map(
                        (v) => (
                          <option key={v} value={v}>
                            <LocaleText>{v * 1000}</LocaleText> ms/div
                          </option>
                        ),
                      )}
                    </LocaleText>
                  </select>
                </LocaleAttributes>
              </label>
              <details data-testid="experiment-scope-advanced"><summary><LocaleText>{canonical("p19_scope_advanced")}</LocaleText></summary><Range
                name={canonical("m0203")}
                value={c.scope.verticalPosition}
                min={-4}
                max={4}
                step={0.25}
                change={(v) =>
                  change({
                    scope: {
                      ...c.scope,
                      verticalPosition: v,
                    },
                  })
                }
              />
              <Range
                name={canonical("m0204")}
                value={c.scope.horizontalPosition * 1000}
                min={-10}
                max={10}
                step={0.5}
                change={(v) =>
                  change({
                    scope: {
                      ...c.scope,
                      horizontalPosition: v / 1000,
                    },
                  })
                }
              />
              <label>
                <LocaleText>{canonical("m0205")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0205")}
                    value={c.trigger.source}
                    onChange={(e) =>
                      change({
                        trigger: {
                          ...c.trigger,
                          source: Number(e.target.value) as 0 | 1,
                        },
                      })
                    }
                  >
                    <option value="0">
                      <LocaleText>{canonical("m0206")}</LocaleText>
                    </option>
                    <option value="1">
                      <LocaleText>{canonical("m0207")}</LocaleText>
                    </option>
                  </select>
                </LocaleAttributes>
              </label>
              <Range
                name={canonical("m0208")}
                value={c.trigger.level}
                min={-10}
                max={10}
                step={0.1}
                change={(v) =>
                  change({
                    trigger: {
                      ...c.trigger,
                      level: v,
                    },
                  })
                }
              />
              <label>
                <LocaleText>{canonical("m0209")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0209")}
                    value={c.trigger.slope}
                    onChange={(e) =>
                      change({
                        trigger: {
                          ...c.trigger,
                          slope: e.target.value as "rising" | "falling",
                        },
                      })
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
              </label>
              <label>
                <LocaleText>{canonical("m0212")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0212")}
                    value={c.scope.coupling}
                    onChange={(e) =>
                      change({
                        scope: {
                          ...c.scope,
                          coupling: e.target.value as "AC" | "DC",
                        },
                      })
                    }
                  >
                    <option>DC</option>
                    <option>AC</option>
                  </select>
                </LocaleAttributes>
              </label>
              </details>
              <label>
                <LocaleText>{canonical("m0213")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0213")}
                    value={c.scope.actualProbe}
                    onChange={(e) =>
                      change({
                        scope: {
                          ...c.scope,
                          actualProbe: Number(e.target.value) as 1 | 10,
                        },
                      })
                    }
                  >
                    <option value="1">1:1</option>
                    <option value="10">10:1</option>
                  </select>
                </LocaleAttributes>
              </label>
              <label>
                <LocaleText>{canonical("m0214")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0214")}
                    value={c.scope.configuredProbe}
                    onChange={(e) =>
                      change({
                        scope: {
                          ...c.scope,
                          configuredProbe: Number(e.target.value) as 1 | 10,
                        },
                      })
                    }
                  >
                    <option value="1">1×</option>
                    <option value="10">10×</option>
                  </select>
                </LocaleAttributes>
              </label>
              <p className="caption">
                <LocaleText>{canonical("m0215")}</LocaleText>
              </p><p className="caption"><LocaleText>{canonical("p19_probe")}</LocaleText></p>
            </>
          ) : (
            <>
              <label>
                <LocaleText>{canonical("m0216")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0216")}
                    value={c.meter.mode}
                    onChange={(e) =>
                      change({
                        meter: {
                          ...c.meter,
                          mode: e.target.value as MeterMode,
                          range: "auto",
                        },
                      })
                    }
                  >
                    <option value="DCV">
                      <LocaleText>{canonical("qa0019")}</LocaleText>
                    </option>
                    <option value="DCI">
                      <LocaleText>{canonical("qa0020")}</LocaleText>
                    </option>
                  </select>
                </LocaleAttributes>
              </label>
              <label>
                <LocaleText>{canonical("m0217")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0217")}
                    value={c.meter.terminal}
                    onChange={(e) =>
                      change({
                        meter: {
                          ...c.meter,
                          terminal: e.target.value as "VΩ" | "A",
                        },
                      })
                    }
                  >
                    <option value="VΩ">VΩ</option>
                    <option value="A">A</option>
                  </select>
                </LocaleAttributes>
              </label>
              <label>
                <LocaleText>{canonical("m0218")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0218")}
                    value={c.meter.range}
                    onChange={(e) =>
                      change({
                        meter: {
                          ...c.meter,
                          range:
                            e.target.value === "auto"
                              ? "auto"
                              : Number(e.target.value),
                        },
                      })
                    }
                  >
                    <option value="auto">
                      <LocaleText>{canonical("m0219")}</LocaleText>
                    </option>
                    <LocaleText>
                      {(c.meter.mode === "DCI"
                        ? [0.001, 0.01, 0.1, 1]
                        : [1, 10, 100]
                      ).map((v) => (
                        <option key={v} value={v}>
                          <LocaleText>{v}</LocaleText>{" "}
                          <LocaleText>
                            {c.meter.mode === "DCI" ? "A" : "V"}
                          </LocaleText>
                        </option>
                      ))}
                    </LocaleText>
                  </select>
                </LocaleAttributes>
              </label>
              <p className="caption">
                <LocaleText>{canonical("m0220")}</LocaleText>
              </p>
            </>
          )}
        </LocaleText>
      </section>
    </div>
  );
}
