"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import { useState } from "react";
import { useLearning } from "./learning-provider";
export function Reflection() {
  const { state, ready, update } = useLearning();
  const [observation, setObservation] = useState("");
  const [hypothesis, setHypothesis] = useState("");
  const [evidence, setEvidence] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [saved, setSaved] = useState(false);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    update((s) => ({
      ...s,
      reflections: [
        {
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          observation,
          hypothesis,
          evidence,
          conclusion,
          source: "self",
        },
        ...s.reflections,
      ],
    }));
    setSaved(true);
    setObservation("");
    setHypothesis("");
    setEvidence("");
    setConclusion("");
  }
  return (
    <>
      <div className="notice">
        <LocaleText>{canonical("m0654")}</LocaleText>
      </div>
      <div className="grid two">
        <form className="card" onSubmit={submit}>
          <span className="eyebrow">
            <LocaleText>{canonical("qa0037")}</LocaleText>
          </span>
          <h2>
            <LocaleText>{canonical("m0655")}</LocaleText>
          </h2>
          <label>
            <LocaleText>{canonical("m0656")}</LocaleText>
            <LocaleAttributes>
              <textarea
                required
                maxLength={2000}
                value={observation}
                onChange={(e) => {
                  setObservation(e.target.value);
                  setSaved(false);
                }}
                placeholder={canonical("m0657")}
                aria-label={canonical("m0656")}
              />
            </LocaleAttributes>
          </label>
          <label>
            <LocaleText>{canonical("m0343")}</LocaleText>
            <LocaleAttributes>
              <textarea
                required
                maxLength={2000}
                value={hypothesis}
                onChange={(e) => setHypothesis(e.target.value)}
                aria-label={canonical("m0343")}
              />
            </LocaleAttributes>
          </label>
          <label>
            <LocaleText>{canonical("m0658")}</LocaleText>
            <LocaleAttributes>
              <textarea
                required
                maxLength={2000}
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                placeholder={canonical("m0659")}
                aria-label={canonical("m0658")}
              />
            </LocaleAttributes>
          </label>
          <label>
            <LocaleText>{canonical("m0660")}</LocaleText>
            <LocaleAttributes>
              <textarea
                required
                maxLength={2000}
                value={conclusion}
                onChange={(e) => setConclusion(e.target.value)}
                placeholder={canonical("m0661")}
                aria-label={canonical("m0660")}
              />
            </LocaleAttributes>
          </label>
          <button
            className="button"
            disabled={
              !ready ||
              ![observation, hypothesis, evidence, conclusion].every((x) =>
                x.trim(),
              )
            }
          >
            <LocaleText>{canonical("m0662")}</LocaleText>
          </button>
          <LocaleText>
            {saved && (
              <p role="status">
                <LocaleText>{canonical("m0663")}</LocaleText>
              </p>
            )}
          </LocaleText>
          <p className="caption">
            <LocaleText>{canonical("m0664")}</LocaleText>
          </p>
        </form>
        <aside>
          <article className="card">
            <span className="eyebrow">
              <LocaleText>{canonical("m0665")}</LocaleText>
            </span>
            <h2>
              <LocaleText>{canonical("m0666")}</LocaleText>
            </h2>
            <ul className="prompt-list">
              <li>
                <LocaleText>{canonical("m0667")}</LocaleText>
              </li>
              <li>
                <LocaleText>{canonical("m0668")}</LocaleText>
              </li>
              <li>
                <LocaleText>{canonical("m0669")}</LocaleText>
              </li>
            </ul>
            <p className="caption">
              <LocaleText>{canonical("m0670")}</LocaleText>
            </p>
          </article>
          <h2>
            <LocaleText>{canonical("m0178")}</LocaleText>
          </h2>
          <LocaleText>
            {ready && state.reflections.length === 0 && (
              <div className="empty">
                <LocaleText>{canonical("m0671")}</LocaleText>
              </div>
            )}
          </LocaleText>
          <LocaleText verbatim>
            {state.reflections.map((s) => (
              <details className="card" key={s.id}>
                <summary>
                  <LocaleText verbatim>{s.hypothesis}</LocaleText>
                </summary>
                <span className="eyebrow">
                  <LocaleText>{canonical("m0179")}</LocaleText>
                </span>
                <p>
                  <b>
                    <LocaleText>{canonical("m0460")}</LocaleText>
                  </b>{" "}
                  <LocaleText verbatim>{s.observation}</LocaleText>
                </p>
                <p>
                  <b>
                    <LocaleText>{canonical("m0672")}</LocaleText>
                  </b>{" "}
                  <LocaleText verbatim>{s.evidence}</LocaleText>
                </p>
                <p>
                  <b>
                    <LocaleText>{canonical("m0464")}</LocaleText>
                  </b>{" "}
                  <LocaleText verbatim>{s.conclusion}</LocaleText>
                </p>
                <button
                  className="text-button"
                  onClick={() =>
                    update((v) => ({
                      ...v,
                      reflections: v.reflections.filter((x) => x.id !== s.id),
                    }))
                  }
                >
                  <LocaleText>{canonical("m0673")}</LocaleText>
                </button>
              </details>
            ))}
          </LocaleText>
        </aside>
      </div>
    </>
  );
}
