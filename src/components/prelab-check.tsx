"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
import { prelabChecklist } from "@/lib/instrument-safety/checklist";
import { evaluateSafety } from "@/lib/instrument-safety/rules";
import { useSafetyTraining } from "./use-safety-training";
import { RuleResult } from "./rule-result";
export function PrelabCheck() {
  const { state, setState, ready, error } = useSafetyTraining();
  const understood = prelabChecklist.filter(
    (c) => state.checklist[c.id] === "understood",
  ).length;
  const review =
    Object.values(state.checklist).some((a) => a === "uncertain") ||
    !!state.instructorNotes.trim();
  // Self-reported understanding never turns missing physical evidence into verified ratings.
  const result = evaluateSafety(
    {
      "rating-unknown": "unknown",
    },
    true,
    review,
  );
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0034")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0565")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0566")}</LocaleText>
      </p>
      <LocaleText>
        {error && (
          <p role="alert">
            <LocaleText>{error}</LocaleText>
          </p>
        )}
      </LocaleText>
      <div className="notice">
        <LocaleText>{canonical("m0567")}</LocaleText>
      </div>
      <p>
        <LocaleText>{canonical("m0568")}</LocaleText>
        <LocaleText>{ready ? understood : 0}</LocaleText> /{" "}
        <LocaleText>{prelabChecklist.length}</LocaleText>
      </p>
      <LocaleAttributes>
        <progress
          aria-label={canonical("m0569")}
          value={ready ? understood : 0}
          max={prelabChecklist.length}
        />
      </LocaleAttributes>
      <div className="grid two">
        <LocaleText>
          {prelabChecklist.map((c) => (
            <fieldset className="card prelab-item" key={c.id} disabled={!ready}>
              <legend>
                <LocaleText>{c.title}</LocaleText>
              </legend>
              <p>
                <LocaleText>{c.prompt}</LocaleText>
              </p>
              <LocaleText>
                {(
                  [
                    ["not-reviewed", canonical("m0570")],
                    ["understood", canonical("m0571")],
                    ["uncertain", canonical("m0572")],
                  ] as const
                ).map(([value, label]) => (
                  <label className="option" key={value}>
                    <input
                      type="radio"
                      name={c.id}
                      checked={state.checklist[c.id] === value}
                      onChange={() =>
                        setState((s) => ({
                          ...s,
                          checklist: {
                            ...s.checklist,
                            [c.id]: value,
                          },
                        }))
                      }
                    />
                    <LocaleText>{label}</LocaleText>
                  </label>
                ))}
              </LocaleText>
            </fieldset>
          ))}
        </LocaleText>
      </div>
      <article className="card">
        <label>
          <LocaleText>{canonical("m0573")}</LocaleText>
          <LocaleAttributes>
            <textarea
              maxLength={2000}
              value={state.riskNotes}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  riskNotes: e.target.value,
                }))
              }
              placeholder={canonical("m0574")}
            />
          </LocaleAttributes>
        </label>
        <label>
          <LocaleText>{canonical("m0575")}</LocaleText>
          <LocaleAttributes>
            <textarea
              maxLength={2000}
              value={state.instructorNotes}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  instructorNotes: e.target.value,
                }))
              }
              placeholder={canonical("m0576")}
            />
          </LocaleAttributes>
        </label>
        <p className="caption">
          <LocaleText>{canonical("m0577")}</LocaleText>
        </p>
      </article>
      <RuleResult result={result} />
      <div className="actions">
        <Link href="/safety/instruments" className="button">
          <LocaleText>{canonical("m0578")}</LocaleText>
        </Link>
        <Link href="/lab" className="text-link">
          <LocaleText>{canonical("m0579")}</LocaleText>
        </Link>
      </div>
    </>
  );
}
