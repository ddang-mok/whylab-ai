"use client";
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
        {safetyWarning}
      </div>
      <div className="safety-progress">
        <label htmlFor="safety-progress">
          학습 진행 · {ready ? complete : 0} / {safetyLessons.length}
        </label>
        <progress
          id="safety-progress"
          value={ready ? complete : 0}
          max={safetyLessons.length}
        />
        <p className="caption">
          계측기 조작 학습 전에 이 기초 과정을 학습하세요. 완료 기록은 실제 장비
          안전 검증을 대신하지 않습니다.
        </p>
      </div>
      <div className="split">
        <nav className="lesson-list" aria-label="안전 수업">
          {safetyLessons.map((x, i) => (
            <button
              aria-pressed={active === x.id}
              key={x.id}
              onClick={() => open(x.id)}
            >
              <span>0{i + 1}</span>
              {x.title}
              <small>
                {ready && state.completedLessons.includes(x.id)
                  ? "학습 완료"
                  : "미완료"}
              </small>
            </button>
          ))}
        </nav>
        <article className="card lesson-content">
          <span className="eyebrow">
            LESSON {index + 1} / {safetyLessons.length}
          </span>
          <h2>{lesson.title}</h2>
          <p className="lesson-text">{lesson.content}</p>
          <SafetyDiagram key={lesson.id} lesson={lesson} />
          <section className="scenario" aria-label="학습 상황">
            <span className="eyebrow">SCENARIO / 생각해 볼 상황</span>
            <p>{lesson.scenario}</p>
          </section>
          <fieldset disabled={feedback !== null}>
            <legend>{lesson.question}</legend>
            {lesson.options.map((o, i) => (
              <label className="option" key={o}>
                <input
                  type="radio"
                  name={lesson.id}
                  checked={choice === i}
                  onChange={() => setChoice(i)}
                />
                {o}
              </label>
            ))}
          </fieldset>
          <div className="actions">
            <button
              className="button"
              disabled={choice === null || !ready || feedback !== null}
              onClick={check}
            >
              개념 확인하기
            </button>
            {feedback !== null && (
              <button
                className="button secondary"
                onClick={() => {
                  setChoice(null);
                  setFeedback(null);
                }}
              >
                다시 풀기
              </button>
            )}
          </div>
          {feedback !== null && (
            <div role="status" className="feedback">
              <strong>
                {feedback === "correct"
                  ? "학습 완료 · 개념을 확인했습니다."
                  : "다시 생각해 보세요. 이번 응답은 학습 완료로 기록하지 않습니다."}
              </strong>
              <p>정답: {lesson.options[lesson.answer]}</p>
              <p>{lesson.explanation}</p>
            </div>
          )}
          <p className="caption">
            학습 완료는 이 문항의 이해 확인 기록입니다. 실제 장비 안전
            확인·자격·실험 허가를 뜻하지 않습니다.
          </p>
          <div className="lesson-navigation">
            <button
              className="text-button"
              disabled={index === 0}
              onClick={() => open(safetyLessons[index - 1].id)}
            >
              ← 이전 수업
            </button>
            {index < safetyLessons.length - 1 ? (
              <button
                className="text-button"
                onClick={() => open(safetyLessons[index + 1].id)}
              >
                다음 수업 →
              </button>
            ) : (
              <Link className="text-link" href="/instruments">
                계측기 개념 학습 보기 →
              </Link>
            )}
          </div>
        </article>
      </div>
      {ready && complete === safetyLessons.length && (
        <div className="notice">
          6개 수업 학습 완료. 실제 실습에는 장비별 검증과 담당 강사의 지침이
          별도로 필요합니다.{" "}
          <Link className="text-link" href="/instruments">
            계측기 개념 학습으로 →
          </Link>
        </div>
      )}
    </>
  );
}
