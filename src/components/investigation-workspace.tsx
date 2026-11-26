"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
import { useState } from "react";
import {
  hypotheses,
  type InvestigationCase,
  type HypothesisId,
} from "@/lib/investigations/registry";
import {
  observeCase,
  referenceParameters,
  resolveParameters,
  applyTrial,
  formatField,
  materiallyDifferent,
  evidenceSupports,
  type Trial,
} from "@/lib/investigations/model";
import {
  assessConclusion,
  alternativeExplanation,
  type Verdict,
} from "@/lib/investigations/state";
import { useInvestigation } from "./use-investigation";
import { InvestigationObservation } from "./investigation-observation";
const steps = [
  canonical("m0459"),
  canonical("m0460"),
  canonical("m0461"),
  canonical("m0462"),
  canonical("m0463"),
  canonical("m0464"),
];
export function InvestigationWorkspace({
  scenario: s,
}: {
  scenario: InvestigationCase;
}) {
  const { state: d, setState, ready, error } = useInvestigation(s);
  const [variable, setVariable] = useState(s.controls[0].id);
  const [value, setValue] = useState("0");
  const [message, setMessage] = useState("");
  const current = resolveParameters(s, d.history);
  const initialObservation = observeCase(s, s.initial);
  const referenceObservation = observeCase(s, referenceParameters(s));
  const currentObservation = observeCase(s, current);
  const control = s.controls.find((c) => c.id === variable)!;
  const option = control.values[Number(value)];
  const changed = option && option.value !== current[variable];
  const next = (step: number) => {
    setMessage("");
    setState((v) => ({
      ...v,
      step,
      unlocked: Math.max(v.unlocked, step),
    }));
  };
  function run() {
    if (!changed || !d.workingReason.trim() || d.history.length >= 100) return;
    const trial: Trial = {
      variable,
      value: option.value,
      hypothesis: d.workingHypothesis,
      reason: d.workingReason,
      date: new Date().toISOString(),
    };
    applyTrial(s, current, trial);
    setState((v) => ({
      ...v,
      history: [...v.history, trial],
    }));
    setMessage(canonical("m0465"));
  }
  function conclude() {
    if (
      !d.initialHypothesis ||
      !d.history.length ||
      !d.evidence.trim() ||
      !d.conclusion.trim() ||
      !d.workingReason.trim() ||
      d.attempts.length >= 100
    )
      return;
    const outcome = assessConclusion(
      s,
      d.history,
      d.inspected,
      d.workingHypothesis,
      d.verdict,
    );
    setState((v) => ({
      ...v,
      attempts: [
        ...v.attempts,
        {
          hypothesis: v.workingHypothesis,
          reason: v.workingReason,
          evidence: v.evidence,
          conclusion: v.conclusion,
          verdict: v.verdict,
          trialCount: v.history.length,
          inspected: v.inspected,
          outcome,
        },
      ],
    }));
    setMessage(
      outcome === "supported"
        ? canonical("m0466")
        : outcome === "insufficient"
          ? canonical("m0467")
          : canonical("m0468"),
    );
  }
  const hypothesisForm = (
    <>
      <label>
        <LocaleText>{canonical("m0469")}</LocaleText>
        <LocaleAttributes>
          <select
            aria-label={canonical("m0469")}
            value={d.workingHypothesis}
            onChange={(e) =>
              setState((v) => ({
                ...v,
                workingHypothesis: e.target.value as HypothesisId,
              }))
            }
          >
            <LocaleText>
              {hypotheses.map((h) => (
                <option key={h.id} value={h.id}>
                  <LocaleText>{h.label}</LocaleText>
                </option>
              ))}
            </LocaleText>
          </select>
        </LocaleAttributes>
      </label>
      <label>
        <LocaleText>{canonical("m0470")}</LocaleText>
        <LocaleAttributes>
          <textarea
            aria-label={canonical("m0470")}
            maxLength={2000}
            value={d.workingReason}
            onChange={(e) =>
              setState((v) => ({
                ...v,
                workingReason: e.target.value,
              }))
            }
          />
        </LocaleAttributes>
      </label>
    </>
  );
  if (!ready)
    return (
      <p role="status">
        <LocaleText>{canonical("m0471")}</LocaleText>
      </p>
    );
  return (
    <>
      <Link className="text-link" href="/lab/troubleshooting">
        <LocaleText>{canonical("m0472")}</LocaleText>
      </Link>
      <div className="page-label">
        {" "}
        <LocaleText>{canonical("qa0032")}</LocaleText>{" "}
        <LocaleText>{s.id.toUpperCase()}</LocaleText>
      </div>
      <h1>
        <LocaleText>{s.title}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{s.question}</LocaleText>
      </p>
      <div className="notice">
        <LocaleText>{canonical("m0473")}</LocaleText>
      </div>
      <LocaleText>
        {error && (
          <p role="alert">
            <LocaleText>{error}</LocaleText>
          </p>
        )}
      </LocaleText>
      <LocaleAttributes>
        <nav className="experiment-steps" aria-label={canonical("m0474")}>
          <LocaleText>
            {steps.map((label, i) => (
              <button
                key={label}
                disabled={i > d.unlocked}
                aria-current={d.step === i ? "step" : undefined}
                onClick={() => next(i)}
              >
                <LocaleText>{i + 1}</LocaleText>.{" "}
                <LocaleText>{label}</LocaleText>
              </button>
            ))}
          </LocaleText>
        </nav>
      </LocaleAttributes>
      <LocaleText verbatim>
        {d.step === 0 && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0475")}</LocaleText>
            </h2>
            <p>
              <LocaleText>{canonical("m0476")}</LocaleText>
            </p>
            <label>
              <LocaleText>{canonical("m0477")}</LocaleText>
              <LocaleAttributes>
                <input
                  aria-label={canonical("m0477")}
                  disabled={d.unlocked > 0}
                  value={d.prediction}
                  maxLength={2000}
                  onChange={(e) =>
                    setState((v) => ({
                      ...v,
                      prediction: e.target.value,
                    }))
                  }
                />
              </LocaleAttributes>
            </label>
            <label>
              <LocaleText>{canonical("m0478")}</LocaleText>
              <LocaleAttributes>
                <textarea
                  aria-label={canonical("m0478")}
                  maxLength={2000}
                  disabled={d.unlocked > 0}
                  value={d.predictionReason}
                  onChange={(e) =>
                    setState((v) => ({
                      ...v,
                      predictionReason: e.target.value,
                    }))
                  }
                />
              </LocaleAttributes>
            </label>
            <button
              className="button"
              disabled={!d.prediction.trim() || !d.predictionReason.trim()}
              onClick={() => next(1)}
            >
              <LocaleText>{canonical("m0479")}</LocaleText>
            </button>
          </section>
        )}
      </LocaleText>
      <LocaleText>
        {d.step === 1 && (
          <>
            <h2>
              <LocaleText>{canonical("m0480")}</LocaleText>
            </h2>
            <InvestigationObservation scenario={s} parameters={s.initial} />
            <button className="button" onClick={() => next(2)}>
              <LocaleText>{canonical("m0481")}</LocaleText>
            </button>
          </>
        )}
      </LocaleText>
      <LocaleText verbatim>
        {d.step === 2 && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0482")}</LocaleText>
            </h2>
            <p>
              <LocaleText>{canonical("m0483")}</LocaleText>
              <LocaleText verbatim>{d.prediction}</LocaleText>
            </p>
            <p>
              <LocaleText>{canonical("m0484")}</LocaleText>
              <LocaleText verbatim>{d.predictionReason}</LocaleText>
            </p>
            <p className="caption">
              <LocaleText>{canonical("m0485")}</LocaleText>
            </p>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>
                      <LocaleText>{canonical("m0486")}</LocaleText>
                    </th>
                    <th>
                      <LocaleText>{canonical("m0487")}</LocaleText>
                    </th>
                    <th>
                      <LocaleText>{canonical("m0488")}</LocaleText>
                    </th>
                    <th>
                      <LocaleText>{canonical("m0461")}</LocaleText>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <LocaleText>
                    {initialObservation.fields.map((f) => {
                      const ref = referenceObservation.fields.find(
                        (v) => v.id === f.id,
                      )!;
                      return (
                        <tr key={f.id}>
                          <th>
                            <LocaleText>{f.label}</LocaleText>
                          </th>
                          <td>
                            <LocaleText>{formatField(ref)}</LocaleText>
                          </td>
                          <td>
                            <LocaleText>{formatField(f)}</LocaleText>
                          </td>
                          <td>
                            <LocaleText>
                              {f.value === null || ref.value === null
                                ? canonical("m0489")
                                : materiallyDifferent(f.value, ref.value)
                                  ? canonical("m0490")
                                  : canonical("m0491")}
                            </LocaleText>
                          </td>
                        </tr>
                      );
                    })}
                  </LocaleText>
                </tbody>
              </table>
            </div>
            <button className="button" onClick={() => next(3)}>
              <LocaleText>{canonical("m0492")}</LocaleText>
            </button>
          </section>
        )}
      </LocaleText>
      <LocaleText verbatim>
        {d.step === 3 && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0493")}</LocaleText>
            </h2>
            <LocaleText verbatim>
              {d.initialHypothesis ? (
                <>
                  <p>
                    <LocaleText>{canonical("m0494")}</LocaleText>
                    <LocaleText> </LocaleText>
                    <LocaleText>
                      {
                        hypotheses.find((h) => h.id === d.initialHypothesis!.id)
                          ?.label
                      }
                    </LocaleText>
                  </p>
                  <p>
                    <LocaleText verbatim>
                      {d.initialHypothesis.reason}
                    </LocaleText>
                  </p>
                  <p>
                    <LocaleText>{canonical("m0495")}</LocaleText>
                  </p>
                </>
              ) : (
                hypothesisForm
              )}
            </LocaleText>
            <button
              className="button"
              disabled={!d.workingReason.trim()}
              onClick={() => {
                setState((v) => ({
                  ...v,
                  initialHypothesis: v.initialHypothesis ?? {
                    id: v.workingHypothesis,
                    reason: v.workingReason,
                  },
                  step: 4,
                  unlocked: Math.max(v.unlocked, 4),
                }));
                setMessage("");
              }}
            >
              <LocaleText>{canonical("m0496")}</LocaleText>
            </button>
          </section>
        )}
      </LocaleText>
      <LocaleText verbatim>
        {d.step === 4 && (
          <>
            <h2>
              <LocaleText>{canonical("m0497")}</LocaleText>
            </h2>
            <div className="grid two">
              <section className="card">
                <LocaleText>{hypothesisForm}</LocaleText>
                <label>
                  <LocaleText>{canonical("m0498")}</LocaleText>
                  <LocaleAttributes>
                    <select
                      aria-label={canonical("m0498")}
                      value={variable}
                      onChange={(e) => {
                        setVariable(e.target.value);
                        setValue("0");
                      }}
                    >
                      <LocaleText>
                        {s.controls.map((c) => (
                          <option key={c.id} value={c.id}>
                            <LocaleText>{c.label}</LocaleText>
                          </option>
                        ))}
                      </LocaleText>
                    </select>
                  </LocaleAttributes>
                </label>
                <p>
                  <LocaleText>{canonical("m0499")}</LocaleText>
                  <LocaleText> </LocaleText>
                  <LocaleText>
                    {
                      control.values.find((o) => o.value === current[variable])
                        ?.label
                    }
                  </LocaleText>
                </p>
                <label>
                  <LocaleText>{canonical("m0500")}</LocaleText>
                  <LocaleAttributes>
                    <select
                      aria-label={canonical("m0500")}
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                    >
                      <LocaleText>
                        {control.values.map((o, i) => (
                          <option key={i} value={i}>
                            <LocaleText>{o.label}</LocaleText>
                          </option>
                        ))}
                      </LocaleText>
                    </select>
                  </LocaleAttributes>
                </label>
                <p className="caption">
                  <LocaleText>{canonical("m0501")}</LocaleText>
                </p>
                <button
                  className="button"
                  disabled={
                    !changed ||
                    !d.workingReason.trim() ||
                    d.history.length >= 100
                  }
                  onClick={run}
                >
                  <LocaleText>{canonical("m0502")}</LocaleText>
                </button>
                <hr />
                <button
                  className="button secondary"
                  disabled={d.inspected}
                  onClick={() =>
                    setState((v) => ({
                      ...v,
                      inspected: true,
                    }))
                  }
                >
                  <LocaleText>
                    {d.inspected ? canonical("m0503") : canonical("m0504")}
                  </LocaleText>
                </button>
                <LocaleText>
                  {d.inspected && (
                    <div className="notice">
                      <p>
                        <LocaleText>
                          {s.kind === "rc"
                            ? canonical("m0505", {
                                p0: currentObservation.config.scope.actualProbe,
                                p1: currentObservation.config.scope
                                  .configuredProbe,
                                p2: currentObservation.config.resistance,
                                p3: Number(
                                  (
                                    currentObservation.config.capacitance * 1e9
                                  ).toPrecision(8),
                                ),
                                p4: currentObservation.config.frequency,
                                p5: currentObservation.config.sourceResistance,
                              })
                            : canonical("m0506", {
                                p0: currentObservation.config.resistance,
                                p1: currentObservation.config.voltage,
                                p2: currentObservation.config.currentLimit,
                                p3: currentObservation.config.meter.mode,
                              })}
                        </LocaleText>
                      </p>
                      <ul>
                        <LocaleText>
                          {s.controls.map((c) => (
                            <li key={c.id}>
                              <LocaleText>{c.label}</LocaleText>:
                              <LocaleText> </LocaleText>
                              <LocaleText>
                                {
                                  c.values.find(
                                    (o) => o.value === current[c.id],
                                  )?.label
                                }
                              </LocaleText>
                            </li>
                          ))}
                        </LocaleText>
                      </ul>
                      <p>
                        <LocaleText>{canonical("m0507")}</LocaleText>
                      </p>
                    </div>
                  )}
                </LocaleText>
                <LocaleText>
                  {d.history.length >= 100 && (
                    <p className="caption">
                      <LocaleText>{canonical("m0508")}</LocaleText>
                    </p>
                  )}
                </LocaleText>
              </section>
              <section className="card">
                <h3>
                  <LocaleText>{canonical("m0509")}</LocaleText>
                </h3>
                <InvestigationObservation scenario={s} parameters={current} />
              </section>
            </div>
            <section className="card">
              <h3>
                <LocaleText>{canonical("m0510")}</LocaleText>
                <LocaleText>{d.history.length}</LocaleText>
                <LocaleText>{canonical("m0511")}</LocaleText>
              </h3>
              <LocaleText verbatim>
                {d.history.length === 0 ? (
                  <p>
                    <LocaleText>{canonical("m0512")}</LocaleText>
                  </p>
                ) : (
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>
                            <LocaleText>{canonical("m0513")}</LocaleText>
                          </th>
                          <th>
                            <LocaleText>{canonical("m0514")}</LocaleText>
                          </th>
                          <th>
                            <LocaleText>{canonical("m0515")}</LocaleText>
                          </th>
                          <th>
                            <LocaleText>{canonical("m0462")}</LocaleText>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <LocaleText verbatim>
                          {d.history.map((t, i) => {
                            const before = resolveParameters(
                              s,
                              d.history.slice(0, i),
                            );
                            const after = applyTrial(s, before, t);
                            const a = observeCase(s, before).fields.find(
                              (f) => f.id === s.primary,
                            )!;
                            const b = observeCase(s, after).fields.find(
                              (f) => f.id === s.primary,
                            )!;
                            return (
                              <tr key={i}>
                                <th>
                                  <LocaleText>{i + 1}</LocaleText>.
                                  <LocaleText> </LocaleText>
                                  <LocaleText>
                                    {
                                      s.controls.find(
                                        (c) => c.id === t.variable,
                                      )?.label
                                    }
                                  </LocaleText>
                                  :{" "}
                                  <LocaleText>
                                    {String(before[t.variable])}
                                  </LocaleText>{" "}
                                  → <LocaleText>{String(t.value)}</LocaleText>
                                </th>
                                <td>
                                  <LocaleText>{formatField(a)}</LocaleText>
                                </td>
                                <td>
                                  <LocaleText>{formatField(b)}</LocaleText>
                                </td>
                                <td>
                                  <LocaleText>
                                    {
                                      hypotheses.find(
                                        (h) => h.id === t.hypothesis,
                                      )?.label
                                    }
                                  </LocaleText>
                                  <details>
                                    <summary>
                                      <LocaleText>
                                        {canonical("m0516")}
                                      </LocaleText>
                                    </summary>
                                    <LocaleText verbatim>{t.reason}</LocaleText>
                                  </details>
                                </td>
                              </tr>
                            );
                          })}
                        </LocaleText>
                      </tbody>
                    </table>
                  </div>
                )}
              </LocaleText>
            </section>
            <button
              className="button"
              disabled={!d.history.length}
              onClick={() => next(5)}
            >
              <LocaleText>{canonical("m0517")}</LocaleText>
            </button>
          </>
        )}
      </LocaleText>
      <LocaleText verbatim>
        {d.step === 5 && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0518")}</LocaleText>
            </h2>
            <p>
              <Link className="text-link" href={`/reflection/tutor#${s.id}`}>
                <LocaleText>{canonical("m0519")}</LocaleText>
              </Link>
            </p>
            <div className="notice">
              <strong>
                <LocaleText>{canonical("m0520")}</LocaleText>
              </strong>
              <p>
                <LocaleText verbatim>{d.prediction}</LocaleText> ·{" "}
                <LocaleText verbatim>{d.predictionReason}</LocaleText>
              </p>
              <p>
                <LocaleText>
                  {
                    hypotheses.find((h) => h.id === d.initialHypothesis?.id)
                      ?.label
                  }
                </LocaleText>
                <LocaleText> </LocaleText>·{" "}
                <LocaleText verbatim>{d.initialHypothesis?.reason}</LocaleText>
              </p>
            </div>
            <LocaleText>{hypothesisForm}</LocaleText>
            <label>
              <LocaleText>{canonical("m0521")}</LocaleText>
              <LocaleAttributes>
                <select
                  aria-label={canonical("m0521")}
                  value={d.verdict}
                  onChange={(e) =>
                    setState((v) => ({
                      ...v,
                      verdict: e.target.value as Verdict,
                    }))
                  }
                >
                  <option value="inconclusive">
                    <LocaleText>{canonical("m0522")}</LocaleText>
                  </option>
                  <option value="supports">
                    <LocaleText>{canonical("m0523")}</LocaleText>
                  </option>
                  <option value="rejects">
                    <LocaleText>{canonical("m0524")}</LocaleText>
                  </option>
                </select>
              </LocaleAttributes>
            </label>
            <label>
              <LocaleText>{canonical("m0525")}</LocaleText>
              <LocaleAttributes>
                <textarea
                  aria-label={canonical("m0525")}
                  maxLength={2000}
                  value={d.evidence}
                  onChange={(e) =>
                    setState((v) => ({
                      ...v,
                      evidence: e.target.value,
                    }))
                  }
                />
              </LocaleAttributes>
            </label>
            <label>
              <LocaleText>{canonical("m0526")}</LocaleText>
              <LocaleAttributes>
                <textarea
                  aria-label={canonical("m0526")}
                  maxLength={2000}
                  value={d.conclusion}
                  onChange={(e) =>
                    setState((v) => ({
                      ...v,
                      conclusion: e.target.value,
                    }))
                  }
                />
              </LocaleAttributes>
            </label>
            <div className="actions">
              <button
                className="button"
                disabled={
                  !d.evidence.trim() ||
                  !d.conclusion.trim() ||
                  !d.workingReason.trim() ||
                  d.attempts.length >= 100
                }
                onClick={conclude}
              >
                <LocaleText>{canonical("m0527")}</LocaleText>
              </button>
              <button className="text-button" onClick={() => next(4)}>
                <LocaleText>{canonical("m0528")}</LocaleText>
              </button>
            </div>
            <p className="caption">
              <LocaleText>{canonical("m0529")}</LocaleText>
            </p>
            <LocaleText verbatim>
              {d.attempts.length > 0 && (
                <>
                  <h3>
                    <LocaleText>{canonical("m0530")}</LocaleText>
                  </h3>
                  <p>
                    <LocaleText>{s.mechanism}</LocaleText>
                  </p>
                  <LocaleText>
                    {hypotheses
                      .filter((h) => h.id !== s.expected)
                      .map((h) => (
                        <details key={h.id}>
                          <summary>
                            <LocaleText>{h.label}</LocaleText>
                            <LocaleText>{canonical("m0531")}</LocaleText>
                          </summary>
                          <p>
                            <LocaleText>
                              {alternativeExplanation(s, h.id)}
                            </LocaleText>
                          </p>
                        </details>
                      ))}
                  </LocaleText>
                  <h3>
                    <LocaleText>{canonical("m0532")}</LocaleText>
                  </h3>
                  <LocaleText verbatim>
                    {d.attempts.map((a, i) => (
                      <article className="feedback" key={i}>
                        <strong>
                          <LocaleText>{i + 1}</LocaleText>.
                          <LocaleText> </LocaleText>
                          <LocaleText>
                            {a.outcome === "supported"
                              ? canonical("m0533")
                              : a.outcome === "insufficient"
                                ? canonical("m0534")
                                : canonical("m0535")}
                          </LocaleText>
                        </strong>
                        <p>
                          <LocaleText>
                            {
                              hypotheses.find((h) => h.id === a.hypothesis)
                                ?.label
                            }
                          </LocaleText>{" "}
                          ·<LocaleText> </LocaleText>
                          <LocaleText verbatim>{a.reason}</LocaleText>
                        </p>
                        <p>
                          <LocaleText>{canonical("m0536")}</LocaleText>
                          <LocaleText>{a.trialCount}</LocaleText>
                          <LocaleText>{canonical("m0537")}</LocaleText>
                          <LocaleText verbatim>{a.evidence}</LocaleText>
                        </p>
                        <p>
                          <LocaleText verbatim>{a.conclusion}</LocaleText>
                        </p>
                      </article>
                    ))}
                  </LocaleText>
                </>
              )}
            </LocaleText>
          </section>
        )}
      </LocaleText>
      <LocaleText>
        {d.step >= 1 && (
          <section className="card investigation-hints">
            <h3>
              <LocaleText>{canonical("m0538")}</LocaleText>
            </h3>
            <button
              className="button secondary"
              disabled={d.hints >= 3}
              onClick={() =>
                setState((v) => ({
                  ...v,
                  hints: v.hints + 1,
                }))
              }
            >
              <LocaleText>{canonical("m0539")}</LocaleText>
              <LocaleText>{d.hints}</LocaleText>/3)
            </button>
            <LocaleText>
              {s.hints.slice(0, d.hints).map((hint, i) => (
                <p key={i}>
                  <LocaleText>{canonical("m0540")}</LocaleText>
                  <LocaleText>{i + 1}</LocaleText>:{" "}
                  <LocaleText>{hint}</LocaleText>
                </p>
              ))}
            </LocaleText>
          </section>
        )}
      </LocaleText>
      <LocaleText>
        {message && (
          <LocaleAttributes>
            <p role="status" aria-label={canonical("m0541")}>
              <LocaleText>{message}</LocaleText>
            </p>
          </LocaleAttributes>
        )}
      </LocaleText>
      <p className="caption">
        <LocaleText>{canonical("m0542")}</LocaleText>
      </p>
    </>
  );
}
