"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
import { useState } from "react";
import {
  experiments,
  type ExperimentId,
  type ExperimentConfig,
} from "@/lib/experiments/types";
import { runExperiment, physicalKey } from "@/lib/experiments/run";
import { validPrediction, canRun } from "@/lib/experiments/storage";
import { useExperiment } from "./use-experiment";
import { useLearning } from "./learning-provider";
import { CircuitUnderstanding, WaveformSettingsHelp } from "./circuit-understanding";
import { ExperimentControls } from "./experiment-controls";
import { ExperimentResults } from "./experiment-results";
const steps = [
  canonical("m0273"),
  canonical("m0274"),
  canonical("m0275"),
  canonical("m0276"),
  canonical("m0277"),
  canonical("m0278"),
];
export function ExperimentWorkspace({ id }: { id: ExperimentId }) {
  const experiment = experiments.find((x) => x.id === id)!;
  const { state: s, setState, ready, error } = useExperiment(id);
  const learning = useLearning();
  const [message, setMessage] = useState("");
  let configError = "";
  try {
    runExperiment(id, s.config);
  } catch (e) {
    configError = e instanceof Error ? e.message : canonical("m0279");
  }
  const navigate = (step: number) => {
    setMessage("");
    setState((v) => ({
      ...v,
      step,
    }));
  };
  const change = (patch: Partial<ExperimentConfig>) =>
    setState((v) => ({
      ...v,
      config: {
        ...v.config,
        ...patch,
      },
      runConfig: null,
      runPrediction: null,
      runDate: null,
      saved: false,
    }));
  const allowed = (step: number) =>
    step <= 2 ||
    (step === 3 && canRun(id, s) && !configError) ||
    (step >= 4 && !!s.runConfig);
  function save() {
    if (
      !s.runConfig ||
      !s.runPrediction ||
      !Object.values(s.reflection).every((v) => v.trim()) ||
      s.saved
    )
      return;
    const r = runExperiment(id, s.runConfig);
    const observation =
      r.kind === "rc"
        ? canonical("m0280", {
            p0: s.runConfig.resistance,
            p1: s.runConfig.capacitance,
            p2: s.runConfig.frequency,
            p3: r.observedGain ?? canonical("m0281"),
            p4: r.observedPhaseDeg ?? canonical("m0281"),
          })
        : `DC: R=${s.runConfig.resistance} Ω; V=${r.physical.voltage} V, I=${r.physical.current} A, ${r.physical.state}; DMM ${r.meter.value ?? canonical("m0282")} ${r.meter.unit}`;
    learning.update((v) => ({
      ...v,
      completedExperiments: Array.from(
        new Set([...v.completedExperiments, id]),
      ),
      reflections: [
        {
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          observation,
          hypothesis: s.reflection.hypothesis,
          evidence: s.reflection.evidence,
          conclusion:
            s.reflection.explanation +
            canonical("m0283") +
            s.reflection.nextTest,
          source: "self",
        },
        ...v.reflections,
      ],
    }));
    setState((v) => ({
      ...v,
      saved: true,
    }));
    setMessage(canonical("m0284"));
  }
  if (!ready)
    return (
      <p role="status">
        <LocaleText>{canonical("m0285")}</LocaleText>
      </p>
    );
  return (
    <>
      <Link href="/lab/experiments" className="text-link">
        <LocaleText>{canonical("m0286")}</LocaleText>
      </Link>
      <p className="actions">
        <Link className="text-link" href="/reports">
          <LocaleText>{canonical("r_next")}</LocaleText>
        </Link>
        <Link className="text-link" href="/lab/troubleshooting">
          <LocaleText>{canonical("r_trials")}</LocaleText>
        </Link>
      </p>
      <div className="page-label">
        {" "}
        <LocaleText>{canonical("qa0024")}</LocaleText>{" "}
        <LocaleText>{id.toUpperCase()}</LocaleText>
      </div>
      <h1>
        <LocaleText>{experiment.title}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{experiment.equipment}</LocaleText>
      </p>
      <div className="notice">
        <LocaleText>{canonical("m0287")}</LocaleText>
        <LocaleText> </LocaleText>
        <Link className="text-link" href="/safety/prelab">
          <LocaleText>{canonical("m0069")}</LocaleText>
        </Link>
      </div>
      <LocaleText>
        {error && (
          <p role="alert">
            <LocaleText>{error}</LocaleText>
          </p>
        )}
      </LocaleText>
      <LocaleAttributes>
        <nav className="experiment-steps" aria-label={canonical("m0288")}>
          <LocaleText>
            {steps.map((label, i) => (
              <button
                key={label}
                disabled={!allowed(i)}
                aria-current={s.step === i ? "step" : undefined}
                onClick={() => navigate(i)}
              >
                <LocaleText>{i + 1}</LocaleText>.{" "}
                <LocaleText>{label}</LocaleText>
              </button>
            ))}
          </LocaleText>
        </nav>
      </LocaleAttributes>
      <LocaleAttributes>
        <div className="workflow-focus" aria-label={canonical("m0289")}>
          <span className="pill">
            <LocaleText>{canonical("m0290")}</LocaleText>
          </span>
          <strong>
            <LocaleText>{steps[s.step]}</LocaleText>
          </strong>
          <p>
            <LocaleText>
              {
                [
                  canonical("m0291"),
                  canonical("m0292"),
                  canonical("m0293"),
                  canonical("m0294"),
                  canonical("m0295"),
                  canonical("m0296"),
                ][s.step]
              }
            </LocaleText>
          </p>
        </div>
      </LocaleAttributes>
      <p className="caption">
        <LocaleText>{canonical("m0297")}</LocaleText>
        <LocaleText>{s.step + 1}</LocaleText> / 6 ·<LocaleText> </LocaleText>
        <LocaleText>
          {s.saved ? canonical("m0298") : canonical("m0299")}
        </LocaleText>
      </p>
      <LocaleText>
        {s.step === 0 && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0300")}</LocaleText>
            </h2>
            <p>
              <LocaleText>{experiment.objective}</LocaleText>
            </p>
            <CircuitUnderstanding id={id} />
            <details className="theory-panel"><summary><LocaleText>{canonical("l_theory")}</LocaleText></summary>
            <LocaleText>
              {id === "rc-low-pass" ? (
                <>
                  <p>
                    <LocaleText>{canonical("m0301")}</LocaleText>
                  </p>
                  <div className="equations">
                    τ = RC · fc = 1/(2πRC)
                    <br />
                    H(jω) = 1/(1 + jωRC)
                    <br />
                    |H| = 1/√(1+(ωRC)²) · ∠H = −atan(ωRC)
                  </div>
                  <p>
                    <LocaleText>{canonical("m0302")}</LocaleText>
                  </p>
                </>
              ) : (
                <>
                  <div className="equations">
                    <LocaleText>{canonical("m0303")}</LocaleText>
                    <br />
                    <LocaleText>{canonical("m0304")}</LocaleText>
                  </div>
                  <p>
                    <LocaleText>{canonical("m0305")}</LocaleText>
                  </p>
                </>
              )}
            </LocaleText>
            </details>
            <p className="caption">
              <LocaleText>{canonical("m0306")}</LocaleText>
            </p>
            <button className="button" onClick={() => navigate(1)}>
              <LocaleText>{canonical("m0307")}</LocaleText>
            </button>
          </section>
        )}
      </LocaleText>
      <LocaleText>
        {s.step === 1 && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0308")}</LocaleText>
            </h2>
            <p>
              <LocaleText>{canonical("m0309")}</LocaleText>
              <LocaleText>{s.config.resistance}</LocaleText> Ω ·
              <LocaleText> </LocaleText>
              <LocaleText>
                {id === "rc-low-pass"
                  ? `C = ${s.config.capacitance * 1e9} nF, f = ${s.config.frequency} Hz, Vpp = ${s.config.vpp} V`
                  : `Vset = ${s.config.voltage} V, Ilimit = ${s.config.currentLimit} A`}
              </LocaleText>
              <LocaleText> </LocaleText>
              <LocaleText>{canonical("m0310")}</LocaleText>
              <LocaleText>{s.config.enabled ? "ON" : "OFF"}</LocaleText>.
            </p>
            <p className="caption">
              <LocaleText>{canonical("m0311")}</LocaleText>
            </p>
            <label>
              <LocaleText>
                {id === "rc-low-pass" ? canonical("m0312") : canonical("m0313")}
              </LocaleText>
              <input
                type="number"
                step="any"
                value={s.prediction.first}
                onChange={(e) =>
                  setState((v) => ({
                    ...v,
                    prediction: {
                      ...v.prediction,
                      first: e.target.value,
                    },
                    predictionKey: null,
                    runConfig: null,
                    runPrediction: null,
                    runDate: null,
                    saved: false,
                  }))
                }
              />
            </label>
            <label>
              <LocaleText>
                {id === "rc-low-pass" ? canonical("m0314") : canonical("m0315")}
              </LocaleText>
              <input
                type="number"
                step="any"
                value={s.prediction.second}
                onChange={(e) =>
                  setState((v) => ({
                    ...v,
                    prediction: {
                      ...v.prediction,
                      second: e.target.value,
                    },
                    predictionKey: null,
                    runConfig: null,
                    runPrediction: null,
                    runDate: null,
                    saved: false,
                  }))
                }
              />
            </label>
            <label>
              <LocaleText>{canonical("m0316")}</LocaleText>
              <LocaleAttributes>
                <textarea
                  maxLength={2000}
                  aria-label={canonical("m0316")}
                  value={s.prediction.reason}
                  onChange={(e) =>
                    setState((v) => ({
                      ...v,
                      prediction: {
                        ...v.prediction,
                        reason: e.target.value,
                      },
                      predictionKey: null,
                      runConfig: null,
                      runPrediction: null,
                      runDate: null,
                      saved: false,
                    }))
                  }
                />
              </LocaleAttributes>
            </label>
            <LocaleText>
              {configError && (
                <p className="notice">
                  <LocaleText>{configError}</LocaleText>
                  <LocaleText>{canonical("m0317")}</LocaleText>
                </p>
              )}
            </LocaleText>
            <button
              className="button"
              disabled={!validPrediction(s.prediction) || !!configError}
              onClick={() =>
                setState((v) => ({
                  ...v,
                  predictionKey: physicalKey(id, v.config),
                  step: 2,
                }))
              }
            >
              <LocaleText>{canonical("m0318")}</LocaleText>
            </button>
          </section>
        )}
      </LocaleText>
      <LocaleText>
        {s.step === 2 && (
          <>
            <h2>
              <LocaleText>{canonical("m0319")}</LocaleText>
            </h2>
            {id === "rc-low-pass" && <WaveformSettingsHelp />}
            <ExperimentControls id={id} c={s.config} change={change} />
            <LocaleText>
              {configError && (
                <LocaleAttributes>
                  <p
                    role="alert"
                    aria-label={canonical("m0320")}
                    className="notice"
                  >
                    <LocaleText>{configError}</LocaleText>
                  </p>
                </LocaleAttributes>
              )}
            </LocaleText>
            <LocaleText>
              {!canRun(id, s) && (
                <div className="notice">
                  <LocaleText>{canonical("m0321")}</LocaleText>
                  <LocaleText> </LocaleText>
                  <button className="text-button" onClick={() => navigate(1)}>
                    <LocaleText>{canonical("m0322")}</LocaleText>
                  </button>
                </div>
              )}
            </LocaleText>
            <button
              className="button"
              disabled={!canRun(id, s) || !!configError}
              onClick={() => navigate(3)}
            >
              <LocaleText>{canonical("m0323")}</LocaleText>
            </button>
          </>
        )}
      </LocaleText>
      <LocaleText>
        {s.step === 3 && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0324")}</LocaleText>
            </h2>
            <LocaleAttributes>
              <svg
                className="experiment-circuit"
                viewBox="0 0 600 210"
                role="img"
                aria-label={
                  id === "rc-low-pass" ? canonical("m0325") : canonical("m0326")
                }
              >
                <path
                  d={
                    id === "rc-low-pass"
                      ? "M70 75V35H430M70 135V170H430"
                      : "M70 75V35H500V170H70V135"
                  }
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="3"
                />
                <circle
                  cx="70"
                  cy="105"
                  r="30"
                  fill="var(--surface)"
                  stroke="var(--accent)"
                  strokeWidth="3"
                />
                <rect
                  x="225"
                  y="20"
                  width="110"
                  height="30"
                  fill="var(--surface)"
                  stroke="var(--accent)"
                  strokeWidth="3"
                />
                <text x="235" y="12" fill="var(--ink)" fontSize="14">
                  R <LocaleText>{s.config.resistance}</LocaleText> Ω
                </text>
                <LocaleText>
                  {id === "rc-low-pass" && (
                    <>
                      <rect
                        x="120"
                        y="20"
                        width="55"
                        height="30"
                        fill="var(--surface)"
                        stroke="var(--accent)"
                        strokeWidth="2"
                      />
                      <text x="110" y="12" fontSize="12" fill="var(--ink)">
                        Rs <LocaleText>{s.config.sourceResistance}</LocaleText>{" "}
                        Ω
                      </text>
                      <path
                        d="M430 35V85M400 85H460M400 100H460M430 100V170"
                        stroke="var(--accent)"
                        strokeWidth="3"
                      />
                      <text x="210" y="70" fill="var(--ink)" fontSize="14">
                        <LocaleText>{canonical("m0327")}</LocaleText>
                      </text>
                      <text x="435" y="60" fill="var(--ink)" fontSize="14">
                        <LocaleText>{canonical("m0328")}</LocaleText>
                      </text>
                      <text x="340" y="130" fill="var(--ink)" fontSize="14">
                        C <LocaleText>{s.config.capacitance * 1e9}</LocaleText>{" "}
                        nF
                      </text>
                    </>
                  )}
                </LocaleText>
                <text x="90" y="200" fill="var(--muted)" fontSize="13">
                  <LocaleText>{canonical("m0329")}</LocaleText>
                </text>
              </svg>
            </LocaleAttributes>
            <p className="caption">
              <LocaleText>
                {id === "rc-low-pass"
                  ? canonical("m0330", {
                      p0: s.config.sourceResistance,
                      p1: s.config.scopeLoading
                        ? canonical("m0331")
                        : canonical("m0332"),
                    })
                  : canonical("m0333")}
              </LocaleText>
            </p>
            <button
              className="button"
              disabled={!canRun(id, s) || !!configError}
              onClick={() =>
                setState((v) => ({
                  ...v,
                  runConfig: structuredClone(v.config),
                  runPrediction: {
                    ...v.prediction,
                  },
                  runDate: new Date().toISOString(),
                  saved: false,
                }))
              }
            >
              <LocaleText>{canonical("m0334")}</LocaleText>
            </button>
            <LocaleText>
              {s.runConfig && s.runPrediction && (
                <>
                  <h3>
                    <LocaleText>{canonical("m0335")}</LocaleText>
                  </h3>
                  <ExperimentResults
                    id={id}
                    config={s.runConfig}
                    prediction={s.runPrediction}
                  />
                  <button className="button" onClick={() => navigate(4)}>
                    <LocaleText>{canonical("m0336")}</LocaleText>
                  </button>
                </>
              )}
            </LocaleText>
          </section>
        )}
      </LocaleText>
      <LocaleText>
        {s.step === 4 && s.runConfig && s.runPrediction && (
          <>
            <h2>
              <LocaleText>{canonical("m0337")}</LocaleText>
            </h2>
            <p className="caption">
              <LocaleText>{canonical("m0338")}</LocaleText>
            </p>
            <ExperimentResults
              id={id}
              config={s.runConfig}
              prediction={s.runPrediction}
              analyze
            />
            <section className="investigation-next">
              <h3><LocaleText>{canonical("q_investigate")}</LocaleText></h3>
              <p><LocaleText>{canonical("q_investigate_desc")}</LocaleText></p>
              <div className="actions">
                <Link className="text-link" href={`/lab/troubleshooting/${id === "rc-low-pass" ? "case-01" : "case-06"}`}><LocaleText>{canonical(id === "rc-low-pass" ? "q_reading" : "q_current")}</LocaleText> →</Link>
                <Link className="text-link" href={`/reflection/tutor#${id}`}><LocaleText>{canonical("q_tutor")}</LocaleText> →</Link>
              </div>
            </section>
            <button className="button" onClick={() => navigate(5)}>
              <LocaleText>{canonical("m0339")}</LocaleText>
            </button>
          </>
        )}
      </LocaleText>
      <LocaleText>
        {s.step === 5 && s.runConfig && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0340")}</LocaleText>
            </h2>
            <p>
              <Link className="text-link" href={`/reflection/tutor#${id}`}>
                <LocaleText>{canonical("m0341")}</LocaleText>
              </Link>
            </p>
            <p>
              <LocaleText>{canonical("m0342")}</LocaleText>
            </p>
            <LocaleText>
              {(
                [
                  ["hypothesis", canonical("m0343")],
                  ["evidence", canonical("m0344")],
                  ["explanation", canonical("m0345")],
                  ["nextTest", canonical("m0346")],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  <LocaleText>{label}</LocaleText>
                  <LocaleAttributes>
                    <textarea
                      maxLength={2000}
                      aria-label={label}
                      value={s.reflection[key]}
                      onChange={(e) =>
                        setState((v) => ({
                          ...v,
                          reflection: {
                            ...v.reflection,
                            [key]: e.target.value,
                          },
                        }))
                      }
                      disabled={s.saved}
                    />
                  </LocaleAttributes>
                </label>
              ))}
            </LocaleText>
            <button
              className="button"
              disabled={
                s.saved ||
                !learning.ready ||
                !Object.values(s.reflection).every((v) => v.trim())
              }
              onClick={save}
            >
              <LocaleText>
                {s.saved ? canonical("m0347") : canonical("m0348")}
              </LocaleText>
            </button>
            <p className="caption">
              <LocaleText>{canonical("m0349")}</LocaleText>
            </p>
            <Link className="text-link" href="/reflection">
              <LocaleText>{canonical("m0350")}</LocaleText>
            </Link>
          </section>
        )}
      </LocaleText>
      <LocaleText>
        {message && (
          <p role="status">
            <LocaleText>{message}</LocaleText>
          </p>
        )}
      </LocaleText>
    </>
  );
}
