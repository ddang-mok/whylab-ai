"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
import { useState } from "react";
import {
  safetyLessons,
  safetyWarning,
  gradeSafetyAnswer,
  safetyCompletion,
} from "@/lib/safety";
import { useLearning } from "./learning-provider";
import { SafetyDiagram } from "./safety-diagram";
export function SafetyAcademy() {
  const [active, setActive] = useState(safetyLessons[0].id);
  const [choice, setChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(
    null,
  );
  const { state, ready, update } = useLearning();
  const index = safetyLessons.findIndex((x) => x.id === active);
  const lesson = safetyLessons[index];
  const complete = safetyCompletion(state.completedLessons);
  function open(id: string) {
    setActive(id);
    setChoice(null);
    setFeedback(null);
  }
  function check() {
    if (choice === null) return;
    const correct = gradeSafetyAnswer(lesson, choice);
    if (correct)
      update((s) => ({
        ...s,
        completedLessons: Array.from(
          new Set([...s.completedLessons, lesson.id]),
        ),
      }));
    setFeedback(correct ? "correct" : "incorrect");
  }
  return (
    <>
      <div className="notice" data-testid="safety-warning">
        <LocaleText>{safetyWarning}</LocaleText>
      </div>
      <div className="safety-progress">
        <label htmlFor="safety-progress">
          <LocaleText>{canonical("m0676")}</LocaleText>
          <LocaleText>{ready ? complete : 0}</LocaleText> /{" "}
          <LocaleText>{safetyLessons.length}</LocaleText>
        </label>
        <progress
          id="safety-progress"
          value={ready ? complete : 0}
          max={safetyLessons.length}
        />
        <p className="caption">
          <LocaleText>{canonical("m0677")}</LocaleText>
        </p>
      </div>
      <div className="split">
        <LocaleAttributes>
          <nav className="lesson-list" aria-label={canonical("m0678")}>
            <LocaleText>
              {safetyLessons.map((x, i) => (
                <button
                  aria-pressed={active === x.id}
                  key={x.id}
                  onClick={() => open(x.id)}
                >
                  <span>
                    0<LocaleText>{i + 1}</LocaleText>
                  </span>
                  <LocaleText>{x.title}</LocaleText>
                  <small>
                    <LocaleText>
                      {ready && state.completedLessons.includes(x.id)
                        ? canonical("m0422")
                        : canonical("m0679")}
                    </LocaleText>
                  </small>
                </button>
              ))}
            </LocaleText>
          </nav>
        </LocaleAttributes>
        <article className="card lesson-content">
          <span className="eyebrow">
            {" "}
            <LocaleText>{canonical("qa0038")}</LocaleText>{" "}
            <LocaleText>{index + 1}</LocaleText> /{" "}
            <LocaleText>{safetyLessons.length}</LocaleText>
          </span>
          <h2>
            <LocaleText>{lesson.title}</LocaleText>
          </h2>
          <p className="lesson-text">
            <LocaleText>{lesson.content}</LocaleText>
          </p>
          <SafetyDiagram key={lesson.id} lesson={lesson} />
          <LocaleAttributes>
            <section className="scenario" aria-label={canonical("m0680")}>
              <span className="eyebrow">
                <LocaleText>{canonical("m0681")}</LocaleText>
              </span>
              <p>
                <LocaleText>{lesson.scenario}</LocaleText>
              </p>
            </section>
          </LocaleAttributes>
          <fieldset disabled={feedback !== null}>
            <legend>
              <LocaleText>{lesson.question}</LocaleText>
            </legend>
            <LocaleText>
              {lesson.options.map((o, i) => (
                <label className="option" key={o}>
                  <input
                    type="radio"
                    name={lesson.id}
                    checked={choice === i}
                    onChange={() => setChoice(i)}
                  />
                  <LocaleText>{o}</LocaleText>
                </label>
              ))}
            </LocaleText>
          </fieldset>
          <div className="actions">
            <button
              className="button"
              disabled={choice === null || !ready || feedback !== null}
              onClick={check}
            >
              <LocaleText>{canonical("m0682")}</LocaleText>
            </button>
            <LocaleText>
              {feedback !== null && (
                <button
                  className="button secondary"
                  onClick={() => {
                    setChoice(null);
                    setFeedback(null);
                  }}
                >
                  <LocaleText>{canonical("m0436")}</LocaleText>
                </button>
              )}
            </LocaleText>
          </div>
          <LocaleText>
            {feedback !== null && (
              <div role="status" className="feedback">
                <strong>
                  <LocaleText>
                    {feedback === "correct"
                      ? canonical("m0683")
                      : canonical("m0438")}
                  </LocaleText>
                </strong>
                <p>
                  <LocaleText>{canonical("m0684")}</LocaleText>
                  <LocaleText>{lesson.options[lesson.answer]}</LocaleText>
                </p>
                <p>
                  <LocaleText>{lesson.explanation}</LocaleText>
                </p>
              </div>
            )}
          </LocaleText>
          <p className="caption">
            <LocaleText>{canonical("m0685")}</LocaleText>
          </p>
          <div className="lesson-navigation">
            <button
              className="text-button"
              disabled={index === 0}
              onClick={() => open(safetyLessons[index - 1].id)}
            >
              <LocaleText>{canonical("m0686")}</LocaleText>
            </button>
            <LocaleText>
              {index < safetyLessons.length - 1 ? (
                <button
                  className="text-button"
                  onClick={() => open(safetyLessons[index + 1].id)}
                >
                  <LocaleText>{canonical("m0687")}</LocaleText>
                </button>
              ) : (
                <Link className="text-link" href="/instruments">
                  <LocaleText>{canonical("m0688")}</LocaleText>
                </Link>
              )}
            </LocaleText>
          </div>
        </article>
      </div>
      <LocaleText>
        {ready && complete === safetyLessons.length && (
          <div className="notice">
            <LocaleText>{canonical("m0689")}</LocaleText>
            <LocaleText> </LocaleText>
            <Link className="text-link" href="/instruments">
              <LocaleText>{canonical("m0690")}</LocaleText>
            </Link>
          </div>
        )}
      </LocaleText>
    </>
  );
}
