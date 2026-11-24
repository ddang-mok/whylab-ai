"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
import { useState } from "react";
import { safetyModules } from "@/lib/instrument-safety/modules";
import { evaluateSafety, gradeScenario } from "@/lib/instrument-safety/rules";
import { knowledgeForInstrument } from "@/lib/knowledge/registry";
import { hasVerifiedEvidence } from "@/lib/knowledge/verification";
import { useSafetyTraining } from "./use-safety-training";
import { RuleResult } from "./rule-result";
export function InstrumentSafetyTraining({
  instrumentId,
}: {
  instrumentId: string;
}) {
  const module = safetyModules.find((m) => m.id === instrumentId)!;
  const [index, setIndex] = useState(0);
  const scenario = module.scenarios[index];
  const [hazards, setHazards] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [graded, setGraded] = useState<boolean | null>(null);
  const { state, setState, ready, error } = useSafetyTraining();
  const profile = knowledgeForInstrument(instrumentId);
  const facts =
    profile?.facts.filter((f) =>
      scenario.knowledgeFeatures.includes(f.feature),
    ) ?? [];
  const missing =
    facts.length !== scenario.knowledgeFeatures.length ||
    facts.some((f) => !hasVerifiedEvidence(f));
  const completion = module.scenarios.filter((s) =>
    state.completedScenarios.includes(s.id),
  ).length;
  function reset(next = index) {
    setIndex(next);
    setHazards([]);
    setReason("");
    setGraded(null);
  }
  function submit() {
    const correct = gradeScenario(scenario, hazards, reason);
    setGraded(correct);
    setState((s) => ({
      ...s,
      completedScenarios: correct
        ? Array.from(new Set([...s.completedScenarios, scenario.id]))
        : s.completedScenarios,
      attempts: [
        ...s.attempts,
        {
          scenarioId: scenario.id,
          hazards: [...hazards],
          reasonId: reason,
          correct,
        },
      ].slice(-100),
    }));
  }
  return (
    <>
      <Link className="text-link" href="/safety/instruments">
        <LocaleText>{canonical("m0424")}</LocaleText>
      </Link>
      <div className="page-label">
        <LocaleText>{canonical("qa0028")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{module.title}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0425")}</LocaleText>
      </p>
      <LocaleText>
        {error && (
          <p role="alert">
            <LocaleText>{error}</LocaleText>
          </p>
        )}
      </LocaleText>
      <div className="notice">
        <LocaleText>{canonical("m0426")}</LocaleText>
      </div>
      <div className="grid two">
        <LocaleText>
          {module.topics.map((t) => (
            <article className="card" key={t.title}>
              <h2>
                <LocaleText>{t.title}</LocaleText>
              </h2>
              <p>
                <LocaleText>{t.explanation}</LocaleText>
              </p>
            </article>
          ))}
        </LocaleText>
      </div>
      <p className="caption">
        <LocaleText>{canonical("m0427")}</LocaleText>
        <LocaleText>{ready ? completion : 0}</LocaleText> /{" "}
        <LocaleText>{module.scenarios.length}</LocaleText>
        <LocaleText>{canonical("m0428")}</LocaleText>
      </p>
      <LocaleAttributes>
        <progress
          aria-label={canonical("m0429")}
          max={module.scenarios.length}
          value={ready ? completion : 0}
        />
      </LocaleAttributes>
      <LocaleAttributes>
        <nav className="scenario-tabs" aria-label={canonical("m0430")}>
          <LocaleText>
            {module.scenarios.map((s, i) => (
              <button
                key={s.id}
                aria-pressed={index === i}
                onClick={() => reset(i)}
              >
                <LocaleText>{i + 1}</LocaleText>.{" "}
                <LocaleText>{s.title}</LocaleText>
                <LocaleText>
                  {ready && state.completedScenarios.includes(s.id)
                    ? canonical("m0431")
                    : ""}
                </LocaleText>
              </button>
            ))}
          </LocaleText>
        </nav>
      </LocaleAttributes>
      <article className="card">
        <span className="eyebrow">
          {" "}
          <LocaleText>{canonical("qa0029")}</LocaleText>{" "}
          <LocaleText>{index + 1}</LocaleText> /{" "}
          <LocaleText>{module.scenarios.length}</LocaleText>
        </span>
        <h2>
          <LocaleText>{scenario.title}</LocaleText>
        </h2>
        <p className="lesson-text">
          <LocaleText>{scenario.situation}</LocaleText>
        </p>
        <p className="caption">
          <LocaleText>{canonical("m0432")}</LocaleText>
          <LocaleText>{scenario.affected.join(" · ")}</LocaleText>
        </p>
        <fieldset disabled={graded !== null}>
          <legend>
            <LocaleText>{canonical("m0433")}</LocaleText>
          </legend>
          <LocaleText>
            {scenario.hazards.map((h) => (
              <label className="option" key={h.id}>
                <input
                  type="checkbox"
                  checked={hazards.includes(h.id)}
                  onChange={(e) =>
                    setHazards((v) =>
                      e.target.checked
                        ? [...v, h.id]
                        : v.filter((x) => x !== h.id),
                    )
                  }
                />
                <LocaleText>{h.label}</LocaleText>
              </label>
            ))}
          </LocaleText>
        </fieldset>
        <fieldset disabled={graded !== null}>
          <legend>
            <LocaleText>{canonical("m0434")}</LocaleText>
          </legend>
          <LocaleText>
            {scenario.reasons.map((r) => (
              <label className="option" key={r.id}>
                <input
                  type="radio"
                  name="scenario-reason"
                  checked={reason === r.id}
                  onChange={() => setReason(r.id)}
                />
                <LocaleText>{r.label}</LocaleText>
              </label>
            ))}
          </LocaleText>
        </fieldset>
        <div className="actions">
          <button
            className="button"
            disabled={!ready || !hazards.length || !reason || graded !== null}
            onClick={submit}
          >
            <LocaleText>{canonical("m0435")}</LocaleText>
          </button>
          <LocaleText>
            {graded !== null && (
              <button className="button secondary" onClick={() => reset()}>
                <LocaleText>{canonical("m0436")}</LocaleText>
              </button>
            )}
          </LocaleText>
        </div>
        <LocaleText>
          {graded !== null && (
            <div role="status" className="feedback">
              <strong>
                <LocaleText>
                  {graded ? canonical("m0437") : canonical("m0438")}
                </LocaleText>
              </strong>
              <p>
                <LocaleText>{canonical("m0439")}</LocaleText>
                <LocaleText> </LocaleText>
                <LocaleText>
                  {scenario.hazards
                    .filter((h) => scenario.correctHazards.includes(h.id))
                    .map((h) => h.label)
                    .join(" · ")}
                </LocaleText>
              </p>
              <p>
                <LocaleText>{canonical("m0440")}</LocaleText>
                <LocaleText> </LocaleText>
                <LocaleText>
                  {
                    scenario.reasons.find(
                      (r) => r.id === scenario.correctReason,
                    )?.label
                  }
                </LocaleText>
              </p>
              <p>
                <LocaleText>{scenario.explanation}</LocaleText>
              </p>
              <p className="caption">
                <LocaleText>
                  {missing ? canonical("m0441") : canonical("m0442")}
                </LocaleText>
              </p>
              <Link
                className="text-link"
                href={`/instruments/${instrumentId}#instrument-evidence`}
              >
                <LocaleText>{canonical("m0443")}</LocaleText>
              </Link>
            </div>
          )}
        </LocaleText>
        <LocaleText>
          {graded !== null && (
            <RuleResult
              result={evaluateSafety(scenario.observations, missing)}
            />
          )}
        </LocaleText>
        <div className="lesson-navigation">
          <button
            className="text-button"
            disabled={index === 0}
            onClick={() => reset(index - 1)}
          >
            <LocaleText>{canonical("m0444")}</LocaleText>
          </button>
          <LocaleText>
            {index < module.scenarios.length - 1 ? (
              <button className="text-button" onClick={() => reset(index + 1)}>
                <LocaleText>{canonical("m0445")}</LocaleText>
              </button>
            ) : (
              <Link className="text-link" href="/safety/prelab">
                <LocaleText>{canonical("m0069")}</LocaleText>
              </Link>
            )}
          </LocaleText>
        </div>
      </article>
    </>
  );
}
